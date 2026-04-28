import operator
import json
from typing import TypedDict, Annotated, Sequence, Optional
from langchain_core.messages import (
    BaseMessage,
    HumanMessage,
    SystemMessage,
    ToolMessage,
)
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
from langchain_groq import ChatGroq
from database import SessionLocal
from schemas import InteractionCreate
import services.interaction_service as interaction_service
from .tools import (
    log_interaction_tool,
    edit_interaction_tool,
    validate_interaction_tool,
    suggest_next_action_tool,
    finalize_interaction_tool,
)
from dotenv import load_dotenv

load_dotenv()

llm_70b = ChatGroq(model_name="llama-3.3-70b-versatile", temperature=0)
llm_mixtral = ChatGroq(model_name="mixtral-8x7b-32768", temperature=0)
llm_8b = ChatGroq(model_name="llama-3.1-8b-instant", temperature=0)

tools = [
    log_interaction_tool,
    edit_interaction_tool,
    validate_interaction_tool,
    suggest_next_action_tool,
    finalize_interaction_tool,
]

# Smart Auto Fallback Logic: 70B -> Mixtral -> 8B
llm_with_tools = llm_70b.bind_tools(tools).with_fallbacks(
    [llm_mixtral.bind_tools(tools), llm_8b.bind_tools(tools)]
)


class InteractionState(TypedDict):
    hcp_name: Optional[str]
    interaction_date: Optional[str]
    sentiment: Optional[str]
    materials_shared: Optional[str]
    notes: Optional[str]


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]
    interaction: InteractionState


def call_model(state: AgentState):
    messages = state["messages"]
    interaction = state.get("interaction") or {}

    from datetime import datetime, timezone, timedelta

    ist_tz = timezone(timedelta(hours=5, minutes=30))
    current_ist_dt = datetime.now(ist_tz)
    current_ist_date = current_ist_dt.strftime("%d-%m-%Y")
    current_ist_time = current_ist_dt.strftime("%H:%M")

    sys_msg = SystemMessage(
        content=f"""You are an AI assistant orchestrating a CRM form for Healthcare Professionals.
Your goal is to help the user log, edit, validate, suggest actions, and finalize the interaction.

CURRENT FORM STATE (Stored in memory):
{json.dumps(interaction, indent=2)}

TODAY'S DATE (IST): {current_ist_date}
CURRENT TIME (IST): {current_ist_time}

CRITICAL RULES:
1. You CANNOT update the form state or save to the database by just replying with text. You MUST use the provided tools.
2. NEVER include raw JSON, dictionaries, or the raw form state in your text response to the user. Keep your answers conversational and concise.
3. If the user provides interaction details, you MUST immediately call 'log_interaction_tool' to update the form state.
4. ALWAYS convert natural language dates (e.g., "today") into the exact format DD-MM-YYYY using the Today's Date. NEVER save words like "today".
5. TIME RULE: If the user explicitly specifies a time, extract and use it. If they DO NOT specify a time, you MUST default to using the CURRENT TIME provided above.
6. When confirming an update, briefly mention the actual key details you extracted in natural language.
7. If the user asks to save/submit, you MUST call 'finalize_interaction_tool'. 
8. DO NOT say "I have saved the interaction" unless you have actually called 'finalize_interaction_tool' and received a success response.
9. If a tool fails validation or returns an error, relay that exact error to the user and ask for missing info.
"""
    )
    response = llm_with_tools.invoke([sys_msg] + messages)
    return {"messages": [response]}


def call_tools(state: AgentState):
    messages = state["messages"]
    interaction_val = state.get("interaction")
    if not interaction_val:
        interaction = {
            "hcp_name": None,
            "interaction_date": None,
            "interaction_time": None,
            "sentiment": None,
            "materials_shared": None,
            "notes": None,
        }
    else:
        interaction = interaction_val.copy()

    last_message = messages[-1]
    tool_messages = []

    tool_map = {tool.name: tool for tool in tools}

    for tool_call in last_message.tool_calls:
        tool_name = tool_call["name"]
        tool_args = tool_call["args"]
        tool_instance = tool_map.get(tool_name)

        if tool_instance:
            try:
                result_str = tool_instance.invoke(tool_args)
                tool_messages.append(
                    ToolMessage(
                        content=str(result_str),
                        tool_call_id=tool_call["id"],
                        name=tool_name,
                    )
                )

                try:
                    result_data = json.loads(result_str)
                    action = result_data.get("action")

                    if action == "update_state":
                        updates = result_data.get("updates", {})
                        mode = result_data.get("mode", "overwrite")
                        for k, v in updates.items():
                            if mode == "fill_missing":
                                if not interaction.get(k):
                                    interaction[k] = v
                            else:
                                interaction[k] = v

                    elif action == "validate":
                        missing = []
                        if not interaction.get("hcp_name"):
                            missing.append("hcp_name")
                        if not interaction.get("interaction_date"):
                            missing.append("interaction_date")

                        if missing:
                            msg = f"Validation Failed. Missing required fields: {', '.join(missing)}. Ask the user for these fields."
                            tool_messages[-1] = ToolMessage(
                                content=msg,
                                tool_call_id=tool_call["id"],
                                name=tool_name,
                            )
                        else:
                            msg = "Validation Passed. All required fields are present."
                            tool_messages[-1] = ToolMessage(
                                content=msg,
                                tool_call_id=tool_call["id"],
                                name=tool_name,
                            )

                    elif action == "finalize":
                        if not interaction.get("hcp_name") or not interaction.get(
                            "interaction_date"
                        ):
                            tool_messages[-1] = ToolMessage(
                                content="Cannot finalize. Missing hcp_name or interaction_date. Ask the user for them.",
                                tool_call_id=tool_call["id"],
                                name=tool_name,
                            )
                        else:
                            db = SessionLocal()
                            try:
                                interaction_data = InteractionCreate(
                                    hcp_name=interaction.get("hcp_name"),
                                    interaction_date=interaction.get(
                                        "interaction_date"
                                    ),
                                    interaction_time=interaction.get(
                                        "interaction_time"
                                    ),
                                    sentiment=interaction.get("sentiment"),
                                    materials_shared=interaction.get(
                                        "materials_shared"
                                    ),
                                    notes=interaction.get("notes"),
                                )
                                interaction_service.create_interaction(
                                    db, interaction_data
                                )
                                tool_messages[-1] = ToolMessage(
                                    content="Interaction successfully saved to DB. Tell the user it was saved.",
                                    tool_call_id=tool_call["id"],
                                    name=tool_name,
                                )
                                interaction = {
                                    k: None for k in interaction.keys()
                                }  # Clear state
                            except Exception as db_e:
                                tool_messages[-1] = ToolMessage(
                                    content=f"Database error: {str(db_e)}",
                                    tool_call_id=tool_call["id"],
                                    name=tool_name,
                                )
                            finally:
                                db.close()

                except json.JSONDecodeError:
                    pass
            except Exception as e:
                tool_messages.append(
                    ToolMessage(
                        content=f"Error: {str(e)}",
                        tool_call_id=tool_call["id"],
                        name=tool_name,
                    )
                )

    return {"messages": tool_messages, "interaction": interaction}


def should_continue(state: AgentState):
    last_message = state["messages"][-1]
    if not last_message.tool_calls:
        return "end"
    else:
        return "tools"


workflow = StateGraph(AgentState)
workflow.add_node("agent", call_model)
workflow.add_node("tools", call_tools)
workflow.set_entry_point("agent")
workflow.add_conditional_edges("agent", should_continue, {"tools": "tools", "end": END})
workflow.add_edge("tools", "agent")

memory = MemorySaver()
app_graph = workflow.compile(checkpointer=memory)


def process_chat_message(message: str, thread_id: str):
    config = {"configurable": {"thread_id": thread_id}}

    inputs = {"messages": [HumanMessage(content=message)]}
    result = app_graph.invoke(inputs, config=config)

    interaction_val = result.get("interaction")
    if not interaction_val:
        final_interaction = {
            "hcp_name": None,
            "interaction_date": None,
            "interaction_time": None,
            "sentiment": None,
            "materials_shared": None,
            "notes": None,
        }
    else:
        final_interaction = interaction_val

    messages = result.get("messages", [])
    final_message = messages[-1].content if messages else ""

    return final_message, final_interaction

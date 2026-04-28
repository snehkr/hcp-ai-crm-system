from langchain_core.tools import tool
import json
from typing import Optional
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage


@tool
def log_interaction_tool(
    hcp_name: Optional[str] = None,
    interaction_date: Optional[str] = None,
    interaction_time: Optional[str] = None,
    sentiment: Optional[str] = None,
    materials_shared: Optional[str] = None,
    notes: Optional[str] = None,
) -> str:
    """Extracts interaction details from the natural language input to populate the form state. Only provide fields you confidently extracted."""
    updates = {k: v for k, v in locals().items() if v is not None}
    return json.dumps(
        {"action": "update_state", "updates": updates, "mode": "overwrite"}
    )


@tool
def edit_interaction_tool(
    hcp_name: Optional[str] = None,
    interaction_date: Optional[str] = None,
    interaction_time: Optional[str] = None,
    sentiment: Optional[str] = None,
    materials_shared: Optional[str] = None,
    notes: Optional[str] = None,
) -> str:
    """Modifies targeted fields in the interaction form state. Overwrites existing values."""
    updates = {k: v for k, v in locals().items() if v is not None}
    return json.dumps(
        {"action": "update_state", "updates": updates, "mode": "overwrite"}
    )


@tool
def validate_interaction_tool() -> str:
    """Ensures required fields (hcp_name, interaction_date) exist in the current state."""
    return json.dumps({"action": "validate"})


@tool
def suggest_next_action_tool(sentiment: str, notes: str) -> str:
    """Generates a suggested next action based on the interaction sentiment and notes using an LLM."""
    try:
        llm_70b = ChatGroq(model_name="llama-3.3-70b-versatile", temperature=0.2)
        llm_mixtral = ChatGroq(model_name="mixtral-8x7b-32768", temperature=0.2)
        llm_8b = ChatGroq(model_name="llama-3.1-8b-instant", temperature=0.2)

        suggestion_llm = llm_70b.with_fallbacks([llm_mixtral, llm_8b])
        prompt = f"Based on the sentiment '{sentiment}' and notes '{notes}', suggest a next action. If positive, suggest 'Schedule follow-up meeting'. If neutral, suggest 'Share clinical data'. If negative, suggest 'Plan re-engagement'. Use reasoning to elaborate."
        messages = [
            SystemMessage(
                content="You are an expert Medical Science Liaison advisor. Provide a single, actionable 1-sentence recommendation."
            ),
            HumanMessage(content=prompt),
        ]
        response = suggestion_llm.invoke(messages)
        return json.dumps(
            {
                "action": "update_state",
                "updates": {"materials_shared": response.content},
                "mode": "overwrite",
                "message": "Suggestion generated.",
            }
        )
    except Exception as e:
        return f"Error generating suggestion: {str(e)}"


@tool
def finalize_interaction_tool() -> str:
    """Triggers saving the interaction state to the database and clearing the state."""
    return json.dumps({"action": "finalize"})

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from schemas import InteractionResponse, ChatRequest, ChatResponse
import services.interaction_service as interaction_service
from langgraph_agent.graph import process_chat_message

router = APIRouter()


@router.get("/hcp/{name}", response_model=List[InteractionResponse])
def get_hcp_history(name: str, db: Session = Depends(get_db)):
    interactions = interaction_service.get_interactions_by_hcp(db, name)
    return interactions


@router.get("/interactions", response_model=List[InteractionResponse])
def get_all_interactions(
    skip: int = 0, limit: int = 100, db: Session = Depends(get_db)
):
    return interaction_service.get_interactions(db, skip=skip, limit=limit)


@router.post("/chat", response_model=ChatResponse)
def chat_with_agent(request: ChatRequest):
    try:
        response_text, current_interaction_state = process_chat_message(
            request.message, request.thread_id
        )
        return ChatResponse(
            response=response_text, interaction=current_interaction_state
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

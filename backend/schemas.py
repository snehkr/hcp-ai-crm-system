from pydantic import BaseModel
from typing import Optional


class InteractionBase(BaseModel):
    hcp_name: Optional[str] = None
    interaction_date: Optional[str] = None
    interaction_time: Optional[str] = None
    sentiment: Optional[str] = None
    materials_shared: Optional[str] = None
    notes: Optional[str] = None


class InteractionCreate(InteractionBase):
    hcp_name: str
    interaction_date: str


class InteractionUpdate(InteractionBase):
    pass


class InteractionResponse(InteractionBase):
    id: int

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    message: str
    thread_id: str


class ChatResponse(BaseModel):
    response: str
    interaction: InteractionBase

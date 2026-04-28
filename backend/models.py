from sqlalchemy import Column, Integer, String, Text
from database import Base


class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String, index=True)
    interaction_date = Column(String)
    interaction_time = Column(String, nullable=True)
    notes = Column(Text)
    sentiment = Column(String)
    materials_shared = Column(String)

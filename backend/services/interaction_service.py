from sqlalchemy.orm import Session
from models import Interaction
from schemas import InteractionCreate, InteractionUpdate


def get_interactions(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Interaction)
        .order_by(Interaction.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_interactions_by_hcp(db: Session, hcp_name: str):
    return (
        db.query(Interaction)
        .filter(Interaction.hcp_name.ilike(f"%{hcp_name}%"))
        .order_by(Interaction.id.desc())
        .all()
    )


def get_interaction(db: Session, interaction_id: int):
    return db.query(Interaction).filter(Interaction.id == interaction_id).first()


def create_interaction(db: Session, interaction: InteractionCreate):
    db_interaction = Interaction(**interaction.model_dump())
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction


def update_interaction(
    db: Session, interaction_id: int, interaction: InteractionUpdate
):
    db_interaction = get_interaction(db, interaction_id)
    if db_interaction:
        for key, value in interaction.model_dump().items():
            setattr(db_interaction, key, value)
        db.commit()
        db.refresh(db_interaction)
        return db_interaction
    return None

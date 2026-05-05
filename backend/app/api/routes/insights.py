from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...database import get_db
from ... import models, schemas
from ..dependencies import get_current_active_user
from ...core.insight_generator import InsightGenerator

router = APIRouter()

@router.get("/", response_model=List[schemas.InsightResponse])
def get_insights(
    limit: int = 20,
    unread_only: bool = False,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    query = db.query(models.Insight).filter(models.Insight.user_id == current_user.id)
    
    if unread_only:
        query = query.filter(models.Insight.is_read == False)
    
    insights = query.order_by(models.Insight.created_at.desc()).limit(limit).all()
    return insights

@router.post("/generate")
def generate_insights(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    insight_gen = InsightGenerator(db, current_user)
    generated_insights = insight_gen.generate_all_insights()
    
    for insight_data in generated_insights:
        db_insight = models.Insight(
            user_id=current_user.id,
            message=insight_data["message"],
            type=insight_data["type"],
            priority=insight_data["priority"]
        )
        db.add(db_insight)
    
    db.commit()
    return {"message": f"Generated {len(generated_insights)} insights"}

@router.put("/{insight_id}/read")
def mark_insight_read(
    insight_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    insight = db.query(models.Insight).filter(
        models.Insight.id == insight_id,
        models.Insight.user_id == current_user.id
    ).first()
    
    if not insight:
        raise HTTPException(status_code=404, detail="Insight not found")
    
    insight.is_read = True
    db.commit()
    return {"message": "Insight marked as read"}

@router.post("/proactive")
def get_proactive_insights(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    insight_gen = InsightGenerator(db, current_user)
    proactive = insight_gen.get_proactive_suggestions()
    return {"insights": proactive}
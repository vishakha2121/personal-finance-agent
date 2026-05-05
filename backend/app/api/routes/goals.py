from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
from ...database import get_db
from ... import models, schemas
from ..dependencies import get_current_active_user

router = APIRouter()

@router.post("/", response_model=schemas.GoalResponse)
def create_goal(
    goal: schemas.GoalCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    db_goal = models.Goal(**goal.dict(), user_id=current_user.id)
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    return db_goal

@router.get("/", response_model=List[schemas.GoalResponse])
def get_goals(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    goals = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).all()
    return goals

@router.get("/{goal_id}", response_model=schemas.GoalResponse)
def get_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal

@router.put("/{goal_id}", response_model=schemas.GoalResponse)
def update_goal(
    goal_id: int,
    goal_update: schemas.GoalUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    for key, value in goal_update.dict(exclude_unset=True).items():
        setattr(goal, key, value)
    
    # Auto-complete goal if target reached
    if goal.current_amount >= goal.target_amount:
        goal.status = "completed"
    
    db.commit()
    db.refresh(goal)
    return goal

@router.delete("/{goal_id}")
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    db.delete(goal)
    db.commit()
    return {"message": "Goal deleted successfully"}

@router.get("/progress/summary")
def get_goals_progress(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    goals = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).all()
    
    total_target = sum(g.target_amount for g in goals if g.status == "active")
    total_saved = sum(g.current_amount for g in goals if g.status == "active")
    
    return {
        "active_goals": len([g for g in goals if g.status == "active"]),
        "completed_goals": len([g for g in goals if g.status == "completed"]),
        "total_target_amount": total_target,
        "total_saved_amount": total_saved,
        "overall_progress": (total_saved / total_target * 100) if total_target > 0 else 0,
        "goals": [
            {
                "id": g.id,
                "name": g.name,
                "progress": (g.current_amount / g.target_amount * 100) if g.target_amount > 0 else 0,
                "remaining": g.target_amount - g.current_amount,
                "deadline": g.deadline,
                "status": g.status
            }
            for g in goals
        ]
    }
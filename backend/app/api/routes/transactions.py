from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional, List
from ...database import get_db
from ... import models, schemas
from ..dependencies import get_current_active_user

router = APIRouter()

@router.post("/", response_model=schemas.TransactionResponse)
def create_transaction(
    transaction: schemas.TransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    db_transaction = models.Transaction(
        **transaction.dict(),
        user_id=current_user.id,
        date=transaction.date or datetime.utcnow()
    )
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    
    # Update goal progress if transaction is savings/investment
    if transaction.transaction_type == "saving" and transaction.category == "goal":
        goals = db.query(models.Goal).filter(
            models.Goal.user_id == current_user.id,
            models.Goal.status == "active"
        ).all()
        for goal in goals:
            if goal.current_amount < goal.target_amount:
                goal.current_amount += transaction.amount * 0.5  # 50% to active goal
                db.commit()
    
    return db_transaction

@router.get("/", response_model=List[schemas.TransactionResponse])
def get_transactions(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    query = db.query(models.Transaction).filter(models.Transaction.user_id == current_user.id)
    
    if category:
        query = query.filter(models.Transaction.category == category)
    if start_date:
        query = query.filter(models.Transaction.date >= start_date)
    if end_date:
        query = query.filter(models.Transaction.date <= end_date)
    
    transactions = query.order_by(models.Transaction.date.desc()).offset(skip).limit(limit).all()
    return transactions

@router.get("/summary")
def get_spending_summary(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    start_date = datetime.utcnow() - timedelta(days=days)
    
    expenses = db.query(models.Transaction).filter(
        models.Transaction.user_id == current_user.id,
        models.Transaction.transaction_type == "expense",
        models.Transaction.date >= start_date
    ).all()
    
    income = db.query(models.Transaction).filter(
        models.Transaction.user_id == current_user.id,
        models.Transaction.transaction_type == "income",
        models.Transaction.date >= start_date
    ).all()
    
    category_breakdown = {}
    for exp in expenses:
        if exp.category in category_breakdown:
            category_breakdown[exp.category] += exp.amount
        else:
            category_breakdown[exp.category] = exp.amount
    
    return {
        "total_expenses": sum(e.amount for e in expenses),
        "total_income": sum(i.amount for i in income),
        "net_savings": sum(i.amount for i in income) - sum(e.amount for e in expenses),
        "category_breakdown": category_breakdown,
        "transaction_count": len(expenses) + len(income)
    }

@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    transaction = db.query(models.Transaction).filter(
        models.Transaction.id == transaction_id,
        models.Transaction.user_id == current_user.id
    ).first()
    
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    db.delete(transaction)
    db.commit()
    return {"message": "Transaction deleted successfully"}
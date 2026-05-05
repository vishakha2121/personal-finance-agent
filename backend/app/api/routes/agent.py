from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ...database import get_db
from ... import models, schemas
from ..dependencies import get_current_active_user
from ...core.agent import FinanceAgent

router = APIRouter()

@router.post("/chat", response_model=schemas.AgentChatResponse)
async def chat_with_agent(
    request: schemas.AgentChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    agent = FinanceAgent(db, current_user)
    response = await agent.process_message(request.message)
    return response

@router.get("/memory/context")
def get_agent_memory_context(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    agent = FinanceAgent(db, current_user)
    context = agent.get_memory_context()
    return {"context": context}

@router.post("/analyze/spending")
def analyze_spending_patterns(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    agent = FinanceAgent(db, current_user)
    analysis = agent.analyze_spending_patterns(days)
    return analysis

@router.post("/suggest/budget")
def suggest_budget_adjustments(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    agent = FinanceAgent(db, current_user)
    suggestions = agent.suggest_budget_adjustments()
    return suggestions
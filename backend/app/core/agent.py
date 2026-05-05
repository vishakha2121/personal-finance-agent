from sqlalchemy.orm import Session
from typing import Dict, List, Any
from datetime import datetime, timedelta
from .llm_client import LLMClient
from .memory_manager import MemoryManager
from .expense_tracker import ExpenseTracker
from .goal_manager import GoalManager
from .insight_generator import InsightGenerator
from .. import models

class FinanceAgent:
    def __init__(self, db: Session, user: models.User):
        self.db = db
        self.user = user
        self.llm = LLMClient()
        self.memory = MemoryManager()
        self.expense_tracker = ExpenseTracker(db, user)
        self.goal_manager = GoalManager(db, user)
        self.insight_gen = InsightGenerator(db, user)
    
    async def process_message(self, message: str) -> Dict[str, Any]:
        # Get user context from memory
        user_context = await self.get_user_context()
        
        # Get recent financial data
        recent_data = self.get_recent_financial_data()
        
        # Prepare prompt for LLM
        prompt = self._build_prompt(message, user_context, recent_data)
        
        # Get response from Gemini
        ai_response = await self.llm.generate_response(prompt)
        
        # Extract insights or actions
        insights = self._extract_insights(ai_response)
        
        # Store important info in memory
        await self._store_conversation_memory(message, ai_response)
        
        # Generate proactive insights if needed
        if self._should_generate_insights():
            proactive = self.insight_gen.get_proactive_suggestions()
            insights.extend(proactive)
        
        return {
            "reply": ai_response,
            "insights": insights[:5]  # Limit to 5 insights
        }
    
    async def get_user_context(self) -> Dict[str, Any]:
        """Get user context from memory and database"""
        # Get memories from Mem0
        memories = await self.memory.get_all_memories(str(self.user.id))
        
        # Get user preferences from database
        preferences = self.db.query(models.UserMemory).filter(
            models.UserMemory.user_id == self.user.id,
            models.UserMemory.memory_type == "preference"
        ).all()
        
        context = {
            "user_name": self.user.full_name or self.user.username,
            "monthly_budget": self.user.monthly_budget,
            "currency": self.user.currency,
            "memories": memories[:10],  # Last 10 memories
            "preferences": [p.memory_value for p in preferences[:5]]
        }
        
        return context
    
    def get_recent_financial_data(self) -> Dict[str, Any]:
        """Get recent financial data for context"""
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        recent_transactions = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.date >= thirty_days_ago
        ).all()
        
        active_goals = self.db.query(models.Goal).filter(
            models.Goal.user_id == self.user.id,
            models.Goal.status == "active"
        ).all()
        
        total_expenses = sum(t.amount for t in recent_transactions if t.transaction_type == "expense")
        total_income = sum(t.amount for t in recent_transactions if t.transaction_type == "income")
        
        return {
            "total_expenses": total_expenses,
            "total_income": total_income,
            "net_savings": total_income - total_expenses,
            "transaction_count": len(recent_transactions),
            "active_goals": [
                {
                    "name": g.name,
                    "progress": (g.current_amount / g.target_amount * 100) if g.target_amount > 0 else 0,
                    "remaining": g.target_amount - g.current_amount
                }
                for g in active_goals
            ]
        }
    
    def _build_prompt(self, message: str, context: Dict, financial_data: Dict) -> str:
        prompt = f"""You are a helpful personal finance AI agent. Your user is {context['user_name']}.

User Context:
- Monthly Budget: {context['monthly_budget']} {context['currency']}
- Recent Financial Summary: Total Expenses: {financial_data['total_expenses']}, Income: {financial_data['total_income']}, Net Savings: {financial_data['net_savings']}
- Active Goals: {len(financial_data['active_goals'])} goals

User Memories/Preferences:
{chr(10).join([f"- {m}" for m in context.get('memories', [])[:3]])}

User Question: {message}

Provide a helpful, actionable response. Include specific numbers and suggestions. Be concise but informative.
If suggesting budget changes or saving tips, provide exact amounts based on their spending patterns.
"""
        return prompt
    
    def _extract_insights(self, response: str) -> List[str]:
        """Extract actionable insights from AI response"""
        insights = []
        
        # Simple extraction of sentences with actionable advice
        sentences = response.split('.')
        for sentence in sentences:
            keywords = ['should', 'consider', 'recommend', 'suggest', 'try to', 'you can']
            if any(keyword in sentence.lower() for keyword in keywords):
                if len(sentence.strip()) > 20:
                    insights.append(sentence.strip() + '.')
        
        return insights
    
    async def _store_conversation_memory(self, user_message: str, ai_response: str):
        """Store important information from conversation"""
        # Extract preferences or important facts
        preferences_prompt = f"""
        From this conversation, extract any user preferences, financial goals, or important facts.
        User said: {user_message}
        AI responded: {ai_response}
        
        Extract only if there's explicit preference or important info. Format as 'key: value' pairs.
        """
        
        extracted = await self.llm.generate_response(preferences_prompt)
        
        # Store in Mem0
        if len(extracted) > 10:
            await self.memory.add_memory(
                user_id=str(self.user.id),
                content=extracted,
                metadata={"type": "conversation_insight", "source": "chat"}
            )
    
    def _should_generate_insights(self) -> bool:
        """Determine if we should generate proactive insights"""
        # Generate insights every 5 interactions or based on spending patterns
        import random
        return random.random() < 0.3  # 30% chance to add proactive insights
    
    def analyze_spending_patterns(self, days: int = 30) -> Dict[str, Any]:
        """Analyze user spending patterns"""
        return self.expense_tracker.analyze_spending_patterns(days)
    
    def suggest_budget_adjustments(self) -> List[Dict[str, Any]]:
        """Suggest budget adjustments based on spending"""
        return self.expense_tracker.suggest_budget_adjustments()
    
    def get_memory_context(self) -> Dict[str, Any]:
        """Get memory context as string"""
        import asyncio
        memories = asyncio.run(self.memory.get_all_memories(str(self.user.id)))
        return {"memories": memories}
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime, timedelta
from .llm_client import LLMClient
from .. import models

class InsightGenerator:
    def __init__(self, db: Session, user: models.User):
        self.db = db
        self.user = user
        self.llm = LLMClient()
    
    async def generate_all_insights(self) -> List[Dict[str, Any]]:
        """Generate all types of insights"""
        insights = []
        
        # Spending pattern insights
        spending_insights = await self.analyze_spending_patterns()
        insights.extend(spending_insights)
        
        # Goal tracking insights
        goal_insights = await self.analyze_goal_progress()
        insights.extend(goal_insights)
        
        # Budget alerts
        budget_alerts = await self.check_budget_alerts()
        insights.extend(budget_alerts)
        
        return insights
    
    async def analyze_spending_patterns(self) -> List[Dict[str, Any]]:
        """Analyze spending patterns and generate insights"""
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        fifteen_days_ago = datetime.utcnow() - timedelta(days=15)
        
        # Get last 30 days transactions
        recent_transactions = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.date >= thirty_days_ago,
            models.Transaction.transaction_type == "expense"
        ).all()
        
        # Get previous 15 days for comparison
        previous_transactions = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.date.between(fifteen_days_ago, thirty_days_ago),
            models.Transaction.transaction_type == "expense"
        ).all()
        
        insights = []
        
        # Category-wise analysis
        category_spending = {}
        for t in recent_transactions:
            if t.category in category_spending:
                category_spending[t.category] += t.amount
            else:
                category_spending[t.category] = t.amount
        
        # Find top spending categories
        if category_spending:
            top_category = max(category_spending, key=category_spending.get)
            if category_spending[top_category] > self.user.monthly_budget * 0.3:
                insights.append({
                    "message": f"⚠️ Your {top_category} spending ({category_spending[top_category]:.2f}) is {category_spending[top_category]/self.user.monthly_budget*100:.0f}% of your monthly budget. Consider reducing it by 20% next month.",
                    "type": "spending_alert",
                    "priority": 2
                })
        
        # Compare with previous period
        if previous_transactions:
            current_total = sum(t.amount for t in recent_transactions)
            previous_total = sum(t.amount for t in previous_transactions)
            
            if current_total > previous_total * 1.2:  # 20% increase
                increase_pct = ((current_total - previous_total) / previous_total) * 100
                insights.append({
                    "message": f"📈 Your spending increased by {increase_pct:.0f}% compared to last month. Focus on essential purchases only.",
                    "type": "spending_alert",
                    "priority": 2
                })
        
        return insights
    
    async def analyze_goal_progress(self) -> List[Dict[str, Any]]:
        """Analyze goal progress and provide insights"""
        active_goals = self.db.query(models.Goal).filter(
            models.Goal.user_id == self.user.id,
            models.Goal.status == "active"
        ).all()
        
        insights = []
        
        for goal in active_goals:
            days_remaining = (goal.deadline - datetime.utcnow()).days
            if days_remaining <= 0:
                continue
            
            amount_needed = goal.target_amount - goal.current_amount
            daily_saving_needed = amount_needed / days_remaining
            
            # Get average daily savings
            thirty_days_ago = datetime.utcnow() - timedelta(days=30)
            savings = self.db.query(models.Transaction).filter(
                models.Transaction.user_id == self.user.id,
                models.Transaction.date >= thirty_days_ago,
                models.Transaction.transaction_type == "saving"
            ).all()
            
            avg_daily_saving = sum(s.amount for s in savings) / 30 if savings else 0
            
            if daily_saving_needed > avg_daily_saving * 1.5:
                insights.append({
                    "message": f"🎯 Goal '{goal.name}': You need to save {daily_saving_needed:.2f} daily to reach {goal.target_amount:.2f} in {days_remaining} days. Current daily saving is {avg_daily_saving:.2f}. Increase by {(daily_saving_needed - avg_daily_saving):.2f} per day.",
                    "type": "goal_recommendation",
                    "priority": 3
                })
            elif goal.current_amount / goal.target_amount > 0.7:
                insights.append({
                    "message": f"🎉 Great progress on '{goal.name}'! You're {goal.current_amount/goal.target_amount*100:.0f}% there. Keep going for {days_remaining} more days!",
                    "type": "goal_recommendation",
                    "priority": 1
                })
        
        return insights
    
    async def check_budget_alerts(self) -> List[Dict[str, Any]]:
        """Check if user is exceeding budget"""
        month_start = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        month_expenses = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.date >= month_start,
            models.Transaction.transaction_type == "expense"
        ).all()
        
        total_expense = sum(t.amount for t in month_expenses)
        
        insights = []
        
        if total_expense > self.user.monthly_budget:
            overspend = total_expense - self.user.monthly_budget
            insights.append({
                "message": f"🚨 You've exceeded your monthly budget by {overspend:.2f}! Current spending: {total_expense:.2f} / {self.user.monthly_budget:.2f}. Cut back on non-essentials.",
                "type": "spending_alert",
                "priority": 3
            })
        elif total_expense > self.user.monthly_budget * 0.8:
            remaining = self.user.monthly_budget - total_expense
            insights.append({
                "message": f"⚠️ You've used {total_expense/self.user.monthly_budget*100:.0f}% of your budget. Remaining: {remaining:.2f}. Spend wisely!",
                "type": "spending_alert",
                "priority": 2
            })
        
        return insights
    
    def get_proactive_suggestions(self) -> List[str]:
        """Get proactive suggestions based on user data"""
        import asyncio
        suggestions = []
        
        # Run async methods
        spending = asyncio.run(self.analyze_spending_patterns())
        goals = asyncio.run(self.analyze_goal_progress())
        budget = asyncio.run(self.check_budget_alerts())
        
        all_insights = spending + goals + budget
        all_insights.sort(key=lambda x: x["priority"], reverse=True)
        
        for insight in all_insights[:3]:
            suggestions.append(insight["message"])
        
        return suggestions
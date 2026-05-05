from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime, timedelta
from .. import models

class GoalManager:
    def __init__(self, db: Session, user: models.User):
        self.db = db
        self.user = user
    
    def get_goal_status(self, goal_id: int) -> Dict[str, Any]:
        """Get detailed status of a goal"""
        goal = self.db.query(models.Goal).filter(
            models.Goal.id == goal_id,
            models.Goal.user_id == self.user.id
        ).first()
        
        if not goal:
            return {"error": "Goal not found"}
        
        days_remaining = (goal.deadline - datetime.utcnow()).days
        progress_pct = (goal.current_amount / goal.target_amount * 100) if goal.target_amount > 0 else 0
        amount_needed = goal.target_amount - goal.current_amount
        
        daily_needed = amount_needed / days_remaining if days_remaining > 0 else 0
        
        return {
            "goal_name": goal.name,
            "current_amount": goal.current_amount,
            "target_amount": goal.target_amount,
            "progress_percentage": progress_pct,
            "days_remaining": max(0, days_remaining),
            "amount_needed": amount_needed,
            "daily_saving_needed": daily_needed,
            "deadline": goal.deadline,
            "status": goal.status,
            "priority": goal.priority
        }
    
    def suggest_saving_strategy(self) -> List[Dict[str, Any]]:
        """Suggest saving strategies based on active goals"""
        active_goals = self.db.query(models.Goal).filter(
            models.Goal.user_id == self.user.id,
            models.Goal.status == "active"
        ).all()
        
        if not active_goals:
            return [{"message": "No active goals. Create a goal to get saving suggestions!"}]
        
        # Get monthly savings capacity (20% of income)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        income = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.transaction_type == "income",
            models.Transaction.date >= thirty_days_ago
        ).all()
        
        total_income = sum(i.amount for i in income)
        monthly_saving_capacity = total_income * 0.2
        
        strategies = []
        
        for goal in active_goals:
            days_remaining = (goal.deadline - datetime.utcnow()).days
            if days_remaining <= 0:
                strategies.append({
                    "goal": goal.name,
                    "message": f"Goal '{goal.name}' deadline has passed. Please update or mark as completed.",
                    "action": "Mark as completed or extend deadline"
                })
                continue
            
            amount_needed = goal.target_amount - goal.current_amount
            daily_needed = amount_needed / days_remaining
            monthly_needed = daily_needed * 30
            
            if monthly_needed > monthly_saving_capacity:
                strategies.append({
                    "goal": goal.name,
                    "message": f"Goal '{goal.name}' requires {monthly_needed:.2f} monthly, but you can save {monthly_saving_capacity:.2f}. Consider extending deadline or reducing target.",
                    "action": f"Increase income or reduce goal target by {monthly_needed - monthly_saving_capacity:.2f}"
                })
            else:
                strategies.append({
                    "goal": goal.name,
                    "message": f"You can achieve '{goal.name}' by saving {daily_needed:.2f} per day.",
                    "action": f"Set up auto-save of {daily_needed * 30:.2f} per month"
                })
        
        return strategies
    
    def calculate_goal_priority(self) -> List[Dict[str, Any]]:
        """Calculate which goals should be prioritized"""
        active_goals = self.db.query(models.Goal).filter(
            models.Goal.user_id == self.user.id,
            models.Goal.status == "active"
        ).all()
        
        prioritized = []
        
        for goal in active_goals:
            days_remaining = (goal.deadline - datetime.utcnow()).days
            urgency_score = max(0, (90 - days_remaining) / 90)  # Higher urgency if deadline near
            progress_score = 1 - (goal.current_amount / goal.target_amount) if goal.target_amount > 0 else 1
            
            priority_score = (urgency_score * 0.6) + (progress_score * 0.4) + (goal.priority / 10)  # priority 1-5
            
            prioritized.append({
                "goal": goal.name,
                "priority_score": priority_score,
                "urgency": "High" if urgency_score > 0.7 else "Medium" if urgency_score > 0.4 else "Low",
                "days_remaining": days_remaining,
                "progress": f"{goal.current_amount}/{goal.target_amount}",
                "recommended_action": "Focus on this goal first" if priority_score > 0.7 else "Keep steady progress"
            })
        
        return sorted(prioritized, key=lambda x: x["priority_score"], reverse=True)
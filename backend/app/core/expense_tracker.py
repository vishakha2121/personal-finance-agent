from sqlalchemy.orm import Session
from typing import Dict, List, Any
from datetime import datetime, timedelta
from .. import models

class ExpenseTracker:
    def __init__(self, db: Session, user: models.User):
        self.db = db
        self.user = user
    
    def analyze_spending_patterns(self, days: int = 30) -> Dict[str, Any]:
        """Analyze user spending patterns"""
        start_date = datetime.utcnow() - timedelta(days=days)
        
        expenses = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.transaction_type == "expense",
            models.Transaction.date >= start_date
        ).all()
        
        # Category breakdown
        category_breakdown = {}
        for exp in expenses:
            if exp.category in category_breakdown:
                category_breakdown[exp.category] += exp.amount
            else:
                category_breakdown[exp.category] = exp.amount
        
        # Daily spending trend
        daily_spending = {}
        for exp in expenses:
            date_key = exp.date.strftime("%Y-%m-%d")
            if date_key in daily_spending:
                daily_spending[date_key] += exp.amount
            else:
                daily_spending[date_key] = exp.amount
        
        # Find unusual spending (above average + 2 std dev)
        spending_values = list(daily_spending.values())
        if spending_values:
            avg_spending = sum(spending_values) / len(spending_values)
            variance = sum((x - avg_spending) ** 2 for x in spending_values) / len(spending_values)
            std_dev = variance ** 0.5
            threshold = avg_spending + (2 * std_dev)
            
            unusual_days = [
                {"date": date, "amount": amount}
                for date, amount in daily_spending.items()
                if amount > threshold
            ]
        else:
            unusual_days = []
        
        return {
            "total_expenses": sum(e.amount for e in expenses),
            "transaction_count": len(expenses),
            "category_breakdown": category_breakdown,
            "average_daily_spending": avg_spending if spending_values else 0,
            "unusual_spending_days": unusual_days[:5],
            "top_categories": sorted(category_breakdown.items(), key=lambda x: x[1], reverse=True)[:5]
        }
    
    def suggest_budget_adjustments(self) -> List[Dict[str, Any]]:
        """Suggest budget adjustments based on spending"""
        analysis = self.analyze_spending_patterns(30)
        
        suggestions = []
        monthly_budget = self.user.monthly_budget
        
        # Check if category spending is too high
        for category, amount in analysis.get("category_breakdown", {}).items():
            category_percentage = (amount / monthly_budget) * 100 if monthly_budget > 0 else 0
            
            if category_percentage > 30 and category != "rent":
                suggested_reduction = amount * 0.2  # Reduce by 20%
                suggestions.append({
                    "category": category,
                    "current": amount,
                    "suggested": amount - suggested_reduction,
                    "message": f"Reduce {category} spending from {amount:.2f} to {amount - suggested_reduction:.2f} (20% reduction)",
                    "impact": "Will save you approximately {:.2f} per month".format(suggested_reduction)
                })
        
        # Suggest saving opportunities
        total_expenses = analysis.get("total_expenses", 0)
        if total_expenses > monthly_budget * 0.9:
            suggestions.append({
                "category": "overall",
                "message": "You're spending 90%+ of your budget. Cook at home 2 more days per week to save ~₹2000",
                "impact": "Estimated monthly savings: ₹2000"
            })
        
        return suggestions[:3]
    
    def get_spending_forecast(self, days: int = 30) -> Dict[str, Any]:
        """Simple spending forecast based on historical data"""
        # Get last 90 days of spending
        start_date = datetime.utcnow() - timedelta(days=90)
        
        expenses = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user.id,
            models.Transaction.transaction_type == "expense",
            models.Transaction.date >= start_date
        ).all()
        
        if not expenses:
            return {"forecast": "Not enough data for forecast"}
        
        # Calculate daily average
        daily_average = sum(e.amount for e in expenses) / 90
        
        # Project next 30 days
        projected_spending = daily_average * days
        
        return {
            "daily_average": daily_average,
            "projected_30_days": projected_spending,
            "confidence": "medium",
            "recommendation": "Reduce spending by 10% to save " + str(projected_spending * 0.1) if projected_spending > self.user.monthly_budget else "On track"
        }
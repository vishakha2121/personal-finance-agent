from sqlalchemy.orm import Session
from typing import Dict, List, Any
from datetime import datetime, timedelta
import pandas as pd
import numpy as np
from .. import models

class AnalyticsService:
    def __init__(self, db: Session, user_id: int):
        self.db = db
        self.user_id = user_id
    
    def get_spending_trends(self, months: int = 6) -> Dict[str, Any]:
        """Get monthly spending trends"""
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=months * 30)
        
        transactions = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user_id,
            models.Transaction.transaction_type == "expense",
            models.Transaction.date >= start_date
        ).all()
        
        # Convert to pandas for analysis
        df = pd.DataFrame([{
            'date': t.date,
            'amount': t.amount,
            'category': t.category
        } for t in transactions])
        
        if df.empty:
            return {"error": "No data available"}
        
        df['month'] = df['date'].dt.to_period('M')
        
        monthly_trends = df.groupby('month')['amount'].sum().to_dict()
        category_trends = df.groupby(['month', 'category'])['amount'].sum().unstack().to_dict()
        
        return {
            "monthly_trends": {str(k): v for k, v in monthly_trends.items()},
            "category_trends": category_trends,
            "average_monthly": df.groupby('month')['amount'].sum().mean(),
            "best_month": min(monthly_trends, key=monthly_trends.get) if monthly_trends else None,
            "worst_month": max(monthly_trends, key=monthly_trends.get) if monthly_trends else None
        }
    
    def get_correlations(self) -> Dict[str, Any]:
        """Find correlations between different spending categories"""
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        transactions = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user_id,
            models.Transaction.date >= thirty_days_ago
        ).all()
        
        df = pd.DataFrame([{
            'date': t.date.date(),
            'category': t.category,
            'amount': t.amount
        } for t in transactions])
        
        if df.empty:
            return {}
        
        # Pivot to get daily spending by category
        pivot_df = df.pivot_table(index='date', columns='category', values='amount', aggfunc='sum', fill_value=0)
        
        # Calculate correlations
        correlations = pivot_df.corr().to_dict()
        
        # Find strong positive correlations (>0.7)
        strong_correlations = []
        for cat1 in correlations:
            for cat2 in correlations[cat1]:
                if cat1 != cat2 and abs(correlations[cat1][cat2]) > 0.7:
                    strong_correlations.append({
                        "category1": cat1,
                        "category2": cat2,
                        "correlation": correlations[cat1][cat2],
                        "insight": f"When you spend on {cat1}, you also tend to spend on {cat2}"
                    })
        
        return {
            "correlations": strong_correlations[:10],
            "note": "High correlation may indicate linked spending habits"
        }
    
    def get_savings_opportunities(self) -> List[Dict[str, Any]]:
        """Identify potential savings opportunities"""
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        transactions = self.db.query(models.Transaction).filter(
            models.Transaction.user_id == self.user_id,
            models.Transaction.transaction_type == "expense",
            models.Transaction.date >= thirty_days_ago
        ).all()
        
        opportunities = []
        
        # Check for high frequency small transactions
        transaction_counts = {}
        for t in transactions:
            if t.category in transaction_counts:
                transaction_counts[t.category] += 1
            else:
                transaction_counts[t.category] = 1
        
        for category, count in transaction_counts.items():
            if count > 15 and category in ["coffee", "snacks", "eating out"]:
                opportunities.append({
                    "category": category,
                    "frequency": count,
                    "suggestion": f"Reduce {category} frequency from {count} to {count-5} times per month",
                    "estimated_savings": f"Save up to {(count-5) * 200:.2f} per month"
                })
        
        # Check for subscription-like expenses
        for t in transactions:
            if t.description and any(sub in t.description.lower() for sub in ["netflix", "spotify", "amazon", "subscription"]):
                opportunities.append({
                    "category": t.category,
                    "description": t.description,
                    "suggestion": f"Review subscription: {t.description}",
                    "estimated_savings": f"Consider canceling if not used: {t.amount:.2f}/month"
                })
        
        return opportunities[:5]
import re
from datetime import datetime, timedelta
from typing import List, Dict, Any

def format_currency(amount: float, currency: str = "INR") -> str:
    """Format amount as currency"""
    if currency == "INR":
        return f"₹{amount:,.2f}"
    elif currency == "USD":
        return f"${amount:,.2f}"
    elif currency == "EUR":
        return f"€{amount:,.2f}"
    else:
        return f"{amount:,.2f}"

def parse_date(date_string: str) -> datetime:
    """Parse date string in multiple formats"""
    formats = [
        "%Y-%m-%d",
        "%d/%m/%Y",
        "%m/%d/%Y",
        "%Y/%m/%d",
        "%d-%m-%Y"
    ]
    
    for fmt in formats:
        try:
            return datetime.strptime(date_string, fmt)
        except ValueError:
            continue
    
    raise ValueError(f"Unable to parse date: {date_string}")

def categorize_transaction(description: str) -> str:
    """Automatically categorize transaction based on description"""
    description_lower = description.lower()
    
    categories = {
        "food": ["restaurant", "cafe", "food", "pizza", "burger", "dinner", "lunch", "coffee", "starbucks"],
        "groceries": ["grocery", "supermarket", "vegetables", "fruits", "walmart", "target", "whole foods"],
        "transport": ["uber", "taxi", "fuel", "petrol", "diesel", "metro", "bus", "train", "gas"],
        "entertainment": ["netflix", "spotify", "movie", "cinema", "game", "playstation", "xbox"],
        "shopping": ["amazon", "flipkart", "macy", "zara", "h&m", "clothing", "shoes", "online"],
        "bills": ["electricity", "water", "gas", "internet", "phone", "mobile", "wifi"],
        "health": ["pharmacy", "doctor", "hospital", "clinic", "medicine", "gym", "fitness"],
        "education": ["course", "book", "tuition", "class", "training", "udemy", "coursera"],
        "rent": ["rent", "lease", "housing"],
        "investment": ["mutual fund", "stock", "investment", "sip", "nps"]
    }
    
    for category, keywords in categories.items():
        if any(keyword in description_lower for keyword in keywords):
            return category
    
    return "other"

def calculate_financial_health_score(spending: float, income: float, savings: float, goals_completed: int) -> float:
    """Calculate financial health score (0-100)"""
    score = 0
    
    # Savings rate (max 40 points)
    if income > 0:
        savings_rate = savings / income
        score += min(40, savings_rate * 100)
    
    # Expense to income ratio (max 30 points)
    if income > 0:
        expense_ratio = spending / income
        if expense_ratio <= 0.7:
            score += 30
        elif expense_ratio <= 0.8:
            score += 20
        elif expense_ratio <= 0.9:
            score += 10
        else:
            score += 5
    
    # Goals achievement (max 30 points)
    score += min(30, goals_completed * 10)
    
    return min(100, score)

def generate_spending_insight(transactions: List[Dict]) -> str:
    """Generate a simple spending insight"""
    if not transactions:
        return "Start adding transactions to get insights!"
    
    total = sum(t.get('amount', 0) for t in transactions)
    categories = {}
    
    for t in transactions:
        cat = t.get('category', 'other')
        categories[cat] = categories.get(cat, 0) + t.get('amount', 0)
    
    if categories:
        top_category = max(categories, key=categories.get)
        top_amount = categories[top_category]
        percentage = (top_amount / total) * 100 if total > 0 else 0
        
        return f"Your largest expense is {top_category} ({percentage:.0f}% of total). Consider reducing it by 10% to save {top_amount * 0.1:.2f}."
    
    return "No insights yet. Add more transactions."
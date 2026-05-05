import re
from typing import Tuple, Optional

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password: str) -> Tuple[bool, Optional[str]]:
    """Validate password strength"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r'\d', password):
        return False, "Password must contain at least one number"
    
    return True, None

def validate_amount(amount: float) -> Tuple[bool, Optional[str]]:
    """Validate transaction amount"""
    if amount <= 0:
        return False, "Amount must be greater than 0"
    
    if amount > 10000000:  # 1 crore limit
        return False, "Amount seems unrealistic (> 1 crore)"
    
    return True, None

def validate_goal_target(target: float, user_income: float) -> Tuple[bool, Optional[str]]:
    """Validate goal target amount"""
    if target <= 0:
        return False, "Goal target must be greater than 0"
    
    if target > user_income * 50:  # Can't be more than 50x monthly income
        return False, f"Goal seems too ambitious. Consider a target under {user_income * 50:.2f}"
    
    return True, None

def validate_date_range(start_date, end_date) -> Tuple[bool, Optional[str]]:
    """Validate date range"""
    if start_date and end_date and start_date > end_date:
        return False, "Start date must be before end date"
    
    return True, None
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, List

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    monthly_budget: float
    currency: str
    created_at: datetime
    is_active: bool
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Transaction schemas
class TransactionBase(BaseModel):
    amount: float = Field(gt=0)
    category: str
    description: Optional[str] = None
    transaction_type: str = "expense"
    date: Optional[datetime] = None

class TransactionCreate(TransactionBase):
    pass

class TransactionResponse(TransactionBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Goal schemas
class GoalBase(BaseModel):
    name: str
    target_amount: float = Field(gt=0)
    current_amount: float = Field(default=0, ge=0)
    deadline: datetime
    category: str
    priority: int = Field(ge=1, le=5)

class GoalCreate(GoalBase):
    pass

class GoalUpdate(BaseModel):
    current_amount: Optional[float] = None
    status: Optional[str] = None

class GoalResponse(GoalBase):
    id: int
    user_id: int
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Insight schemas
class InsightBase(BaseModel):
    message: str
    type: str
    priority: int = 1

class InsightResponse(InsightBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Agent schemas
class AgentChatRequest(BaseModel):
    message: str
    user_id: int

class AgentChatResponse(BaseModel):
    reply: str
    insights: Optional[List[str]] = []

# Memory schemas
class MemoryEntry(BaseModel):
    key: str
    value: str
    type: str

class MemoryResponse(BaseModel):
    memories: List[MemoryEntry]
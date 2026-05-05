import pytest
from unittest.mock import Mock, AsyncMock
from backend.app.core.agent import FinanceAgent
from backend.app.models import User

@pytest.fixture
def mock_db():
    return Mock()

@pytest.fixture
def mock_user():
    user = Mock(spec=User)
    user.id = 1
    user.username = "testuser"
    user.full_name = "Test User"
    user.monthly_budget = 50000
    user.currency = "INR"
    return user

@pytest.fixture
def finance_agent(mock_db, mock_user):
    return FinanceAgent(mock_db, mock_user)

@pytest.mark.asyncio
async def test_process_message(finance_agent):
    """Test agent processes message correctly"""
    message = "How can I save more money?"
    response = await finance_agent.process_message(message)
    
    assert "reply" in response
    assert "insights" in response
    assert isinstance(response["reply"], str)
    assert isinstance(response["insights"], list)

@pytest.mark.asyncio
async def test_get_user_context(finance_agent):
    """Test retrieving user context"""
    context = await finance_agent.get_user_context()
    
    assert "user_name" in context
    assert "monthly_budget" in context
    assert "currency" in context
    assert "memories" in context

def test_get_recent_financial_data(finance_agent):
    """Test getting recent financial data"""
    data = finance_agent.get_recent_financial_data()
    
    assert "total_expenses" in data
    assert "total_income" in data
    assert "net_savings" in data
    assert "transaction_count" in data

def test_analyze_spending_patterns(finance_agent):
    """Test spending pattern analysis"""
    analysis = finance_agent.analyze_spending_patterns(days=30)
    
    assert "total_expenses" in analysis or "error" in analysis

def test_suggest_budget_adjustments(finance_agent):
    """Test budget adjustment suggestions"""
    suggestions = finance_agent.suggest_budget_adjustments()
    
    assert isinstance(suggestions, list)
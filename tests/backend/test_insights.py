import pytest
from unittest.mock import Mock, AsyncMock
from backend.app.core.insight_generator import InsightGenerator
from backend.app.models import User, Transaction, Goal

@pytest.fixture
def mock_db():
    return Mock()

@pytest.fixture
def mock_user():
    user = Mock(spec=User)
    user.id = 1
    user.monthly_budget = 50000
    return user

@pytest.fixture
def insight_generator(mock_db, mock_user):
    return InsightGenerator(mock_db, mock_user)

@pytest.mark.asyncio
async def test_analyze_spending_patterns(insight_generator):
    """Test spending pattern analysis"""
    insights = await insight_generator.analyze_spending_patterns()
    
    assert isinstance(insights, list)
    for insight in insights:
        assert "message" in insight
        assert "type" in insight
        assert "priority" in insight

@pytest.mark.asyncio
async def test_analyze_goal_progress(insight_generator):
    """Test goal progress analysis"""
    insights = await insight_generator.analyze_goal_progress()
    
    assert isinstance(insights, list)

@pytest.mark.asyncio
async def test_check_budget_alerts(insight_generator):
    """Test budget alert generation"""
    alerts = await insight_generator.check_budget_alerts()
    
    assert isinstance(alerts, list)

def test_get_proactive_suggestions(insight_generator):
    """Test proactive suggestions"""
    suggestions = insight_generator.get_proactive_suggestions()
    
    assert isinstance(suggestions, list)
    for suggestion in suggestions:
        assert isinstance(suggestion, str)

@pytest.mark.asyncio
async def test_generate_all_insights(insight_generator):
    """Test generating all insights"""
    insights = await insight_generator.generate_all_insights()
    
    assert isinstance(insights, list)
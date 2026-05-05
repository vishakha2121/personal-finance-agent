import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.database import Base, get_db
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Create test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db()

client = TestClient(app)

def test_health_check():
    """Test health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_root_endpoint():
    """Test root endpoint"""
    response = client.get("/")
    assert response.status_code == 200
    assert "Personal Finance Agent API" in response.json()["message"]

def test_user_registration():
    """Test user registration"""
    user_data = {
        "email": "testapi@example.com",
        "username": "testapiuser",
        "password": "TestPass123!",
        "full_name": "Test API User"
    }
    
    response = client.post("/api/auth/register", json=user_data)
    
    assert response.status_code == 200
    assert response.json()["email"] == user_data["email"]
    assert response.json()["username"] == user_data["username"]

def test_user_login():
    """Test user login"""
    # First register
    user_data = {
        "email": "login@example.com",
        "username": "loginuser",
        "password": "LoginPass123!",
        "full_name": "Login User"
    }
    client.post("/api/auth/register", json=user_data)
    
    # Then login
    login_data = {
        "username": "loginuser",
        "password": "LoginPass123!"
    }
    
    response = client.post(
        "/api/auth/login",
        data=login_data
    )
    
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"

def test_protected_route_without_token():
    """Test protected route without authentication"""
    response = client.get("/api/transactions/")
    assert response.status_code == 401

def test_create_transaction_with_auth():
    """Test creating transaction with authentication"""
    # First get token
    user_data = {
        "email": "trans@example.com",
        "username": "transuser",
        "password": "TransPass123!",
        "full_name": "Transaction User"
    }
    client.post("/api/auth/register", json=user_data)
    
    login_response = client.post(
        "/api/auth/login",
        data={"username": "transuser", "password": "TransPass123!"}
    )
    token = login_response.json()["access_token"]
    
    # Create transaction
    transaction_data = {
        "amount": 1500,
        "category": "food",
        "description": "Lunch",
        "transaction_type": "expense"
    }
    
    response = client.post(
        "/api/transactions/",
        json=transaction_data,
        headers={"Authorization": f"Bearer {token}"}
    )
    
    assert response.status_code == 200
    assert response.json()["amount"] == transaction_data["amount"]
    assert response.json()["category"] == transaction_data["category"]
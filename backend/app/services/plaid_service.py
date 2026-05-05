"""
Mock Plaid Service for practice (no actual bank integration)
This simulates bank data fetching for demonstration purposes
"""
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any

class PlaidService:
    """Mock Plaid service for practice - no real bank API calls"""
    
    def __init__(self):
        self.categories = [
            "food", "groceries", "transport", "entertainment", 
            "shopping", "bills", "health", "education"
        ]
    
    async def create_link_token(self, user_id: int) -> Dict[str, str]:
        """Create a mock link token for Plaid integration"""
        return {
            "link_token": f"mock_link_token_{user_id}_{datetime.utcnow().timestamp()}",
            "expiration": (datetime.utcnow() + timedelta(minutes=30)).isoformat()
        }
    
    async def exchange_public_token(self, public_token: str) -> Dict[str, str]:
        """Exchange public token for access token (mock)"""
        return {
            "access_token": f"mock_access_token_{public_token[:10]}",
            "item_id": f"mock_item_{random.randint(1000, 9999)}"
        }
    
    async def get_transactions(self, access_token: str, days_back: int = 30) -> List[Dict[str, Any]]:
        """Get mock transactions for the last N days"""
        transactions = []
        start_date = datetime.utcnow() - timedelta(days=days_back)
        
        for i in range(random.randint(5, 20)):
            transaction_date = start_date + timedelta(days=random.randint(0, days_back))
            amount = round(random.uniform(100, 5000), 2)
            category = random.choice(self.categories)
            
            transactions.append({
                "transaction_id": f"mock_tx_{i}_{random.randint(1000, 9999)}",
                "amount": amount,
                "date": transaction_date.isoformat(),
                "name": f"Mock {category.capitalize()} Purchase {i+1}",
                "category": [category],
                "pending": False,
                "merchant_name": f"Mock Merchant {random.randint(1, 10)}"
            })
        
        return transactions
    
    async def get_accounts(self, access_token: str) -> List[Dict[str, Any]]:
        """Get mock bank accounts"""
        return [
            {
                "account_id": "mock_acc_1",
                "name": "Checking Account",
                "mask": "1234",
                "type": "depository",
                "subtype": "checking",
                "balances": {
                    "available": round(random.uniform(10000, 50000), 2),
                    "current": round(random.uniform(10000, 50000), 2),
                    "iso_currency_code": "INR"
                }
            },
            {
                "account_id": "mock_acc_2",
                "name": "Savings Account",
                "mask": "5678",
                "type": "depository",
                "subtype": "savings",
                "balances": {
                    "available": round(random.uniform(50000, 200000), 2),
                    "current": round(random.uniform(50000, 200000), 2),
                    "iso_currency_code": "INR"
                }
            }
        ]
    
    async def sync_transactions_to_db(self, access_token: str, db_session, user_id: int):
        """Sync mock transactions to database"""
        transactions = await self.get_transactions(access_token)
        
        from .. import models
        
        synced_count = 0
        for tx in transactions:
            # Check if transaction already exists
            existing = db_session.query(models.Transaction).filter(
                models.Transaction.user_id == user_id,
                models.Transaction.description == tx['name'],
                models.Transaction.date == datetime.fromisoformat(tx['date'])
            ).first()
            
            if not existing:
                new_transaction = models.Transaction(
                    user_id=user_id,
                    amount=tx['amount'],
                    category=tx['category'][0],
                    description=tx['name'],
                    transaction_type="expense",
                    date=datetime.fromisoformat(tx['date'])
                )
                db_session.add(new_transaction)
                synced_count += 1
        
        db_session.commit()
        return {"synced": synced_count, "total": len(transactions)}
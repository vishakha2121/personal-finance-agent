from typing import List, Dict, Any
from datetime import datetime

class NotificationService:
    """Simple notification service for alerts and insights"""
    
    def __init__(self):
        self.notifications = []
    
    def add_notification(self, user_id: int, title: str, message: str, priority: str = "medium"):
        """Add a notification for a user"""
        notification = {
            "id": len(self.notifications) + 1,
            "user_id": user_id,
            "title": title,
            "message": message,
            "priority": priority,  # low, medium, high
            "created_at": datetime.utcnow().isoformat(),
            "is_read": False
        }
        self.notifications.append(notification)
        return notification
    
    def get_user_notifications(self, user_id: int, unread_only: bool = False) -> List[Dict]:
        """Get notifications for a user"""
        user_notifications = [n for n in self.notifications if n["user_id"] == user_id]
        
        if unread_only:
            user_notifications = [n for n in user_notifications if not n["is_read"]]
        
        return sorted(user_notifications, key=lambda x: x["created_at"], reverse=True)
    
    def mark_as_read(self, notification_id: int):
        """Mark notification as read"""
        for n in self.notifications:
            if n["id"] == notification_id:
                n["is_read"] = True
                return True
        return False
    
    def clear_all(self, user_id: int):
        """Clear all notifications for a user"""
        self.notifications = [n for n in self.notifications if n["user_id"] != user_id]
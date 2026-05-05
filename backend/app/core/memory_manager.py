import json
import os
from typing import List, Dict, Any, Optional
from datetime import datetime

class MemoryManager:
    """Local memory manager using Mem0-like interface with SQLite fallback"""
    
    def __init__(self, storage_path: str = "memory_data"):
        self.storage_path = storage_path
        os.makedirs(storage_path, exist_ok=True)
    
    async def add_memory(self, user_id: str, content: str, metadata: Optional[Dict] = None):
        """Add memory for a user"""
        memory_file = os.path.join(self.storage_path, f"{user_id}_memories.json")
        
        # Load existing memories
        memories = []
        if os.path.exists(memory_file):
            with open(memory_file, 'r') as f:
                memories = json.load(f)
        
        # Add new memory
        memory_entry = {
            "id": str(len(memories) + 1),
            "content": content,
            "metadata": metadata or {},
            "timestamp": datetime.utcnow().isoformat()
        }
        memories.append(memory_entry)
        
        # Save back
        with open(memory_file, 'w') as f:
            json.dump(memories, f, indent=2)
        
        return memory_entry
    
    async def get_all_memories(self, user_id: str) -> List[str]:
        """Get all memories for a user as strings"""
        memory_file = os.path.join(self.storage_path, f"{user_id}_memories.json")
        
        if not os.path.exists(memory_file):
            return []
        
        with open(memory_file, 'r') as f:
            memories = json.load(f)
        
        return [m["content"] for m in memories]
    
    async def search_memories(self, user_id: str, query: str, limit: int = 5) -> List[Dict]:
        """Simple search for relevant memories"""
        all_memories = await self.get_all_memories(user_id)
        
        # Simple keyword matching (in production, use embeddings)
        keywords = query.lower().split()
        relevant = []
        
        for memory in all_memories:
            memory_lower = memory.lower()
            score = sum(1 for kw in keywords if kw in memory_lower)
            if score > 0:
                relevant.append({"content": memory, "score": score})
        
        relevant.sort(key=lambda x: x["score"], reverse=True)
        return relevant[:limit]
    
    async def delete_memory(self, user_id: str, memory_id: str):
        """Delete specific memory"""
        memory_file = os.path.join(self.storage_path, f"{user_id}_memories.json")
        
        if not os.path.exists(memory_file):
            return
        
        with open(memory_file, 'r') as f:
            memories = json.load(f)
        
        memories = [m for m in memories if m["id"] != memory_id]
        
        with open(memory_file, 'w') as f:
            json.dump(memories, f, indent=2)
    
    async def clear_all_memories(self, user_id: str):
        """Clear all memories for a user"""
        memory_file = os.path.join(self.storage_path, f"{user_id}_memories.json")
        if os.path.exists(memory_file):
            os.remove(memory_file)
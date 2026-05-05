import pytest
import json
import os
from backend.app.core.memory_manager import MemoryManager

@pytest.fixture
def memory_manager(tmp_path):
    """Create memory manager with temporary storage"""
    return MemoryManager(storage_path=str(tmp_path))

@pytest.mark.asyncio
async def test_add_memory(memory_manager):
    """Test adding memory"""
    result = await memory_manager.add_memory(
        user_id="1",
        content="User prefers to save 20% of income",
        metadata={"type": "preference"}
    )
    
    assert result is not None
    assert "id" in result
    assert result["content"] == "User prefers to save 20% of income"

@pytest.mark.asyncio
async def test_get_all_memories(memory_manager):
    """Test retrieving all memories"""
    await memory_manager.add_memory("1", "Memory 1", {})
    await memory_manager.add_memory("1", "Memory 2", {})
    
    memories = await memory_manager.get_all_memories("1")
    
    assert len(memories) == 2
    assert "Memory 1" in memories
    assert "Memory 2" in memories

@pytest.mark.asyncio
async def test_search_memories(memory_manager):
    """Test searching memories"""
    await memory_manager.add_memory("1", "User likes coffee", {})
    await memory_manager.add_memory("1", "User hates tea", {})
    await memory_manager.add_memory("1", "Monthly budget is 50000", {})
    
    results = await memory_manager.search_memories("1", "coffee")
    
    assert len(results) > 0
    assert "coffee" in results[0]["content"].lower()

@pytest.mark.asyncio
async def test_delete_memory(memory_manager):
    """Test deleting memory"""
    result = await memory_manager.add_memory("1", "Temporary memory", {})
    memory_id = result["id"]
    
    await memory_manager.delete_memory("1", memory_id)
    memories = await memory_manager.get_all_memories("1")
    
    assert len(memories) == 0

@pytest.mark.asyncio
async def test_clear_all_memories(memory_manager):
    """Test clearing all memories for a user"""
    await memory_manager.add_memory("1", "Memory 1", {})
    await memory_manager.add_memory("1", "Memory 2", {})
    await memory_manager.add_memory("2", "Other user memory", {})
    
    await memory_manager.clear_all_memories("1")
    
    memories_user1 = await memory_manager.get_all_memories("1")
    memories_user2 = await memory_manager.get_all_memories("2")
    
    assert len(memories_user1) == 0
    assert len(memories_user2) == 1
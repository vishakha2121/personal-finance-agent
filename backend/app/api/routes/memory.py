from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...database import get_db
from ... import models, schemas
from ..dependencies import get_current_active_user
from ...core.memory_manager import MemoryManager

router = APIRouter()

@router.get("/", response_model=schemas.MemoryResponse)
def get_user_memories(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    memories = db.query(models.UserMemory).filter(
        models.UserMemory.user_id == current_user.id
    ).all()
    
    return schemas.MemoryResponse(
        memories=[
            schemas.MemoryEntry(
                key=m.memory_key,
                value=m.memory_value,
                type=m.memory_type
            )
            for m in memories
        ]
    )

@router.post("/")
def add_memory(
    memory: schemas.MemoryEntry,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    db_memory = models.UserMemory(
        user_id=current_user.id,
        memory_key=memory.key,
        memory_value=memory.value,
        memory_type=memory.type
    )
    db.add(db_memory)
    db.commit()
    return {"message": "Memory added successfully"}

@router.delete("/{memory_key}")
def delete_memory(
    memory_key: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    memory = db.query(models.UserMemory).filter(
        models.UserMemory.user_id == current_user.id,
        models.UserMemory.memory_key == memory_key
    ).first()
    
    if not memory:
        raise HTTPException(status_code=404, detail="Memory not found")
    
    db.delete(memory)
    db.commit()
    return {"message": "Memory deleted successfully"}

@router.post("/sync/mem0")
async def sync_with_mem0(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_active_user)
):
    memory_manager = MemoryManager()
    
    # Get all user memories
    user_memories = db.query(models.UserMemory).filter(
        models.UserMemory.user_id == current_user.id
    ).all()
    
    # Sync to Mem0
    for mem in user_memories:
        await memory_manager.add_memory(
            user_id=str(current_user.id),
            content=f"{mem.memory_key}: {mem.memory_value}",
            metadata={"type": mem.memory_type}
        )
    
    return {"message": f"Synced {len(user_memories)} memories to Mem0"}
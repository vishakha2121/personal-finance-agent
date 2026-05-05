import React, { useState, useEffect } from 'react';
import { useMemory } from '../../hooks/useMemory';
import Button from '../Common/Button';
import { FiTrash2, FiPlus, FiDatabase } from 'react-icons/fi';
import { showSuccess } from '../Common/Toast';

const MemorySettings = () => {
  const { memories, loading, loadMemories, addMemory, deleteMemory, clearAllMemories } = useMemory();
  const [newMemory, setNewMemory] = useState({ key: '', value: '', type: 'preference' });

  useEffect(() => {
    loadMemories();
  }, []);

  const handleAddMemory = async () => {
    if (!newMemory.key || !newMemory.value) return;
    
    await addMemory(newMemory);
    setNewMemory({ key: '', value: '', type: 'preference' });
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure? This will delete all stored memories.')) {
      await clearAllMemories();
      showSuccess('All memories cleared');
    }
  };

  const getMemoryTypeColor = (type) => {
    switch(type) {
      case 'preference': return 'bg-blue-100 text-blue-800';
      case 'habit': return 'bg-green-100 text-green-800';
      case 'fact': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium text-gray-900 flex items-center gap-2">
          <FiDatabase className="w-4 h-4" />
          Your Memories
        </h3>
        <Button variant="danger" size="sm" onClick={handleClearAll}>
          <FiTrash2 className="w-3 h-3" />
          Clear All
        </Button>
      </div>

      {/* Add Memory Form */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600 mb-3">
          Teach the AI about your preferences:
        </p>
        <div className="flex gap-2 flex-wrap">
          <input
            type="text"
            placeholder="Key (e.g., saving_goal)"
            value={newMemory.key}
            onChange={(e) => setNewMemory({ ...newMemory, key: e.target.value })}
            className="flex-1 px-3 py-1 border rounded text-sm"
          />
          <input
            type="text"
            placeholder="Value (e.g., I want to save 30%)"
            value={newMemory.value}
            onChange={(e) => setNewMemory({ ...newMemory, value: e.target.value })}
            className="flex-2 px-3 py-1 border rounded text-sm"
          />
          <select
            value={newMemory.type}
            onChange={(e) => setNewMemory({ ...newMemory, type: e.target.value })}
            className="px-3 py-1 border rounded text-sm"
          >
            <option value="preference">Preference</option>
            <option value="habit">Habit</option>
            <option value="fact">Fact</option>
          </select>
          <Button size="sm" onClick={handleAddMemory}>
            <FiPlus className="w-3 h-3" />
            Add
          </Button>
        </div>
      </div>

      {/* Memories List */}
      {loading ? (
        <div className="text-center py-4">Loading memories...</div>
      ) : memories.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No memories yet. Add some preferences to personalize your AI experience!
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {memories.map((memory) => (
            <div
              key={memory.id}
              className="flex justify-between items-start p-3 bg-white border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getMemoryTypeColor(memory.memory_type)}`}>
                    {memory.memory_type}
                  </span>
                  <span className="text-xs text-gray-500">
                    Added: {new Date(memory.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900">{memory.memory_key}</p>
                <p className="text-sm text-gray-600">{memory.memory_value}</p>
              </div>
              <button
                onClick={() => deleteMemory(memory.id)}
                className="text-gray-400 hover:text-danger transition-colors"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="bg-primary-50 p-3 rounded-lg">
        <p className="text-xs text-primary-800">
          🤖 How memory works: The AI agent uses these memories to provide personalized recommendations.
          For example, if you add "I want to save for a house", the AI will tailor its advice accordingly.
        </p>
      </div>
    </div>
  );
};

export default MemorySettings;
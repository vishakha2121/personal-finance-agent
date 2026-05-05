import React, { useState, useRef, useEffect } from 'react';
import { agentService } from '../../services/agentService';
import { useAuth } from '../../context/AuthContext';
import Button from '../Common/Button';
import Input from '../Common/Input';
import { FiSend, FiUser, FiCpu, FiThumbsUp, FiThumbsDown } from 'react-icons/fi';

const ChatBot = () => {
  const [messages, setMessages] = useState([
    { 
      type: 'agent', 
      content: 'Hello! I\'m your personal finance AI agent. I remember our conversations and can help with:\n\n• Tracking your spending patterns\n• Setting and achieving financial goals\n• Providing personalized saving tips\n• Answering finance questions\n\nHow can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { 
      type: 'user', 
      content: input,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await agentService.chat(input, user.id);
      const agentMessage = { 
        type: 'agent', 
        content: response.reply,
        timestamp: new Date(),
        insights: response.insights
      };
      setMessages(prev => [...prev, agentMessage]);

      if (response.insights && response.insights.length > 0) {
        response.insights.forEach(insight => {
          setMessages(prev => [...prev, { 
            type: 'insight', 
            content: `💡 ${insight}`,
            timestamp: new Date()
          }]);
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        type: 'agent', 
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    "How can I save more money?",
    "Analyze my spending patterns",
    "Give me budget tips",
    "How am I doing on my goals?"
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 p-4 bg-gray-50 rounded-lg">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.type === 'user'
                  ? 'bg-primary-600 text-white'
                  : message.type === 'insight'
                  ? 'bg-yellow-100 text-yellow-800 border-l-4 border-yellow-500'
                  : 'bg-white text-gray-900 shadow-sm border border-gray-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {message.type === 'user' ? (
                  <FiUser className="w-4 h-4" />
                ) : (
                  <FiCpu className="w-4 h-4" />
                )}
                <span className="text-xs font-medium">
                  {message.type === 'user' ? 'You' : message.type === 'insight' ? 'Insight' : 'AI Agent'}
                </span>
                <span className="text-xs opacity-70">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => setInput(q)}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me about your finances..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows="2"
            disabled={loading}
          />
          <Button onClick={handleSend} disabled={loading || !input.trim()}>
            <FiSend className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          I remember our conversations and learn from your preferences!
        </p>
      </div>
    </div>
  );
};

export default ChatBot;
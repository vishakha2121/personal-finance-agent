import React, { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import Card from '../components/Common/Card';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import { agentService } from '../services/agentService';
import { useAuth } from '../context/AuthContext';
import { FiSend, FiUser, FiCpu } from 'react-icons/fi';

const AgentChatPage = () => {
  const [messages, setMessages] = useState([
    { type: 'agent', content: 'Hello! I\'m your personal finance AI agent. How can I help you today?' }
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

    const userMessage = { type: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await agentService.chat(input, user.id);
      const agentMessage = { type: 'agent', content: response.reply };
      setMessages(prev => [...prev, agentMessage]);

      if (response.insights && response.insights.length > 0) {
        response.insights.forEach(insight => {
          setMessages(prev => [...prev, { type: 'insight', content: insight }]);
        });
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { type: 'agent', content: 'Sorry, I encountered an error. Please try again.' }]);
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

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Finance Agent</h1>
          <p className="text-gray-600">Chat with your personal AI assistant that remembers your preferences</p>
        </div>

        <Card className="h-[calc(100vh-200px)] flex flex-col">
          <div className="flex-1 overflow-y-auto mb-4 space-y-4 p-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    message.type === 'user'
                      ? 'bg-primary-600 text-white'
                      : message.type === 'insight'
                      ? 'bg-yellow-100 text-yellow-800 border-l-4 border-yellow-500'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {message.type === 'user' ? <FiUser className="w-4 h-4" /> : <FiCpu className="w-4 h-4" />}
                    <span className="text-xs font-medium">
                      {message.type === 'user' ? 'You' : message.type === 'insight' ? '💡 Insight' : 'AI Agent'}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <div className="animate-pulse">🤖</div>
                    <p className="text-sm text-gray-600">Thinking...</p>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about your finances, spending patterns, or saving tips..."
                className="flex-1"
                disabled={loading}
              />
              <Button onClick={handleSend} disabled={loading || !input.trim()}>
                <FiSend className="w-4 h-4" />
                Send
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default AgentChatPage;
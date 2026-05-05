import { useState } from 'react';
import { agentService } from '../services/agentService';
import { showError } from '../components/Common/Toast';

export const useAgent = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  const sendMessage = async (message, userId) => {
    setLoading(true);
    try {
      const response = await agentService.chat(message, userId);
      const newMessage = {
        userMessage: message,
        agentReply: response.reply,
        insights: response.insights,
        timestamp: new Date()
      };
      setChatHistory(prev => [...prev, newMessage]);
      return response;
    } catch (error) {
      console.error('Failed to send message:', error);
      showError('Failed to get response from AI');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const analyzeSpending = async (days = 30) => {
    try {
      const data = await agentService.analyzeSpending(days);
      setAnalysis(data);
      return data;
    } catch (error) {
      console.error('Failed to analyze spending:', error);
      showError('Failed to analyze spending');
      return null;
    }
  };

  const getBudgetSuggestions = async () => {
    try {
      const data = await agentService.suggestBudget();
      setSuggestions(data);
      return data;
    } catch (error) {
      console.error('Failed to get suggestions:', error);
      showError('Failed to get budget suggestions');
      return [];
    }
  };

  const clearHistory = () => {
    setChatHistory([]);
  };

  return {
    chatHistory,
    loading,
    analysis,
    suggestions,
    sendMessage,
    analyzeSpending,
    getBudgetSuggestions,
    clearHistory
  };
};
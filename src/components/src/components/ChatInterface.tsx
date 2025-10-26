import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { sendChatMessage, generateQuickPrompts, ChatMessage } from '../services/openai';
import { Project, Event } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface ChatInterfaceProps {
  projects: Project[];
  events: Event[];
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ projects, events }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const quickPrompts = generateQuickPrompts({
    projects,
    events,
    userInterests: user?.interests,
    userName: user?.name,
  });

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || input.trim();
    if (!textToSend || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: textToSend,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await sendChatMessage(
        [...messages, userMessage],
        {
          projects,
          events,
          userInterests: user?.interests,
          userName: user?.name,
        }
      );

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    handleSendMessage(prompt);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div 
        className="bg-gradient-to-r from-[#00F0FF] to-[#06FFA5] border-4 border-black p-4 mb-4"
        style={{ boxShadow: '4px 4px 0 black' }}
      >
        <div className="flex items-center gap-2">
          <Sparkles size={24} className="text-black" />
          <div>
            <h3 className="font-bold text-lg text-black">AI Assistant</h3>
            <p className="text-xs text-black/80">Ask me anything about events & projects!</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.length === 0 && (
          <div className="text-center">
            <Sparkles size={48} className="mx-auto mb-4 text-[#00F0FF]" />
            <p className="text-gray-600 mb-4 text-sm">
              Hi{user?.name ? ` ${user.name}` : ''}! 👋 I'm here to help you discover amazing community projects and events.
            </p>
            <div className="space-y-2">
              <p className="text-sm font-bold text-black">Try asking:</p>
              {quickPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickPrompt(prompt)}
                  className="block w-full text-left px-4 py-2 bg-gray-50 border-2 border-black hover:bg-[#00F0FF] hover:shadow-[4px_4px_0_black] transition-all duration-200 text-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 border-2 border-black ${
                message.role === 'user'
                  ? 'bg-[#00F0FF] shadow-[4px_4px_0_black]'
                  : 'bg-white shadow-[4px_4px_0_black]'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-3 border-2 border-black shadow-[4px_4px_0_black]">
              <Loader2 size={20} className="animate-spin text-[#00F0FF]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t-4 border-black pt-4 bg-white">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            disabled={isLoading}
            className="flex-1 px-4 py-2 border-2 border-black focus:outline-none focus:ring-2 focus:ring-[#00F0FF] disabled:opacity-50"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || isLoading}
            className="bg-[#00F0FF] text-black px-4 py-2 border-2 border-black hover:shadow-[4px_4px_0_black] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

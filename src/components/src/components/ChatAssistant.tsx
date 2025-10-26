import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Event, INTEREST_CATEGORIES } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatAssistantProps {
  events: Event[];
  onOpenEvent: (event: Event) => void;
  onShowOnMap: (lat: number, lng: number, name?: string, color?: string) => void;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ 
  events, 
  onOpenEvent,
  onShowOnMap 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: user 
          ? `Hi ${user.name}! 👋 I'm your AI assistant. I can help you:\n\n• Find events based on your interests\n• Get recommendations for upcoming activities\n• Answer questions about events\n• Show you events on the map\n\nWhat would you like to know?`
          : `Hi there! 👋 I'm your AI assistant. I can help you discover events and answer your questions. Please login to get personalized recommendations!`,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, user]);

  const getAIResponse = async (userMessage: string): Promise<string> => {
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    const messageLower = userMessage.toLowerCase();

    // Event recommendations based on interests
    if (messageLower.includes('recommend') || messageLower.includes('suggest') || messageLower.includes('find')) {
      if (!user) {
        return "I'd love to give you personalized recommendations! Please login first so I can understand your interests better. 🔐";
      }

      if (!user.interests || user.interests.length === 0) {
        return "I notice you haven't set your interests yet! Update your profile to get personalized recommendations. You can do this from the Profile button in the sidebar. ✨";
      }

      // Find events matching user interests
      const matchingEvents = events.filter(event => {
        const eventCategoryLower = event.category.toLowerCase();
        return user.interests?.some(interest => {
          const category = INTEREST_CATEGORIES.find(c => c.id === interest);
          return category && eventCategoryLower.includes(category.name.toLowerCase());
        });
      }).slice(0, 5);

      if (matchingEvents.length === 0) {
        return "I couldn't find any events matching your interests right now. Try checking the Events tab or creating your own event! 🎯";
      }

      let response = `Based on your interests (${user.interests.map(id => INTEREST_CATEGORIES.find(c => c.id === id)?.name).filter(Boolean).join(', ')}), here are some events you might like:\n\n`;
      
      matchingEvents.forEach((event, index) => {
        const startDate = new Date(event.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        response += `${index + 1}. **${event.name}** ${event.icon}\n   📅 ${startDate} • ${event.attendeeCount} attendees\n   ${event.description}\n\n`;
      });

      response += "Would you like to see any of these on the map? Just let me know! 🗺️";
      return response;
    }

    // Upcoming events
    if (messageLower.includes('upcoming') || messageLower.includes('soon') || messageLower.includes('this week')) {
      const now = new Date();
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      
      const upcomingEvents = events
        .filter(event => {
          const eventDate = new Date(event.startDate);
          return eventDate >= now && eventDate <= nextWeek;
        })
        .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
        .slice(0, 5);

      if (upcomingEvents.length === 0) {
        return "No events are scheduled for the next week. Check back later or create your own event! 📅";
      }

      let response = "Here are the upcoming events in the next 7 days:\n\n";
      upcomingEvents.forEach((event, index) => {
        const startDate = new Date(event.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        response += `${index + 1}. **${event.name}** ${event.icon}\n   📅 ${startDate}\n   ${event.description}\n\n`;
      });

      return response;
    }

    // Popular events
    if (messageLower.includes('popular') || messageLower.includes('trending') || messageLower.includes('most attended')) {
      const popularEvents = [...events]
        .sort((a, b) => b.attendeeCount - a.attendeeCount)
        .slice(0, 5);

      if (popularEvents.length === 0) {
        return "No events available right now. Be the first to create one! 🎉";
      }

      let response = "Here are the most popular events:\n\n";
      popularEvents.forEach((event, index) => {
        response += `${index + 1}. **${event.name}** ${event.icon}\n   👥 ${event.attendeeCount} attendees\n   ${event.description}\n\n`;
      });

      return response;
    }

    // Event categories
    if (messageLower.includes('categories') || messageLower.includes('types') || messageLower.includes('what kind')) {
      let response = "We have events in these categories:\n\n";
      INTEREST_CATEGORIES.forEach(cat => {
        const count = events.filter(e => e.category.toLowerCase().includes(cat.name.toLowerCase())).length;
        response += `${cat.icon} **${cat.name}** (${count} events)\n`;
      });
      response += "\nWhich category interests you? 🎯";
      return response;
    }

    // Specific category search
    const categoryMatch = INTEREST_CATEGORIES.find(cat => 
      messageLower.includes(cat.name.toLowerCase()) || messageLower.includes(cat.id)
    );

    if (categoryMatch) {
      const categoryEvents = events
        .filter(e => e.category.toLowerCase().includes(categoryMatch.name.toLowerCase()))
        .slice(0, 5);

      if (categoryEvents.length === 0) {
        return `No ${categoryMatch.name} events available right now. Would you like to create one? 🎨`;
      }

      let response = `Here are ${categoryMatch.name} events ${categoryMatch.icon}:\n\n`;
      categoryEvents.forEach((event, index) => {
        const startDate = new Date(event.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        response += `${index + 1}. **${event.name}**\n   📅 ${startDate} • ${event.attendeeCount} attendees\n   ${event.description}\n\n`;
      });

      return response;
    }

    // Help with creating events
    if (messageLower.includes('create') || messageLower.includes('start') || messageLower.includes('organize')) {
      return "Creating an event is easy! 🎉\n\n1. Go to the 'Add' tab in the sidebar\n2. Drag the 'New Event' card to the map or click 'Create Event'\n3. Fill in the details (name, category, date, etc.)\n4. Invite people and start organizing!\n\nNeed help with anything specific?";
    }

    // Help with joining events
    if (messageLower.includes('join') || messageLower.includes('attend') || messageLower.includes('sign up')) {
      return "To join an event:\n\n1. Browse events in the 'Events' or 'For You' tab\n2. Click 'Details' on any event card\n3. Click the 'Join Event' button\n4. You'll see it on your map and get updates!\n\nWant me to recommend some events to join? 🎯";
    }

    // Map help
    if (messageLower.includes('map') || messageLower.includes('location') || messageLower.includes('where')) {
      return "The map shows all events you've joined! 🗺️\n\n• Click any marker to see event details\n• Your location is shown with a blue marker\n• Events you haven't joined won't clutter the map\n\nWant to see a specific event on the map? Just tell me which one!";
    }

    // General help
    if (messageLower.includes('help') || messageLower.includes('how') || messageLower.includes('what can you')) {
      return "I can help you with:\n\n🎯 **Event Discovery**\n• Find events based on your interests\n• Show upcoming events\n• Recommend popular events\n\n📅 **Event Management**\n• Help create new events\n• Join existing events\n• Navigate the map\n\n💬 **Questions**\n• Event categories\n• How to use features\n• General assistance\n\nWhat would you like to know?";
    }

    // Default response
    return "I'm here to help you discover and manage events! You can ask me to:\n\n• Recommend events based on your interests\n• Show upcoming events\n• Find popular events\n• Help with creating or joining events\n• Explain how to use features\n\nWhat would you like to know? 😊";
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await getAIResponse(userMessage.content);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry, I encountered an error. Please try again! 😅",
        timestamp: new Date()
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

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-[#9D4EDD] text-white border-4 border-black p-4 hover:bg-[#8B3FCC] transition-all z-[1000] group"
          style={{ boxShadow: '6px 6px 0 black' }}
          title="Open AI Assistant"
        >
          <div className="relative">
            <MessageCircle size={28} className="group-hover:scale-110 transition-transform" />
            <Sparkles 
              size={16} 
              className="absolute -top-1 -right-1 text-[#FFD700] animate-pulse" 
            />
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div 
          className="fixed bottom-6 right-6 w-96 h-[600px] bg-white border-4 border-black flex flex-col z-[1000]"
          style={{ boxShadow: '8px 8px 0 black' }}
        >
          {/* Header */}
          <div className="bg-[#9D4EDD] text-white p-4 border-b-4 border-black flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={20} />
              <h3 className="font-bold uppercase">AI Assistant</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-[#8B3FCC] p-1 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 border-2 border-black ${
                    message.role === 'user'
                      ? 'bg-[#00F0FF]'
                      : 'bg-white'
                  }`}
                  style={{ boxShadow: '3px 3px 0 black' }}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {message.content.split('**').map((part, i) => 
                      i % 2 === 0 ? part : <strong key={i}>{part}</strong>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {message.timestamp.toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div
                  className="bg-white p-3 border-2 border-black flex items-center gap-2"
                  style={{ boxShadow: '3px 3px 0 black' }}
                >
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t-4 border-black bg-gray-50">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything..."
                disabled={isLoading}
                className="flex-1 px-3 py-2 border-2 border-black focus:outline-none focus:ring-2 focus:ring-[#9D4EDD] disabled:opacity-50"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className="bg-[#9D4EDD] text-white border-2 border-black px-4 py-2 hover:bg-[#8B3FCC] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ boxShadow: '3px 3px 0 black' }}
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Press Enter to send • Shift+Enter for new line
            </p>
          </div>
        </div>
      )}
    </>
  );
};

import React from 'react';
import { AlertTriangle, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface MapActionButtonsProps {
  onCreateAlert: () => void;
  onOpenChat: () => void;
}

export const MapActionButtons: React.FC<MapActionButtonsProps> = ({
  onCreateAlert,
  onOpenChat
}) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="absolute bottom-24 right-6 z-[1000] flex flex-col gap-3">
      {/* Alert Button */}
      {isAuthenticated && (
        <button
          onClick={onCreateAlert}
          className="bg-[#FF6B35] text-white border-4 border-black px-4 py-3 font-bold uppercase text-sm hover:bg-[#E55A2B] transition-colors flex items-center gap-2 group"
          style={{ boxShadow: '6px 6px 0 black' }}
          title="Create Alert"
        >
          <AlertTriangle 
            size={20} 
            className="group-hover:scale-110 transition-transform" 
          />
          <span>Alert</span>
        </button>
      )}

      {/* Chat Assistant Button */}
      <button
        onClick={onOpenChat}
        className="bg-gradient-to-r from-[#00F0FF] to-[#06FFA5] text-black border-4 border-black px-4 py-3 font-bold uppercase text-sm hover:opacity-90 transition-colors flex items-center gap-2 group"
        style={{ boxShadow: '6px 6px 0 black' }}
        title="AI Assistant"
      >
        <MessageCircle 
          size={20} 
          className="group-hover:scale-110 transition-transform" 
        />
        <span>Chat</span>
      </button>
    </div>
  );
};

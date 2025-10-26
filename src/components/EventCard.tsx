import React from 'react';
import { Event } from '../types';
import { Users, Calendar, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface EventCardProps {
  event: Event;
  onDelete: (id: string) => void;
  onOpen: (event: Event) => void;
  onShowOnMap: (lat: number, lng: number, name?: string, color?: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onDelete, onOpen, onShowOnMap }) => {
  const { user } = useAuth();

  // Check if user is an admin/creator of this event
  const isAdmin = user && event.attendees?.some(a => 
    a.userId === user.id && (a.role === 'admin' || a.role === 'creator')
  );

  // Check if user is an attendee of this event
  const isAttendee = user && event.attendees?.some(a => a.userId === user.id) || false;

  // Check if there are pending signup requests
  const hasPendingRequests = isAdmin && event.signupRequests && event.signupRequests.length > 0;

  // Format date range
  const formatDateRange = () => {
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);
    
    const startStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    if (startStr === endStr) {
      return `${startStr} ${start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    return `${startStr} - ${endStr}`;
  };

  return (
    <div 
      className="bg-white border-4 border-black p-4 mb-4"
      style={{ boxShadow: '6px 6px 0 black' }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div 
            className="text-3xl w-14 h-14 flex items-center justify-center border-3 border-black"
            style={{ 
              backgroundColor: event.color,
              boxShadow: '4px 4px 0 black'
            }}
          >
            {event.icon || event.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg uppercase">{event.name}</h3>
              {event.isPrivate && <span className="text-lg">🔒</span>}
            </div>
            <span 
              className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1"
              style={{ backgroundColor: event.color }}
            >
              {event.category}
            </span>
            {event.isPrivate && (
              <span className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1 ml-2 bg-[#FFD700]">
                PRIVATE
              </span>
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(event.id);
          }}
          className="text-2xl font-bold hover:bg-red-500 hover:text-white border-3 border-black px-3 py-1 transition-colors"
          style={{ boxShadow: '3px 3px 0 black' }}
        >
          ×
        </button>
      </div>

      <p className="text-sm mb-3 border-l-4 border-black pl-3">
        {event.description}
      </p>

      {event.createdByName && (
        <div className="text-xs mb-2 flex items-center gap-1 text-gray-600">
          <UserIcon size={12} />
          <span>Created by <span className="font-bold">{event.createdByName}</span></span>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm mb-2 flex-wrap">
        <div className="flex items-center gap-1">
          <Calendar size={16} />
          <span className="font-bold text-xs">{formatDateRange()}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm flex-wrap">
        <div className="flex items-center gap-1">
          <Users size={16} />
          <span className="font-bold">{event.attendeeCount} attendee{event.attendeeCount !== 1 ? 's' : ''}</span>
        </div>
        {hasPendingRequests && (
          <div 
            className="flex items-center gap-1 px-2 py-1 border-2 border-black bg-[#FF005C] text-white animate-pulse"
          >
            <UserIcon size={14} />
            <span className="font-bold uppercase text-xs">{event.signupRequests!.length} Request{event.signupRequests!.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            // Show temporary marker only if user is not an attendee
            if (!isAttendee) {
              onShowOnMap(event.lat, event.lng, event.name, event.color);
            } else {
              onShowOnMap(event.lat, event.lng);
            }
          }}
          className="flex-1 bg-[#FFD700] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#E5C700] transition-colors flex items-center justify-center gap-1"
          style={{ boxShadow: '3px 3px 0 black' }}
          title="Show on map"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          Map
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen(event);
          }}
          className="flex-1 bg-[#FF005C] text-white border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#DD004A] transition-colors"
          style={{ boxShadow: '3px 3px 0 black' }}
        >
          Details →
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Alert, AlertResponse, AlertConfirmation } from '../types';
import { Clock, MapPin, User, Phone, CheckCircle, XCircle, AlertTriangle, MessageSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AlertCardProps {
  alert: Alert;
  onRespond: (alertId: string, message: string, contactInfo?: string) => void;
  onResolve: (alertId: string) => void;
  onConfirm: (alertId: string, message?: string) => void;
  onDeleteResponse: (alertId: string, responseId: string) => void;
  onShowOnMap: (lat: number, lng: number, name?: string, color?: string) => void;
  distance?: number; // distance in meters
}

export const AlertCard: React.FC<AlertCardProps> = ({ 
  alert, 
  onRespond, 
  onResolve, 
  onConfirm,
  onDeleteResponse,
  onShowOnMap,
  distance 
}) => {
  const { user } = useAuth();
  const [showResponseForm, setShowResponseForm] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [responseContact, setResponseContact] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const [showConfirmForm, setShowConfirmForm] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);

  const isCreator = alert.createdBy === user?.id;
  const hasResponded = user && alert.responses?.some(r => r.responderId === user.id);
  const hasConfirmed = user && alert.confirmations?.some(c => c.confirmerId === user.id);
  const isResolved = alert.status === 'resolved';
  const isExpired = alert.status === 'expired';
  const isHazardReport = alert.type === 'hazard_report';
  const confirmationCount = alert.confirmations?.length || 0;

  const getPriorityColor = (priority: Alert['priority']) => {
    switch (priority) {
      case 'low': return '#06FFA5';
      case 'medium': return '#FFD700';
      case 'high': return '#FF6B35';
      case 'urgent': return '#FF005C';
      default: return '#FFD700';
    }
  };

  const getStatusIcon = () => {
    if (isResolved) return <CheckCircle size={16} className="text-green-600" />;
    if (isExpired) return <XCircle size={16} className="text-gray-500" />;
    return <AlertTriangle size={16} className="text-orange-500" />;
  };

  const getStatusText = () => {
    if (isResolved) return 'Resolved';
    if (isExpired) return 'Expired';
    return 'Active';
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)}m away`;
    return `${(meters / 1000).toFixed(1)}km away`;
  };

  const handleRespond = async () => {
    if (!responseMessage.trim()) return;
    
    setIsResponding(true);
    try {
      await onRespond(alert.id, responseMessage.trim(), responseContact.trim() || undefined);
      setResponseMessage('');
      setResponseContact('');
      setShowResponseForm(false);
    } finally {
      setIsResponding(false);
    }
  };

  const handleResolve = () => {
    if (window.confirm('Mark this alert as resolved? This will notify all responders.')) {
      onResolve(alert.id);
    }
  };

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirm(alert.id, confirmMessage.trim() || undefined);
      setConfirmMessage('');
      setShowConfirmForm(false);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleDeleteResponse = (responseId: string) => {
    if (window.confirm('Are you sure you want to delete this response?')) {
      onDeleteResponse(alert.id, responseId);
    }
  };

  return (
    <div 
      className="bg-white border-4 border-black p-4 mb-4"
      style={{ boxShadow: '6px 6px 0 black' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div 
            className="text-3xl w-14 h-14 flex items-center justify-center border-3 border-black"
            style={{ 
              backgroundColor: alert.color,
              boxShadow: '4px 4px 0 black'
            }}
          >
            {alert.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg uppercase">{alert.title}</h3>
              {getStatusIcon()}
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <span 
                className="text-xs font-bold px-2 py-1 border-2 border-black inline-block"
                style={{ backgroundColor: getPriorityColor(alert.priority) }}
              >
                {alert.priority.toUpperCase()}
              </span>
              <span className="text-xs font-bold px-2 py-1 border-2 border-black inline-block bg-gray-200">
                {alert.type.replace('_', ' ').toUpperCase()}
              </span>
              <span className="text-xs font-bold px-2 py-1 border-2 border-black inline-block bg-blue-200">
                {getStatusText()}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <Clock size={12} />
            <span>{formatTimeAgo(alert.createdAt)}</span>
          </div>
          {distance && (
            <div className="flex items-center gap-1 mt-1">
              <MapPin size={12} />
              <span>{formatDistance(distance)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-sm mb-3 border-l-4 border-black pl-3">
        {alert.description}
      </p>

      {/* Creator Info */}
      <div className="text-xs mb-2 flex items-center gap-1 text-gray-600">
        <User size={12} />
        <span>Posted by <span className="font-bold">{alert.createdByName}</span></span>
      </div>

      {/* Contact Info */}
      {alert.contactInfo && (
        <div className="text-xs mb-2 flex items-center gap-1 text-gray-600">
          <Phone size={12} />
          <span className="font-mono">{alert.contactInfo}</span>
        </div>
      )}

      {/* Responses Count */}
      {alert.responses && alert.responses.length > 0 && (
        <div className="text-xs mb-2 flex items-center gap-1 text-gray-600">
          <MessageSquare size={12} />
          <span>{alert.responses.length} response{alert.responses.length !== 1 ? 's' : ''}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onShowOnMap(alert.lat, alert.lng, alert.title, alert.color)}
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
        
        {!isCreator && !hasResponded && !isResolved && !isExpired && (
          <button
            onClick={() => setShowResponseForm(!showResponseForm)}
            className="flex-1 bg-[#06FFA5] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#05E094] transition-colors"
            style={{ boxShadow: '3px 3px 0 black' }}
          >
            Respond
          </button>
        )}

        {/* Confirmation button for hazard reports */}
        {isHazardReport && !isCreator && !hasConfirmed && !isResolved && !isExpired && (
          <button
            onClick={() => setShowConfirmForm(!showConfirmForm)}
            className="flex-1 bg-[#FF6B35] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#E55A2B] transition-colors"
            style={{ boxShadow: '3px 3px 0 black' }}
          >
            Confirm
          </button>
        )}

        {isCreator && !isResolved && !isExpired && (
          <button
            onClick={handleResolve}
            className="flex-1 bg-[#FF005C] text-white border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#DD004A] transition-colors"
            style={{ boxShadow: '3px 3px 0 black' }}
          >
            Resolve
          </button>
        )}

        {hasResponded && (
          <div className="flex-1 bg-gray-200 border-2 border-black px-4 py-2 font-bold uppercase text-xs text-center">
            Responded
          </div>
        )}
      </div>

      {/* Response Form */}
      {showResponseForm && !isCreator && !hasResponded && !isResolved && !isExpired && (
        <div 
          className="mt-4 p-4 border-4 border-black bg-gray-50"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <h4 className="font-bold text-sm uppercase mb-3">Send Response</h4>
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-xs uppercase mb-1">
                Your Message *
              </label>
              <textarea
                value={responseMessage}
                onChange={(e) => setResponseMessage(e.target.value)}
                className="w-full px-3 py-2 border-2 border-black focus:outline-none resize-none"
                placeholder="How can you help? What assistance can you provide?"
                rows={3}
              />
            </div>
            <div>
              <label className="block font-bold text-xs uppercase mb-1">
                Contact Info (Optional)
              </label>
              <input
                type="text"
                value={responseContact}
                onChange={(e) => setResponseContact(e.target.value)}
                className="w-full px-3 py-2 border-2 border-black focus:outline-none"
                placeholder="Phone, email, or preferred contact method..."
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleRespond}
                disabled={!responseMessage.trim() || isResponding}
                className="flex-1 bg-[#06FFA5] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#05E094] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isResponding ? 'Sending...' : 'Send Response'}
              </button>
              <button
                onClick={() => {
                  setShowResponseForm(false);
                  setResponseMessage('');
                  setResponseContact('');
                }}
                className="flex-1 bg-gray-200 border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Form */}
      {showConfirmForm && isHazardReport && !isCreator && !hasConfirmed && !isResolved && !isExpired && (
        <div 
          className="mt-4 p-4 border-4 border-black bg-gray-50"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <h4 className="font-bold text-sm uppercase mb-3">Confirm Hazard Report</h4>
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-xs uppercase mb-1">
                Confirmation Message (Optional)
              </label>
              <textarea
                value={confirmMessage}
                onChange={(e) => setConfirmMessage(e.target.value)}
                className="w-full px-3 py-2 border-2 border-black focus:outline-none resize-none"
                placeholder="Add details about what you observed..."
                rows={2}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleConfirm}
                disabled={isConfirming}
                className="flex-1 bg-[#FF6B35] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#E55A2B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConfirming ? 'Confirming...' : 'Confirm Hazard'}
              </button>
              <button
                onClick={() => {
                  setShowConfirmForm(false);
                  setConfirmMessage('');
                }}
                className="flex-1 bg-gray-200 border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responses List */}
      {alert.responses && alert.responses.length > 0 && (
        <div className="mt-4 border-t-4 border-black pt-4">
          <h4 className="font-bold text-sm uppercase mb-3">
            Responses ({alert.responses.length})
          </h4>
          <div className="space-y-2">
            {alert.responses.map((response) => (
              <div 
                key={response.id}
                className="bg-gray-50 border-2 border-black p-3"
                style={{ boxShadow: '2px 2px 0 black' }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-[#06FFA5] border-2 border-black flex items-center justify-center font-bold text-xs">
                      {response.responderAvatar || response.responderName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{response.responderName}</p>
                      <p className="text-xs text-gray-600">
                        {formatTimeAgo(response.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span 
                      className="text-xs px-2 py-1 border-2 border-black font-bold uppercase"
                      style={{ 
                        backgroundColor: 
                          response.status === 'accepted' ? '#06FFA5' :
                          response.status === 'declined' ? '#FF005C' : '#FFD700'
                      }}
                    >
                      {response.status}
                    </span>
                    <div className="flex items-center gap-1">
                      {user && response.responderId === user.id && (
                        <button
                          onClick={() => handleDeleteResponse(response.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Delete response"
                        >
                          <XCircle size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <p className="text-sm mb-2">{response.message}</p>
                {response.contactInfo && (
                  <div className="text-xs text-gray-600 flex items-center gap-1">
                    <Phone size={10} />
                    <span className="font-mono">{response.contactInfo}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirmations List */}
      {alert.confirmations && alert.confirmations.length > 0 && (
        <div className="mt-4 border-t-4 border-black pt-4">
          <h4 className="font-bold text-sm uppercase mb-3">
            Confirmations ({alert.confirmations.length})
            {alert.isExtended && (
              <span className="ml-2 text-xs bg-[#FF6B35] text-white px-2 py-1 border-2 border-black font-bold">
                EXTENDED
              </span>
            )}
          </h4>
          <div className="space-y-2">
            {alert.confirmations.map((confirmation) => (
              <div 
                key={confirmation.id}
                className="bg-orange-50 border-2 border-black p-3"
                style={{ boxShadow: '2px 2px 0 black' }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-[#FF6B35] border-2 border-black flex items-center justify-center font-bold text-xs text-white">
                      {confirmation.confirmerAvatar || confirmation.confirmerName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{confirmation.confirmerName}</p>
                      <p className="text-xs text-gray-600">
                        {formatTimeAgo(confirmation.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
                {confirmation.message && (
                  <p className="text-sm">{confirmation.message}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

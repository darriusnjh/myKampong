import React, { useState } from 'react';
import { X, Users, MessageSquare, Info, Send, Clock, UserPlus, Shield, Crown, Settings, Trash2, Calendar, Image as ImageIcon, Upload } from 'lucide-react';
import { Event, ForumPost, EventAttendee, JoinRequest, EventImage } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface EventDetailModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateEvent: (event: Event) => void;
  onShowOnMap: (lat: number, lng: number) => void;
}

type TabType = 'overview' | 'forum' | 'attendees' | 'images' | 'settings';

export const EventDetailModal: React.FC<EventDetailModalProps> = ({ 
  event, 
  isOpen, 
  onClose,
  onUpdateEvent,
  onShowOnMap 
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { user, isAuthenticated } = useAuth();
  
  if (!isOpen || !event) return null;

  const isAttendee = event.attendees?.some(a => a.userId === user?.id) || false;
  const isCreator = event.createdBy === user?.id;
  const isAdmin = event.attendees?.some(a => a.userId === user?.id && (a.role === 'admin' || a.role === 'creator')) || false;
  const isInvited = user && event.invitedUsers?.includes(user.email) || false;
  const hasRequestedToSignup = user && event.signupRequests?.some(r => r.userId === user.id) || false;
  
  // Can signup if: public event OR private event where user is invited
  const canRequestSignup = !event.isPrivate || isInvited;

  const handleRequestToSignup = () => {
    if (!user) return;
    if (event.isPrivate && !isInvited) {
      alert('This is a private event. You need to be invited to sign up.');
      return;
    }
    
    const newRequest: JoinRequest = {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      requestedAt: new Date().toISOString()
    };

    const updatedEvent = {
      ...event,
      signupRequests: [...(event.signupRequests || []), newRequest]
    };

    onUpdateEvent(updatedEvent);
  };

  const handleLeaveEvent = () => {
    if (!user) return;

    const updatedEvent = {
      ...event,
      attendees: event.attendees?.filter(a => a.userId !== user.id) || [],
      attendeeCount: Math.max(0, event.attendeeCount - 1)
    };

    onUpdateEvent(updatedEvent);
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div 
        className="relative bg-white border-4 border-black w-full max-w-5xl max-h-[90vh] flex flex-col"
        style={{ boxShadow: '12px 12px 0 black' }}
      >
        {/* Header */}
        <div 
          className="p-6 border-b-4 border-black"
          style={{ backgroundColor: event.color }}
        >
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <button
              onClick={() => onShowOnMap(event.lat, event.lng)}
              className="bg-white hover:bg-gray-100 p-2 border-2 border-black flex items-center gap-1 font-bold text-xs uppercase"
              title="Show on map"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              Map
            </button>
            <button
              onClick={onClose}
              className="bg-white hover:bg-gray-100 p-2 border-2 border-black"
            >
              <X size={20} />
            </button>
          </div>

          <div className="pr-32">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-3xl font-bold uppercase">{event.name}</h2>
              {event.isPrivate && <span className="text-3xl">🔒</span>}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-3 py-1 bg-black text-white font-bold uppercase text-xs border-2 border-black">
                {event.category}
              </span>
              {event.isPrivate && (
                <span className="px-3 py-1 border-2 border-black font-bold uppercase text-xs bg-[#FFD700]">
                  Private
                </span>
              )}
              <span className="flex items-center gap-1 font-bold text-sm">
                <Users size={16} />
                {event.attendeeCount} attendees
              </span>
              <span className="flex items-center gap-1 font-bold text-sm">
                <Calendar size={16} />
                {new Date(event.startDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Signup/Leave Button */}
        {isAuthenticated && !isCreator && !isAdmin && (
          <div className="px-6 py-3 border-b-4 border-black bg-gray-50">
            {isAttendee ? (
              <button
                onClick={handleLeaveEvent}
                className="bg-[#FF005C] text-white border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-[#DD004A] transition-colors"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                Leave Event
              </button>
            ) : hasRequestedToSignup ? (
              <div 
                className="bg-[#FFD700] border-4 border-black px-6 py-3 font-bold uppercase text-sm"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                <Clock size={16} className="inline mr-2" />
                Request Pending - Awaiting Admin Approval
              </div>
            ) : (
              <>
                <button
                  onClick={handleRequestToSignup}
                  disabled={!canRequestSignup}
                  className={`border-4 border-black px-6 py-2 font-bold uppercase text-sm transition-colors ${
                    canRequestSignup 
                      ? 'bg-[#06FFA5] hover:bg-[#05E094] cursor-pointer' 
                      : 'bg-gray-300 cursor-not-allowed opacity-60'
                  }`}
                  style={{ boxShadow: '4px 4px 0 black' }}
                  title={!canRequestSignup ? 'This is a private event. You need an invitation to sign up.' : ''}
                >
                  <UserPlus size={16} className="inline mr-2" />
                  Sign Up for Event
                </button>
                {!canRequestSignup && (
                  <p className="text-sm text-gray-600 mt-2">
                    🔒 This is a private event. Contact the creator for an invitation.
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b-4 border-black bg-gray-100">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm border-r-2 border-black transition-colors ${
              activeTab === 'overview' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <Info size={16} className="inline mr-2" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('forum')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm border-r-2 border-black transition-colors ${
              activeTab === 'forum' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <MessageSquare size={16} className="inline mr-2" />
            Forum ({event.forumPosts?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('attendees')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm border-r-2 border-black transition-colors ${
              activeTab === 'attendees' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <Users size={16} className="inline mr-2" />
            Attendees ({event.attendees?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm ${isAdmin ? 'border-r-2 border-black' : ''} transition-colors ${
              activeTab === 'images' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <ImageIcon size={16} className="inline mr-2" />
            Images ({event.images?.length || 0})
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-3 px-4 font-bold uppercase text-sm transition-colors ${
                activeTab === 'settings' ? 'bg-white' : 'hover:bg-gray-200'
              }`}
            >
              <Settings size={16} className="inline mr-2" />
              Settings
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <OverviewTab event={event} />
          )}
          {activeTab === 'forum' && (
            <ForumTab event={event} onUpdateEvent={onUpdateEvent} isAttendee={isAttendee} isAdmin={isAdmin} />
          )}
          {activeTab === 'attendees' && (
            <AttendeesTab event={event} onUpdateEvent={onUpdateEvent} isCreator={isCreator} isAdmin={isAdmin} />
          )}
          {activeTab === 'images' && (
            <ImagesTab event={event} onUpdateEvent={onUpdateEvent} isAdmin={isAdmin} />
          )}
          {activeTab === 'settings' && isAdmin && (
            <SettingsTab event={event} onUpdateEvent={onUpdateEvent} />
          )}
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ event: Event }> = ({ event }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-bold uppercase text-lg mb-3 border-b-4 border-black pb-2">
          About This Event
        </h3>
        <p className="text-base leading-relaxed">
          {event.longDescription || event.description}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <p className="text-xs font-bold uppercase text-gray-600 mb-1">Location</p>
          <p className="font-mono text-sm">
            {event.lat.toFixed(4)}, {event.lng.toFixed(4)}
          </p>
        </div>
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <p className="text-xs font-bold uppercase text-gray-600 mb-1">Created By</p>
          <p className="font-bold">{event.createdByName || 'Anonymous'}</p>
        </div>
        <div 
          className="border-4 border-black p-4 bg-[#06FFA5]"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <p className="text-xs font-bold uppercase text-gray-600 mb-1">
            <Calendar size={14} className="inline mr-1" />
            Start Date
          </p>
          <p className="font-bold">{new Date(event.startDate).toLocaleString()}</p>
        </div>
        <div 
          className="border-4 border-black p-4 bg-[#FFD700]"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <p className="text-xs font-bold uppercase text-gray-600 mb-1">
            <Calendar size={14} className="inline mr-1" />
            End Date
          </p>
          <p className="font-bold">{new Date(event.endDate).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

// Forum Tab Component
const ForumTab: React.FC<{ 
  event: Event; 
  onUpdateEvent: (event: Event) => void;
  isAttendee: boolean;
  isAdmin: boolean;
}> = ({ event, onUpdateEvent, isAttendee, isAdmin }) => {
  const [newPost, setNewPost] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const { user } = useAuth();

  const handleAddPost = () => {
    if (!user || !newPost.trim()) return;

    const post: ForumPost = {
      id: Date.now().toString(),
      content: newPost,
      authorId: user.id,
      authorName: user.name,
      authorAvatar: user.avatar,
      createdAt: new Date().toISOString(),
      replies: []
    };

    const updatedEvent = {
      ...event,
      forumPosts: [post, ...(event.forumPosts || [])]
    };

    onUpdateEvent(updatedEvent);
    setNewPost('');
  };

  const handleAddReply = (postId: string) => {
    if (!user || !replyContent.trim()) return;

    const updatedPosts = event.forumPosts?.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          replies: [...post.replies, {
            id: Date.now().toString(),
            content: replyContent,
            authorId: user.id,
            authorName: user.name,
            authorAvatar: user.avatar,
            createdAt: new Date().toISOString()
          }]
        };
      }
      return post;
    });

    onUpdateEvent({ ...event, forumPosts: updatedPosts });
    setReplyContent('');
    setReplyingTo(null);
  };

  const handleDeletePost = (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    const updatedPosts = event.forumPosts?.filter(post => post.id !== postId);
    onUpdateEvent({ ...event, forumPosts: updatedPosts });
  };

  const handleDeleteReply = (postId: string, replyId: string) => {
    if (!window.confirm('Are you sure you want to delete this reply?')) return;

    const updatedPosts = event.forumPosts?.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          replies: post.replies.filter(reply => reply.id !== replyId)
        };
      }
      return post;
    });

    onUpdateEvent({ ...event, forumPosts: updatedPosts });
  };

  return (
    <div className="space-y-6">
      {isAttendee ? (
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h4 className="font-bold uppercase text-sm mb-3">New Post</h4>
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C] resize-none"
            placeholder="Share an update or ask a question..."
            rows={3}
          />
          <button
            onClick={handleAddPost}
            className="mt-3 bg-[#FF005C] text-white border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-[#DD004A] transition-colors"
            style={{ boxShadow: '4px 4px 0 black' }}
          >
            <Send size={16} className="inline mr-2" />
            Post
          </button>
        </div>
      ) : (
        <div 
          className="border-4 border-black p-4 bg-gray-100"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <p className="font-bold uppercase text-sm">
            🔒 Sign up for the event to participate in discussions
          </p>
        </div>
      )}

      <div className="space-y-4">
        {event.forumPosts && event.forumPosts.length > 0 ? (
          event.forumPosts.map(post => (
            <div 
              key={post.id}
              className="border-4 border-black p-4 bg-white"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-[#FF005C] border-2 border-black flex items-center justify-center font-bold text-white">
                  {post.authorAvatar || post.authorName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-bold">{post.authorName}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(post.createdAt).toLocaleString()}
                  </p>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="p-2 hover:bg-[#FF005C] hover:text-white border-2 border-black transition-colors"
                    title="Delete post (Admin only)"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <p className="mb-3 pl-13">{post.content}</p>

              {/* Replies */}
              {post.replies.length > 0 && (
                <div className="ml-13 space-y-2 border-l-4 border-gray-300 pl-4">
                  {post.replies.map(reply => (
                    <div key={reply.id} className="bg-gray-50 p-3 border-2 border-gray-300">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 bg-[#FFD700] border-2 border-black flex items-center justify-center font-bold text-xs">
                          {reply.authorAvatar || reply.authorName.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-bold text-sm flex-1">{reply.authorName}</p>
                        <p className="text-xs text-gray-600">
                          {new Date(reply.createdAt).toLocaleString()}
                        </p>
                        {isAdmin && (
                          <button
                            onClick={() => handleDeleteReply(post.id, reply.id)}
                            className="p-1 hover:bg-[#FF005C] hover:text-white border-2 border-black transition-colors"
                            title="Delete reply (Admin only)"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                      <p className="text-sm">{reply.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Form */}
              {isAttendee && (
                <>
                  {replyingTo === post.id ? (
                    <div className="ml-13 mt-3 border-t-2 border-gray-300 pt-3">
                      <textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="w-full px-3 py-2 border-2 border-black focus:outline-none resize-none"
                        placeholder="Write a reply..."
                        rows={2}
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleAddReply(post.id)}
                          className="bg-[#06FFA5] border-2 border-black px-4 py-1 font-bold uppercase text-xs hover:bg-[#05E094]"
                        >
                          Reply
                        </button>
                        <button
                          onClick={() => {
                            setReplyingTo(null);
                            setReplyContent('');
                          }}
                          className="bg-gray-200 border-2 border-black px-4 py-1 font-bold uppercase text-xs hover:bg-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setReplyingTo(post.id)}
                      className="ml-13 mt-3 text-sm font-bold text-blue-600 hover:underline"
                    >
                      Reply
                    </button>
                  )}
                </>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-600">
            <MessageSquare size={48} className="mx-auto mb-3 text-gray-400" />
            <p className="font-bold">No posts yet</p>
            <p className="text-sm">Be the first to start a discussion!</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Attendees Tab Component
const AttendeesTab: React.FC<{ 
  event: Event; 
  onUpdateEvent: (event: Event) => void; 
  isCreator: boolean;
  isAdmin: boolean;
}> = ({ event, onUpdateEvent, isCreator, isAdmin }) => {
  const [inviteEmail, setInviteEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useAuth();

  const handleInviteUser = () => {
    if (!inviteEmail.trim()) {
      setError('Please enter an email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    if (event.invitedUsers?.includes(inviteEmail)) {
      setError('This user has already been invited');
      return;
    }

    const updatedEvent = {
      ...event,
      invitedUsers: [...(event.invitedUsers || []), inviteEmail]
    };

    onUpdateEvent(updatedEvent);
    setSuccess(`Invited ${inviteEmail} successfully!`);
    setInviteEmail('');
    setError('');
    
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRemoveInvite = (email: string) => {
    const updatedEvent = {
      ...event,
      invitedUsers: event.invitedUsers?.filter(e => e !== email) || []
    };
    onUpdateEvent(updatedEvent);
  };

  const handleAcceptSignupRequest = (request: JoinRequest) => {
    const newAttendee: EventAttendee = {
      userId: request.userId,
      userName: request.userName,
      userEmail: '', // We don't have email in JoinRequest, but it's required for EventAttendee
      userAvatar: request.userAvatar,
      role: 'attendee',
      signedUpDate: new Date().toISOString()
    };

    const updatedEvent = {
      ...event,
      attendees: [...(event.attendees || []), newAttendee],
      signupRequests: event.signupRequests?.filter(r => r.userId !== request.userId) || [],
      attendeeCount: event.attendeeCount + 1
    };

    onUpdateEvent(updatedEvent);
    setSuccess(`${request.userName} has been added to the event!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRejectSignupRequest = (request: JoinRequest) => {
    const updatedEvent = {
      ...event,
      signupRequests: event.signupRequests?.filter(r => r.userId !== request.userId) || []
    };

    onUpdateEvent(updatedEvent);
  };

  const handlePromoteToAdmin = (attendee: EventAttendee) => {
    if (!isCreator && attendee.role === 'creator') return;
    
    const updatedAttendees = event.attendees?.map(a => 
      a.userId === attendee.userId 
        ? { ...a, role: 'admin' as const }
        : a
    );

    onUpdateEvent({ ...event, attendees: updatedAttendees });
    setSuccess(`${attendee.userName} has been promoted to admin!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleDemoteFromAdmin = (attendee: EventAttendee) => {
    if (attendee.role === 'creator') return;
    
    const updatedAttendees = event.attendees?.map(a => 
      a.userId === attendee.userId 
        ? { ...a, role: 'attendee' as const }
        : a
    );

    onUpdateEvent({ ...event, attendees: updatedAttendees });
    setSuccess(`${attendee.userName} has been demoted to attendee.`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRemoveAttendee = (attendee: EventAttendee) => {
    if (attendee.role === 'creator') return;
    
    if (!window.confirm(`Are you sure you want to remove ${attendee.userName} from the event?`)) {
      return;
    }

    const updatedEvent = {
      ...event,
      attendees: event.attendees?.filter(a => a.userId !== attendee.userId) || [],
      attendeeCount: Math.max(0, event.attendeeCount - 1)
    };

    onUpdateEvent(updatedEvent);
  };

  return (
    <div className="space-y-6">
      {/* Signup Requests Section */}
      {isAdmin && event.signupRequests && event.signupRequests.length > 0 && (
        <div 
          className="border-4 border-black p-4 bg-[#FF005C] text-white"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h3 className="font-bold uppercase text-lg mb-3 flex items-center gap-2">
            <UserPlus size={20} />
            Pending Signup Requests ({event.signupRequests.length})
          </h3>
          <p className="text-sm mb-4">
            Review and approve users who want to attend this event.
          </p>
          
          <div className="space-y-3">
            {event.signupRequests.map(request => (
              <div 
                key={request.userId}
                className="bg-white text-black border-4 border-black p-4"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#FFD700] border-2 border-black flex items-center justify-center font-bold text-lg">
                      {request.userAvatar || request.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold">{request.userName}</p>
                      <p className="text-xs text-gray-600">
                        Requested {new Date(request.requestedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcceptSignupRequest(request)}
                      className="bg-[#06FFA5] border-4 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#05E094]"
                      style={{ boxShadow: '3px 3px 0 black' }}
                      title="Accept request"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => handleRejectSignupRequest(request)}
                      className="bg-[#FF005C] text-white border-4 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#DD004A]"
                      style={{ boxShadow: '3px 3px 0 black' }}
                      title="Reject request"
                    >
                      ✗ Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Success/Error Messages */}
      {error && (
        <div className="bg-[#FF005C] text-white px-3 py-2 border-4 border-black text-sm font-bold">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-[#06FFA5] text-black px-3 py-2 border-4 border-black text-sm font-bold">
          {success}
        </div>
      )}

      {/* Invite Section */}
      {event.isPrivate && isCreator && (
        <div 
          className="border-4 border-black p-4 bg-[#FFD700]"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h3 className="font-bold uppercase text-lg mb-3 flex items-center gap-2">
            🔒 Invite Users to Private Event
          </h3>
          <p className="text-sm mb-4">
            This is a private event. Only invited users can see and sign up for it.
          </p>
          
          <div className="flex gap-2 mb-4">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                setError('');
              }}
              placeholder="Enter user email..."
              className="flex-1 px-4 py-2 border-4 border-black font-mono text-sm"
              style={{ boxShadow: '4px 4px 0 black' }}
            />
            <button
              onClick={handleInviteUser}
              className="bg-black text-white px-6 py-2 border-4 border-black font-bold uppercase text-sm hover:bg-gray-800"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              Invite
            </button>
          </div>

          {/* Invited Users List */}
          {event.invitedUsers && event.invitedUsers.length > 0 && (
            <div className="mt-4">
              <p className="font-bold text-sm uppercase mb-2">Invited Users ({event.invitedUsers.length})</p>
              <div className="space-y-2">
                {event.invitedUsers.map(email => (
                  <div 
                    key={email}
                    className="bg-white border-2 border-black p-2 flex items-center justify-between"
                  >
                    <span className="text-sm font-mono">{email}</span>
                    <button
                      onClick={() => handleRemoveInvite(email)}
                      className="text-[#FF005C] hover:bg-[#FF005C] hover:text-white px-2 py-1 border-2 border-black text-xs font-bold"
                      title="Remove invitation"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Current Attendees */}
      <div>
        <h3 className="font-bold uppercase text-lg mb-3 border-b-4 border-black pb-2">
          Current Attendees ({event.attendees?.length || 0})
        </h3>
        {event.attendees && event.attendees.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {event.attendees.map(attendee => {
              const isCurrentUser = user?.id === attendee.userId;
              const canManage = isAdmin && !isCurrentUser && attendee.role !== 'creator';
              const canPromote = canManage && attendee.role === 'attendee';
              const canDemote = canManage && attendee.role === 'admin' && isCreator;

              return (
                <div 
                  key={attendee.userId}
                  className="border-4 border-black p-4 bg-white"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-12 h-12 bg-[#FF005C] border-2 border-black flex items-center justify-center font-bold text-lg text-white">
                        {attendee.userAvatar || attendee.userName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-bold">{attendee.userName}</p>
                          {isCurrentUser && <span className="text-xs text-gray-600">(You)</span>}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span 
                            className="text-xs px-2 py-1 border-2 border-black inline-flex items-center gap-1 font-bold uppercase"
                            style={{ 
                              backgroundColor: 
                                attendee.role === 'creator' ? '#FFD700' : 
                                attendee.role === 'admin' ? '#FF005C' : 
                                '#06FFA5' 
                            }}
                          >
                            {attendee.role === 'creator' && <Crown size={12} />}
                            {attendee.role === 'admin' && <Shield size={12} />}
                            {attendee.role}
                          </span>
                          <p className="text-xs text-gray-600">
                            Signed up {new Date(attendee.signedUpDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Admin Management Buttons */}
                    {canManage && (
                      <div className="flex flex-col gap-2 ml-2">
                        {canPromote && (
                          <button
                            onClick={() => handlePromoteToAdmin(attendee)}
                            className="bg-[#FF005C] text-white border-2 border-black px-3 py-1 font-bold uppercase text-xs hover:bg-[#DD004A] flex items-center gap-1"
                            title="Promote to Admin"
                          >
                            <Shield size={12} />
                            Promote
                          </button>
                        )}
                        {canDemote && (
                          <button
                            onClick={() => handleDemoteFromAdmin(attendee)}
                            className="bg-[#FFD700] border-2 border-black px-3 py-1 font-bold uppercase text-xs hover:bg-[#E5C700] flex items-center gap-1"
                            title="Demote to Attendee"
                          >
                            Demote
                          </button>
                        )}
                        <button
                          onClick={() => handleRemoveAttendee(attendee)}
                          className="bg-gray-200 border-2 border-black px-3 py-1 font-bold uppercase text-xs hover:bg-gray-300 flex items-center gap-1"
                          title="Remove from event"
                        >
                          <Trash2 size={12} />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-600">
            <Users size={48} className="mx-auto mb-3 text-gray-400" />
            <p className="font-bold">No attendees yet</p>
            <p className="text-sm">Be the first to sign up for this event!</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Images Tab Component
const ImagesTab: React.FC<{
  event: Event;
  onUpdateEvent: (event: Event) => void;
  isAdmin: boolean;
}> = ({ event, onUpdateEvent, isAdmin }) => {
  const [uploading, setUploading] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const { user } = useAuth();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        
        const newImage: EventImage = {
          id: Date.now().toString(),
          url: base64,
          caption: newCaption.trim() || undefined,
          uploadedBy: user.id,
          uploadedByName: user.name,
          uploadedAt: new Date().toISOString()
        };

        const updatedEvent = {
          ...event,
          images: [...(event.images || []), newImage]
        };

        onUpdateEvent(updatedEvent);
        setNewCaption('');
        setUploading(false);
      };

      reader.onerror = () => {
        alert('Failed to read image file');
        setUploading(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      alert('Failed to upload image');
      setUploading(false);
    }
  };

  const handleDeleteImage = (imageId: string) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;

    const updatedEvent = {
      ...event,
      images: event.images?.filter(img => img.id !== imageId) || []
    };

    onUpdateEvent(updatedEvent);
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div 
          className="border-4 border-black p-4 bg-[#FF005C] text-white"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h3 className="font-bold uppercase text-lg mb-3 flex items-center gap-2">
            <Upload size={20} />
            Upload Image
          </h3>
          <p className="text-sm mb-4">
            Share photos of your event (Max 2MB, JPEG/PNG/GIF)
          </p>
          
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-sm uppercase mb-2">
                Caption (Optional)
              </label>
              <input
                type="text"
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                className="w-full px-4 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FFD700] text-black"
                placeholder="Add a caption..."
                maxLength={200}
              />
            </div>

            <div>
              <label 
                className={`block w-full bg-[#FFD700] text-black border-4 border-black px-6 py-3 font-bold uppercase text-sm text-center cursor-pointer transition-colors ${
                  uploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#E5C700]'
                }`}
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                {uploading ? 'Uploading...' : 'Choose Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Image Gallery */}
      <div>
        <h3 className="font-bold uppercase text-lg mb-3 border-b-4 border-black pb-2">
          Gallery ({event.images?.length || 0})
        </h3>

        {event.images && event.images.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {event.images.map((image) => (
              <div 
                key={image.id}
                className="border-4 border-black bg-white"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                <div className="aspect-video relative bg-gray-100">
                  <img 
                    src={image.url} 
                    alt={image.caption || 'Event image'} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="p-3 border-t-4 border-black">
                  {image.caption && (
                    <p className="text-sm mb-2 font-medium">{image.caption}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <div>
                      <p className="font-bold">{image.uploadedByName}</p>
                      <p>{new Date(image.uploadedAt).toLocaleDateString()}</p>
                    </div>
                    
                    {isAdmin && (
                      <button
                        onClick={() => handleDeleteImage(image.id)}
                        className="p-2 hover:bg-[#FF005C] hover:text-white border-2 border-black transition-colors"
                        title="Delete image (Admin only)"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-600">
            <ImageIcon size={48} className="mx-auto mb-3 text-gray-400" />
            <p className="font-bold">No images yet</p>
            <p className="text-sm">
              {isAdmin ? 'Upload the first image above!' : 'Images will appear here when uploaded'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Settings Tab Component
const SettingsTab: React.FC<{
  event: Event;
  onUpdateEvent: (event: Event) => void;
}> = ({ event, onUpdateEvent }) => {
  const [name, setName] = useState(event.name);
  const [description, setDescription] = useState(event.description);
  const [longDescription, setLongDescription] = useState(event.longDescription || '');
  const [category, setCategory] = useState(event.category);
  const [color, setColor] = useState(event.color);
  const [icon, setIcon] = useState(event.icon || '');
  const [startDate, setStartDate] = useState(event.startDate.substring(0, 16)); // Format for datetime-local
  const [endDate, setEndDate] = useState(event.endDate.substring(0, 16));
  const [isPrivate, setIsPrivate] = useState(event.isPrivate || false);
  const [success, setSuccess] = useState('');

  const categories = ['Social', 'Culture', 'Recreation', 'Education', 'Sport', 'Music', 'Tech', 'Other'];
  const availableColors = ['#00F0FF', '#FF005C', '#FFD700', '#06FFA5', '#9D4EDD', '#FF6B35', '#4ECDC4', '#F72585'];
  const availableIcons = ['🎉', '🎪', '🎭', '🎨', '🎵', '🎤', '🏃', '⚽', '🎯', '💻', '📚', '🍕', '🎸', '🎬', '🎮', '🏆'];

  const handleSave = () => {
    const updatedEvent = {
      ...event,
      name: name.trim(),
      description: description.trim(),
      longDescription: longDescription.trim() || description.trim(),
      category,
      color,
      icon,
      startDate,
      endDate,
      isPrivate
    };

    onUpdateEvent(updatedEvent);
    setSuccess('Settings saved successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div 
        className="border-4 border-black p-4 bg-[#FFD700]"
        style={{ boxShadow: '6px 6px 0 black' }}
      >
        <h3 className="font-bold uppercase text-lg mb-2 flex items-center gap-2">
          <Settings size={20} />
          Event Settings
        </h3>
        <p className="text-sm">
          Edit your event details. These changes will be visible to all attendees.
        </p>
      </div>

      {success && (
        <div className="bg-[#06FFA5] text-black px-4 py-3 border-4 border-black font-bold text-sm">
          ✓ {success}
        </div>
      )}

      {/* Event Name */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Event Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
          placeholder="Event name..."
        />
      </div>

      {/* Short Description */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Short Description *
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C] resize-none"
          placeholder="Brief description..."
          rows={2}
        />
      </div>

      {/* Long Description */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Full Description
        </label>
        <textarea
          value={longDescription}
          onChange={(e) => setLongDescription(e.target.value)}
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C] resize-none"
          placeholder="Detailed description..."
          rows={4}
        />
      </div>

      {/* Category */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Category *
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-bold text-sm uppercase mb-2">
            Start Date & Time *
          </label>
          <input
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
          />
        </div>
        <div>
          <label className="block font-bold text-sm uppercase mb-2">
            End Date & Time *
          </label>
          <input
            type="datetime-local"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
          />
        </div>
      </div>

      {/* Color Selection */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Event Color *
        </label>
        <div className="grid grid-cols-8 gap-3">
          {availableColors.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-full h-16 border-4 border-black transition-transform hover:scale-105 ${
                color === c ? 'ring-4 ring-blue-500 scale-105' : ''
              }`}
              style={{ 
                backgroundColor: c,
                boxShadow: color === c ? '4px 4px 0 black' : '2px 2px 0 black'
              }}
              title={c}
            />
          ))}
        </div>
      </div>

      {/* Icon Selection */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Event Icon *
        </label>
        <div className="grid grid-cols-8 gap-3">
          {availableIcons.map(i => (
            <button
              key={i}
              type="button"
              onClick={() => setIcon(i)}
              className={`w-full h-16 border-4 border-black flex items-center justify-center text-3xl transition-transform hover:scale-105 ${
                icon === i ? 'ring-4 ring-blue-500 scale-105 bg-[#FFD700]' : 'bg-white'
              }`}
              style={{ 
                boxShadow: icon === i ? '4px 4px 0 black' : '2px 2px 0 black'
              }}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy Setting */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          🔒 Privacy
        </label>
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-6 h-6 border-4 border-black mt-1"
            />
            <div className="flex-1">
              <p className="font-bold text-sm">Private Event</p>
              <p className="text-xs text-gray-700 mt-1">
                Only invited users can see and sign up for this event.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Preview */}
      <div 
        className="border-4 border-black p-4"
        style={{ 
          backgroundColor: color,
          boxShadow: '6px 6px 0 black'
        }}
      >
        <p className="font-bold text-sm uppercase mb-2">Preview</p>
        <div className="flex items-center gap-3">
          <div 
            className="w-16 h-16 border-4 border-black flex items-center justify-center text-3xl bg-white"
            style={{ boxShadow: '4px 4px 0 black' }}
          >
            {icon}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-bold text-lg">{name || 'Event Name'}</p>
              {isPrivate && <span className="text-xl">🔒</span>}
            </div>
            <p className="text-sm">{category}</p>
            {startDate && (
              <p className="text-xs mt-1">
                {new Date(startDate).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex gap-4 pt-4 border-t-4 border-black">
        <button
          onClick={handleSave}
          className="flex-1 bg-[#06FFA5] border-4 border-black px-6 py-3 font-bold uppercase hover:bg-[#05E094] transition-colors"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          Save Settings
        </button>
      </div>
    </div>
  );
};

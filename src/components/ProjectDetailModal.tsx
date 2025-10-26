import React, { useState } from 'react';
import { X, Users, MessageSquare, CheckSquare, Info, Plus, Send, Clock, AlertCircle, CheckCircle2, Circle, Trash2, UserPlus, Shield, Crown, Settings, ChevronDown, ChevronUp, Image as ImageIcon, Upload } from 'lucide-react';
import { Project, Ticket, ForumPost, ProjectMember, JoinRequest, TicketComment, ProjectImage } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface ProjectDetailModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateProject: (project: Project) => void;
  onShowOnMap: (lat: number, lng: number) => void;
}

type TabType = 'overview' | 'forum' | 'tickets' | 'team' | 'images' | 'settings';

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ 
  project, 
  isOpen, 
  onClose,
  onUpdateProject,
  onShowOnMap 
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { user, isAuthenticated } = useAuth();
  
  if (!isOpen || !project) return null;

  const isMember = project.members?.some(m => m.userId === user?.id) || false;
  const isCreator = project.createdBy === user?.id;
  const isAdmin = project.members?.some(m => m.userId === user?.id && (m.role === 'admin' || m.role === 'creator')) || false;
  const isInvited = user && project.invitedUsers?.includes(user.email) || false;
  const hasRequestedToJoin = user && project.joinRequests?.some(r => r.userId === user.id) || false;
  
  // Can join if: public project OR private project where user is invited
  const canRequestJoin = !project.isPrivate || isInvited;

  const handleRequestToJoin = () => {
    if (!user) return;
    if (project.isPrivate && !isInvited) {
      alert('This is a private project. You need to be invited to join.');
      return;
    }
    
    const newRequest: JoinRequest = {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      requestedAt: new Date().toISOString()
    };

    const updatedProject = {
      ...project,
      joinRequests: [...(project.joinRequests || []), newRequest]
    };

    onUpdateProject(updatedProject);
  };

  const handleLeaveProject = () => {
    if (!user) return;

    const updatedProject = {
      ...project,
      members: project.members?.filter(m => m.userId !== user.id) || [],
      volunteers: Math.max(0, project.volunteers - 1)
    };

    onUpdateProject(updatedProject);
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
          style={{ backgroundColor: project.color }}
        >
          <div className="absolute top-4 right-4 flex gap-2 z-10">
            <button
              onClick={() => onShowOnMap(project.lat, project.lng)}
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
              <h2 className="text-3xl font-bold uppercase">{project.name}</h2>
              {project.isPrivate && <span className="text-3xl">🔒</span>}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-3 py-1 bg-black text-white font-bold uppercase text-xs border-2 border-black">
                {project.category}
              </span>
              <span 
                className="px-3 py-1 border-2 border-black font-bold uppercase text-xs bg-white"
              >
                {project.status}
              </span>
              {project.isPrivate && (
                <span className="px-3 py-1 border-2 border-black font-bold uppercase text-xs bg-[#FFD700]">
                  Private
                </span>
              )}
              <span className="flex items-center gap-1 font-bold text-sm">
                <Users size={16} />
                {project.volunteers} volunteers
              </span>
            </div>
          </div>
        </div>

        {/* Join/Leave Button */}
        {isAuthenticated && !isCreator && !isAdmin && (
          <div className="px-6 py-3 border-b-4 border-black bg-gray-50">
            {isMember ? (
              <button
                onClick={handleLeaveProject}
                className="bg-[#FF005C] text-white border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-[#DD004A] transition-colors"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                Leave Project
              </button>
            ) : hasRequestedToJoin ? (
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
                  onClick={handleRequestToJoin}
                  disabled={!canRequestJoin}
                  className={`border-4 border-black px-6 py-2 font-bold uppercase text-sm transition-colors ${
                    canRequestJoin 
                      ? 'bg-[#06FFA5] hover:bg-[#05E094] cursor-pointer' 
                      : 'bg-gray-300 cursor-not-allowed opacity-60'
                  }`}
                  style={{ boxShadow: '4px 4px 0 black' }}
                  title={!canRequestJoin ? 'This is a private project. You need an invitation to join.' : ''}
                >
                  <UserPlus size={16} className="inline mr-2" />
                  Request to Join
                </button>
                {!canRequestJoin && (
                  <p className="text-sm text-gray-600 mt-2">
                    🔒 This is a private project. Contact the creator for an invitation.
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
            Forum ({project.forumPosts?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm border-r-2 border-black transition-colors ${
              activeTab === 'tickets' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <CheckSquare size={16} className="inline mr-2" />
            Tickets ({project.tickets?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('team')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm border-r-2 border-black transition-colors ${
              activeTab === 'team' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <Users size={16} className="inline mr-2" />
            Team ({project.members?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`flex-1 py-3 px-4 font-bold uppercase text-sm ${isAdmin ? 'border-r-2 border-black' : ''} transition-colors ${
              activeTab === 'images' ? 'bg-white' : 'hover:bg-gray-200'
            }`}
          >
            <ImageIcon size={16} className="inline mr-2" />
            Images ({project.images?.length || 0})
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
            <OverviewTab project={project} />
          )}
          {activeTab === 'forum' && (
            <ForumTab project={project} onUpdateProject={onUpdateProject} isMember={isMember} isAdmin={isAdmin} />
          )}
          {activeTab === 'tickets' && (
            <TicketsTab project={project} onUpdateProject={onUpdateProject} isMember={isMember} isAdmin={isAdmin} />
          )}
          {activeTab === 'team' && (
            <TeamTab project={project} onUpdateProject={onUpdateProject} isCreator={isCreator} isAdmin={isAdmin} />
          )}
          {activeTab === 'images' && (
            <ImagesTab project={project} onUpdateProject={onUpdateProject} isAdmin={isAdmin} />
          )}
          {activeTab === 'settings' && isAdmin && (
            <SettingsTab project={project} onUpdateProject={onUpdateProject} />
          )}
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ project: Project }> = ({ project }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-bold uppercase text-lg mb-3 border-b-4 border-black pb-2">
          About This Project
        </h3>
        <p className="text-base leading-relaxed">
          {project.longDescription || project.description}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <p className="text-xs font-bold uppercase text-gray-600 mb-1">Location</p>
          <p className="font-mono text-sm">
            {project.lat.toFixed(4)}, {project.lng.toFixed(4)}
          </p>
        </div>
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '4px 4px 0 black' }}
        >
          <p className="text-xs font-bold uppercase text-gray-600 mb-1">Created By</p>
          <p className="font-bold">{project.createdByName || 'Anonymous'}</p>
        </div>
        {project.startDate && (
          <div 
            className="border-4 border-black p-4"
            style={{ boxShadow: '4px 4px 0 black' }}
          >
            <p className="text-xs font-bold uppercase text-gray-600 mb-1">Start Date</p>
            <p className="font-bold">{new Date(project.startDate).toLocaleDateString()}</p>
          </div>
        )}
        {project.targetDate && (
          <div 
            className="border-4 border-black p-4"
            style={{ boxShadow: '4px 4px 0 black' }}
          >
            <p className="text-xs font-bold uppercase text-gray-600 mb-1">Target Date</p>
            <p className="font-bold">{new Date(project.targetDate).toLocaleDateString()}</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Forum Tab Component
const ForumTab: React.FC<{ 
  project: Project; 
  onUpdateProject: (project: Project) => void;
  isMember: boolean;
  isAdmin: boolean;
}> = ({ project, onUpdateProject, isMember, isAdmin }) => {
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

    const updatedProject = {
      ...project,
      forumPosts: [post, ...(project.forumPosts || [])]
    };

    onUpdateProject(updatedProject);
    setNewPost('');
  };

  const handleAddReply = (postId: string) => {
    if (!user || !replyContent.trim()) return;

    const updatedPosts = project.forumPosts?.map(post => {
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

    onUpdateProject({ ...project, forumPosts: updatedPosts });
    setReplyContent('');
    setReplyingTo(null);
  };

  const handleDeletePost = (postId: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    const updatedPosts = project.forumPosts?.filter(post => post.id !== postId);
    onUpdateProject({ ...project, forumPosts: updatedPosts });
  };

  const handleDeleteReply = (postId: string, replyId: string) => {
    if (!window.confirm('Are you sure you want to delete this reply?')) return;

    const updatedPosts = project.forumPosts?.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          replies: post.replies.filter(reply => reply.id !== replyId)
        };
      }
      return post;
    });

    onUpdateProject({ ...project, forumPosts: updatedPosts });
  };

  return (
    <div className="space-y-6">
      {isMember ? (
        <div 
          className="border-4 border-black p-4"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h4 className="font-bold uppercase text-sm mb-3">New Post</h4>
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] resize-none"
            placeholder="Share an update or ask a question..."
            rows={3}
          />
          <button
            onClick={handleAddPost}
            className="mt-3 bg-[#00F0FF] border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-[#00D0DF] transition-colors"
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
            🔒 Join the project to participate in discussions
          </p>
        </div>
      )}

      <div className="space-y-4">
        {project.forumPosts && project.forumPosts.length > 0 ? (
          project.forumPosts.map(post => (
            <div 
              key={post.id}
              className="border-4 border-black p-4 bg-white"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-[#00F0FF] border-2 border-black flex items-center justify-center font-bold">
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
              {isMember && (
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

// Tickets Tab Component
const TicketsTab: React.FC<{ 
  project: Project; 
  onUpdateProject: (project: Project) => void;
  isMember: boolean;
  isAdmin: boolean;
}> = ({ project, onUpdateProject, isMember, isAdmin }) => {
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketDescription, setNewTicketDescription] = useState('');
  const [newTicketPriority, setNewTicketPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [assignedTo, setAssignedTo] = useState<string>('');
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set());
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});
  const { user } = useAuth();

  const handleCreateTicket = () => {
    if (!user || !newTicketTitle.trim()) return;

    const assignedMember = assignedTo ? project.members?.find(m => m.userId === assignedTo) : undefined;

    const ticket: Ticket = {
      id: Date.now().toString(),
      title: newTicketTitle,
      description: newTicketDescription,
      status: 'todo',
      priority: newTicketPriority,
      assignedTo: assignedTo || undefined,
      assignedToName: assignedMember?.userName,
      createdBy: user.id,
      createdByName: user.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: []
    };

    const updatedProject = {
      ...project,
      tickets: [...(project.tickets || []), ticket]
    };

    onUpdateProject(updatedProject);
    setNewTicketTitle('');
    setNewTicketDescription('');
    setNewTicketPriority('medium');
    setAssignedTo('');
    setShowNewTicket(false);
  };

  const handleUpdateTicketStatus = (ticketId: string, newStatus: Ticket['status']) => {
    const updatedTickets = project.tickets?.map(ticket => 
      ticket.id === ticketId 
        ? { ...ticket, status: newStatus, updatedAt: new Date().toISOString() }
        : ticket
    );

    onUpdateProject({ ...project, tickets: updatedTickets });
  };

  const handleDeleteTicket = (ticketId: string) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      const updatedTickets = project.tickets?.filter(ticket => ticket.id !== ticketId);
      onUpdateProject({ ...project, tickets: updatedTickets });
    }
  };

  const handleAssignTicket = (ticketId: string, userId: string) => {
    const assignedMember = userId ? project.members?.find(m => m.userId === userId) : undefined;
    
    const updatedTickets = project.tickets?.map(ticket => 
      ticket.id === ticketId 
        ? { 
            ...ticket, 
            assignedTo: userId || undefined,
            assignedToName: assignedMember?.userName,
            updatedAt: new Date().toISOString() 
          }
        : ticket
    );

    onUpdateProject({ ...project, tickets: updatedTickets });
  };

  const toggleTicketExpanded = (ticketId: string) => {
    const newExpanded = new Set(expandedTickets);
    if (newExpanded.has(ticketId)) {
      newExpanded.delete(ticketId);
    } else {
      newExpanded.add(ticketId);
    }
    setExpandedTickets(newExpanded);
  };

  const handleAddComment = (ticketId: string) => {
    if (!user || !commentInputs[ticketId]?.trim()) return;

    const comment: TicketComment = {
      id: Date.now().toString(),
      content: commentInputs[ticketId].trim(),
      authorId: user.id,
      authorName: user.name,
      authorAvatar: user.avatar,
      createdAt: new Date().toISOString()
    };

    const updatedTickets = project.tickets?.map(ticket =>
      ticket.id === ticketId
        ? {
            ...ticket,
            comments: [...(ticket.comments || []), comment],
            updatedAt: new Date().toISOString()
          }
        : ticket
    );

    onUpdateProject({ ...project, tickets: updatedTickets });
    setCommentInputs({ ...commentInputs, [ticketId]: '' });
  };

  const handleDeleteComment = (ticketId: string, commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    const updatedTickets = project.tickets?.map(ticket =>
      ticket.id === ticketId
        ? {
            ...ticket,
            comments: ticket.comments?.filter(c => c.id !== commentId) || [],
            updatedAt: new Date().toISOString()
          }
        : ticket
    );

    onUpdateProject({ ...project, tickets: updatedTickets });
  };

  const getStatusIcon = (status: Ticket['status']) => {
    switch (status) {
      case 'todo': return <Circle size={16} />;
      case 'in-progress': return <Clock size={16} />;
      case 'review': return <AlertCircle size={16} />;
      case 'done': return <CheckCircle2 size={16} />;
    }
  };

  const getStatusColor = (status: Ticket['status']) => {
    switch (status) {
      case 'todo': return '#E5E7EB';
      case 'in-progress': return '#00F0FF';
      case 'review': return '#FFD700';
      case 'done': return '#06FFA5';
    }
  };

  const getPriorityColor = (priority: Ticket['priority']) => {
    switch (priority) {
      case 'low': return '#06FFA5';
      case 'medium': return '#FFD700';
      case 'high': return '#FF005C';
    }
  };

  const ticketsByStatus = {
    'todo': project.tickets?.filter(t => t.status === 'todo') || [],
    'in-progress': project.tickets?.filter(t => t.status === 'in-progress') || [],
    'review': project.tickets?.filter(t => t.status === 'review') || [],
    'done': project.tickets?.filter(t => t.status === 'done') || []
  };

  return (
    <div className="space-y-6">
      {isMember && (
        <div>
          {!showNewTicket ? (
            <button
              onClick={() => setShowNewTicket(true)}
              className="bg-[#00F0FF] border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-[#00D0DF] transition-colors"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              <Plus size={16} className="inline mr-2" />
              New Ticket
            </button>
          ) : (
            <div 
              className="border-4 border-black p-4 bg-white"
              style={{ boxShadow: '6px 6px 0 black' }}
            >
              <h4 className="font-bold uppercase text-sm mb-3">Create New Ticket</h4>
              <input
                type="text"
                value={newTicketTitle}
                onChange={(e) => setNewTicketTitle(e.target.value)}
                className="w-full px-4 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] mb-3"
                placeholder="Ticket title..."
              />
              <textarea
                value={newTicketDescription}
                onChange={(e) => setNewTicketDescription(e.target.value)}
                className="w-full px-4 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] resize-none mb-3"
                placeholder="Description..."
                rows={3}
              />
              <div className="mb-4">
                <label className="block font-bold text-xs uppercase mb-2">Priority</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(priority => (
                    <button
                      key={priority}
                      type="button"
                      onClick={() => setNewTicketPriority(priority)}
                      className={`px-4 py-2 border-4 border-black font-bold uppercase text-xs transition-colors ${
                        newTicketPriority === priority ? 'ring-4 ring-blue-500' : ''
                      }`}
                      style={{ backgroundColor: getPriorityColor(priority) }}
                    >
                      {priority}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block font-bold text-xs uppercase mb-2">Assign To (Optional)</label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full px-4 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
                >
                  <option value="">Unassigned</option>
                  {project.members?.map(member => (
                    <option key={member.userId} value={member.userId}>
                      {member.userName} ({member.role})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCreateTicket}
                  className="bg-[#06FFA5] border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-[#05E094]"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  Create
                </button>
                <button
                  onClick={() => {
                    setShowNewTicket(false);
                    setNewTicketTitle('');
                    setNewTicketDescription('');
                  }}
                  className="bg-gray-200 border-4 border-black px-6 py-2 font-bold uppercase text-sm hover:bg-gray-300"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Kanban Board */}
      <div className="grid grid-cols-4 gap-4">
        {(['todo', 'in-progress', 'review', 'done'] as const).map(status => (
          <div key={status} className="space-y-3">
            <div 
              className="border-4 border-black p-3 font-bold uppercase text-sm text-center"
              style={{ backgroundColor: getStatusColor(status) }}
            >
              {getStatusIcon(status)}
              <span className="ml-2">{status}</span>
              <span className="ml-2">({ticketsByStatus[status].length})</span>
            </div>

            <div className="space-y-3">
              {ticketsByStatus[status].map(ticket => (
                <div 
                  key={ticket.id}
                  className="border-4 border-black p-3 bg-white hover:shadow-lg transition-shadow"
                  style={{ boxShadow: '3px 3px 0 black' }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-bold text-sm flex-1">{ticket.title}</h5>
                    <div className="flex items-center gap-1">
                      <span 
                        className="px-2 py-1 border-2 border-black text-xs font-bold uppercase"
                        style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                      >
                        {ticket.priority}
                      </span>
                      {isAdmin && (
                        <button
                          onClick={() => handleDeleteTicket(ticket.id)}
                          className="p-1 hover:bg-[#FF005C] hover:text-white border-2 border-black transition-colors"
                          title="Delete ticket (Admin only)"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  {ticket.description && (
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">{ticket.description}</p>
                  )}
                  <p className="text-xs text-gray-500 mb-2">
                    Created by {ticket.createdByName}
                  </p>
                  {ticket.assignedToName && (
                    <div className="mb-2 px-2 py-1 bg-[#00F0FF] border-2 border-black text-xs">
                      <span className="font-bold">Assigned to:</span> {ticket.assignedToName}
                    </div>
                  )}
                  {isAdmin && (
                    <div className="mb-2">
                      <label className="block text-xs font-bold uppercase mb-1">Assign To:</label>
                      <select
                        value={ticket.assignedTo || ''}
                        onChange={(e) => handleAssignTicket(ticket.id, e.target.value)}
                        className="w-full px-2 py-1 border-2 border-black text-xs"
                      >
                        <option value="">Unassigned</option>
                        {project.members?.map(member => (
                          <option key={member.userId} value={member.userId}>
                            {member.userName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {isMember && (
                    <select
                      value={ticket.status}
                      onChange={(e) => handleUpdateTicketStatus(ticket.id, e.target.value as Ticket['status'])}
                      className="w-full px-2 py-1 border-2 border-black text-xs font-bold uppercase mb-2"
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="done">Done</option>
                    </select>
                  )}

                  {/* Comments Section */}
                  <div className="mt-2 border-t-2 border-gray-300 pt-2">
                    <button
                      onClick={() => toggleTicketExpanded(ticket.id)}
                      className="w-full flex items-center justify-between text-xs font-bold uppercase hover:bg-gray-100 p-1"
                    >
                      <span className="flex items-center gap-1">
                        <MessageSquare size={12} />
                        Comments ({ticket.comments?.length || 0})
                      </span>
                      {expandedTickets.has(ticket.id) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {expandedTickets.has(ticket.id) && (
                      <div className="mt-2 space-y-2">
                        {/* Existing Comments */}
                        {ticket.comments && ticket.comments.length > 0 && (
                          <div className="space-y-2 max-h-40 overflow-y-auto">
                            {ticket.comments.map(comment => (
                              <div key={comment.id} className="bg-gray-50 p-2 border border-gray-300 text-xs">
                                <div className="flex items-start justify-between mb-1">
                                  <div className="flex items-center gap-1">
                                    <div className="w-5 h-5 bg-[#00F0FF] border border-black flex items-center justify-center font-bold text-[10px]">
                                      {comment.authorAvatar || comment.authorName.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="font-bold">{comment.authorName}</span>
                                    <span className="text-gray-500 text-[10px]">
                                      {new Date(comment.createdAt).toLocaleString()}
                                    </span>
                                  </div>
                                  {(isAdmin || user?.id === comment.authorId) && (
                                    <button
                                      onClick={() => handleDeleteComment(ticket.id, comment.id)}
                                      className="p-0.5 hover:bg-red-500 hover:text-white border border-black"
                                      title="Delete comment"
                                    >
                                      <Trash2 size={10} />
                                    </button>
                                  )}
                                </div>
                                <p className="text-xs">{comment.content}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Add Comment Input */}
                        {isMember && (
                          <div className="flex gap-1">
                            <input
                              type="text"
                              value={commentInputs[ticket.id] || ''}
                              onChange={(e) => setCommentInputs({ ...commentInputs, [ticket.id]: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddComment(ticket.id);
                                }
                              }}
                              className="flex-1 px-2 py-1 border-2 border-black text-xs focus:outline-none"
                              placeholder="Add a comment..."
                            />
                            <button
                              onClick={() => handleAddComment(ticket.id)}
                              className="bg-[#00F0FF] border-2 border-black px-2 py-1 hover:bg-[#00D0DF]"
                              title="Send comment"
                            >
                              <Send size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {!project.tickets || project.tickets.length === 0 ? (
        <div className="text-center py-8 text-gray-600">
          <CheckSquare size={48} className="mx-auto mb-3 text-gray-400" />
          <p className="font-bold">No tickets yet</p>
          <p className="text-sm">Create your first ticket to start tracking work!</p>
        </div>
      ) : null}
    </div>
  );
};

// Team Tab Component
const TeamTab: React.FC<{ 
  project: Project; 
  onUpdateProject: (project: Project) => void; 
  isCreator: boolean;
  isAdmin: boolean;
}> = ({ project, onUpdateProject, isCreator, isAdmin }) => {
  const [inviteEmail, setInviteEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useAuth();

  const handleInviteUser = () => {
    if (!inviteEmail.trim()) {
      setError('Please enter an email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    // Check if already invited
    if (project.invitedUsers?.includes(inviteEmail)) {
      setError('This user has already been invited');
      return;
    }

    // Add to invited users list
    const updatedProject = {
      ...project,
      invitedUsers: [...(project.invitedUsers || []), inviteEmail]
    };

    onUpdateProject(updatedProject);
    setSuccess(`Invited ${inviteEmail} successfully!`);
    setInviteEmail('');
    setError('');
    
    // Clear success message after 3 seconds
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRemoveInvite = (email: string) => {
    const updatedProject = {
      ...project,
      invitedUsers: project.invitedUsers?.filter(e => e !== email) || []
    };
    onUpdateProject(updatedProject);
  };

  const handleAcceptJoinRequest = (request: JoinRequest) => {
    const newMember: ProjectMember = {
      userId: request.userId,
      userName: request.userName,
      userAvatar: request.userAvatar,
      role: 'member',
      joinedDate: new Date().toISOString()
    };

    const updatedProject = {
      ...project,
      members: [...(project.members || []), newMember],
      joinRequests: project.joinRequests?.filter(r => r.userId !== request.userId) || [],
      volunteers: project.volunteers + 1
    };

    onUpdateProject(updatedProject);
    setSuccess(`${request.userName} has been added to the project!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRejectJoinRequest = (request: JoinRequest) => {
    const updatedProject = {
      ...project,
      joinRequests: project.joinRequests?.filter(r => r.userId !== request.userId) || []
    };

    onUpdateProject(updatedProject);
  };

  const handlePromoteToAdmin = (member: ProjectMember) => {
    if (!isCreator && member.role === 'creator') return; // Only creator can modify other creators
    
    const updatedMembers = project.members?.map(m => 
      m.userId === member.userId 
        ? { ...m, role: 'admin' as const }
        : m
    );

    onUpdateProject({ ...project, members: updatedMembers });
    setSuccess(`${member.userName} has been promoted to admin!`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleDemoteFromAdmin = (member: ProjectMember) => {
    if (member.role === 'creator') return; // Can't demote creator
    
    const updatedMembers = project.members?.map(m => 
      m.userId === member.userId 
        ? { ...m, role: 'member' as const }
        : m
    );

    onUpdateProject({ ...project, members: updatedMembers });
    setSuccess(`${member.userName} has been demoted to member.`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleRemoveMember = (member: ProjectMember) => {
    if (member.role === 'creator') return; // Can't remove creator
    
    if (!window.confirm(`Are you sure you want to remove ${member.userName} from the project?`)) {
      return;
    }

    const updatedProject = {
      ...project,
      members: project.members?.filter(m => m.userId !== member.userId) || [],
      volunteers: Math.max(0, project.volunteers - 1)
    };

    onUpdateProject(updatedProject);
  };

  return (
    <div className="space-y-6">
      {/* Join Requests Section - Only for admins */}
      {isAdmin && project.joinRequests && project.joinRequests.length > 0 && (
        <div 
          className="border-4 border-black p-4 bg-[#00F0FF]"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h3 className="font-bold uppercase text-lg mb-3 flex items-center gap-2">
            <UserPlus size={20} />
            Pending Join Requests ({project.joinRequests.length})
          </h3>
          <p className="text-sm mb-4">
            Review and approve users who want to join this project.
          </p>
          
          <div className="space-y-3">
            {project.joinRequests.map(request => (
              <div 
                key={request.userId}
                className="bg-white border-4 border-black p-4"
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
                      onClick={() => handleAcceptJoinRequest(request)}
                      className="bg-[#06FFA5] border-4 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#05E094]"
                      style={{ boxShadow: '3px 3px 0 black' }}
                      title="Accept request"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => handleRejectJoinRequest(request)}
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

      {/* Invite Section - Only for private projects and creator */}
      {project.isPrivate && isCreator && (
        <div 
          className="border-4 border-black p-4 bg-[#FFD700]"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h3 className="font-bold uppercase text-lg mb-3 flex items-center gap-2">
            🔒 Invite Users to Private Project
          </h3>
          <p className="text-sm mb-4">
            This is a private project. Only invited users can see and join it.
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
          {project.invitedUsers && project.invitedUsers.length > 0 && (
            <div className="mt-4">
              <p className="font-bold text-sm uppercase mb-2">Invited Users ({project.invitedUsers.length})</p>
              <div className="space-y-2">
                {project.invitedUsers.map(email => (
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

      {/* Current Team Members */}
      <div>
        <h3 className="font-bold uppercase text-lg mb-3 border-b-4 border-black pb-2">
          Current Team Members ({project.members?.length || 0})
        </h3>
        {project.members && project.members.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {project.members.map(member => {
              const isCurrentUser = user?.id === member.userId;
              const canManage = isAdmin && !isCurrentUser && member.role !== 'creator';
              const canPromote = canManage && member.role === 'member';
              const canDemote = canManage && member.role === 'admin' && isCreator;

              return (
                <div 
                  key={member.userId}
                  className="border-4 border-black p-4 bg-white"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-12 h-12 bg-[#00F0FF] border-2 border-black flex items-center justify-center font-bold text-lg">
                        {member.userAvatar || member.userName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-bold">{member.userName}</p>
                          {isCurrentUser && <span className="text-xs text-gray-600">(You)</span>}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span 
                            className="text-xs px-2 py-1 border-2 border-black inline-flex items-center gap-1 font-bold uppercase"
                            style={{ 
                              backgroundColor: 
                                member.role === 'creator' ? '#FFD700' : 
                                member.role === 'admin' ? '#FF005C' : 
                                '#06FFA5' 
                            }}
                          >
                            {member.role === 'creator' && <Crown size={12} />}
                            {member.role === 'admin' && <Shield size={12} />}
                            {member.role}
                          </span>
                          <p className="text-xs text-gray-600">
                            Joined {new Date(member.joinedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Admin Management Buttons */}
                    {canManage && (
                      <div className="flex flex-col gap-2 ml-2">
                        {canPromote && (
                          <button
                            onClick={() => handlePromoteToAdmin(member)}
                            className="bg-[#FF005C] text-white border-2 border-black px-3 py-1 font-bold uppercase text-xs hover:bg-[#DD004A] flex items-center gap-1"
                            title="Promote to Admin"
                          >
                            <Shield size={12} />
                            Promote
                          </button>
                        )}
                        {canDemote && (
                          <button
                            onClick={() => handleDemoteFromAdmin(member)}
                            className="bg-[#FFD700] border-2 border-black px-3 py-1 font-bold uppercase text-xs hover:bg-[#E5C700] flex items-center gap-1"
                            title="Demote to Member"
                          >
                            Demote
                          </button>
                        )}
                        <button
                          onClick={() => handleRemoveMember(member)}
                          className="bg-gray-200 border-2 border-black px-3 py-1 font-bold uppercase text-xs hover:bg-gray-300 flex items-center gap-1"
                          title="Remove from project"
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
            <p className="font-bold">No team members yet</p>
            <p className="text-sm">Be the first to join this project!</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Images Tab Component
const ImagesTab: React.FC<{
  project: Project;
  onUpdateProject: (project: Project) => void;
  isAdmin: boolean;
}> = ({ project, onUpdateProject, isAdmin }) => {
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
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        
        const newImage: ProjectImage = {
          id: Date.now().toString(),
          url: base64,
          caption: newCaption.trim() || undefined,
          uploadedBy: user.id,
          uploadedByName: user.name,
          uploadedAt: new Date().toISOString()
        };

        const updatedProject = {
          ...project,
          images: [...(project.images || []), newImage]
        };

        onUpdateProject(updatedProject);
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

    const updatedProject = {
      ...project,
      images: project.images?.filter(img => img.id !== imageId) || []
    };

    onUpdateProject(updatedProject);
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div 
          className="border-4 border-black p-4 bg-[#00F0FF]"
          style={{ boxShadow: '6px 6px 0 black' }}
        >
          <h3 className="font-bold uppercase text-lg mb-3 flex items-center gap-2">
            <Upload size={20} />
            Upload Image
          </h3>
          <p className="text-sm mb-4">
            Share photos of your project (Max 2MB, JPEG/PNG/GIF)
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
                className="w-full px-4 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                placeholder="Add a caption..."
                maxLength={200}
              />
            </div>

            <div>
              <label 
                className={`block w-full bg-[#FFD700] border-4 border-black px-6 py-3 font-bold uppercase text-sm text-center cursor-pointer transition-colors ${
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
          Gallery ({project.images?.length || 0})
        </h3>

        {project.images && project.images.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {project.images.map((image) => (
              <div 
                key={image.id}
                className="border-4 border-black bg-white"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                <div className="aspect-video relative bg-gray-100">
                  <img 
                    src={image.url} 
                    alt={image.caption || 'Project image'} 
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
  project: Project;
  onUpdateProject: (project: Project) => void;
}> = ({ project, onUpdateProject }) => {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [longDescription, setLongDescription] = useState(project.longDescription || '');
  const [status, setStatus] = useState(project.status);
  const [category, setCategory] = useState(project.category);
  const [color, setColor] = useState(project.color);
  const [icon, setIcon] = useState(project.icon || '');
  const [isPrivate, setIsPrivate] = useState(project.isPrivate || false);
  const [success, setSuccess] = useState('');

  const categories = ['Environment', 'Social', 'Culture', 'Transport', 'Education', 'Recreation', 'Health', 'Other'];
  
  const availableColors = ['#00F0FF', '#FF005C', '#FFD700', '#06FFA5', '#9D4EDD', '#FF6B35', '#4ECDC4', '#F72585'];
  
  const availableIcons = ['🧹', '🌱', '🍎', '🎨', '🚲', '📚', '🎪', '💻', '🏥', '🎭', '🎯', '⚽', '🎵', '🔧', '🌍', '♻️'];

  const handleSave = () => {
    const updatedProject = {
      ...project,
      name: name.trim(),
      description: description.trim(),
      longDescription: longDescription.trim() || description.trim(),
      status,
      category,
      color,
      icon,
      isPrivate
    };

    onUpdateProject(updatedProject);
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
          Project Settings
        </h3>
        <p className="text-sm">
          Edit your project details. These changes will be visible to all members.
        </p>
      </div>

      {success && (
        <div className="bg-[#06FFA5] text-black px-4 py-3 border-4 border-black font-bold text-sm">
          ✓ {success}
        </div>
      )}

      {/* Project Name */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Project Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
          placeholder="Project name..."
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
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] resize-none"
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
          className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] resize-none"
          placeholder="Detailed description..."
          rows={4}
        />
      </div>

      {/* Category and Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-bold text-sm uppercase mb-2">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-sm uppercase mb-2">
            Status *
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Project['status'])}
            className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
          >
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Color Selection */}
      <div>
        <label className="block font-bold text-sm uppercase mb-2">
          Project Color *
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
          Project Icon *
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
              <p className="font-bold text-sm">Private Project</p>
              <p className="text-xs text-gray-700 mt-1">
                Only invited members can see and join this project.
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
              <p className="font-bold text-lg">{name || 'Project Name'}</p>
              {isPrivate && <span className="text-xl">🔒</span>}
            </div>
            <p className="text-sm">{category}</p>
            <span 
              className="text-xs px-2 py-1 border-2 border-black inline-block mt-1 font-bold uppercase"
              style={{ 
                backgroundColor: status === 'active' ? '#06FFA5' : status === 'planning' ? '#FFD700' : '#00F0FF'
              }}
            >
              {status}
            </span>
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

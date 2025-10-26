import React, { useState } from 'react';
import { ProjectCard } from './ProjectCard';
import { EventCard } from './EventCard';
import { AlertCard } from './AlertCard';
import { Project, Event, Alert, INTEREST_CATEGORIES } from '../types';
import { MapPin, Plus, List, User as UserIcon, LogOut, LogIn, Search, Calendar, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';
import { ProfileModal } from './ProfileModal';

// Sidebar component props
export interface SidebarProps {
  projects: Project[];
  events: Event[];
  alerts: Alert[];
  onDeleteProject: (id: string) => void;
  onOpenProject: (project: Project) => void;
  onDeleteEvent: (id: string) => void;
  onOpenEvent: (event: Event) => void;
  onShowOnMap: (lat: number, lng: number, name?: string, color?: string) => void;
  onClearAllProjects: () => void;
  onCreateProject: () => void;
  onCreateEvent: () => void;
  onAlertRespond: (alertId: string, message: string, contactInfo?: string) => void;
  onAlertResolve: (alertId: string) => void;
  onAlertConfirm: (alertId: string, message?: string) => void;
  onDeleteAlertResponse: (alertId: string, responseId: string) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  userLocation: { lat: number; lng: number; accuracy: number | null } | void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  projects,
  events,
  alerts,
  onDeleteProject,
  onOpenProject,
  onDeleteEvent,
  onOpenEvent,
  onShowOnMap,
  onClearAllProjects,
  onCreateProject,
  onCreateEvent,
  onAlertRespond,
  onAlertResolve,
  onAlertConfirm,
  onDeleteAlertResponse,
  onDragStart,
  onDragEnd,
  userLocation,
  searchQuery,
  onSearchChange
}) => {
  const [activeTab, setActiveTab] = React.useState<'create' | 'projects' | 'events' | 'alerts' | 'foryou'>('create');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showOnlyJoinedEvents, setShowOnlyJoinedEvents] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
    setShowProfileModal(false);
  };

  // Filter events based on joined status
  const getFilteredEvents = () => {
    if (!showOnlyJoinedEvents || !user) {
      return events;
    }
    
    return events.filter(event => 
      event.attendees?.some(a => a.userId === user.id) || event.createdBy === user.id
    );
  };

  // Get recommended events based on user interests
  const getRecommendedEvents = () => {
    if (!user || !user.interests || user.interests.length === 0) {
      return events.slice(0, 10); // Return first 10 events if no interests
    }

    // Score events based on interest match
    const scoredEvents = events.map(event => {
      let score = 0;
      
      // Check if event category matches any user interest
      const eventCategoryLower = event.category.toLowerCase();
      user.interests?.forEach(interest => {
        const category = INTEREST_CATEGORIES.find(c => c.id === interest);
        if (category && eventCategoryLower.includes(category.name.toLowerCase())) {
          score += 10;
        }
      });

      // Boost score for upcoming events
      const eventDate = new Date(event.startDate);
      const now = new Date();
      const daysUntilEvent = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilEvent >= 0 && daysUntilEvent <= 7) {
        score += 5; // Boost events happening within a week
      } else if (daysUntilEvent > 7 && daysUntilEvent <= 30) {
        score += 3; // Moderate boost for events within a month
      }

      // Boost score for events with more attendees (popular events)
      score += Math.min(event.attendeeCount / 10, 3);

      return { event, score };
    });

    // Sort by score and return top events
    return scoredEvents
      .sort((a, b) => b.score - a.score)
      .map(item => item.event)
      .slice(0, 20);
  };

  const filteredEvents = getFilteredEvents();
  const recommendedEvents = getRecommendedEvents();

  return (
    <>
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <ProfileModal isOpen={showProfileModal} onClose={() => setShowProfileModal(false)} />
      
      <div className={`bg-white border-r-4 border-black h-screen flex transition-all duration-300 relative ${isCollapsed ? 'w-16' : 'w-96'}`}>
        {/* Collapse/Expand Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-1/2 transform -translate-y-1/2 bg-black text-white hover:bg-gray-800 transition-all duration-200 z-50 flex items-center justify-center group"
          style={{ 
            left: isCollapsed ? '56px' : '376px',
            width: '32px',
            height: '64px',
            borderRadius: '0 8px 8px 0',
            border: '3px solid black',
            borderLeft: 'none',
            boxShadow: '3px 3px 0 rgba(0, 0, 0, 0.2)'
          }}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <div className="relative">
            {isCollapsed ? (
              <ChevronRight size={20} className="group-hover:scale-110 transition-transform" />
            ) : (
              <ChevronLeft size={20} className="group-hover:scale-110 transition-transform" />
            )}
          </div>
        </button>

        {/* Collapsed State - Icon Only */}
        {isCollapsed ? (
          <div className="w-16 flex flex-col items-center py-6 gap-4">
            <button
              onClick={() => setIsCollapsed(false)}
              className="bg-[#FF005C] text-white border-2 border-black p-3 hover:bg-[#DD004A] transition-colors"
              style={{ boxShadow: '3px 3px 0 black' }}
              title="Expand Sidebar"
            >
              <Plus size={20} />
            </button>
            
            <button
              onClick={() => {
                setIsCollapsed(false);
                setActiveTab('projects');
              }}
              className="bg-[#00F0FF] border-2 border-black p-3 hover:bg-[#00D0DF] transition-colors"
              style={{ boxShadow: '3px 3px 0 black' }}
              title="Projects"
            >
              <List size={20} />
            </button>
            
            <button
              onClick={() => {
                setIsCollapsed(false);
                setActiveTab('events');
              }}
              className="bg-[#FFD700] border-2 border-black p-3 hover:bg-[#E5C700] transition-colors"
              style={{ boxShadow: '3px 3px 0 black' }}
              title="Events"
            >
              <Calendar size={20} />
            </button>

            {isAuthenticated && (
              <button
                onClick={() => {
                  setIsCollapsed(false);
                  setActiveTab('foryou');
                }}
                className="bg-[#9D4EDD] text-white border-2 border-black p-3 hover:bg-[#8B3FCC] transition-colors"
                style={{ boxShadow: '3px 3px 0 black' }}
                title="For You"
              >
                <Sparkles size={20} />
              </button>
            )}


            <div className="flex-1" />

            {isAuthenticated ? (
              <button
                onClick={() => {
                  setIsCollapsed(false);
                  setShowProfileModal(true);
                }}
                className="bg-[#00F0FF] text-black border-2 border-black p-3 hover:bg-[#00D0DF] transition-colors"
                style={{ boxShadow: '3px 3px 0 black' }}
                title="Profile"
              >
                <UserIcon size={20} />
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsCollapsed(false);
                  setShowAuthModal(true);
                }}
                className="bg-[#00F0FF] text-black border-2 border-black p-3 hover:bg-[#00D0DF] transition-colors"
                style={{ boxShadow: '3px 3px 0 black' }}
                title="Login"
              >
                <LogIn size={20} />
              </button>
            )}
          </div>
        ) : (
          /* Expanded State - Full Sidebar */
          <div className="flex-1 flex flex-col">
            <div className="bg-black text-white p-6 border-b-4 border-black">
              <div className="flex items-center justify-between mb-3">
                <h1 className="text-xl font-bold uppercase">Community Projects</h1>
                {isAuthenticated ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowProfileModal(true)}
                      className="bg-[#00F0FF] text-black border-2 border-white px-3 py-1 font-bold uppercase text-xs hover:bg-[#00D0DF] transition-colors"
                    >
                      <UserIcon size={14} className="inline mr-1" />
                      Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="bg-[#FF005C] border-2 border-white px-3 py-1 font-bold uppercase text-xs hover:bg-[#DD004A] transition-colors"
                    >
                      <LogOut size={14} className="inline mr-1" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="bg-[#00F0FF] text-black border-2 border-white px-4 py-2 font-bold uppercase text-xs hover:bg-[#00D0DF] transition-colors"
                  >
                    <LogIn size={14} className="inline mr-1" />
                    Login
                  </button>
                )}
              </div>

              {isAuthenticated && user && (
                <div className="mb-3 pb-3 border-b-2 border-gray-600">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#00F0FF] text-black border-2 border-white flex items-center justify-center font-bold">
                      {user.avatar || user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.projectsCreated} projects</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm mb-1">
                <MapPin size={16} className="text-[#00F0FF]" />
                <span className="font-mono">
                  {userLocation 
                    ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`
                    : 'Locating...'}
                </span>
              </div>
              {userLocation && userLocation.accuracy !== null && (
                <div className="text-xs mt-2 flex items-center gap-2">
                  <span 
                    className={`px-2 py-1 font-bold border-2 border-white ${
                      userLocation.accuracy < 50 
                        ? 'bg-[#06FFA5] text-black' 
                        : userLocation.accuracy < 100 
                        ? 'bg-[#FFD700] text-black' 
                        : 'bg-[#FF005C]'
                    }`}
                  >
                    {userLocation.accuracy < 50 
                      ? '🎯 High Accuracy' 
                      : userLocation.accuracy < 100 
                      ? '⚠️ Medium Accuracy' 
                      : '⚠️ Low Accuracy'}
                  </span>
                  <span className="font-mono">±{Math.round(userLocation.accuracy)}m</span>
                </div>
              )}
            </div>

            <div className="flex border-b-4 border-black overflow-x-auto">
              <button
                onClick={() => setActiveTab('create')}
                className={`flex-1 py-3 font-bold uppercase text-xs border-r-2 border-black transition-colors whitespace-nowrap ${
                  activeTab === 'create' 
                    ? 'bg-[#FF005C] text-white' 
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <Plus size={18} className="inline mr-1" />
                Add
              </button>
              <button
                onClick={() => setActiveTab('projects')}
                className={`flex-1 py-3 font-bold uppercase text-xs border-r-2 border-black transition-colors whitespace-nowrap ${
                  activeTab === 'projects' 
                    ? 'bg-[#00F0FF] text-black' 
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <List size={18} className="inline mr-1" />
                Projects
              </button>
              <button
                onClick={() => setActiveTab('events')}
                className={`flex-1 py-3 font-bold uppercase text-xs border-r-2 border-black transition-colors whitespace-nowrap ${
                  activeTab === 'events' 
                    ? 'bg-[#FFD700] text-black' 
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <Calendar size={18} className="inline mr-1" />
                Events
              </button>
              <button
                onClick={() => setActiveTab('alerts')}
                className={`flex-1 py-3 font-bold uppercase text-xs border-r-2 border-black transition-colors whitespace-nowrap ${
                  activeTab === 'alerts' 
                    ? 'bg-[#FF6B35] text-white' 
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <MapPin size={18} className="inline mr-1" />
                Alerts
              </button>
              {isAuthenticated && (
                <button
                  onClick={() => setActiveTab('foryou')}
                  className={`flex-1 py-3 font-bold uppercase text-xs border-r-2 border-black transition-colors whitespace-nowrap ${
                    activeTab === 'foryou' 
                      ? 'bg-[#9D4EDD] text-white' 
                      : 'bg-white hover:bg-gray-100'
                  }`}
                >
                  <Sparkles size={18} className="inline mr-1" />
                  For You
                </button>
              )}
            </div>

            {/* Search and Filter - For Projects, Events, and For You Tabs */}
            {(activeTab === 'projects' || activeTab === 'events' || activeTab === 'foryou') && (
              <div className="p-4 border-b-4 border-black bg-white space-y-3">
                {/* Search Bar - Only for projects and events */}
                {activeTab !== 'foryou' && (
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={activeTab === 'projects' ? "Search projects..." : "Search events..."}
                      className="w-full pl-10 pr-4 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] text-sm"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => onSearchChange('')}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-black font-bold"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}

                {/* For You Tab Header */}
                {activeTab === 'foryou' && (
                  <div 
                    className="bg-[#9D4EDD] text-white border-4 border-black p-4"
                    style={{ boxShadow: '4px 4px 0 black' }}
                  >
                    <h3 className="font-bold text-lg uppercase mb-2 flex items-center gap-2">
                      <Sparkles size={20} />
                      Recommended For You
                    </h3>
                    <p className="text-sm">
                      {user?.interests && user.interests.length > 0 
                        ? `Based on your interests: ${user.interests.map(id => INTEREST_CATEGORIES.find(c => c.id === id)?.name).filter(Boolean).join(', ')}`
                        : 'Complete your profile to get personalized recommendations!'}
                    </p>
                  </div>
                )}

                {/* Filter for Events - Show only joined */}
                {activeTab === 'events' && isAuthenticated && (
                  <div className="border-2 border-black p-2 bg-gray-50">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showOnlyJoinedEvents}
                        onChange={(e) => setShowOnlyJoinedEvents(e.target.checked)}
                        className="w-4 h-4 border-2 border-black"
                      />
                      <span className="text-xs font-bold">Show only joined events</span>
                    </label>
                  </div>
                )}

                {/* Info Banner */}
                {isAuthenticated && activeTab !== 'foryou' && (
                  <div className="bg-[#FFD700] border-2 border-black p-2">
                    <p className="text-xs font-bold">
                      <MapPin size={12} className="inline mr-1" />
                      {activeTab === 'events' 
                        ? 'Map shows all public events' 
                        : `Map shows only joined ${activeTab}`
                      }
                    </p>
                    <p className="text-xs mt-1">
                      {activeTab === 'events' 
                        ? 'Join events to see them in your sidebar!' 
                        : `Use search to find and join new ${activeTab}!`
                      }
                    </p>
                  </div>
                )}

                {/* Results count */}
                {activeTab !== 'foryou' && (
                  <div className="text-xs text-gray-600">
                    {activeTab === 'projects' 
                      ? searchQuery ? `Found ${projects.length} project${projects.length !== 1 ? 's' : ''}` : `${projects.length} project${projects.length !== 1 ? 's' : ''}`
                      : searchQuery ? `Found ${filteredEvents.length} event${filteredEvents.length !== 1 ? 's' : ''}` : `${filteredEvents.length} event${filteredEvents.length !== 1 ? 's' : ''}`
                    }
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'create' ? (
                <>
                  {!isAuthenticated && (
                    <div 
                      className="bg-[#FF005C] text-white border-4 border-black p-4 mb-4"
                      style={{ boxShadow: '6px 6px 0 black' }}
                    >
                      <p className="font-bold text-sm uppercase mb-2">
                        🔒 Login Required
                      </p>
                      <p className="text-xs mb-3">
                        Please login or create an account to create projects.
                      </p>
                      <button
                        onClick={() => setShowAuthModal(true)}
                        className="bg-white text-black border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-gray-100 transition-colors w-full"
                      >
                        <LogIn size={14} className="inline mr-1" />
                        Login / Sign Up
                      </button>
                    </div>
                  )}
                  
                  <div 
                    className="bg-[#FFD700] border-4 border-black p-4 mb-4"
                    style={{ boxShadow: '6px 6px 0 black' }}
                  >
                    <p className="font-bold text-sm uppercase mb-2">
                      🎯 Two Ways to Set Location
                    </p>
                    <ol className="text-xs space-y-1 list-decimal list-inside">
                      <li><strong>Drag & drop 📍</strong> the card below onto the map</li>
                      <li><strong>Click button</strong> and search for an address</li>
                    </ol>
                  </div>

                  {/* New Project Card */}
                  <div 
                    draggable={isAuthenticated}
                    onDragStart={(e) => {
                      if (!isAuthenticated) return;
                      
                      e.dataTransfer.effectAllowed = 'copy';
                      e.dataTransfer.setData('text/plain', 'new-project');
                      
                      const dragImage = document.createElement('div');
                      dragImage.innerHTML = '📍';
                      dragImage.style.fontSize = '48px';
                      dragImage.style.position = 'absolute';
                      dragImage.style.top = '-1000px';
                      document.body.appendChild(dragImage);
                      e.dataTransfer.setDragImage(dragImage, 24, 48);
                      
                      setTimeout(() => document.body.removeChild(dragImage), 0);
                      
                      onDragStart();
                    }}
                    onDragEnd={onDragEnd}
                    className={`bg-[#00F0FF] border-4 border-black p-6 mb-4 text-center ${
                      isAuthenticated ? 'cursor-grab active:cursor-grabbing hover:scale-102 transition-transform' : 'cursor-not-allowed opacity-75'
                    }`}
                    style={{ boxShadow: '6px 6px 0 black' }}
                  >
                    <div className="text-5xl mb-3">📍</div>
                    <h3 className="font-bold text-xl uppercase mb-2">New Project</h3>
                    <p className="text-sm mb-4">
                      {isAuthenticated 
                        ? 'Drag me to the map or click below!'
                        : 'Login required to create projects'}
                    </p>
                    <button
                      onClick={onCreateProject}
                      disabled={!isAuthenticated}
                      className="bg-[#06FFA5] border-4 border-black px-6 py-3 font-bold uppercase text-sm hover:bg-[#05E094] transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full"
                      style={{ boxShadow: '4px 4px 0 black' }}
                    >
                      <Plus size={20} className="inline mr-2" />
                      Create Project
                    </button>
                  </div>

                  {/* New Event Card */}
                  <div 
                    draggable={isAuthenticated}
                    onDragStart={(e) => {
                      if (!isAuthenticated) return;
                      
                      e.dataTransfer.effectAllowed = 'copy';
                      e.dataTransfer.setData('text/plain', 'new-event');
                      
                      const dragImage = document.createElement('div');
                      dragImage.innerHTML = '📅';
                      dragImage.style.fontSize = '48px';
                      dragImage.style.position = 'absolute';
                      dragImage.style.top = '-1000px';
                      document.body.appendChild(dragImage);
                      e.dataTransfer.setDragImage(dragImage, 24, 48);
                      
                      setTimeout(() => document.body.removeChild(dragImage), 0);
                      
                      onDragStart();
                    }}
                    onDragEnd={onDragEnd}
                    className={`bg-[#FF005C] border-4 border-black p-6 mb-4 text-center text-white ${
                      isAuthenticated ? 'cursor-grab active:cursor-grabbing hover:scale-102 transition-transform' : 'cursor-not-allowed opacity-75'
                    }`}
                    style={{ boxShadow: '6px 6px 0 black' }}
                  >
                    <div className="text-5xl mb-3">📅</div>
                    <h3 className="font-bold text-xl uppercase mb-2">New Event</h3>
                    <p className="text-sm mb-4">
                      {isAuthenticated 
                        ? 'Drag me to the map or click below!'
                        : 'Login required to create events'}
                    </p>
                    <button
                      onClick={onCreateEvent}
                      disabled={!isAuthenticated}
                      className="bg-[#FFD700] border-4 border-black px-6 py-3 font-bold uppercase text-sm hover:bg-[#E5C700] transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full text-black"
                      style={{ boxShadow: '4px 4px 0 black' }}
                    >
                      <Plus size={20} className="inline mr-2" />
                      Create Event
                    </button>
                  </div>


                  <div 
                    className="bg-white border-4 border-black p-4"
                    style={{ boxShadow: '6px 6px 0 black' }}
                  >
                    <h4 className="font-bold text-sm uppercase mb-3">✨ Features</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-[#06FFA5] font-bold">✓</span>
                        <span>Choose custom icons & colors</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#06FFA5] font-bold">✓</span>
                        <span>Set your project location</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#06FFA5] font-bold">✓</span>
                        <span>Invite team members</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#06FFA5] font-bold">✓</span>
                        <span>Track tasks & discussions</span>
                      </li>
                    </ul>
                  </div>
                </>
              ) : activeTab === 'projects' ? (
                <>
                  {projects.length === 0 ? (
                    <div 
                      className="bg-gray-100 border-4 border-black p-8 text-center"
                      style={{ boxShadow: '6px 6px 0 black' }}
                    >
                      {searchQuery ? (
                        <>
                          <Search size={48} className="mx-auto mb-3 text-gray-400" />
                          <p className="font-bold text-lg mb-2">No Results Found</p>
                          <p className="text-sm mb-2">No projects match "{searchQuery}"</p>
                          <button
                            onClick={() => onSearchChange('')}
                            className="bg-[#00F0FF] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#00D0DF] transition-colors mt-2"
                            style={{ boxShadow: '3px 3px 0 black' }}
                          >
                            Clear Search
                          </button>
                        </>
                      ) : (
                        <>
                          <List size={48} className="mx-auto mb-3 text-gray-400" />
                          <p className="font-bold text-lg mb-2">No Projects Yet</p>
                          <p className="text-sm mb-3">Create your first project or search to discover existing ones!</p>
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      {projects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onDelete={onDeleteProject}
                        onOpen={onOpenProject}
                        onShowOnMap={onShowOnMap}
                        />
                      ))}
                      
                      {projects.length > 0 && (
                        <button
                          onClick={onClearAllProjects}
                          className="w-full mt-4 bg-[#FF005C] text-white border-4 border-black px-4 py-3 font-bold uppercase text-sm hover:bg-[#DD004A] transition-colors"
                          style={{ boxShadow: '4px 4px 0 black' }}
                        >
                          🗑️ Clear All Projects
                        </button>
                      )}
                    </>
                  )}
                </>
              ) : activeTab === 'events' ? (
                <>
                  {filteredEvents.length === 0 ? (
                    <div 
                      className="bg-gray-100 border-4 border-black p-8 text-center"
                      style={{ boxShadow: '6px 6px 0 black' }}
                    >
                      {searchQuery ? (
                        <>
                          <Search size={48} className="mx-auto mb-3 text-gray-400" />
                          <p className="font-bold text-lg mb-2">No Results Found</p>
                          <p className="text-sm mb-2">No events match "{searchQuery}"</p>
                          <button
                            onClick={() => onSearchChange('')}
                            className="bg-[#FF005C] text-white border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#DD004A] transition-colors mt-2"
                            style={{ boxShadow: '3px 3px 0 black' }}
                          >
                            Clear Search
                          </button>
                        </>
                      ) : showOnlyJoinedEvents ? (
                        <>
                          <Calendar size={48} className="mx-auto mb-3 text-gray-400" />
                          <p className="font-bold text-lg mb-2">No Joined Events</p>
                          <p className="text-xs mb-3">You haven't joined any events yet. Uncheck the filter to see all events!</p>
                        </>
                      ) : (
                        <>
                          <Calendar size={48} className="mx-auto mb-3 text-gray-400" />
                          <p className="font-bold text-lg mb-2">No Events Yet</p>
                          <p className="text-sm mb-3">Create your first event or search to discover existing ones!</p>
                        </>
                      )}
                    </div>
                  ) : (
                    <>
                      {filteredEvents.map((event) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          onDelete={onDeleteEvent}
                          onOpen={onOpenEvent}
                          onShowOnMap={onShowOnMap}
                        />
                      ))}
                    </>
                  )}
                </>
              ) : activeTab === 'alerts' ? (
                <>
                  {alerts.length === 0 ? (
                    <div 
                      className="bg-gray-100 border-4 border-black p-8 text-center"
                      style={{ boxShadow: '6px 6px 0 black' }}
                    >
                      <MapPin size={48} className="mx-auto mb-3 text-gray-400" />
                      <p className="font-bold text-lg mb-2">No Alerts</p>
                      <p className="text-sm mb-4">
                        No active alerts in your area. Use the Alert button on the map to create one!
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mb-4">
                        <h3 className="font-bold text-lg uppercase mb-2">Active Alerts</h3>
                        <p className="text-sm text-gray-600">
                          Alerts within 500m of your location
                        </p>
                      </div>
                      {alerts.map((alert) => (
                        <AlertCard
                          key={alert.id}
                          alert={alert}
                          onRespond={onAlertRespond}
                          onResolve={onAlertResolve}
                          onConfirm={onAlertConfirm}
                          onDeleteResponse={onDeleteAlertResponse}
                          onShowOnMap={onShowOnMap}
                        />
                      ))}
                    </>
                  )}
                </>
              ) : activeTab === 'foryou' ? (
                <>
                  {!user?.interests || user.interests.length === 0 ? (
                    <div 
                      className="bg-[#9D4EDD] text-white border-4 border-black p-6 text-center"
                      style={{ boxShadow: '6px 6px 0 black' }}
                    >
                      <Sparkles size={48} className="mx-auto mb-3" />
                      <p className="font-bold text-lg mb-2">Set Your Interests</p>
                      <p className="text-sm mb-4">
                        Tell us what you're interested in to get personalized event recommendations!
                      </p>
                      <button
                        onClick={() => setShowProfileModal(true)}
                        className="bg-white text-black border-2 border-black px-6 py-3 font-bold uppercase text-sm hover:bg-gray-100 transition-colors"
                        style={{ boxShadow: '4px 4px 0 black' }}
                      >
                        Update Profile
                      </button>
                    </div>
                  ) : recommendedEvents.length === 0 ? (
                    <div 
                      className="bg-gray-100 border-4 border-black p-8 text-center"
                      style={{ boxShadow: '6px 6px 0 black' }}
                    >
                      <Calendar size={48} className="mx-auto mb-3 text-gray-400" />
                      <p className="font-bold text-lg mb-2">No Recommendations Yet</p>
                      <p className="text-sm mb-3">Check back later for events matching your interests!</p>
                    </div>
                  ) : (
                    <>
                      {recommendedEvents.map((event) => (
                        <EventCard
                          key={event.id}
                          event={event}
                          onDelete={onDeleteEvent}
                          onOpen={onOpenEvent}
                          onShowOnMap={onShowOnMap}
                        />
                      ))}
                    </>
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

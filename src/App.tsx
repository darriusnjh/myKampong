import React, { useState, useEffect } from 'react';
import { Map } from './components/Map';
import { Sidebar } from './components/Sidebar';
import { useGeolocation } from './hooks/useGeolocation';
import { Project, ProjectMember, Event, EventAttendee, Alert, AlertResponse, AlertConfirmation } from './types';
import { AlertCircle, X } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectCreateModal } from './components/ProjectCreateModal';
import { EventDetailModal } from './components/EventDetailModal';
import { EventCreateModal } from './components/EventCreateModal';
import { OnboardingModal } from './components/OnboardingModal';
import { AlertCreateModal } from './components/AlertCreateModal';
import { ChatInterface } from './components/ChatInterface';

const descriptions = [
  'Building a sustainable future together',
  'Creating green spaces for our community',
  'Bringing neighbors together through action',
  'Making our streets cleaner and safer',
  'Fostering creativity and local culture',
  'Supporting those in need',
  'Empowering through education',
  'Promoting healthy lifestyles'
];

const statuses: Array<'active' | 'planning' | 'completed'> = ['active', 'planning', 'completed'];

function App() {
  const { latitude, longitude, accuracy, error, loading } = useGeolocation();
  const { user, updateProfile, showOnboarding, completeOnboarding } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dropLocation, setDropLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
  const [tempMarker, setTempMarker] = useState<{ lat: number; lng: number; name: string; color: string } | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showCreateAlertModal, setShowCreateAlertModal] = useState(false);
  const [showChatInterface, setShowChatInterface] = useState(false);

  const defaultCenter: [number, number] = [40.7128, -74.0060]; // NYC
  const userLocation: [number, number] = latitude && longitude 
    ? [latitude, longitude] 
    : defaultCenter;
  const mapViewCenter: [number, number] = mapCenter || userLocation;

  // Load projects from localStorage on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem('projects');
    if (savedProjects) {
      try {
        setProjects(JSON.parse(savedProjects));
      } catch (error) {
        console.error('Failed to load projects from localStorage', error);
      }
    }
  }, []);

  // Save projects to localStorage whenever they change
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem('projects', JSON.stringify(projects));
    }
  }, [projects]);

  // Load events from localStorage on mount
  useEffect(() => {
    const savedEvents = localStorage.getItem('events');
    if (savedEvents) {
      try {
        setEvents(JSON.parse(savedEvents));
      } catch (error) {
        console.error('Failed to load events from localStorage', error);
      }
    }
  }, []);

  // Save events to localStorage whenever they change
  useEffect(() => {
    if (events.length > 0) {
      localStorage.setItem('events', JSON.stringify(events));
    }
  }, [events]);

  // Load alerts from localStorage on mount
  useEffect(() => {
    const savedAlerts = localStorage.getItem('alerts');
    if (savedAlerts) {
      try {
        setAlerts(JSON.parse(savedAlerts));
      } catch (error) {
        console.error('Failed to load alerts from localStorage', error);
      }
    }
  }, []);

  // Save alerts to localStorage whenever they change
  useEffect(() => {
    if (alerts.length > 0) {
      localStorage.setItem('alerts', JSON.stringify(alerts));
    }
  }, [alerts]);


  // Initialize with demo projects only if no projects exist and location is available
  useEffect(() => {
    if (latitude && longitude && projects.length === 0) {
      const savedProjects = localStorage.getItem('projects');
      if (!savedProjects) {
        const initialProjects: Project[] = [
        {
          id: '1',
          name: 'Central Park Cleanup',
          category: 'Environment',
          description: 'Monthly cleanup event to keep our park beautiful',
          longDescription: 'Join us every first Saturday of the month for our Central Park cleanup initiative. We provide all cleaning supplies, gloves, and refreshments. This is a great opportunity to meet your neighbors and make a positive impact on our community!',
          lat: latitude + 0.01,
          lng: longitude + 0.01,
          color: '#00F0FF',
          icon: '🧹',
          volunteers: 24,
          status: 'active',
          createdBy: 'demo1',
          createdByName: 'Sarah Johnson',
          members: [],
          tickets: [],
          forumPosts: [],
          joinRequests: [],
          startDate: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Community Garden',
          category: 'Environment',
          description: 'Growing fresh vegetables for local families',
          longDescription: 'Our community garden project aims to provide fresh, organic vegetables to local families while teaching sustainable gardening practices. We have 20 plots available and welcome volunteers of all skill levels.',
          lat: latitude - 0.008,
          lng: longitude + 0.012,
          color: '#06FFA5',
          icon: '🌱',
          volunteers: 18,
          status: 'active',
          createdBy: 'demo2',
          createdByName: 'Mike Chen',
          members: [],
          tickets: [],
          forumPosts: [],
          joinRequests: [],
        },
        {
          id: '3',
          name: 'Food Bank Drive',
          category: 'Social',
          description: 'Collecting donations for families in need',
          longDescription: 'Help us collect and distribute food to families in need. We are accepting non-perishable food items, and volunteers are needed for sorting, packing, and distribution.',
          lat: latitude + 0.015,
          lng: longitude - 0.01,
          color: '#FFD700',
          icon: '🍎',
          volunteers: 32,
          status: 'planning',
          createdBy: 'demo3',
          createdByName: 'Emily Rodriguez',
          members: [],
          tickets: [],
          forumPosts: [],
          joinRequests: [],
        },
        {
          id: '4',
          name: 'Street Art Festival',
          category: 'Culture',
          description: 'Celebrating local artists with murals',
          longDescription: 'An annual celebration of street art featuring local and international artists. The festival includes live painting, workshops, and guided tours of existing murals in the neighborhood.',
          lat: latitude - 0.012,
          lng: longitude - 0.008,
          color: '#9D4EDD',
          icon: '🎨',
          volunteers: 45,
          status: 'completed',
          createdBy: 'demo4',
          createdByName: 'Alex Kumar',
          members: [],
          tickets: [],
          forumPosts: [],
          joinRequests: [],
        },
        {
          id: '5',
          name: 'Bike Lane Project',
          category: 'Transport',
          description: 'Advocating for safer cycling infrastructure',
          longDescription: 'Join our advocacy group to push for safer bike lanes in our community. We organize community meetings, gather signatures, and work with city planners to improve cycling infrastructure.',
          lat: latitude + 0.005,
          lng: longitude + 0.018,
          color: '#FF005C',
          icon: '🚲',
          volunteers: 28,
          status: 'active',
          createdBy: 'demo5',
          createdByName: 'Jordan Lee',
          members: [],
          tickets: [],
          forumPosts: [],
          joinRequests: [],
        }
      ];
      setProjects(initialProjects);
      }
    }
  }, [latitude, longitude, projects.length]);

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleMapDrop = (lat: number, lng: number, itemType?: string) => {
    setDropLocation({ lat, lng });
    // Determine which modal to show based on drag data
    if (itemType === 'new-event') {
      setShowCreateEventModal(true);
    } else if (itemType === 'new-alert') {
      setShowCreateAlertModal(true);
    } else {
      // Default to project for backward compatibility
      setShowCreateModal(true);
    }
    setIsDragging(false);
  };

  const handleCreateProject = (projectData: {
    name: string;
    category: string;
    description: string;
    longDescription: string;
    color: string;
    icon: string;
    lat: number;
    lng: number;
    isPrivate: boolean;
  }) => {
    if (!user) return;

    const creatorMember: ProjectMember = {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      role: 'creator',
      joinedDate: new Date().toISOString()
    };

    const newProject: Project = {
      id: Date.now().toString(),
      name: projectData.name,
      category: projectData.category,
      description: projectData.description,
      longDescription: projectData.longDescription,
      lat: projectData.lat,
      lng: projectData.lng,
      color: projectData.color,
      icon: projectData.icon,
      volunteers: 1,
      status: 'planning',
      createdBy: user.id,
      createdByName: user.name,
      members: [creatorMember],
      tickets: [],
      forumPosts: [],
      joinRequests: [],
      startDate: new Date().toISOString(),
      isPrivate: projectData.isPrivate,
      invitedUsers: []
    };

    setProjects([...projects, newProject]);
    setDropLocation(null);
    
    // Increment user's project count
    updateProfile({ projectsCreated: user.projectsCreated + 1 });
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setDropLocation(null);
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
    setSelectedProject(updatedProject);
  };

  const handleOpenProject = (project: Project) => {
    setSelectedProject(project);
  };

  const handleDeleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const handleClearAllProjects = () => {
    if (window.confirm('Are you sure you want to delete ALL projects? This cannot be undone.')) {
      setProjects([]);
      localStorage.removeItem('projects');
    }
  };

  // Event handlers
  const handleCreateEvent = (eventData: {
    name: string;
    category: string;
    description: string;
    longDescription: string;
    color: string;
    icon: string;
    lat: number;
    lng: number;
    startDate: string;
    endDate: string;
    isPrivate: boolean;
  }) => {
    if (!user) return;

    const creatorAttendee: EventAttendee = {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userAvatar: user.avatar,
      role: 'creator',
      signedUpDate: new Date().toISOString()
    };

    const newEvent: Event = {
      id: Date.now().toString(),
      name: eventData.name,
      category: eventData.category,
      description: eventData.description,
      longDescription: eventData.longDescription,
      lat: eventData.lat,
      lng: eventData.lng,
      color: eventData.color,
      icon: eventData.icon,
      attendeeCount: 1,
      startDate: eventData.startDate,
      endDate: eventData.endDate,
      createdBy: user.id,
      createdByName: user.name,
      attendees: [creatorAttendee],
      forumPosts: [],
      signupRequests: [],
      isPrivate: eventData.isPrivate,
      invitedUsers: []
    };

    setEvents([...events, newEvent]);
    setDropLocation(null);
    
    updateProfile({ projectsCreated: user.projectsCreated + 1 });
  };

  const handleUpdateEvent = (updatedEvent: Event) => {
    setEvents(events.map(e => e.id === updatedEvent.id ? updatedEvent : e));
    setSelectedEvent(updatedEvent);
  };

  const handleOpenEvent = (event: Event) => {
    setSelectedEvent(event);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  const handleShowOnMap = (lat: number, lng: number, name?: string, color?: string) => {
    setMapCenter([lat, lng]);
    // Set temporary marker if name and color are provided
    if (name && color) {
      setTempMarker({ lat, lng, name, color });
    } else {
      setTempMarker(null);
    }
    // Close any open modals
    setSelectedProject(null);
    setSelectedEvent(null);
  };

  const handleMapClick = () => {
    // Clear temporary marker when clicking on map
    setTempMarker(null);
  };

  // Alert handlers
  const handleCreateAlert = (alertData: {
    type: 'help_request' | 'hazard_report';
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    contactInfo?: string;
    lat: number;
    lng: number;
  }) => {
    console.log('Creating alert with data:', alertData);
    
    if (!user) {
      console.error('No user found when creating alert');
      return;
    }

    try {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes from now

    const getAlertColor = (type: string, priority: string) => {
      if (type === 'help_request') {
        switch (priority) {
          case 'urgent': return '#FF005C';
          case 'high': return '#FF6B35';
          case 'medium': return '#FFD700';
          case 'low': return '#06FFA5';
          default: return '#FFD700';
        }
      } else { // hazard_report
        switch (priority) {
          case 'urgent': return '#8B0000';
          case 'high': return '#FF4500';
          case 'medium': return '#FF8C00';
          case 'low': return '#FFD700';
          default: return '#FF8C00';
        }
      }
    };

    const getAlertIcon = (type: string, priority: string) => {
      if (type === 'help_request') {
        return priority === 'urgent' ? '🆘' : '🤝';
      } else {
        return priority === 'urgent' ? '🚨' : '⚠️';
      }
    };

    const newAlert: Alert = {
      id: Date.now().toString(),
      type: alertData.type,
      title: alertData.title,
      description: alertData.description,
      lat: alertData.lat,
      lng: alertData.lng,
      createdBy: user.id,
      createdByName: user.name,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'active',
      priority: alertData.priority,
      contactInfo: alertData.contactInfo,
      color: getAlertColor(alertData.type, alertData.priority),
      icon: getAlertIcon(alertData.type, alertData.priority),
      responses: [],
      confirmations: [],
      isExtended: false
    };

      console.log('New alert created:', newAlert);
      setAlerts([...alerts, newAlert]);
      setDropLocation(null);
      console.log('Alert added to state successfully');
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const handleAlertRespond = (alertId: string, message: string, contactInfo?: string) => {
    if (!user) return;

    const newResponse: AlertResponse = {
      id: Date.now().toString(),
      alertId,
      responderId: user.id,
      responderName: user.name,
      responderAvatar: user.avatar,
      message,
      contactInfo,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    const updatedAlerts = alerts.map(alert => {
      if (alert.id === alertId) {
        return {
          ...alert,
          responses: [...(alert.responses || []), newResponse]
        };
      }
      return alert;
    });

    setAlerts(updatedAlerts);
  };

  const handleAlertResolve = (alertId: string) => {
    const updatedAlerts = alerts.map(alert => {
      if (alert.id === alertId) {
        return {
          ...alert,
          status: 'resolved' as const
        };
      }
      return alert;
    });

    setAlerts(updatedAlerts);
  };

  const handleDeleteAlertResponse = (alertId: string, responseId: string) => {
    const updatedAlerts = alerts.map(alert => {
      if (alert.id === alertId) {
        return {
          ...alert,
          responses: alert.responses?.filter(response => response.id !== responseId) || []
        };
      }
      return alert;
    });

    setAlerts(updatedAlerts);
  };

  const handleAlertConfirm = (alertId: string, message?: string) => {
    if (!user) return;

    const newConfirmation: AlertConfirmation = {
      id: Date.now().toString(),
      alertId,
      confirmerId: user.id,
      confirmerName: user.name,
      confirmerAvatar: user.avatar,
      message,
      createdAt: new Date().toISOString()
    };

    const updatedAlerts = alerts.map(alert => {
      if (alert.id === alertId) {
        const updatedConfirmations = [...(alert.confirmations || []), newConfirmation];
        
        // For hazard reports, extend the alert if it has 2+ confirmations and hasn't been extended yet
        let shouldExtend = false;
        if (alert.type === 'hazard_report' && updatedConfirmations.length >= 2 && !alert.isExtended) {
          shouldExtend = true;
        }

        return {
          ...alert,
          confirmations: updatedConfirmations,
          isExtended: shouldExtend,
          expiresAt: shouldExtend 
            ? new Date(Date.now() + 30 * 60 * 1000).toISOString() // Extend by another 30 minutes
            : alert.expiresAt
        };
      }
      return alert;
    });

    setAlerts(updatedAlerts);
  };


  // Calculate distance between two points in meters using Haversine formula
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Filter alerts based on distance (500m radius) and status
  const getVisibleAlerts = () => {
    if (!user || !latitude || !longitude) return [];

    const now = new Date();
    const expiredAlerts: string[] = [];
    
    const visibleAlerts = alerts.filter(alert => {
      // Only show active alerts
      if (alert.status !== 'active') return false;
      
      // Check if alert has expired
      if (new Date(alert.expiresAt) < now) {
        expiredAlerts.push(alert.id);
        return false;
      }
      
      // Check distance (500m = 0.5km)
      const distance = calculateDistance(latitude, longitude, alert.lat, alert.lng);
      return distance <= 500;
    });

    // Mark expired alerts outside of the filter to avoid side effects
    if (expiredAlerts.length > 0) {
      const updatedAlerts = alerts.map(a => 
        expiredAlerts.includes(a.id) ? { ...a, status: 'expired' as const } : a
      );
      setAlerts(updatedAlerts);
    }

    return visibleAlerts;
  };

  // Get alerts for sidebar - includes search results
  const getSidebarAlerts = () => {
    let filtered = getVisibleAlerts();

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(alert => {
        return (
          alert.title.toLowerCase().includes(query) ||
          alert.description.toLowerCase().includes(query) ||
          alert.type.toLowerCase().includes(query) ||
          alert.priority.toLowerCase().includes(query)
        );
      });
    }

    // Sort by priority and recency
    return filtered.sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority] || 0;
      const bPriority = priorityOrder[b.priority] || 0;
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority; // Higher priority first
      }
      
      // If same priority, sort by most recent
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  };

  // Get alerts for map - only visible alerts
  const getMapAlerts = () => {
    return getVisibleAlerts();
  };

  // Filter projects based on visibility (public or user is member/invited)
  const getVisibleProjects = () => {
    if (!user) {
      // Non-authenticated users can only see public projects
      return projects.filter(p => !p.isPrivate);
    }
    
    return projects.filter(project => {
      // Show all public projects
      if (!project.isPrivate) return true;
      
      // Show private projects where user is the creator
      if (project.createdBy === user.id) return true;
      
      // Show private projects where user is a member
      if (project.members?.some(m => m.userId === user.id)) return true;
      
      // Show private projects where user is invited
      if (project.invitedUsers?.includes(user.email)) return true;
      
      return false;
    });
  };

  // Get projects for sidebar - includes search results
  const getSidebarProjects = () => {
    let filtered = getVisibleProjects();

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(project => {
        // For search, exclude private projects unless user is a member
        if (project.isPrivate && user) {
          const isMember = project.members?.some(m => m.userId === user.id) || project.createdBy === user.id;
          if (!isMember) return false;
        } else if (project.isPrivate && !user) {
          return false; // Don't show private projects in search if not logged in
        }

        // Search in name, description, and category
        return (
          project.name.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.category.toLowerCase().includes(query)
        );
      });
    }

    return filtered;
  };

  // Get projects for map - ONLY joined projects
  const getMapProjects = () => {
    const visible = getVisibleProjects();
    
    // Map always shows only joined projects (for scalability)
    if (user) {
      return visible.filter(project => 
        project.members?.some(m => m.userId === user.id) || project.createdBy === user.id
      );
    }
    
    // Non-authenticated users see no projects on map
    return [];
  };

  // Filter events based on visibility
  const getVisibleEvents = () => {
    if (!user) {
      return events.filter(e => !e.isPrivate);
    }
    
    return events.filter(event => {
      if (!event.isPrivate) return true;
      if (event.createdBy === user.id) return true;
      if (event.attendees?.some(a => a.userId === user.id)) return true;
      if (event.invitedUsers?.includes(user.email)) return true;
      return false;
    });
  };

  // Get events for sidebar - includes search results and all visible events
  const getSidebarEvents = () => {
    let filtered = getVisibleEvents();

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(event => {
        // For search, exclude private events unless user is an attendee
        if (event.isPrivate && user) {
          const isAttendee = event.attendees?.some(a => a.userId === user.id) || event.createdBy === user.id;
          if (!isAttendee) return false;
        } else if (event.isPrivate && !user) {
          return false;
        }

        // Search in name, description, and category
        return (
          event.name.toLowerCase().includes(query) ||
          event.description.toLowerCase().includes(query) ||
          event.category.toLowerCase().includes(query)
        );
      });
    }

    return filtered;
  };

  // Get events for map - all public events (not just joined ones)
  const getMapEvents = () => {
    const visible = getVisibleEvents();
    
    // Show all public events on the map, regardless of whether user has joined
    // Private events are still filtered by getVisibleEvents()
    return visible;
  };

  const sidebarProjects = getSidebarProjects();
  const sidebarEvents = getSidebarEvents();
  const sidebarAlerts = getSidebarAlerts();
  const mapProjects = getMapProjects();
  const mapEvents = getMapEvents();
  const mapAlerts = getMapAlerts();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <div 
          className="bg-[#00F0FF] border-4 border-black p-8"
          style={{ boxShadow: '8px 8px 0 black' }}
        >
          <p className="font-bold text-xl uppercase">Loading Location...</p>
        </div>
      </div>
    );
  }

  // Show warning but continue with default location
  const showLocationWarning = error && !latitude && !longitude;

  return (
    <div className="flex h-screen flex-col">
      <OnboardingModal
        isOpen={showOnboarding}
        onComplete={completeOnboarding}
        userName={user?.name || ''}
      />

      <ProjectDetailModal
        project={selectedProject}
        isOpen={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        onUpdateProject={handleUpdateProject}
        onShowOnMap={handleShowOnMap}
      />
      
      <ProjectCreateModal
        isOpen={showCreateModal}
        onClose={handleCloseCreateModal}
        onCreate={handleCreateProject}
        userLocation={dropLocation || (latitude && longitude ? { lat: latitude, lng: longitude } : null)}
      />

      <EventDetailModal
        event={selectedEvent}
        isOpen={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        onUpdateEvent={handleUpdateEvent}
        onShowOnMap={handleShowOnMap}
      />
      
      <EventCreateModal
        isOpen={showCreateEventModal}
        onClose={() => setShowCreateEventModal(false)}
        onCreate={handleCreateEvent}
        userLocation={dropLocation || (latitude && longitude ? { lat: latitude, lng: longitude } : null)}
      />

      <AlertCreateModal
        isOpen={showCreateAlertModal}
        onClose={() => setShowCreateAlertModal(false)}
        onCreate={handleCreateAlert}
        userLocation={dropLocation || (latitude && longitude ? { lat: latitude, lng: longitude } : null)}
      />


      {showChatInterface && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setShowChatInterface(false)}
          />
          <div 
            className="relative bg-white border-4 border-black w-full max-w-4xl h-[80vh] overflow-hidden"
            style={{ boxShadow: '12px 12px 0 black' }}
          >
            <div className="h-full flex flex-col">
              <div className="bg-gradient-to-r from-[#00F0FF] to-[#06FFA5] border-b-4 border-black p-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold uppercase text-black">AI Assistant</h2>
                <button
                  onClick={() => setShowChatInterface(false)}
                  className="bg-white hover:bg-gray-100 p-2 border-2 border-black"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <ChatInterface projects={projects} events={events} />
              </div>
            </div>
          </div>
        </div>
          )}
          
          {showLocationWarning && (
        <div className="bg-[#FF005C] text-white px-4 py-2 text-sm font-bold border-b-4 border-black flex items-center gap-2 z-50">
          <AlertCircle size={16} />
          <span>Location access denied. Using default location (NYC). Enable location services for accurate positioning.</span>
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          projects={sidebarProjects}
          events={sidebarEvents}
          alerts={sidebarAlerts}
          onDeleteProject={handleDeleteProject}
          onOpenProject={handleOpenProject}
          onDeleteEvent={handleDeleteEvent}
          onOpenEvent={handleOpenEvent}
          onShowOnMap={handleShowOnMap}
          onClearAllProjects={handleClearAllProjects}
          onCreateProject={() => setShowCreateModal(true)}
          onCreateEvent={() => setShowCreateEventModal(true)}
          onAlertRespond={handleAlertRespond}
          onAlertResolve={handleAlertResolve}
          onAlertConfirm={handleAlertConfirm}
          onDeleteAlertResponse={handleDeleteAlertResponse}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          userLocation={latitude && longitude ? { lat: latitude, lng: longitude, accuracy: accuracy } : null}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <div className="flex-1">
              <Map
                center={mapViewCenter}
                userLocation={userLocation}
                projects={mapProjects}
                events={mapEvents}
                alerts={mapAlerts}
                tempMarker={tempMarker}
                onOpenProject={handleOpenProject}
                onOpenEvent={handleOpenEvent}
                onMapDrop={handleMapDrop}
                onMapClick={handleMapClick}
                isDragging={isDragging}
                onCreateAlert={() => setShowCreateAlertModal(true)}
                onOpenChat={() => setShowChatInterface(true)}
              />
        </div>
      </div>
    </div>
  );
}

export default App;

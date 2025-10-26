import React, { useState, useEffect } from 'react';
import { Map } from './components/Map';
import { Sidebar } from './components/Sidebar';
import { useGeolocation } from './hooks/useGeolocation';
import { Project, ProjectMember, Event, EventAttendee } from './types';
import { AlertCircle } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectCreateModal } from './components/ProjectCreateModal';
import { EventDetailModal } from './components/EventDetailModal';
import { EventCreateModal } from './components/EventCreateModal';
import { OnboardingModal } from './components/OnboardingModal';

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
    // We'll need to track this in the drag event, but for now default to project
    setShowCreateModal(true);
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

  // Get events for map - ONLY joined events
  const getMapEvents = () => {
    const visible = getVisibleEvents();
    
    if (user) {
      return visible.filter(event => 
        event.attendees?.some(a => a.userId === user.id) || event.createdBy === user.id
      );
    }
    
    return [];
  };

  const sidebarProjects = getSidebarProjects();
  const sidebarEvents = getSidebarEvents();
  const mapProjects = getMapProjects();
  const mapEvents = getMapEvents();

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
          onDeleteProject={handleDeleteProject}
          onOpenProject={handleOpenProject}
          onDeleteEvent={handleDeleteEvent}
          onOpenEvent={handleOpenEvent}
          onShowOnMap={handleShowOnMap}
          onClearAllProjects={handleClearAllProjects}
          onCreateProject={() => setShowCreateModal(true)}
          onCreateEvent={() => setShowCreateEventModal(true)}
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
            tempMarker={tempMarker}
            onOpenProject={handleOpenProject}
            onOpenEvent={handleOpenEvent}
            onMapDrop={handleMapDrop}
            onMapClick={handleMapClick}
            isDragging={isDragging}
          />
        </div>
      </div>
    </div>
  );
}

export default App;

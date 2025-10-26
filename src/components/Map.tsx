import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { Project, Event, Alert } from '../types';
import { Users, MapPin, Crosshair, Calendar } from 'lucide-react';
import { MapActionButtons } from './MapActionButtons';

interface MapProps {
  center: [number, number];
  userLocation: [number, number];
  projects: Project[];
  events: Event[];
  alerts: Alert[];
  tempMarker: { lat: number; lng: number; name: string; color: string } | null;
  onOpenProject: (project: Project) => void;
  onOpenEvent: (event: Event) => void;
  onMapDrop: (lat: number, lng: number, itemType?: string) => void;
  onMapClick: () => void;
  isDragging: boolean;
  onCreateAlert: () => void;
  onOpenChat: () => void;
}

const userIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTQiIGZpbGw9IiNGRjAwNUMiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSI0Ii8+CjxjaXJjbGUgY3g9IjE2IiBjeT0iMTYiIHI9IjYiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const createProjectIcon = (color: string) => new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="32" height="32" fill="${color}" stroke="#000000" stroke-width="4"/>
      <circle cx="20" cy="20" r="6" fill="#000000"/>
    </svg>
  `)}`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const createEventIcon = (color: string) => new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="16" fill="${color}" stroke="#000000" stroke-width="4"/>
      <circle cx="20" cy="20" r="6" fill="#FFFFFF"/>
    </svg>
  `)}`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

const createAlertIcon = (color: string, icon: string) => {
  // Create a simple colored circle icon without emoji text
  const svgString = `
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="20" fill="${color}" stroke="#000000" stroke-width="4"/>
      <circle cx="24" cy="24" r="8" fill="white" stroke="#000000" stroke-width="2"/>
    </svg>
  `;
  
  // Use encodeURIComponent instead of btoa to handle all characters
  const encodedSvg = encodeURIComponent(svgString);
  
  return new Icon({
    iconUrl: `data:image/svg+xml;charset=utf-8,${encodedSvg}`,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });
};

const createTempIcon = (color: string) => new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="20" fill="${color}" stroke="#000000" stroke-width="4" opacity="0.8"/>
      <circle cx="24" cy="24" r="12" fill="${color}" stroke="#000000" stroke-width="3"/>
      <circle cx="24" cy="24" r="6" fill="#FFFFFF"/>
    </svg>
  `)}`,
  iconSize: [48, 48],
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});

const MapDropHandler: React.FC<{ 
  onDrop: (lat: number, lng: number, itemType?: string) => void;
  isDragging: boolean;
}> = ({ onDrop, isDragging }) => {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      const point = map.mouseEventToLatLng(e as any);
      const itemType = e.dataTransfer?.getData('text/plain');
      onDrop(point.lat, point.lng, itemType);
    };

    container.addEventListener('dragover', handleDragOver);
    container.addEventListener('drop', handleDrop);

    // Add visual feedback when dragging
    if (isDragging) {
      container.style.cursor = 'copy';
      container.style.opacity = '0.9';
    } else {
      container.style.cursor = '';
      container.style.opacity = '1';
    }

    return () => {
      container.removeEventListener('dragover', handleDragOver);
      container.removeEventListener('drop', handleDrop);
    };
  }, [map, onDrop, isDragging]);

  return null;
};

const MapClickHandler: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const map = useMap();

  useEffect(() => {
    map.on('click', onClick);
    
    return () => {
      map.off('click', onClick);
    };
  }, [map, onClick]);

  return null;
};

const RecenterButton: React.FC<{ userLocation: [number, number] }> = ({ userLocation }) => {
  const map = useMap();

  const handleRecenter = () => {
    map.flyTo(userLocation, 18, {
      duration: 1.5
    });
  };

  return (
    <button
      onClick={handleRecenter}
      className="absolute bottom-6 right-6 z-[1000] bg-[#00F0FF] border-4 border-black px-4 py-3 font-bold uppercase text-sm hover:bg-[#00D0DF] transition-colors flex items-center gap-2"
      style={{ boxShadow: '6px 6px 0 black' }}
      title="Recenter to my location"
    >
      <Crosshair size={20} />
      <span>My Location</span>
    </button>
  );
};

const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();

  useEffect(() => {
    map.flyTo(center, 18, {
      duration: 1.5
    });
  }, [center, map]);

  return null;
};

export const Map: React.FC<MapProps> = ({ center, userLocation, projects, events, alerts, tempMarker, onOpenProject, onOpenEvent, onMapDrop, onMapClick, isDragging, onCreateAlert, onOpenChat }) => {
  return (
    <div className="relative h-full w-full">
      {isDragging && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-[#FFD700] border-4 border-black px-6 py-3 font-bold uppercase text-sm pointer-events-none"
             style={{ boxShadow: '6px 6px 0 black' }}>
          📍 Drop here to set location
        </div>
      )}
      <MapContainer
        center={center}
        zoom={20}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapDropHandler onDrop={onMapDrop} isDragging={isDragging} />
        <MapClickHandler onClick={onMapClick} />
        <MapUpdater center={center} />
        <RecenterButton userLocation={userLocation} />
        <MapActionButtons onCreateAlert={onCreateAlert} onOpenChat={onOpenChat} />

      <Marker position={userLocation} icon={userIcon}>
        <Popup>
          <div className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-[#FF005C] border-2 border-black flex items-center justify-center">
                <MapPin size={16} className="text-white" />
              </div>
              <span className="font-bold uppercase">Your Location</span>
            </div>
            <p className="text-xs">
              Lat: {userLocation[0].toFixed(4)}<br/>
              Lng: {userLocation[1].toFixed(4)}
            </p>
          </div>
        </Popup>
      </Marker>

      <Circle
        center={userLocation}
        radius={100}
        pathOptions={{
          color: '#FF005C',
          fillColor: '#FF005C',
          fillOpacity: 0.1,
          weight: 3
        }}
      />

      {projects.map((project) => (
        <Marker
          key={`project-${project.id}`}
          position={[project.lat, project.lng]}
          icon={createProjectIcon(project.color)}
        >
          <Popup>
            <div className="p-4 min-w-[250px]">
              <div className="flex items-start gap-3 mb-3">
                <div 
                  className="w-12 h-12 flex items-center justify-center border-3 border-black text-2xl"
                  style={{ 
                    backgroundColor: project.color,
                    boxShadow: '3px 3px 0 black'
                  }}
                >
                  {project.icon || project.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold uppercase text-base">{project.name}</h3>
                  <span 
                    className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1"
                    style={{ backgroundColor: project.color }}
                  >
                    {project.category}
                  </span>
                </div>
              </div>
              
              <p className="text-sm mb-3 border-l-3 border-black pl-2">
                {project.description}
              </p>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-1">
                  <Users size={16} />
                  <span className="font-bold">{project.volunteers} volunteers</span>
                </div>
                <span 
                  className="px-2 py-1 border-2 border-black font-bold uppercase text-xs"
                  style={{ 
                    backgroundColor: project.status === 'active' ? '#00F0FF' : 
                                   project.status === 'planning' ? '#FFD700' : '#06FFA5'
                  }}
                >
                  {project.status}
                </span>
              </div>
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onOpenProject(project);
                }}
                className="w-full mt-3 bg-[#00F0FF] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#00D0DF] transition-colors"
              >
                View Details →
              </button>
            </div>
          </Popup>
        </Marker>
      ))}

      {events.map((event) => (
        <Marker
          key={`event-${event.id}`}
          position={[event.lat, event.lng]}
          icon={createEventIcon(event.color)}
        >
          <Popup>
            <div className="p-4 min-w-[250px]">
              <div className="flex items-start gap-3 mb-3">
                <div 
                  className="w-12 h-12 flex items-center justify-center border-3 border-black text-2xl"
                  style={{ 
                    backgroundColor: event.color,
                    boxShadow: '3px 3px 0 black'
                  }}
                >
                  {event.icon || event.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold uppercase text-base">{event.name}</h3>
                  <span 
                    className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1"
                    style={{ backgroundColor: event.color }}
                  >
                    {event.category}
                  </span>
                </div>
              </div>
              
              <p className="text-sm mb-3 border-l-3 border-black pl-2">
                {event.description}
              </p>
              
              <div className="flex items-center justify-between text-sm mb-2">
                <div className="flex items-center gap-1">
                  <Users size={16} />
                  <span className="font-bold">{event.attendeeCount} attendees</span>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs mb-3">
                <Calendar size={14} />
                <span className="font-bold">{new Date(event.startDate).toLocaleDateString()}</span>
              </div>
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onOpenEvent(event);
                }}
                className="w-full mt-3 bg-[#FF005C] text-white border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#DD004A] transition-colors"
              >
                View Details →
              </button>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Alert Markers */}
      {alerts.map((alert) => (
        <Marker
          key={`alert-${alert.id}`}
          position={[alert.lat, alert.lng]}
          icon={createAlertIcon(alert.color, alert.icon)}
        >
          <Popup>
            <div className="p-4 min-w-[250px]">
              <div className="flex items-start gap-3 mb-3">
                <div 
                  className="w-12 h-12 flex items-center justify-center border-3 border-black text-2xl"
                  style={{ 
                    backgroundColor: alert.color,
                    boxShadow: '3px 3px 0 black'
                  }}
                >
                  {alert.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold uppercase text-base">{alert.title}</h3>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <span 
                      className="text-xs font-bold px-2 py-1 border-2 border-black inline-block"
                      style={{ backgroundColor: alert.color }}
                    >
                      {alert.priority.toUpperCase()}
                    </span>
                    <span className="text-xs font-bold px-2 py-1 border-2 border-black inline-block bg-gray-200">
                      {alert.type.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-sm mb-3 border-l-3 border-black pl-2">
                {alert.description}
              </p>
              
              <div className="flex items-center justify-between text-sm mb-2">
                <div className="flex items-center gap-1">
                  <span className="font-bold">Posted by {alert.createdByName}</span>
                </div>
                <div className="text-xs text-gray-600">
                  {new Date(alert.createdAt).toLocaleDateString()}
                </div>
              </div>

              {alert.contactInfo && (
                <div className="text-xs mb-2 text-gray-600">
                  📞 {alert.contactInfo}
                </div>
              )}

              {alert.responses && alert.responses.length > 0 && (
                <div className="text-xs mb-2 text-gray-600">
                  💬 {alert.responses.length} response{alert.responses.length !== 1 ? 's' : ''}
                </div>
              )}
              
              <div className="text-xs text-gray-600 mb-3">
                ⏰ Expires {new Date(alert.expiresAt).toLocaleString()}
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Temporary Marker for unjoined projects/events */}
      {tempMarker && (
        <Marker
          position={[tempMarker.lat, tempMarker.lng]}
          icon={createTempIcon(tempMarker.color)}
        >
          <Popup>
            <div className="p-4 min-w-[250px]">
              <div className="flex items-start gap-3 mb-3">
                <div 
                  className="w-12 h-12 flex items-center justify-center border-3 border-black text-2xl"
                  style={{ 
                    backgroundColor: tempMarker.color,
                    boxShadow: '3px 3px 0 black'
                  }}
                >
                  {tempMarker.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold uppercase text-base">{tempMarker.name}</h3>
                  <span 
                    className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1 bg-[#FFD700]"
                  >
                    PREVIEW
                  </span>
                </div>
              </div>
              
              <p className="text-sm border-l-3 border-black pl-2">
                Click "Details" in the sidebar to view full information
              </p>
            </div>
          </Popup>
        </Marker>
      )}
      </MapContainer>
    </div>
  );
};

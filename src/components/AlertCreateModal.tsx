import React, { useState, useEffect } from 'react';
import { X, MapPin, Search, Loader, AlertTriangle, HelpCircle, Clock, Phone } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Alert } from '../types';

interface AlertCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (alertData: {
    type: 'help_request' | 'hazard_report';
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    contactInfo?: string;
    lat: number;
    lng: number;
  }) => void;
  userLocation: { lat: number; lng: number } | null;
}

const alertTypes = [
  {
    id: 'help_request' as const,
    name: 'Help Request',
    icon: '🆘',
    description: 'Request assistance from nearby community members',
    color: '#FF005C',
    examples: ['Car breakdown', 'Need help moving', 'Lost pet', 'Medical emergency']
  },
  {
    id: 'hazard_report' as const,
    name: 'Hazard Report',
    icon: '⚠️',
    description: 'Report dangerous conditions or hazards',
    color: '#FF6B35',
    examples: ['Fallen tree', 'Broken glass', 'Slippery surface', 'Suspicious activity']
  }
];

const priorities = [
  { id: 'low' as const, name: 'Low', color: '#06FFA5', description: 'Not urgent' },
  { id: 'medium' as const, name: 'Medium', color: '#FFD700', description: 'Moderate urgency' },
  { id: 'high' as const, name: 'High', color: '#FF6B35', description: 'Urgent attention needed' },
  { id: 'urgent' as const, name: 'Urgent', color: '#FF005C', description: 'Immediate assistance required' }
];

export const AlertCreateModal: React.FC<AlertCreateModalProps> = ({ 
  isOpen, 
  onClose, 
  onCreate,
  userLocation 
}) => {
  const { isAuthenticated, user } = useAuth();
  const [type, setType] = useState<'help_request' | 'hazard_report'>('help_request');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [contactInfo, setContactInfo] = useState('');
  const [lat, setLat] = useState(userLocation?.lat || 40.7128);
  const [lng, setLng] = useState(userLocation?.lng || -74.0060);
  const [addressSearch, setAddressSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [error, setError] = useState('');

  // Update location when userLocation prop changes
  useEffect(() => {
    if (userLocation) {
      setLat(userLocation.lat);
      setLng(userLocation.lng);
      setSelectedAddress('Current location');
    }
  }, [userLocation]);

  if (!isOpen) return null;

  const searchAddress = async () => {
    if (!addressSearch.trim()) return;
    
    setIsSearching(true);
    setError('');
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(addressSearch)}&format=json&limit=5`,
        {
          headers: {
            'User-Agent': 'CommunityProjectsApp'
          }
        }
      );
      
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      setSearchResults(data);
      
      if (data.length === 0) {
        setError('No locations found. Try a different search.');
      }
    } catch (err) {
      setError('Failed to search address. Please try again.');
      console.error('Geocoding error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const selectLocation = (result: any) => {
    setLat(parseFloat(result.lat));
    setLng(parseFloat(result.lon));
    setSelectedAddress(result.display_name);
    setSearchResults([]);
    setAddressSearch('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      setError('You must be logged in to create an alert');
      return;
    }

    // Generate generic title and description if not provided
    const alertTitle = title.trim() || (type === 'help_request' ? 'Help Request' : 'Hazard Report');
    const alertDescription = description.trim() || (type === 'help_request' 
      ? 'Someone in the area needs assistance. Please help if you can!' 
      : 'A potential hazard has been reported in this area. Please be cautious.');

    try {
      console.log('Submitting alert with data:', {
        type,
        title: alertTitle,
        description: alertDescription,
        priority,
        contactInfo: contactInfo.trim() || undefined,
        lat,
        lng
      });

      onCreate({
        type,
        title: alertTitle,
        description: alertDescription,
        priority,
        contactInfo: contactInfo.trim() || undefined,
        lat,
        lng
      });

      // Reset form
      setTitle('');
      setDescription('');
      setContactInfo('');
      setType('help_request');
      setPriority('medium');
      onClose();
    } catch (error) {
      console.error('Error submitting alert:', error);
      setError('Failed to create alert. Please try again.');
    }
  };

  const selectedType = alertTypes.find(t => t.id === type);
  const selectedPriority = priorities.find(p => p.id === priority);

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div 
        className="relative bg-white border-4 border-black w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: '12px 12px 0 black' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white hover:bg-gray-100 p-2 border-2 border-black z-10"
        >
          <X size={20} />
        </button>

        <div 
          className="p-6 border-b-4 border-black"
          style={{ backgroundColor: selectedType?.color || '#FF005C' }}
        >
          <h2 className="text-3xl font-bold uppercase pr-12 text-white">
            {selectedType?.icon} Create Alert
          </h2>
          <p className="text-sm mt-2 text-white">
            Drop a temporary alert visible to nearby users within 500m (expires in 30 minutes)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Alert Type */}
          <div>
            <label className="block font-bold text-sm uppercase mb-3">
              Alert Type *
            </label>
            <div className="grid grid-cols-2 gap-4">
              {alertTypes.map(alertType => (
                <button
                  key={alertType.id}
                  type="button"
                  onClick={() => setType(alertType.id)}
                  className={`p-4 border-4 border-black text-left transition-all ${
                    type === alertType.id 
                      ? 'ring-4 ring-blue-500 scale-105' 
                      : 'hover:scale-102'
                  }`}
                  style={{ 
                    backgroundColor: alertType.color,
                    boxShadow: type === alertType.id ? '6px 6px 0 black' : '3px 3px 0 black'
                  }}
                >
                  <div className="text-2xl mb-2">{alertType.icon}</div>
                  <div className="font-bold text-white">{alertType.name}</div>
                  <div className="text-xs text-white/80 mt-1">{alertType.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block font-bold text-sm uppercase mb-3">
              Priority Level *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {priorities.map(priorityOption => (
                <button
                  key={priorityOption.id}
                  type="button"
                  onClick={() => setPriority(priorityOption.id)}
                  className={`p-3 border-4 border-black text-left transition-all ${
                    priority === priorityOption.id 
                      ? 'ring-4 ring-blue-500 scale-105' 
                      : 'hover:scale-102'
                  }`}
                  style={{ 
                    backgroundColor: priorityOption.color,
                    boxShadow: priority === priorityOption.id ? '4px 4px 0 black' : '2px 2px 0 black'
                  }}
                >
                  <div className="font-bold text-black">{priorityOption.name}</div>
                  <div className="text-xs text-black/70">{priorityOption.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              Alert Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
              placeholder="Brief title for your alert (leave blank for generic title)..."
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C] resize-none"
              placeholder="Provide details about the situation (leave blank for generic description)..."
              rows={3}
            />
            <p className="text-xs text-gray-600 mt-1">
              Be specific about what help you need or what hazard you're reporting. Leave blank for generic message.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              <Phone size={16} className="inline mr-2" />
              Contact Information (Optional)
            </label>
            <input
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
              placeholder="Phone number, email, or preferred contact method..."
            />
            <p className="text-xs text-gray-600 mt-1">
              This will be shared with responders
            </p>
          </div>

          {/* Location */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              <MapPin size={16} className="inline mr-2" />
              Location *
            </label>
            
            {/* Current Location Display */}
            {selectedAddress && (
              <div 
                className="mb-3 p-3 border-4 border-black"
                style={{ 
                  backgroundColor: selectedType?.color || '#FF005C',
                  boxShadow: '3px 3px 0 black'
                }}
              >
                <p className="text-xs font-bold uppercase mb-1 text-white">Selected Location:</p>
                <p className="text-sm text-white">{selectedAddress}</p>
                <p className="text-xs text-white/80 mt-1 font-mono">
                  {lat.toFixed(6)}, {lng.toFixed(6)}
                </p>
              </div>
            )}
            
            {/* Address Search */}
            <div className="relative">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={addressSearch}
                  onChange={(e) => setAddressSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchAddress())}
                  className="flex-1 px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
                  placeholder="Search address, city, or place..."
                />
                <button
                  type="button"
                  onClick={searchAddress}
                  disabled={isSearching || !addressSearch.trim()}
                  className="bg-[#FF005C] text-white border-4 border-black px-4 py-3 font-bold hover:bg-[#DD004A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  {isSearching ? <Loader size={20} className="animate-spin" /> : <Search size={20} />}
                </button>
              </div>
              
              {/* Search Results Dropdown */}
              {searchResults.length > 0 && (
                <div 
                  className="absolute z-50 w-full mt-2 bg-white border-4 border-black max-h-64 overflow-y-auto"
                  style={{ boxShadow: '6px 6px 0 black' }}
                >
                  {searchResults.map((result) => (
                    <button
                      key={result.place_id}
                      type="button"
                      onClick={() => selectLocation(result)}
                      className="w-full text-left px-4 py-3 hover:bg-[#FF005C] hover:text-white border-b-2 border-black last:border-b-0 transition-colors"
                    >
                      <p className="font-bold text-sm">{result.display_name}</p>
                      <p className="text-xs opacity-70 font-mono mt-1">
                        {parseFloat(result.lat).toFixed(4)}, {parseFloat(result.lon).toFixed(4)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <p className="text-xs text-gray-600 mt-2">
              💡 Alerts are only visible to users within 500m of this location
            </p>
          </div>

          {/* Examples */}
          <div 
            className="border-4 border-black p-4 bg-gray-50"
            style={{ boxShadow: '4px 4px 0 black' }}
          >
            <p className="font-bold text-sm uppercase mb-2">Examples:</p>
            <div className="text-sm">
              {selectedType?.examples.map((example, index) => (
                <span key={index} className="inline-block bg-white border-2 border-black px-2 py-1 mr-2 mb-2 text-xs">
                  {example}
                </span>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div 
            className="border-4 border-black p-4"
            style={{ 
              backgroundColor: selectedType?.color || '#FF005C',
              boxShadow: '6px 6px 0 black'
            }}
          >
            <p className="font-bold text-sm uppercase mb-2 text-white">Preview</p>
            <div className="flex items-start gap-3">
              <div 
                className="w-16 h-16 border-4 border-black flex items-center justify-center text-3xl bg-white"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                {selectedType?.icon}
              </div>
              <div className="flex-1 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-lg">{title || 'Alert Title'}</p>
                  <span 
                    className="text-xs px-2 py-1 border-2 border-white font-bold uppercase"
                    style={{ backgroundColor: selectedPriority?.color || '#FFD700' }}
                  >
                    {selectedPriority?.name}
                  </span>
                </div>
                <p className="text-sm">{description || 'Alert description...'}</p>
                <p className="text-xs mt-1 opacity-80">
                  Expires in 30 minutes • Visible within 500m
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div 
              className="bg-[#FF005C] text-white px-4 py-3 border-4 border-black font-bold text-sm"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              ⚠️ {error}
            </div>
          )}

          {!isAuthenticated && (
            <div 
              className="bg-[#FFD700] px-4 py-3 border-4 border-black font-bold text-sm"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              🔒 You must be logged in to create an alert
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-4 pt-4 border-t-4 border-black">
            <button
              type="submit"
              disabled={!isAuthenticated}
              className="flex-1 bg-[#06FFA5] border-4 border-black px-6 py-3 font-bold uppercase hover:bg-[#05E094] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ boxShadow: '6px 6px 0 black' }}
            >
              Drop Alert
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 border-4 border-black px-6 py-3 font-bold uppercase hover:bg-gray-300 transition-colors"
              style={{ boxShadow: '6px 6px 0 black' }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

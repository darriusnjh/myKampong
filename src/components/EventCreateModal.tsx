import React, { useState, useEffect } from 'react';
import { X, MapPin, Search, Loader, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { projectTemplates } from '../data/projectTemplates';

interface SearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface EventCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (eventData: {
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
  }) => void;
  userLocation: { lat: number; lng: number } | null;
}

const categories = ['Social', 'Culture', 'Recreation', 'Education', 'Sport', 'Music', 'Tech', 'Other'];

// Extract colors and icons from templates
const availableColors = Array.from(new Set(projectTemplates.map(t => t.color)));
const availableIcons = ['🎉', '🎪', '🎭', '🎨', '🎵', '🎤', '🏃', '⚽', '🎯', '💻', '📚', '🍕', '🎸', '🎬', '🎮', '🏆'];

export const EventCreateModal: React.FC<EventCreateModalProps> = ({ 
  isOpen, 
  onClose, 
  onCreate,
  userLocation 
}) => {
  const { isAuthenticated } = useAuth();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Social');
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(availableColors[0]);
  const [selectedIcon, setSelectedIcon] = useState(availableIcons[0]);
  const [lat, setLat] = useState(userLocation?.lat || 40.7128);
  const [lng, setLng] = useState(userLocation?.lng || -74.0060);
  const [addressSearch, setAddressSearch] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState('');

  // Update location when userLocation prop changes
  useEffect(() => {
    if (userLocation) {
      setLat(userLocation.lat);
      setLng(userLocation.lng);
      setSelectedAddress('Dropped location on map');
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
      
      const data: SearchResult[] = await response.json();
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

  const selectLocation = (result: SearchResult) => {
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
      setError('You must be logged in to create an event');
      return;
    }

    if (!name.trim()) {
      setError('Event name is required');
      return;
    }

    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    if (!startDate) {
      setError('Start date is required');
      return;
    }

    if (!endDate) {
      setError('End date is required');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError('End date must be after start date');
      return;
    }

    onCreate({
      name: name.trim(),
      category,
      description: description.trim(),
      longDescription: longDescription.trim() || description.trim(),
      color: selectedColor,
      icon: selectedIcon,
      lat,
      lng,
      startDate,
      endDate,
      isPrivate
    });

    // Reset form
    setName('');
    setDescription('');
    setLongDescription('');
    setCategory('Social');
    setSelectedColor(availableColors[0]);
    setSelectedIcon(availableIcons[0]);
    setStartDate('');
    setEndDate('');
    setIsPrivate(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div 
        className="relative bg-white border-4 border-black w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: '12px 12px 0 black' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 bg-white hover:bg-gray-100 p-2 border-2 border-black z-10"
        >
          <X size={20} />
        </button>

        <div className="bg-[#FF005C] p-6 border-b-4 border-black">
          <h2 className="text-3xl font-bold uppercase pr-12 text-white">Create New Event</h2>
          <p className="text-sm mt-2 text-white">Fill in the details to create a community event</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
              placeholder="e.g., Summer Music Festival"
              required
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
                <Calendar size={16} className="inline mr-2" />
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-sm uppercase mb-2">
                <Calendar size={16} className="inline mr-2" />
                End Date & Time *
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C]"
                required
              />
            </div>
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
              placeholder="Brief description for the map..."
              rows={2}
              required
            />
            <p className="text-xs text-gray-600 mt-1">This will appear on the map and event cards</p>
          </div>

          {/* Long Description */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              Full Description (Optional)
            </label>
            <textarea
              value={longDescription}
              onChange={(e) => setLongDescription(e.target.value)}
              className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#FF005C] resize-none"
              placeholder="Detailed description for the event page..."
              rows={4}
            />
            <p className="text-xs text-gray-600 mt-1">This will appear on the event detail page</p>
          </div>

          {/* Color Selection */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              Event Color *
            </label>
            <div className="grid grid-cols-6 gap-3">
              {availableColors.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-full h-16 border-4 border-black transition-transform hover:scale-105 ${
                    selectedColor === color ? 'ring-4 ring-blue-500 scale-105' : ''
                  }`}
                  style={{ 
                    backgroundColor: color,
                    boxShadow: selectedColor === color ? '4px 4px 0 black' : '2px 2px 0 black'
                  }}
                  title={color}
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
              {availableIcons.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setSelectedIcon(icon)}
                  className={`w-full h-16 border-4 border-black flex items-center justify-center text-3xl transition-transform hover:scale-105 ${
                    selectedIcon === icon ? 'ring-4 ring-blue-500 scale-105 bg-[#FFD700]' : 'bg-white'
                  }`}
                  style={{ 
                    boxShadow: selectedIcon === icon ? '4px 4px 0 black' : '2px 2px 0 black'
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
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
                className="mb-3 p-3 border-4 border-black bg-[#06FFA5]"
                style={{ boxShadow: '3px 3px 0 black' }}
              >
                <p className="text-xs font-bold uppercase mb-1">Selected Location:</p>
                <p className="text-sm">{selectedAddress}</p>
                <p className="text-xs text-gray-700 mt-1 font-mono">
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
              💡 Search for any address, city, landmark, or place name
            </p>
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
                    Only invited users can see and sign up for this event. You can invite users from the Attendees tab after creation.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Preview */}
          <div 
            className="border-4 border-black p-4"
            style={{ 
              backgroundColor: selectedColor,
              boxShadow: '6px 6px 0 black'
            }}
          >
            <p className="font-bold text-sm uppercase mb-2">Preview</p>
            <div className="flex items-center gap-3">
              <div 
                className="w-16 h-16 border-4 border-black flex items-center justify-center text-3xl bg-white"
                style={{ boxShadow: '4px 4px 0 black' }}
              >
                {selectedIcon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg">{name || 'Your Event Name'}</p>
                  {isPrivate && <span className="text-xl">🔒</span>}
                </div>
                <p className="text-sm">{category}</p>
                {(startDate || endDate) && (
                  <p className="text-xs mt-1">
                    {startDate && new Date(startDate).toLocaleDateString()} {endDate && `- ${new Date(endDate).toLocaleDateString()}`}
                  </p>
                )}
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
              🔒 You must be logged in to create an event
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
              Create Event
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

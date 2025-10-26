import React, { useState } from 'react';
import { X, User as UserIcon, Mail, Calendar, Award, Edit2, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');

  if (!isOpen || !user) return null;

  const handleSave = () => {
    updateProfile({
      name,
      bio,
      avatar: avatar || undefined,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setName(user.name);
    setBio(user.bio || '');
    setAvatar(user.avatar || '');
    setIsEditing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const getAvatarDisplay = () => {
    if (avatar) {
      return avatar;
    }
    return user.name.charAt(0).toUpperCase();
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      <div 
        className="relative bg-white border-4 border-black p-8 w-full max-w-lg"
        style={{ boxShadow: '12px 12px 0 black' }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 hover:bg-gray-100 p-2 border-2 border-black"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold uppercase mb-6 border-b-4 border-black pb-3">
          👤 Your Profile
        </h2>

        <div className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div 
              className="w-24 h-24 bg-[#00F0FF] border-4 border-black flex items-center justify-center text-4xl font-bold"
              style={{ boxShadow: '6px 6px 0 black' }}
            >
              {getAvatarDisplay()}
            </div>
            {isEditing && (
              <div className="flex-1">
                <label className="block font-bold text-xs uppercase mb-2">
                  Avatar (emoji or letter)
                </label>
                <input
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full px-3 py-2 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
                  placeholder="🎨 or A"
                  maxLength={2}
                />
              </div>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              <UserIcon size={16} className="inline mr-2" />
              Name
            </label>
            {isEditing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF]"
                placeholder="Your Name"
              />
            ) : (
              <div className="px-4 py-3 bg-gray-50 border-4 border-black font-bold">
                {user.name}
              </div>
            )}
          </div>

          {/* Bio */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              📝 Bio
            </label>
            {isEditing ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-3 border-4 border-black focus:outline-none focus:ring-4 focus:ring-[#00F0FF] resize-none"
                placeholder="Tell us about yourself..."
                rows={3}
              />
            ) : (
              <div className="px-4 py-3 bg-gray-50 border-4 border-black min-h-[80px]">
                {user.bio || 'No bio yet. Click edit to add one!'}
              </div>
            )}
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="block font-bold text-sm uppercase mb-2">
              <Mail size={16} className="inline mr-2" />
              Email
            </label>
            <div className="px-4 py-3 bg-gray-100 border-4 border-black font-mono text-sm">
              {user.email}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div 
              className="bg-[#FFD700] border-4 border-black p-4"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              <Calendar size={20} className="mb-2" />
              <p className="text-xs font-bold uppercase">Joined</p>
              <p className="text-sm mt-1">{formatDate(user.joinedDate)}</p>
            </div>
            <div 
              className="bg-[#06FFA5] border-4 border-black p-4"
              style={{ boxShadow: '4px 4px 0 black' }}
            >
              <Award size={20} className="mb-2" />
              <p className="text-xs font-bold uppercase">Projects</p>
              <p className="text-2xl font-bold mt-1">{user.projectsCreated}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t-4 border-black">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex-1 bg-[#06FFA5] border-4 border-black px-4 py-3 font-bold uppercase hover:bg-[#05E094] transition-colors"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  <Save size={16} className="inline mr-2" />
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-gray-200 border-4 border-black px-4 py-3 font-bold uppercase hover:bg-gray-300 transition-colors"
                  style={{ boxShadow: '4px 4px 0 black' }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full bg-[#00F0FF] border-4 border-black px-4 py-3 font-bold uppercase hover:bg-[#00D0DF] transition-colors"
                style={{ boxShadow: '6px 6px 0 black' }}
              >
                <Edit2 size={16} className="inline mr-2" />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

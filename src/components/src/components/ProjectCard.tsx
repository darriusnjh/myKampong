import React from 'react';
import { Project } from '../types';
import { Users, Calendar, CheckCircle, User as UserIcon, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface ProjectCardProps {
  project: Project;
  onDelete: (id: string) => void;
  onOpen: (project: Project) => void;
  onShowOnMap: (lat: number, lng: number, name?: string, color?: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onDelete, onOpen, onShowOnMap }) => {
  const { user } = useAuth();
  const statusColors = {
    active: '#00F0FF',
    planning: '#FFD700',
    completed: '#06FFA5'
  };

  // Check if user is an admin/creator of this project
  const isAdmin = user && project.members?.some(m => 
    m.userId === user.id && (m.role === 'admin' || m.role === 'creator')
  );

  // Check if user is a member of this project
  const isMember = user && project.members?.some(m => m.userId === user.id) || false;

  // Check if there are pending join requests
  const hasPendingRequests = isAdmin && project.joinRequests && project.joinRequests.length > 0;

  return (
    <div 
      className="bg-white border-4 border-black p-4 mb-4"
      style={{ boxShadow: '6px 6px 0 black' }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div 
            className="text-3xl w-14 h-14 flex items-center justify-center border-3 border-black"
            style={{ 
              backgroundColor: project.color,
              boxShadow: '4px 4px 0 black'
            }}
          >
            {project.icon || project.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg uppercase">{project.name}</h3>
              {project.isPrivate && <span className="text-lg">🔒</span>}
            </div>
            <span 
              className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1"
              style={{ backgroundColor: project.color }}
            >
              {project.category}
            </span>
            {project.isPrivate && (
              <span className="text-xs font-bold px-2 py-1 border-2 border-black inline-block mt-1 ml-2 bg-[#FFD700]">
                PRIVATE
              </span>
            )}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(project.id);
          }}
          className="text-2xl font-bold hover:bg-red-500 hover:text-white border-3 border-black px-3 py-1 transition-colors"
          style={{ boxShadow: '3px 3px 0 black' }}
        >
          ×
        </button>
      </div>

      <p className="text-sm mb-3 border-l-4 border-black pl-3">
        {project.description}
      </p>

      {project.createdByName && (
        <div className="text-xs mb-2 flex items-center gap-1 text-gray-600">
          <UserIcon size={12} />
          <span>Created by <span className="font-bold">{project.createdByName}</span></span>
        </div>
      )}

      <div className="flex items-center gap-2 text-sm flex-wrap">
        <div className="flex items-center gap-1">
          <Users size={16} />
          <span className="font-bold">{project.volunteers}</span>
        </div>
        <div 
          className="flex items-center gap-1 px-2 py-1 border-2 border-black"
          style={{ backgroundColor: statusColors[project.status] }}
        >
          <CheckCircle size={16} />
          <span className="font-bold uppercase text-xs">{project.status}</span>
        </div>
        {hasPendingRequests && (
          <div 
            className="flex items-center gap-1 px-2 py-1 border-2 border-black bg-[#FF005C] text-white animate-pulse"
          >
            <UserPlus size={14} />
            <span className="font-bold uppercase text-xs">{project.joinRequests!.length} Request{project.joinRequests!.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            // Show temporary marker only if user is not a member
            if (!isMember) {
              onShowOnMap(project.lat, project.lng, project.name, project.color);
            } else {
              onShowOnMap(project.lat, project.lng);
            }
          }}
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
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen(project);
          }}
          className="flex-1 bg-[#00F0FF] border-2 border-black px-4 py-2 font-bold uppercase text-xs hover:bg-[#00D0DF] transition-colors"
          style={{ boxShadow: '3px 3px 0 black' }}
        >
          Details →
        </button>
      </div>
    </div>
  );
};

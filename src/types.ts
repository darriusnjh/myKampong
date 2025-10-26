export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  joinedDate: string;
  projectsCreated: number;
  interests?: string[]; // User's selected interests
  hasCompletedOnboarding?: boolean; // Track if user has completed onboarding
}

export interface ProjectMember {
  userId: string;
  userName: string;
  userAvatar?: string;
  role: 'creator' | 'admin' | 'member';
  joinedDate: string;
}

export interface JoinRequest {
  userId: string;
  userName: string;
  userAvatar?: string;
  requestedAt: string;
  message?: string;
}

export interface TicketComment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string; // user id
  assignedToName?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  comments?: TicketComment[];
}

export interface ForumPost {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
  replies: ForumReply[];
}

export interface ForumReply {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  createdAt: string;
}

export interface ProjectImage {
  id: string;
  url: string; // base64 encoded image
  caption?: string;
  uploadedBy: string; // user id
  uploadedByName: string;
  uploadedAt: string;
}

export interface Project {
  id: string;
  name: string;
  category: string;
  description: string;
  lat: number;
  lng: number;
  color: string;
  icon?: string; // emoji or icon for the project
  volunteers: number;
  status: 'active' | 'planning' | 'completed';
  createdBy?: string; // user id
  createdByName?: string; // user name
  members?: ProjectMember[];
  tickets?: Ticket[];
  forumPosts?: ForumPost[];
  longDescription?: string;
  startDate?: string;
  targetDate?: string;
  isPrivate?: boolean; // if true, only invited members can see/join
  invitedUsers?: string[]; // array of user emails who can join
  joinRequests?: JoinRequest[]; // pending join requests
  images?: ProjectImage[]; // project images
}

export interface ProjectTemplate {
  id: string;
  name: string;
  category: string;
  color: string;
  icon: string;
}

export interface EventAttendee {
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  role: 'creator' | 'admin' | 'attendee';
  signedUpDate: string;
}

export interface EventImage {
  id: string;
  url: string; // base64 encoded image
  caption?: string;
  uploadedBy: string; // user id
  uploadedByName: string;
  uploadedAt: string;
}

export interface Event {
  id: string;
  name: string;
  category: string;
  description: string;
  longDescription?: string;
  lat: number;
  lng: number;
  color: string;
  icon?: string;
  attendeeCount: number;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  createdBy: string; // user id
  createdByName: string; // user name
  attendees: EventAttendee[];
  forumPosts?: ForumPost[];
  isPrivate?: boolean;
  invitedUsers?: string[]; // array of user emails who can join
  signupRequests?: JoinRequest[]; // pending signup requests
  images?: EventImage[]; // event images
}

export interface Alert {
  id: string;
  type: 'help_request' | 'hazard_report';
  title: string;
  description: string;
  lat: number;
  lng: number;
  createdBy: string; // user id
  createdByName: string; // user name
  createdAt: string; // ISO date string
  expiresAt: string; // ISO date string - alerts expire after 30 minutes
  status: 'active' | 'resolved' | 'expired';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  contactInfo?: string; // phone number or contact method
  color: string; // color based on type and priority
  icon: string; // emoji icon
  responses?: AlertResponse[]; // responses from other users
  confirmations?: AlertConfirmation[]; // confirmations for hazard reports
  isExtended?: boolean; // whether the alert has been extended due to confirmations
}

export interface AlertResponse {
  id: string;
  alertId: string;
  responderId: string;
  responderName: string;
  responderAvatar?: string;
  message: string;
  contactInfo?: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface AlertConfirmation {
  id: string;
  alertId: string;
  confirmerId: string;
  confirmerName: string;
  confirmerAvatar?: string;
  message?: string; // optional confirmation message
  createdAt: string;
}


// Available interest categories
export const INTEREST_CATEGORIES = [
  { id: 'environment', name: 'Environment', icon: '🌱', color: '#06FFA5' },
  { id: 'social', name: 'Social Impact', icon: '🤝', color: '#FFD700' },
  { id: 'culture', name: 'Arts & Culture', icon: '🎨', color: '#9D4EDD' },
  { id: 'education', name: 'Education', icon: '📚', color: '#00F0FF' },
  { id: 'health', name: 'Health & Wellness', icon: '💪', color: '#FF6B6B' },
  { id: 'technology', name: 'Technology', icon: '💻', color: '#4ECDC4' },
  { id: 'sports', name: 'Sports & Fitness', icon: '⚽', color: '#95E1D3' },
  { id: 'food', name: 'Food & Nutrition', icon: '🍎', color: '#F38181' },
  { id: 'transport', name: 'Transportation', icon: '🚲', color: '#FF005C' },
  { id: 'community', name: 'Community Building', icon: '🏘️', color: '#AA96DA' },
  { id: 'animals', name: 'Animal Welfare', icon: '🐾', color: '#FCBAD3' },
  { id: 'music', name: 'Music & Performance', icon: '🎵', color: '#A8D8EA' },
] as const;

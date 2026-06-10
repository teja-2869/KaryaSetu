// KaryaSetu Type Definitions

export type TaskCategory = 'study' | 'career' | 'personal' | 'health' | 'finance' | 'family';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'carried_forward';

export interface Task {
  id: string;
  userId?: string; // Supabase user ID for cross-device sync
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // ISO date string
  createdAt: string;
  completedAt?: string;
  carryCount: number;
  lastModifiedAt: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  profilePhoto?: string | null;
  streak: number;
  lastActiveDate: string;
  createdAt: string;
  // Notification preferences
  dailyReminders?: boolean;
  morningReminder?: boolean;
  eveningSummary?: boolean;
}

export interface DailyStats {
  date: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  carriedForwardTasks: number;
}

export interface WeeklyStats {
  weekStart: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  streak: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'morning' | 'evening' | 'reminder' | 'streak';
  read: boolean;
  createdAt: string;
}

export interface DashboardData {
  todayFocus: Task[];
  continueWhereLeftOff: Task[];
  carryForwardTasks: Task[];
  todayTasks: Task[];
  completedToday: Task[];
  weeklyProgress: WeeklyStats;
}

export const CATEGORY_CONFIG: Record<TaskCategory, { label: string; icon: string; color: string }> = {
  study: { label: 'Study', icon: 'book-outline', color: '#6366F1' },
  career: { label: 'Career', icon: 'briefcase-outline', color: '#8B5CF6' },
  personal: { label: 'Personal', icon: 'person-outline', color: '#EC4899' },
  health: { label: 'Health', icon: 'heart-outline', color: '#10B981' },
  finance: { label: 'Finance', icon: 'wallet-outline', color: '#F59E0B' },
  family: { label: 'Family', icon: 'people-outline', color: '#06B6D4' },
};

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string }> = {
  low: { label: 'Low', color: '#94A3B8' },
  medium: { label: 'Medium', color: '#F59E0B' },
  high: { label: 'High', color: '#EF4444' },
};

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: '#F59E0B' },
  in_progress: { label: 'In Progress', color: '#3B82F6' },
  completed: { label: 'Completed', color: '#10B981' },
  carried_forward: { label: 'Carried Forward', color: '#8B5CF6' },
};

// KaryaSetu Helper Utilities
import { Task, TaskStatus, DailyStats, WeeklyStats } from '../types';

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Date helpers
export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateShort = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

export const formatTime = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const isToday = (date: Date | string): boolean => {
  const d = new Date(date);
  const today = new Date();
  return d.toDateString() === today.toDateString();
};

export const isYesterday = (date: Date | string): boolean => {
  const d = new Date(date);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return d.toDateString() === yesterday.toDateString();
};

export const isTomorrow = (date: Date | string): boolean => {
  const d = new Date(date);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return d.toDateString() === tomorrow.toDateString();
};

export const isPast = (date: Date | string): boolean => {
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
};

export const isFuture = (date: Date | string): boolean => {
  const d = new Date(date);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return d > today;
};

export const getDayName = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', { weekday: 'long' });
};

export const getRelativeDate = (date: Date | string): string => {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  if (isTomorrow(date)) return 'Tomorrow';
  return formatDateShort(date);
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

export const getWeekDates = (date: Date): Date[] => {
  const week: Date[] = [];
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    week.push(d);
  }
  return week;
};

// Task helpers
export const getTasksByStatus = (tasks: Task[], status: TaskStatus): Task[] => {
  return tasks.filter(task => task.status === status);
};

export const getTasksForDate = (tasks: Task[], date: Date | string): Task[] => {
  const d = new Date(date);
  return tasks.filter(task => {
    const taskDate = new Date(task.dueDate);
    return taskDate.toDateString() === d.toDateString();
  });
};

export const getTodaysTasks = (tasks: Task[]): Task[] => {
  return tasks.filter(task => isToday(task.dueDate));
};

export const getCompletedToday = (tasks: Task[]): Task[] => {
  return tasks.filter(task => {
    if (task.status !== 'completed' || !task.completedAt) return false;
    return isToday(task.completedAt);
  });
};

export const getPendingTasks = (tasks: Task[]): Task[] => {
  return tasks.filter(task => task.status === 'pending' || task.status === 'in_progress');
};

export const getCarryForwardTasks = (tasks: Task[]): Task[] => {
  return tasks.filter(task => task.status === 'carried_forward');
};

export const getOverdueTasks = (tasks: Task[]): Task[] => {
  return tasks.filter(task => {
    if (task.status === 'completed') return false;
    return isPast(task.dueDate) && !isToday(task.dueDate);
  });
};

export const getInProgressTasks = (tasks: Task[]): Task[] => {
  return tasks.filter(task => task.status === 'in_progress');
};

// Stats helpers
export const calculateDailyStats = (tasks: Task[], date?: Date): DailyStats => {
  const targetDate = date || new Date();
  const dateStr = targetDate.toISOString().split('T')[0];
  const dayTasks = getTasksForDate(tasks, targetDate);
  
  return {
    date: dateStr,
    totalTasks: dayTasks.length,
    completedTasks: dayTasks.filter(t => t.status === 'completed').length,
    pendingTasks: dayTasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length,
    carriedForwardTasks: dayTasks.filter(t => t.status === 'carried_forward').length,
  };
};

// Calculate stats for multiple days
export const calculateMultiDayStats = (tasks: Task[], days: number = 7): DailyStats[] => {
  const stats: DailyStats[] = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    stats.push(calculateDailyStats(tasks, date));
  }
  
  return stats;
};

export const calculateWeeklyStats = (tasks: Task[]): WeeklyStats => {
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  weekStart.setHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  
  const weekTasks = tasks.filter(task => {
    const taskDate = new Date(task.dueDate);
    return taskDate >= weekStart && taskDate <= weekEnd;
  });
  
  const completed = weekTasks.filter(t => t.status === 'completed').length;
  const total = weekTasks.length;
  
  return {
    weekStart: weekStart.toISOString(),
    totalTasks: total,
    completedTasks: completed,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    streak: 0, // Calculate streak separately
  };
};

// Greeting based on time
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

// Phone validation
export const isValidPhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10;
};

// Format phone for display
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10) return phone;
  return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
};

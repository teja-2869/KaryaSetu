// KaryaSetu Task Context - Cloud-Based Storage
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Task, TaskStatus, TaskCategory, DailyStats, WeeklyStats } from '../types';
import { 
  getTasks, 
  addTask as addTaskToStorage, 
  updateTask as updateTaskInStorage, 
  deleteTask as deleteTaskFromStorage,
  syncData,
  SupabaseError,
} from '../lib/cloudStorage';
import { getCurrentUserId } from '../lib/supabaseClient';
import { 
  generateId, 
  calculateDailyStats, 
  calculateMultiDayStats,
  calculateWeeklyStats, 
  getTodaysTasks, 
  getCompletedToday, 
  getCarryForwardTasks, 
  getInProgressTasks, 
  getOverdueTasks, 
  isToday, 
  isPast 
} from '../lib/helpers';
import { useAuth } from './AuthContext';

interface TaskContextType {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'lastModifiedAt' | 'carryCount' | 'userId'>) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  carryForwardTasks: () => Promise<void>;
  getTasksByDate: (date: Date) => Task[];
  getTasksByCategory: (category: TaskCategory) => Task[];
  getTasksByStatus: (status: TaskStatus) => Task[];
  refreshTasks: () => Promise<void>;
  todaysTasks: Task[];
  completedToday: Task[];
  carryForwardTasksList: Task[];
  inProgressTasks: Task[];
  overdueTasks: Task[];
  weeklyStats: WeeklyStats;
  dailyStats: DailyStats[];
  lastSyncTime: string | null;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isCloudConnected } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Load tasks when user authenticates
  useEffect(() => {
    if (isAuthenticated && user) {
      loadTasks();
    } else if (!isAuthenticated) {
      setTasks([]);
      setIsLoading(false);
      setError(null);
    }
  }, [isAuthenticated, user?.id]);

  // Auto-sync every 30 seconds when connected
  useEffect(() => {
    if (!isAuthenticated || !isCloudConnected) return;
    
    const syncInterval = setInterval(() => {
      syncTasks();
    }, 30000);
    
    return () => clearInterval(syncInterval);
  }, [isAuthenticated, isCloudConnected]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { tasks: cloudTasks, lastSyncTime: syncTime } = await syncData();
      setTasks(cloudTasks);
      setLastSyncTime(syncTime);
      
      // Calculate daily stats from tasks
      const stats = calculateMultiDayStats(cloudTasks, 7);
      setDailyStats(stats);
    } catch (err) {
      console.error('Error loading tasks:', err);
      
      if (err instanceof SupabaseError) {
        setError(`Cloud storage error: ${err.message}`);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load tasks');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const syncTasks = async () => {
    try {
      const { tasks: cloudTasks, lastSyncTime: syncTime } = await syncData();
      setTasks(cloudTasks);
      setLastSyncTime(syncTime);
      setError(null);
    } catch (err) {
      console.error('Sync error:', err);
      // Don't show error for background sync failures
    }
  };

  const refreshTasks = async () => {
    await loadTasks();
  };

  // Perform daily carry forward check
  useEffect(() => {
    if (tasks.length > 0) {
      performDailyCarryForward();
    }
  }, [tasks.length]);

  const performDailyCarryForward = async () => {
    let needsUpdate = false;
    const updatedTasks = tasks.map(task => {
      if (
        (task.status === 'pending' || task.status === 'in_progress') &&
        isPast(task.dueDate) &&
        !isToday(task.dueDate)
      ) {
        needsUpdate = true;
        return {
          ...task,
          status: 'carried_forward' as TaskStatus,
          carryCount: task.carryCount + 1,
          lastModifiedAt: new Date().toISOString(),
        };
      }
      return task;
    });

    if (needsUpdate) {
      // Update each carried forward task in cloud
      for (const task of updatedTasks.filter(t => t.status === 'carried_forward')) {
        try {
          await updateTaskInStorage(task);
        } catch (err) {
          console.error('Error updating carried forward task:', err);
        }
      }
      setTasks(updatedTasks);
    }
  };

  const addTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'lastModifiedAt' | 'carryCount' | 'userId'>) => {
    try {
      setError(null);
      
      const userId = user?.id || await getCurrentUserId() || undefined;
      
      const newTask: Task = {
        ...taskData,
        id: generateId(),
        userId: userId,
        createdAt: new Date().toISOString(),
        lastModifiedAt: new Date().toISOString(),
        carryCount: 0,
      };
      
      await addTaskToStorage(newTask);
      setTasks(prev => [...prev, newTask]);
    } catch (err) {
      console.error('Error adding task:', err);
      
      if (err instanceof SupabaseError) {
        setError(`Failed to create task: ${err.message}`);
      }
      throw err;
    }
  };

  const updateTask = async (task: Task) => {
    try {
      setError(null);
      
      const updatedTask = {
        ...task,
        lastModifiedAt: new Date().toISOString(),
      };
      
      await updateTaskInStorage(updatedTask);
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
    } catch (err) {
      console.error('Error updating task:', err);
      
      if (err instanceof SupabaseError) {
        setError(`Failed to update task: ${err.message}`);
      }
      throw err;
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      setError(null);
      
      await deleteTaskFromStorage(taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
      
      if (err instanceof SupabaseError) {
        setError(`Failed to delete task: ${err.message}`);
      }
      throw err;
    }
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      try {
        setError(null);
        
        const updatedTask: Task = {
          ...task,
          status,
          completedAt: status === 'completed' ? new Date().toISOString() : undefined,
          lastModifiedAt: new Date().toISOString(),
        };
        
        await updateTaskInStorage(updatedTask);
        setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
      } catch (err) {
        console.error('Error updating task status:', err);
        
        if (err instanceof SupabaseError) {
          setError(`Failed to update task status: ${err.message}`);
        }
        throw err;
      }
    }
  };

  const carryForwardTasks = async () => {
    try {
      setError(null);
      
      const updatedTasks = tasks.map(task => {
        if (task.status === 'pending' || task.status === 'in_progress') {
          return {
            ...task,
            status: 'carried_forward' as TaskStatus,
            carryCount: task.carryCount + 1,
            dueDate: new Date().toISOString(),
            lastModifiedAt: new Date().toISOString(),
          };
        }
        return task;
      });
      
      // Update each carried forward task
      for (const task of updatedTasks.filter(t => t.status === 'carried_forward')) {
        await updateTaskInStorage(task);
      }
      
      setTasks(updatedTasks);
    } catch (err) {
      console.error('Error carrying forward tasks:', err);
      
      if (err instanceof SupabaseError) {
        setError(`Failed to carry forward tasks: ${err.message}`);
      }
      throw err;
    }
  };

  const getTasksByDate = useCallback((date: Date): Task[] => {
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate);
      return taskDate.toDateString() === date.toDateString();
    });
  }, [tasks]);

  const getTasksByCategory = useCallback((category: TaskCategory): Task[] => {
    return tasks.filter(task => task.category === category);
  }, [tasks]);

  const getTasksByStatus = useCallback((status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  }, [tasks]);

  // Computed values
  const todaysTasks = getTodaysTasks(tasks);
  const completedToday = getCompletedToday(tasks);
  const carryForwardTasksList = getCarryForwardTasks(tasks);
  const inProgressTasks = getInProgressTasks(tasks);
  const overdueTasks = getOverdueTasks(tasks);
  const weeklyStats = calculateWeeklyStats(tasks);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        isLoading,
        error,
        addTask,
        updateTask,
        deleteTask,
        updateTaskStatus,
        carryForwardTasks,
        getTasksByDate,
        getTasksByCategory,
        getTasksByStatus,
        refreshTasks,
        todaysTasks,
        completedToday,
        carryForwardTasksList,
        inProgressTasks,
        overdueTasks,
        weeklyStats,
        dailyStats,
        lastSyncTime,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};

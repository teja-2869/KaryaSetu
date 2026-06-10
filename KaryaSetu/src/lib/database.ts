// Database Operations for KaryaSetu
import { supabase, DbUser, DbTask, DbDailyStat, TABLES } from './supabase';
import { Task, TaskStatus, TaskCategory, TaskPriority, DailyStats } from '../types';
import { generateId } from './helpers';

// Convert database task to app task format
const dbTaskToAppTask = (dbTask: DbTask): Task => ({
  id: dbTask.id,
  title: dbTask.title,
  description: dbTask.description || '',
  category: dbTask.category as TaskCategory,
  priority: dbTask.priority as TaskPriority,
  status: dbTask.status as TaskStatus,
  dueDate: dbTask.due_date,
  dueTime: dbTask.due_time,
  completedAt: dbTask.completed_at,
  carryCount: dbTask.carry_count,
  createdAt: dbTask.created_at,
  lastModifiedAt: dbTask.updated_at,
});

// Convert app task to database format
const appTaskToDbTask = (task: Partial<Task>, userId: string): Partial<DbTask> => ({
  user_id: userId,
  title: task.title,
  description: task.description,
  category: task.category,
  priority: task.priority,
  status: task.status,
  due_date: task.dueDate,
  due_time: task.dueTime,
  completed_at: task.completedAt,
  carry_count: task.carryCount || 0,
});

// User Operations
export const createUser = async (phone: string, name: string): Promise<DbUser | null> => {
  const { data, error } = await supabase
    .from(TABLES.USERS)
    .insert([{ phone, name }])
    .select()
    .single();
  
  if (error) {
    console.error('Error creating user:', error);
    return null;
  }
  return data;
};

export const getUserByPhone = async (phone: string): Promise<DbUser | null> => {
  const { data, error } = await supabase
    .from(TABLES.USERS)
    .select('*')
    .eq('phone', phone)
    .single();
  
  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    console.error('Error fetching user:', error);
    return null;
  }
  return data;
};

export const updateUser = async (userId: string, updates: Partial<DbUser>): Promise<DbUser | null> => {
  const { data, error } = await supabase
    .from(TABLES.USERS)
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating user:', error);
    return null;
  }
  return data;
};

// Task Operations
export const getTasks = async (userId: string): Promise<Task[]> => {
  const { data, error } = await supabase
    .from(TABLES.TASKS)
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });
  
  if (error) {
    console.error('Error fetching tasks:', error);
    return [];
  }
  return (data || []).map(dbTaskToAppTask);
};

export const addTask = async (userId: string, task: Task): Promise<Task | null> => {
  const dbTask = appTaskToDbTask(task, userId);
  const { data, error } = await supabase
    .from(TABLES.TASKS)
    .insert([dbTask])
    .select()
    .single();
  
  if (error) {
    console.error('Error adding task:', error);
    return null;
  }
  return dbTaskToAppTask(data);
};

export const updateTask = async (taskId: string, updates: Partial<Task>): Promise<Task | null> => {
  const dbUpdates: Partial<DbTask> = {
    title: updates.title,
    description: updates.description,
    category: updates.category,
    priority: updates.priority,
    status: updates.status,
    due_date: updates.dueDate,
    due_time: updates.dueTime,
    completed_at: updates.completedAt,
    carry_count: updates.carryCount,
    updated_at: new Date().toISOString(),
  };
  
  const { data, error } = await supabase
    .from(TABLES.TASKS)
    .update(dbUpdates)
    .eq('id', taskId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating task:', error);
    return null;
  }
  return dbTaskToAppTask(data);
};

export const deleteTask = async (taskId: string): Promise<boolean> => {
  const { error } = await supabase
    .from(TABLES.TASKS)
    .delete()
    .eq('id', taskId);
  
  if (error) {
    console.error('Error deleting task:', error);
    return false;
  }
  return true;
};

// Daily Stats Operations
export const getDailyStats = async (userId: string): Promise<DbDailyStat[]> => {
  const { data, error } = await supabase
    .from(TABLES.DAILY_STATS)
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(30);
  
  if (error) {
    console.error('Error fetching daily stats:', error);
    return [];
  }
  return data || [];
};

export const saveDailyStat = async (userId: string, stat: DailyStats): Promise<boolean> => {
  const { error } = await supabase
    .from(TABLES.DAILY_STATS)
    .upsert({
      user_id: userId,
      date: stat.date,
      total_tasks: stat.totalTasks,
      completed_tasks: stat.completedTasks,
      carry_forward: stat.carryForward,
    }, { onConflict: 'user_id,date' });
  
  if (error) {
    console.error('Error saving daily stat:', error);
    return false;
  }
  return true;
};

// SQL Schema for creating tables (run in Supabase SQL Editor)
export const CREATE_TABLES_SQL = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(15) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  profile_photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL,
  status VARCHAR(30) NOT NULL,
  due_date DATE NOT NULL,
  due_time TIME,
  completed_at TIMESTAMP WITH TIME ZONE,
  carry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily Stats table
CREATE TABLE IF NOT EXISTS daily_stats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_tasks INTEGER DEFAULT 0,
  completed_tasks INTEGER DEFAULT 0,
  carry_forward INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_stats ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for development)
CREATE POLICY "Public access for users" ON users FOR ALL USING (true);
CREATE POLICY "Public access for tasks" ON tasks FOR ALL USING (true);
CREATE POLICY "Public access for daily_stats" ON daily_stats FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_daily_stats_user_date ON daily_stats(user_id, date);
`;
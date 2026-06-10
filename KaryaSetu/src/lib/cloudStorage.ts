// KaryaSetu Cloud Storage Operations
// TRUE CLOUD STORAGE - NO FALLBACK TO LOCAL STORAGE
// All data is stored in Supabase. Errors are shown to users if operations fail.

import { supabase, TABLES, BUCKETS, SupabaseError, getCurrentUserId, checkConnection } from './supabaseClient';
import { Task, User, Notification, TaskStatus, TaskCategory, TaskPriority } from '../types';

// ============================================
// ERROR HANDLING
// ============================================
const handleError = (operation: string, error: any): never => {
  console.error(`Cloud Storage Error [${operation}]:`, error);
  
  const message = error?.message || 'An unexpected error occurred';
  const code = error?.code || 'UNKNOWN';
  const details = error?.details || error?.hint;
  
  throw new SupabaseError(
    `Failed to ${operation}: ${message}`,
    code,
    details
  );
};

// ============================================
// CONNECTION CHECK
// ============================================
export const ensureConnection = async (): Promise<void> => {
  const { success, error } = await checkConnection();
  
  if (!success) {
    throw new SupabaseError(
      'Unable to connect to cloud storage. Please check your internet connection.',
      'CONNECTION_ERROR',
      error
    );
  }
};

// ============================================
// USER OPERATIONS
// ============================================
export const saveUser = async (user: User): Promise<User> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new SupabaseError(
      'You must be logged in to save user data',
      'AUTH_REQUIRED'
    );
  }
  
  const { data, error } = await supabase
    .from(TABLES.USERS)
    .upsert({
      id: userId,
      phone: user.phone,
      name: user.name,
      profile_photo_url: user.profilePhoto || null,
      streak: user.streak || 0,
      last_active_date: user.lastActiveDate || new Date().toISOString().split('T')[0],
      daily_reminders: user.dailyReminders ?? true,
      morning_reminder: user.morningReminder ?? true,
      evening_summary: user.eveningSummary ?? false,
    }, { onConflict: 'id' })
    .select()
    .single();
  
  if (error) {
    handleError('save user', error);
  }
  
  return mapDbUserToApp(data);
};

export const getUser = async (): Promise<User | null> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    return null;
  }
  
  const { data, error } = await supabase
    .from(TABLES.USERS)
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) {
    if (error.code === 'PGRST116') {
      // No user found - this is expected for new users
      return null;
    }
    handleError('fetch user', error);
  }
  
  return data ? mapDbUserToApp(data) : null;
};

export const updateUser = async (updates: Partial<User>): Promise<User> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new SupabaseError(
      'You must be logged in to update profile',
      'AUTH_REQUIRED'
    );
  }
  
  const updateData: Record<string, any> = {};
  
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.phone !== undefined) updateData.phone = updates.phone;
  if (updates.profilePhoto !== undefined) updateData.profile_photo_url = updates.profilePhoto;
  if (updates.streak !== undefined) updateData.streak = updates.streak;
  if (updates.lastActiveDate !== undefined) updateData.last_active_date = updates.lastActiveDate;
  if (updates.dailyReminders !== undefined) updateData.daily_reminders = updates.dailyReminders;
  if (updates.morningReminder !== undefined) updateData.morning_reminder = updates.morningReminder;
  if (updates.eveningSummary !== undefined) updateData.evening_summary = updates.eveningSummary;
  
  const { data, error } = await supabase
    .from(TABLES.USERS)
    .update(updateData)
    .eq('id', userId)
    .select()
    .single();
  
  if (error) {
    handleError('update user', error);
  }
  
  return mapDbUserToApp(data);
};

// ============================================
// TASK OPERATIONS
// ============================================
export const getTasks = async (): Promise<Task[]> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    return [];
  }
  
  const { data, error } = await supabase
    .from(TABLES.TASKS)
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });
  
  if (error) {
    handleError('fetch tasks', error);
  }
  
  return (data || []).map(mapDbTaskToApp);
};

export const addTask = async (task: Task): Promise<Task> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new SupabaseError(
      'You must be logged in to create tasks',
      'AUTH_REQUIRED'
    );
  }
  
  const { data, error } = await supabase
    .from(TABLES.TASKS)
    .insert({
      id: task.id,
      user_id: userId,
      title: task.title,
      description: task.description || null,
      category: task.category,
      priority: task.priority,
      status: task.status,
      due_date: task.dueDate,
      completed_at: task.completedAt || null,
      carry_count: task.carryCount || 0,
    })
    .select()
    .single();
  
  if (error) {
    handleError('create task', error);
  }
  
  // Log to task history
  await logTaskHistory(task.id, 'created', null, task.status);
  
  return mapDbTaskToApp(data);
};

export const updateTask = async (task: Task): Promise<Task> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new SupabaseError(
      'You must be logged in to update tasks',
      'AUTH_REQUIRED'
    );
  }
  
  // Get old task for history
  const { data: oldTask } = await supabase
    .from(TABLES.TASKS)
    .select('status')
    .eq('id', task.id)
    .single();
  
  const { data, error } = await supabase
    .from(TABLES.TASKS)
    .update({
      title: task.title,
      description: task.description || null,
      category: task.category,
      priority: task.priority,
      status: task.status,
      due_date: task.dueDate,
      completed_at: task.completedAt || null,
      carry_count: task.carryCount || 0,
      last_modified_at: new Date().toISOString(),
    })
    .eq('id', task.id)
    .eq('user_id', userId)
    .select()
    .single();
  
  if (error) {
    handleError('update task', error);
  }
  
  // Log to task history if status changed
  if (oldTask && oldTask.status !== task.status) {
    await logTaskHistory(task.id, 'status_changed', oldTask.status, task.status);
  }
  
  return mapDbTaskToApp(data);
};

export const deleteTask = async (taskId: string): Promise<void> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new SupabaseError(
      'You must be logged in to delete tasks',
      'AUTH_REQUIRED'
    );
  }
  
  const { error } = await supabase
    .from(TABLES.TASKS)
    .delete()
    .eq('id', taskId)
    .eq('user_id', userId);
  
  if (error) {
    handleError('delete task', error);
  }
  
  // Log to task history
  await logTaskHistory(taskId, 'deleted', null, null);
};

// ============================================
// NOTIFICATION OPERATIONS
// ============================================
export const getNotifications = async (): Promise<Notification[]> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    return [];
  }
  
  const { data, error } = await supabase
    .from(TABLES.NOTIFICATIONS)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  
  if (error) {
    handleError('fetch notifications', error);
  }
  
  return (data || []).map(mapDbNotificationToApp);
};

export const addNotification = async (notification: Notification): Promise<Notification> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    throw new SupabaseError(
      'You must be logged in to add notifications',
      'AUTH_REQUIRED'
    );
  }
  
  const { data, error } = await supabase
    .from(TABLES.NOTIFICATIONS)
    .insert({
      id: notification.id,
      user_id: userId,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      read: notification.read || false,
    })
    .select()
    .single();
  
  if (error) {
    handleError('add notification', error);
  }
  
  return mapDbNotificationToApp(data);
};

export const markNotificationRead = async (notificationId: string): Promise<void> => {
  await ensureConnection();
  
  const { error } = await supabase
    .from(TABLES.NOTIFICATIONS)
    .update({ read: true })
    .eq('id', notificationId);
  
  if (error) {
    handleError('mark notification read', error);
  }
};

// ============================================
// TASK HISTORY
// ============================================
export const getTaskHistory = async (taskId?: string): Promise<any[]> => {
  await ensureConnection();
  
  const userId = await getCurrentUserId();
  if (!userId) {
    return [];
  }
  
  let query = supabase
    .from(TABLES.TASK_HISTORY)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (taskId) {
    query = query.eq('task_id', taskId);
  }
  
  const { data, error } = await query.limit(100);
  
  if (error) {
    handleError('fetch task history', error);
  }
  
  return data || [];
};

const logTaskHistory = async (
  taskId: string,
  action: string,
  oldValue: string | null,
  newValue: string | null
): Promise<void> => {
  const userId = await getCurrentUserId();
  if (!userId) return;
  
  await supabase
    .from(TABLES.TASK_HISTORY)
    .insert({
      task_id: taskId,
      user_id: userId,
      action,
      old_value: oldValue,
      new_value: newValue,
    });
};

// ============================================
// PROFILE IMAGE STORAGE
// ============================================
export const uploadProfileImage = async (
  userId: string,
  file: Blob | File,
  fileName: string
): Promise<string> => {
  await ensureConnection();
  
  const filePath = `${userId}/${fileName}`;
  
  const { data, error } = await supabase.storage
    .from(BUCKETS.PROFILE_IMAGES)
    .upload(filePath, file, {
      upsert: true,
      contentType: 'image/jpeg',
    });
  
  if (error) {
    handleError('upload profile image', error);
  }
  
  // Get public URL
  const { data: urlData } = supabase.storage
    .from(BUCKETS.PROFILE_IMAGES)
    .getPublicUrl(filePath);
  
  return urlData.publicUrl;
};

export const getProfileImageUrl = (userId: string, fileName: string): string => {
  const { data } = supabase.storage
    .from(BUCKETS.PROFILE_IMAGES)
    .getPublicUrl(`${userId}/${fileName}`);
  
  return data.publicUrl;
};

export const deleteProfileImage = async (userId: string, fileName: string): Promise<void> => {
  await ensureConnection();
  
  const { error } = await supabase.storage
    .from(BUCKETS.PROFILE_IMAGES)
    .remove([`${userId}/${fileName}`]);
  
  if (error) {
    handleError('delete profile image', error);
  }
};

// ============================================
// DATA MAPPERS
// ============================================
const mapDbUserToApp = (dbUser: any): User => ({
  id: dbUser.id,
  phone: dbUser.phone,
  name: dbUser.name || '',
  profilePhoto: dbUser.profile_photo_url,
  streak: dbUser.streak || 0,
  lastActiveDate: dbUser.last_active_date,
  createdAt: dbUser.created_at,
  dailyReminders: dbUser.daily_reminders ?? true,
  morningReminder: dbUser.morning_reminder ?? true,
  eveningSummary: dbUser.evening_summary ?? false,
});

const mapDbTaskToApp = (dbTask: any): Task => ({
  id: dbTask.id,
  userId: dbTask.user_id,
  title: dbTask.title,
  description: dbTask.description || '',
  category: dbTask.category as TaskCategory,
  priority: dbTask.priority as TaskPriority,
  status: dbTask.status as TaskStatus,
  dueDate: dbTask.due_date,
  completedAt: dbTask.completed_at,
  carryCount: dbTask.carry_count || 0,
  createdAt: dbTask.created_at,
  lastModifiedAt: dbTask.last_modified_at,
});

const mapDbNotificationToApp = (dbNotif: any): Notification => ({
  id: dbNotif.id,
  userId: dbNotif.user_id,
  title: dbNotif.title,
  message: dbNotif.message,
  type: dbNotif.type,
  read: dbNotif.read,
  createdAt: dbNotif.created_at,
});

// ============================================
// AUTH STATE MANAGEMENT
// ============================================
export const setAuthState = async (isAuthenticated: boolean): Promise<void> => {
  // Auth state is managed by Supabase client
};

export const getAuthState = async (): Promise<boolean> => {
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
};

export const clearAllData = async (): Promise<void> => {
  // Sign out from Supabase - this clears the session
  await supabase.auth.signOut();
};

// ============================================
// SYNC FUNCTIONS (for cross-device sync)
// ============================================
export const syncData = async (): Promise<{ 
  tasks: Task[]; 
  user: User | null;
  lastSyncTime: string;
}> => {
  const tasks = await getTasks();
  const user = await getUser();
  
  return {
    tasks,
    user,
    lastSyncTime: new Date().toISOString(),
  };
};

// Re-export for backward compatibility
export { saveUser as saveUserToSupabase, getUser as getUserFromSupabase };
export { getTasks as getTasksFromSupabase, addTask as addTaskToSupabase };
export { updateTask as updateTaskInSupabase, deleteTask as deleteTaskFromSupabase };
export { getNotifications as getNotificationsFromSupabase };

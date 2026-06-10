// KaryaSetu Storage Layer
// Re-exports cloud storage functions
// All data is stored in Supabase cloud - NO LOCAL FALLBACK

export {
  // User operations
  saveUser,
  getUser,
  updateUser,
  
  // Task operations
  getTasks,
  addTask,
  updateTask,
  deleteTask,
  
  // Notification operations
  getNotifications,
  addNotification,
  markNotificationRead,
  
  // Task history
  getTaskHistory,
  
  // Profile images
  uploadProfileImage,
  getProfileImageUrl,
  deleteProfileImage,
  
  // Auth state
  setAuthState,
  getAuthState,
  clearAllData,
  
  // Sync
  syncData,
  
  // Error handling
  SupabaseError,
  ensureConnection,
  
  // Backward compatibility exports
  saveUser as saveUserToSupabase,
  getUser as getUserFromSupabase,
  getTasks as getTasksFromSupabase,
  addTask as addTaskToSupabase,
  updateTask as updateTaskInSupabase,
  deleteTask as deleteTaskFromSupabase,
  getNotifications as getNotificationsFromSupabase,
} from './cloudStorage';

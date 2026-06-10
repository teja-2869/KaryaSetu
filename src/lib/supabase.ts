// Re-export from new client
export {
  supabase,
  TABLES,
  BUCKETS,
  SupabaseError,
  getCurrentUserId,
  getCurrentSession,
  getCurrentUser,
  sendOtp,
  verifyOtpCode,
  signOut,
  checkConnection,
  getConnectionStatus,
  DATABASE_SCHEMA,
} from './supabaseClient';

// Legacy function for backward compatibility
export const isSupabaseConfigured = (): boolean => {
  return true; // Always configured in cloud-only mode
};

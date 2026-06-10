// KaryaSetu Auth Context - Cloud-Based Authentication
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { 
  saveUser, 
  getUser, 
  updateUser,
  setAuthState, 
  getAuthState, 
  clearAllData,
  SupabaseError,
} from '../lib/cloudStorage';
import { 
  supabase, 
  sendOtp, 
  verifyOtpCode, 
  signOut,
  checkConnection,
  getCurrentUserId,
} from '../lib/supabaseClient';
import { generateId } from '../lib/helpers';

interface NotificationPrefs {
  dailyReminders: boolean;
  morningReminder: boolean;
  eveningSummary: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isCloudConnected: boolean;
  connectionError: string | null;
  notificationPrefs: NotificationPrefs;
  login: (name: string, phone: string) => Promise<void>;
  loginWithOtp: (phone: string) => Promise<{ success: boolean; error?: string }>;
  verifyOtp: (phone: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  updateNotificationPrefs: (prefs: Partial<NotificationPrefs>) => Promise<void>;
  refreshUserData: () => Promise<void>;
  retryConnection: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>({
    dailyReminders: true,
    morningReminder: true,
    eveningSummary: false,
  });

  useEffect(() => {
    initializeAuth();
  }, []);

  // Listen for auth state changes from Supabase
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);
        
        if (event === 'SIGNED_IN' && session?.user) {
          await refreshUserData();
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setIsAuthenticated(false);
        } else if (event === 'TOKEN_REFRESHED') {
          // Token refreshed successfully
          setIsCloudConnected(true);
          setConnectionError(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);
      
      // Check cloud connection
      const { success, error } = await checkConnection();
      setIsCloudConnected(success);
      
      if (!success) {
        setConnectionError(error || 'Unable to connect to cloud storage');
        setIsLoading(false);
        return;
      }
      
      setConnectionError(null);
      
      // Check for existing session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // User is logged in, fetch their data
        await refreshUserData();
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      setConnectionError(error instanceof Error ? error.message : 'Initialization failed');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUserData = async () => {
    try {
      const cloudUser = await getUser();
      
      if (cloudUser) {
        setUser(cloudUser);
        setIsAuthenticated(true);
        
        // Update notification prefs from user data
        setNotificationPrefs({
          dailyReminders: cloudUser.dailyReminders ?? true,
          morningReminder: cloudUser.morningReminder ?? true,
          eveningSummary: cloudUser.eveningSummary ?? false,
        });
      } else {
        // User exists in auth but not in users table - create profile
        const userId = await getCurrentUserId();
        if (userId) {
          const newUser: User = {
            id: userId,
            phone: '',
            name: '',
            streak: 0,
            createdAt: new Date().toISOString(),
            dailyReminders: true,
            morningReminder: true,
            eveningSummary: false,
          };
          await saveUser(newUser);
          setUser(newUser);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
      if (error instanceof SupabaseError) {
        setConnectionError(error.message);
      }
    }
  };

  const login = async (name: string, phone: string) => {
    // This is for backward compatibility - actual login uses OTP
    const userId = await getCurrentUserId();
    
    if (!userId) {
      throw new Error('No active session. Please login with OTP.');
    }
    
    const newUser: User = {
      id: userId,
      phone,
      name,
      streak: 0,
      createdAt: new Date().toISOString(),
      dailyReminders: true,
      morningReminder: true,
      eveningSummary: false,
    };
    
    await saveUser(newUser);
    setUser(newUser);
    setIsAuthenticated(true);
  };

  const loginWithOtp = async (phone: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Check cloud connection first
      const { success: connected, error: connError } = await checkConnection();
      
      if (!connected) {
        return { 
          success: false, 
          error: `Cloud connection failed: ${connError}. Please check your internet connection.` 
        };
      }
      
      const result = await sendOtp(phone);
      
      if (!result.success) {
        return { 
          success: false, 
          error: result.error || 'Failed to send OTP. Please try again.' 
        };
      }
      
      return { success: true };
    } catch (error) {
      console.error('Error in loginWithOtp:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'An unexpected error occurred' 
      };
    }
  };

  const verifyOtp = async (phone: string, otp: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await verifyOtpCode(phone, otp);
      
      if (!result.success) {
        return { 
          success: false, 
          error: result.error || 'Invalid OTP. Please try again.' 
        };
      }
      
      // OTP verified successfully
      // Now create or fetch user profile
      const existingUser = await getUser();
      
      if (!existingUser) {
        // Create new user profile
        const newUser: User = {
          id: result.userId!,
          phone,
          name: '',
          streak: 0,
          createdAt: new Date().toISOString(),
          dailyReminders: true,
          morningReminder: true,
          eveningSummary: false,
        };
        
        await saveUser(newUser);
        setUser(newUser);
      } else {
        setUser(existingUser);
      }
      
      setIsAuthenticated(true);
      setConnectionError(null);
      
      return { success: true };
    } catch (error) {
      console.error('Error in verifyOtp:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Verification failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await signOut();
      await clearAllData();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error during logout:', error);
      // Still clear local state even if cloud logout fails
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) {
      throw new Error('No user logged in');
    }
    
    try {
      const updatedUser = await updateUser(updates);
      setUser(updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
      if (error instanceof SupabaseError) {
        throw new Error(error.message);
      }
      throw error;
    }
  };

  const updateNotificationPrefs = async (prefs: Partial<NotificationPrefs>) => {
    const newPrefs = { ...notificationPrefs, ...prefs };
    
    try {
      if (user) {
        await updateUser({
          dailyReminders: newPrefs.dailyReminders,
          morningReminder: newPrefs.morningReminder,
          eveningSummary: newPrefs.eveningSummary,
        });
      }
      
      setNotificationPrefs(newPrefs);
    } catch (error) {
      console.error('Error updating notification prefs:', error);
      throw error;
    }
  };

  const retryConnection = async () => {
    setConnectionError(null);
    await initializeAuth();
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoading,
      isCloudConnected,
      connectionError,
      notificationPrefs,
      login, 
      loginWithOtp,
      verifyOtp,
      logout, 
      updateUser,
      updateNotificationPrefs,
      refreshUserData,
      retryConnection,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

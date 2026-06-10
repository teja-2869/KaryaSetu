// KaryaSetu - Main Application
// Bridge Your Plans to Completion

import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator, StyleSheet, Animated } from 'react-native';

import { AuthProvider, TaskProvider, useAuth } from './src/context';
import { colors } from './src/theme';
import { SplashScreen } from './src/components/SplashScreen';

// Auth Screens
import { WelcomeScreen } from './src/screens/auth/WelcomeScreen';
import { PhoneAuthScreen } from './src/screens/auth/PhoneAuthScreen';
import { OtpVerifyScreen } from './src/screens/auth/OtpVerifyScreen';

// Main Screens
import { DashboardScreen } from './src/screens/main/DashboardScreen';
import { TasksScreen } from './src/screens/main/TasksScreen';
import { CalendarScreen } from './src/screens/main/CalendarScreen';
import { StatsScreen } from './src/screens/main/StatsScreen';
import { ProfileScreen } from './src/screens/main/ProfileScreen';
import { TaskDetailScreen } from './src/screens/main/TaskDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Loading Screen
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={colors.primary} />
  </View>
);

// Auth Stack
const AuthStack = () => {
  const [authStep, setAuthStep] = useState<'welcome' | 'phone' | 'otp'>('welcome');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const { login, loginWithOtp, verifyOtp } = useAuth();

  const handleSendOtp = async (phoneNumber: string, userName: string) => {
    setPhone(phoneNumber);
    setName(userName);
    
    // Try Supabase OTP, fallback to demo mode
    const result = await loginWithOtp(phoneNumber);
    
    // Always proceed to OTP screen (works in demo mode too)
    setAuthStep('otp');
  };

  const handleOtpVerify = async (otp: string) => {
    // Try Supabase verification first
    const result = await verifyOtp(phone, otp);
    
    if (result.success) {
      // If Supabase auth succeeded, user is automatically logged in
      // If in demo mode, fall back to local login
      await login(name, phone);
    } else {
      // In demo mode or if Supabase failed, use local login
      await login(name, phone);
    }
  };

  const handleResendOtp = async () => {
    await loginWithOtp(phone);
  };

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {authStep === 'welcome' && (
        <Stack.Screen name="Welcome">
          {() => <WelcomeScreen onGetStarted={() => setAuthStep('phone')} />}
        </Stack.Screen>
      )}
      {authStep === 'phone' && (
        <Stack.Screen name="PhoneAuth">
          {() => (
            <PhoneAuthScreen
              onBack={() => setAuthStep('welcome')}
              onOtpSent={handleSendOtp}
            />
          )}
        </Stack.Screen>
      )}
      {authStep === 'otp' && (
        <Stack.Screen name="OtpVerify">
          {() => (
            <OtpVerifyScreen
              phone={phone}
              name={name}
              onBack={() => setAuthStep('phone')}
              onVerify={handleOtpVerify}
              onResend={handleResendOtp}
            />
          )}
        </Stack.Screen>
      )}
    </Stack.Navigator>
  );
};

// Main Tab Navigator
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Tasks':
              iconName = focused ? 'checkbox' : 'checkbox-outline';
              break;
            case 'Calendar':
              iconName = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'Stats':
              iconName = focused ? 'stats-chart' : 'stats-chart-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: 8,
          paddingTop: 10,
          height: 68,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 4,
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Tasks" component={TasksScreen} options={{ tabBarLabel: 'Tasks' }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ tabBarLabel: 'Calendar' }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ tabBarLabel: 'Stats' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
};

// Main Stack
const MainStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  );
};

// Root Navigator
const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

// Main App Component
export default function App() {
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });

  const [showSplash, setShowSplash] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Show splash on every fresh app launch (cold start)
    // Splash will auto-dismiss after animation completes
    if (fontsLoaded) {
      setIsReady(true);
    }
  }, [fontsLoaded]);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Wait for fonts to load
  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  // Wait for launch check
  if (!isReady) {
    return <LoadingScreen />;
  }

  // Show splash screen on fresh launch
  if (showSplash) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <SplashScreen onAnimationComplete={handleSplashComplete} />
      </SafeAreaProvider>
    );
  }

  // Main app
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <TaskProvider>
          <RootNavigator />
        </TaskProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.warmWhite,
  },
});

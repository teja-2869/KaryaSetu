// KaryaSetu Premium Splash Screen
// Shows only on fresh app launch with animated logo
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Animated } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../theme';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onAnimationComplete }) => {
  // Animation values using React Native Animated for native driver support
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const shimmerTranslate = useRef(new Animated.Value(-150)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animation sequence following the spec
    Animated.sequence([
      // Step 1-3: Logo appears with scale animation (0.8 to 1.0 over 800ms)
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      
      // Step 4: Orange shimmer effect
      Animated.timing(shimmerTranslate, {
        toValue: 250,
        duration: 600,
        useNativeDriver: true,
      }),
      
      // Step 5: Fade in "KaryaSetu" text
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      
      // Step 6: Fade in tagline
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      
      // Step 7: Wait 800ms
      Animated.delay(800),
      
      // Step 8: Smooth transition (fade out)
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onAnimationComplete();
    });
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
      {/* Logo Container with Shimmer */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        {/* Shimmer overlay effect */}
        <Animated.View
          style={[
            styles.shimmerOverlay,
            {
              transform: [{ translateX: shimmerTranslate }],
            },
          ]}
        />
        
        {/* KaryaSetu Logo */}
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          contentFit="contain"
        />
      </Animated.View>

      {/* Brand Name */}
      <Animated.Text style={[styles.brandName, { opacity: textOpacity }]}>
        KaryaSetu
      </Animated.Text>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Bridge Your Plans Into Progress
      </Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF8', // Warm White as specified
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  shimmerOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: 'rgba(217, 123, 61, 0.2)', // Orange shimmer
    transform: [{ skewX: '-20deg' }],
    zIndex: 10,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  brandName: {
    fontSize: 42,
    fontWeight: '700',
    color: colors.charcoal,
    letterSpacing: 1.5,
    marginBottom: 12,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 15,
    color: colors.textSecondary,
    letterSpacing: 0.5,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default SplashScreen;

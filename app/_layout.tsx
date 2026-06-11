import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

// 1. Freeze the native static splash screen so it doesn't disappear immediately
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isAppReady, setIsAppReady] = useState(false);
  const [isSplashAnimationComplete, setAnimationComplete] = useState(false);
  
  // Animation controllers
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    async function prepare() {
      try {
        // You can put any database fetching or font loading here in the future!
        // For now, we will just force a small delay so you can enjoy the animation
        await new Promise(resolve => setTimeout(resolve, 1500)); 
      } catch (e) {
        console.warn(e);
      } finally {
        setIsAppReady(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    // 2. Start the pulsing animation loop immediately
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
      ])
    );
    pulse.start();

    // 3. Once the app is ready, trigger the seamless handoff
    if (isAppReady) {
      // Hide the frozen native screen (revealing our identical animated one underneath)
      SplashScreen.hideAsync();

      // Fade out our custom animated splash screen
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 600, // Smooth half-second fade out
        useNativeDriver: true,
        delay: 400 // Let it pulse for just a moment before fading
      }).start(() => {
        pulse.stop();
        setAnimationComplete(true); // Completely unmounts the splash screen
      });
    }
  }, [isAppReady]);

  return (
    <View style={{ flex: 1 }}>
      {/* The actual app navigation */}
      {isAppReady && (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      )}

      {/* The Custom Animated Splash Screen Overlay */}
      {!isSplashAnimationComplete && (
        <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
          <Animated.Image
            source={require('../assets/images/splash-icon.png')} // Points to your custom logo
            style={[styles.logo, { transform: [{ scale: pulseAnim }] }]}
            resizeMode="contain"
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ffffff', // MUST match the background color in your app.json
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999, // Ensures it covers the entire app until it fades away
  },
  logo: {
    width: 250, // Adjust this size if your logo feels too big or small
    height: 250,
  }
});
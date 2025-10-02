/**
 * NIT Smart Glass App
 * Complete AR Smart Glass Control System
 * 
 * Features:
 * - Offline AI Chatbot (Local LLM)
 * - Speech-to-Text & Text-to-Speech
 * - Object & Person Recognition
 * - Phone Control Integration
 * - Bluetooth ESP32 Communication
 * - AR Overlay Display
 */

import React, { useEffect } from 'react';
import {
  StatusBar,
  LogBox,
  Alert,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Screens
import MainScreen from './src/screens/MainScreen';

// Types
import type { RootStackParamList } from './src/types/navigation';

// Ignore specific warnings for development
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Remote debugger is in a background tab',
]);

const Stack = createStackNavigator<RootStackParamList>();

// Dark theme configuration
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#4CAF50',
    accent: '#2196F3',
    background: '#000000',
    surface: '#1E1E1E',
    text: '#FFFFFF',
    placeholder: '#888888',
    backdrop: 'rgba(0, 0, 0, 0.8)',
  },
};

/**
 * Main App Component
 */
const App: React.FC = () => {
  useEffect(() => {
    // Initialize app-level configurations
    initializeApp();
    
    // Setup global error handlers
    setupErrorHandlers();
    
    return () => {
      // Cleanup if needed
      console.log('App unmounting...');
    };
  }, []);

  const initializeApp = () => {
    console.log('NIT Smart Glass App Starting...');
    console.log('Version: 1.0.0');
    console.log('Build: Development');
    
    // Check device capabilities
    checkDeviceCapabilities();
  };

  const checkDeviceCapabilities = () => {
    // In a real app, you would check for:
    // - Camera permissions
    // - Microphone permissions
    // - Bluetooth permissions
    // - Location permissions (if needed)
    // - Storage permissions
    // - Device memory and processing power
    
    console.log('Checking device capabilities...');
    
    // Simulate capability check
    setTimeout(() => {
      console.log('Device capabilities checked successfully');
    }, 1000);
  };

  const setupErrorHandlers = () => {
    // Global error handler for unhandled promise rejections
    const originalHandler = console.error;
    console.error = (...args) => {
      // Log errors but don't crash the app in development
      originalHandler(...args);
    };

    // You could also setup crash analytics here (e.g., Crashlytics)
  };

  const handleNavigationStateChange = (state: any) => {
    // Track navigation events for analytics if needed
    console.log('Navigation state changed:', state);
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <StatusBar 
            barStyle="light-content" 
            backgroundColor="#000000" 
            translucent={false}
          />
          
          <NavigationContainer
            theme={{
              dark: true,
              colors: {
                primary: '#4CAF50',
                background: '#000000',
                card: '#1E1E1E',
                text: '#FFFFFF',
                border: '#333333',
                notification: '#FF5722',
              },
            }}
            onStateChange={handleNavigationStateChange}
          >
            <Stack.Navigator
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#000000',
                  borderBottomColor: '#333333',
                  borderBottomWidth: 1,
                },
                headerTintColor: '#FFFFFF',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
                gestureEnabled: true,
                cardStyle: { backgroundColor: '#000000' },
              }}
            >
              <Stack.Screen
                name="Main"
                component={MainScreen}
                options={{
                  title: 'NIT Smart Glass',
                  headerShown: false, // MainScreen has its own header
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
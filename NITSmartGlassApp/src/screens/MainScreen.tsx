import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Services
import AIService from '../services/AIService';
import SpeechService from '../services/SpeechService';
import VisionService from '../services/VisionService';
import BluetoothService from '../services/BluetoothService';
import PhoneService from '../services/PhoneService';

// Components
import AROverlay from '../components/AROverlay';

// Types
import {
  AIResponse,
  VoiceCommand,
  DetectedObject,
  DetectedPerson,
  GestureInput,
  AROverlayData,
  DeviceStatus,
  BluetoothDevice,
} from '../types';

const { width, height } = Dimensions.get('window');

/**
 * Main Screen - Central hub for NIT Smart Glass App
 */
const MainScreen: React.FC = () => {
  // State management
  const [isInitialized, setIsInitialized] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isDetectionActive, setIsDetectionActive] = useState(false);
  const [bluetoothConnected, setBluetoothConnected] = useState(false);
  
  const [currentAIResponse, setCurrentAIResponse] = useState<AIResponse | null>(null);
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [detectedPeople, setDetectedPeople] = useState<DetectedPerson[]>([]);
  const [arOverlayData, setArOverlayData] = useState<AROverlayData>({
    timestamp: new Date(),
  });
  const [arOverlayVisible, setArOverlayVisible] = useState(false);
  
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>({
    batteryLevel: 85,
    cpuUsage: 25,
    memoryUsage: 60,
    temperature: 35,
    bluetoothConnected: false,
    cameraActive: false,
    microphoneActive: false,
    speakerActive: false,
    displayActive: true,
  });

  // Initialize all services
  useEffect(() => {
    const initializeServices = async () => {
      try {
        console.log('Initializing NIT Smart Glass App...');
        
        // Initialize AI Service
        const aiInitialized = await AIService.initialize('/assets/models/phi3-mini-q4_0.gguf');
        if (!aiInitialized) {
          Alert.alert('Warning', 'AI model failed to load. Some features may not work.');
        }

        // Setup Speech Service callbacks
        SpeechService.setVoiceCommandCallback(handleVoiceCommand);
        SpeechService.setSpeechEventCallbacks(
          () => {
            setIsListening(true);
            setDeviceStatus(prev => ({ ...prev, microphoneActive: true }));
          },
          () => {
            setIsListening(false);
            setDeviceStatus(prev => ({ ...prev, microphoneActive: false }));
          }
        );

        // Setup Vision Service callbacks
        VisionService.setDetectionCallback(handleDetectionResults);

        // Setup Bluetooth Service callbacks
        BluetoothService.setGestureCallback(handleGestureInput);
        BluetoothService.setConnectionChangeCallback(handleBluetoothConnectionChange);

        // Setup Phone Service callbacks
        PhoneService.setCallStateChangeCallback((state) => {
          console.log('Call state changed:', state);
        });

        setIsInitialized(true);
        console.log('NIT Smart Glass App initialized successfully');

      } catch (error) {
        console.error('Failed to initialize services:', error);
        Alert.alert('Error', 'Failed to initialize app services. Please restart the app.');
      }
    };

    initializeServices();

    // Cleanup on unmount
    return () => {
      SpeechService.cleanup();
      VisionService.cleanup();
      BluetoothService.cleanup();
      PhoneService.cleanup();
    };
  }, []);

  // Handle voice commands
  const handleVoiceCommand = useCallback(async (command: VoiceCommand) => {
    console.log('Processing voice command:', command);
    
    try {
      // Update AI context with current environmental data
      AIService.updateContext(detectedObjects, detectedPeople);
      
      // Process command with AI
      const response = await AIService.processInput(command.transcript);
      setCurrentAIResponse(response);
      
      // Speak the response
      if (response.text) {
        setIsSpeaking(true);
        setDeviceStatus(prev => ({ ...prev, speakerActive: true }));
        
        await SpeechService.speak(response.text);
        
        setIsSpeaking(false);
        setDeviceStatus(prev => ({ ...prev, speakerActive: false }));
      }
      
      // Execute action if required
      if (response.requiresAction && response.actionType && response.actionData) {
        await executePhoneAction(response.actionType, response.actionData);
      }
      
      // Update AR overlay
      updateAROverlay(response.text, detectedObjects, detectedPeople);
      
    } catch (error) {
      console.error('Error processing voice command:', error);
      await SpeechService.speak("I'm sorry, I couldn't process that command.");
    }
  }, [detectedObjects, detectedPeople]);

  // Handle detection results
  const handleDetectionResults = useCallback((objects: DetectedObject[], people: DetectedPerson[]) => {
    setDetectedObjects(objects);
    setDetectedPeople(people);
    
    // Update AR overlay with new detections
    if (objects.length > 0 || people.length > 0) {
      updateAROverlay(undefined, objects, people);
    }
  }, []);

  // Handle gesture input from ESP32
  const handleGestureInput = useCallback(async (gesture: GestureInput) => {
    console.log('Processing gesture:', gesture);
    
    switch (gesture.gesture) {
      case 'tap':
        // Single tap - toggle voice listening
        await toggleVoiceListening();
        break;
      
      case 'double_tap':
        // Double tap - describe scene
        await describeCurrentScene();
        break;
      
      case 'swipe_up':
        // Swipe up - increase volume or brightness
        await BluetoothService.controlAudio('volume', { level: 1 });
        break;
      
      case 'swipe_down':
        // Swipe down - decrease volume or brightness
        await BluetoothService.controlAudio('volume', { level: -1 });
        break;
      
      case 'swipe_left':
        // Swipe left - previous (music, menu, etc.)
        await PhoneService.executeAction({
          type: 'music_control',
          data: { action: 'previous' },
        });
        break;
      
      case 'swipe_right':
        // Swipe right - next (music, menu, etc.)
        await PhoneService.executeAction({
          type: 'music_control',
          data: { action: 'next' },
        });
        break;
      
      case 'long_press':
        // Long press - emergency or settings
        await handleEmergencyAction();
        break;
      
      default:
        console.log('Unknown gesture:', gesture.gesture);
    }
  }, []);

  // Handle Bluetooth connection changes
  const handleBluetoothConnectionChange = useCallback((device: BluetoothDevice, connected: boolean) => {
    console.log(`Bluetooth device ${device.name} ${connected ? 'connected' : 'disconnected'}`);
    
    if (device.deviceType === 'esp32') {
      setBluetoothConnected(connected);
      setDeviceStatus(prev => ({ ...prev, bluetoothConnected: connected }));
      
      if (connected) {
        Alert.alert('Success', `Connected to ${device.name}`);
      } else {
        Alert.alert('Disconnected', `Lost connection to ${device.name}`);
      }
    }
  }, []);

  // Execute phone actions
  const executePhoneAction = async (actionType: string, actionData: any) => {
    try {
      const success = await PhoneService.executeAction({
        type: actionType as any,
        target: actionData.contact || actionData.app,
        data: actionData,
      });
      
      if (!success) {
        console.log('Failed to execute phone action');
      }
    } catch (error) {
      console.error('Error executing phone action:', error);
    }
  };

  // Update AR overlay
  const updateAROverlay = (aiResponse?: string, objects?: DetectedObject[], people?: DetectedPerson[]) => {
    const overlayData: AROverlayData = {
      aiResponse,
      objects: objects || detectedObjects,
      people: people || detectedPeople,
      timestamp: new Date(),
    };
    
    setArOverlayData(overlayData);
    setArOverlayVisible(true);
    
    // Auto-hide after 5 seconds if no AI response
    if (!aiResponse) {
      setTimeout(() => setArOverlayVisible(false), 5000);
    }
  };

  // Toggle voice listening
  const toggleVoiceListening = async () => {
    try {
      if (isListening) {
        await SpeechService.stopListening();
      } else {
        await SpeechService.startListening();
      }
    } catch (error) {
      console.error('Error toggling voice listening:', error);
    }
  };

  // Describe current scene
  const describeCurrentScene = async () => {
    try {
      let description = "I can see ";
      
      if (detectedObjects.length > 0) {
        const objectNames = detectedObjects.map(obj => obj.label).join(', ');
        description += `these objects: ${objectNames}. `;
      }
      
      if (detectedPeople.length > 0) {
        description += `${detectedPeople.length} person${detectedPeople.length === 1 ? '' : 's'}. `;
      }
      
      if (detectedObjects.length === 0 && detectedPeople.length === 0) {
        description = "I don't see any specific objects or people in the current view.";
      }
      
      await SpeechService.speak(description);
      updateAROverlay(description);
      
    } catch (error) {
      console.error('Error describing scene:', error);
    }
  };

  // Handle emergency action
  const handleEmergencyAction = async () => {
    Alert.alert(
      'Emergency Options',
      'What would you like to do?',
      [
        { text: 'Call Emergency', onPress: () => PhoneService.executeAction({ type: 'call', target: 'Emergency' }) },
        { text: 'Send Location', onPress: () => console.log('Send location') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  // Toggle object detection
  const toggleObjectDetection = async () => {
    if (isDetectionActive) {
      await VisionService.stopDetection();
      setIsDetectionActive(false);
      setDeviceStatus(prev => ({ ...prev, cameraActive: false }));
    } else {
      const success = await VisionService.startDetection();
      setIsDetectionActive(success);
      setDeviceStatus(prev => ({ ...prev, cameraActive: success }));
    }
  };

  // Connect to Bluetooth
  const connectToBluetooth = async () => {
    try {
      const devices = await BluetoothService.scanForDevices();
      const esp32Device = devices.find(device => device.deviceType === 'esp32');
      
      if (esp32Device) {
        await BluetoothService.connectToDevice(esp32Device);
      } else {
        Alert.alert('No Devices', 'No ESP32 devices found nearby.');
      }
    } catch (error) {
      console.error('Error connecting to Bluetooth:', error);
    }
  };

  if (!isInitialized) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Initializing NIT Smart Glass...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>NIT Smart Glass</Text>
        <View style={styles.statusIndicators}>
          <View style={[styles.indicator, bluetoothConnected && styles.indicatorActive]}>
            <Icon name="bluetooth" size={16} color={bluetoothConnected ? '#4CAF50' : '#666'} />
          </View>
          <View style={[styles.indicator, isDetectionActive && styles.indicatorActive]}>
            <Icon name="visibility" size={16} color={isDetectionActive ? '#4CAF50' : '#666'} />
          </View>
          <View style={[styles.indicator, isListening && styles.indicatorActive]}>
            <Icon name="mic" size={16} color={isListening ? '#F44336' : '#666'} />
          </View>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content}>
        {/* Control Panel */}
        <View style={styles.controlPanel}>
          <TouchableOpacity
            style={[styles.controlButton, isListening && styles.controlButtonActive]}
            onPress={toggleVoiceListening}
          >
            <Icon name="mic" size={32} color={isListening ? '#FFFFFF' : '#4CAF50'} />
            <Text style={styles.controlButtonText}>
              {isListening ? 'Listening...' : 'Voice Control'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, isDetectionActive && styles.controlButtonActive]}
            onPress={toggleObjectDetection}
          >
            <Icon name="visibility" size={32} color={isDetectionActive ? '#FFFFFF' : '#2196F3'} />
            <Text style={styles.controlButtonText}>
              {isDetectionActive ? 'Vision Active' : 'Start Vision'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, bluetoothConnected && styles.controlButtonActive]}
            onPress={connectToBluetooth}
          >
            <Icon name="bluetooth" size={32} color={bluetoothConnected ? '#FFFFFF' : '#FF9800'} />
            <Text style={styles.controlButtonText}>
              {bluetoothConnected ? 'Connected' : 'Connect Glasses'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Status Display */}
        <View style={styles.statusDisplay}>
          <Text style={styles.sectionTitle}>Device Status</Text>
          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <Icon name="battery-std" size={20} color="#4CAF50" />
              <Text style={styles.statusText}>{deviceStatus.batteryLevel}%</Text>
            </View>
            <View style={styles.statusItem}>
              <Icon name="memory" size={20} color="#2196F3" />
              <Text style={styles.statusText}>{deviceStatus.memoryUsage}%</Text>
            </View>
            <View style={styles.statusItem}>
              <Icon name="thermostat" size={20} color="#FF9800" />
              <Text style={styles.statusText}>{deviceStatus.temperature}°C</Text>
            </View>
          </View>
        </View>

        {/* Detection Results */}
        {(detectedObjects.length > 0 || detectedPeople.length > 0) && (
          <View style={styles.detectionResults}>
            <Text style={styles.sectionTitle}>Current Detections</Text>
            
            {detectedObjects.length > 0 && (
              <View style={styles.detectionCategory}>
                <Text style={styles.categoryTitle}>Objects:</Text>
                {detectedObjects.slice(0, 3).map((obj) => (
                  <Text key={obj.id} style={styles.detectionItem}>
                    • {obj.label} ({Math.round(obj.confidence * 100)}%)
                  </Text>
                ))}
              </View>
            )}
            
            {detectedPeople.length > 0 && (
              <View style={styles.detectionCategory}>
                <Text style={styles.categoryTitle}>People:</Text>
                {detectedPeople.map((person) => (
                  <Text key={person.id} style={styles.detectionItem}>
                    • {person.name || 'Unknown'} ({Math.round(person.confidence * 100)}%)
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}

        {/* AI Response */}
        {currentAIResponse && (
          <View style={styles.aiResponse}>
            <Text style={styles.sectionTitle}>AI Assistant</Text>
            <Text style={styles.aiResponseText}>{currentAIResponse.text}</Text>
            <Text style={styles.aiResponseTime}>
              {currentAIResponse.timestamp.toLocaleTimeString()}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* AR Overlay */}
      <AROverlay
        data={arOverlayData}
        visible={arOverlayVisible}
        onDismiss={() => setArOverlayVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statusIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#222222',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  indicatorActive: {
    backgroundColor: '#333333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  controlPanel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  controlButton: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#333333',
  },
  controlButtonActive: {
    backgroundColor: '#333333',
    borderColor: '#4CAF50',
  },
  controlButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  statusDisplay: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 4,
  },
  detectionResults: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  detectionCategory: {
    marginBottom: 12,
  },
  categoryTitle: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  detectionItem: {
    color: '#FFFFFF',
    fontSize: 12,
    marginBottom: 2,
    opacity: 0.9,
  },
  aiResponse: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  aiResponseText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  aiResponseTime: {
    color: '#888888',
    fontSize: 10,
  },
});

export default MainScreen;
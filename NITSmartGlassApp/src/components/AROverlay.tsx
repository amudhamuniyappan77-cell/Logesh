import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
} from 'react-native';
import { AROverlayData, DetectedObject, DetectedPerson } from '../types';

interface AROverlayProps {
  data: AROverlayData;
  visible: boolean;
  onDismiss?: () => void;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

/**
 * AR Overlay Component
 * Displays AI responses, object labels, and person recognition on camera feed
 */
const AROverlay: React.FC<AROverlayProps> = ({ data, visible, onDismiss }) => {
  const [opacity] = useState(new Animated.Value(0));
  const [position] = useState(new Animated.ValueXY({ x: 0, y: 0 }));

  // Initialize pan responder for draggable overlay
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: Animated.event(
      [null, { dx: position.x, dy: position.y }],
      { useNativeDriver: false }
    ),
    onPanResponderRelease: () => {
      // Animate back to original position
      Animated.spring(position, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: false,
      }).start();
    },
  });

  // Animate visibility
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity,
          transform: position.getTranslateTransform(),
        }
      ]}
      {...panResponder.panHandlers}
    >
      {/* AI Response Display */}
      {data.aiResponse && (
        <View style={styles.aiResponseContainer}>
          <Text style={styles.aiResponseLabel}>AI Assistant</Text>
          <Text style={styles.aiResponseText}>{data.aiResponse}</Text>
        </View>
      )}

      {/* Object Detection Overlays */}
      {data.objects && data.objects.map((obj) => (
        <ObjectOverlay key={obj.id} object={obj} />
      ))}

      {/* Person Recognition Overlays */}
      {data.people && data.people.map((person) => (
        <PersonOverlay key={person.id} person={person} />
      ))}

      {/* Text Display */}
      {data.text && (
        <View style={styles.textContainer}>
          <Text style={styles.overlayText}>{data.text}</Text>
        </View>
      )}

      {/* Timestamp */}
      <View style={styles.timestampContainer}>
        <Text style={styles.timestamp}>
          {data.timestamp.toLocaleTimeString()}
        </Text>
      </View>
    </Animated.View>
  );
};

// Object Detection Overlay Component
const ObjectOverlay: React.FC<{ object: DetectedObject }> = ({ object }) => {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(3000), // Show for 3 seconds
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim]);

  // Scale bounding box to screen dimensions
  const scaledBox = {
    left: (object.boundingBox.x / 1920) * screenWidth,
    top: (object.boundingBox.y / 1080) * screenHeight,
    width: (object.boundingBox.width / 1920) * screenWidth,
    height: (object.boundingBox.height / 1080) * screenHeight,
  };

  return (
    <Animated.View
      style={[
        styles.objectBoundingBox,
        {
          left: scaledBox.left,
          top: scaledBox.top,
          width: scaledBox.width,
          height: scaledBox.height,
          opacity: fadeAnim,
        },
      ]}
    >
      <View style={styles.objectLabel}>
        <Text style={styles.objectLabelText}>
          {object.label} ({Math.round(object.confidence * 100)}%)
        </Text>
      </View>
    </Animated.View>
  );
};

// Person Recognition Overlay Component
const PersonOverlay: React.FC<{ person: DetectedPerson }> = ({ person }) => {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(5000), // Show for 5 seconds
      Animated.timing(fadeAnim, {
        toValue: 0.3, // Keep partially visible
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim]);

  // Scale bounding box to screen dimensions
  const scaledBox = {
    left: (person.boundingBox.x / 1920) * screenWidth,
    top: (person.boundingBox.y / 1080) * screenHeight,
    width: (person.boundingBox.width / 1920) * screenWidth,
    height: (person.boundingBox.height / 1080) * screenHeight,
  };

  return (
    <Animated.View
      style={[
        styles.personBoundingBox,
        {
          left: scaledBox.left,
          top: scaledBox.top,
          width: scaledBox.width,
          height: scaledBox.height,
          opacity: fadeAnim,
        },
      ]}
    >
      <View style={styles.personLabel}>
        <Text style={styles.personLabelText}>
          {person.name || 'Unknown Person'}
        </Text>
        <Text style={styles.confidenceText}>
          {Math.round(person.confidence * 100)}%
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  aiResponseContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  aiResponseLabel: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  aiResponseText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  textContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 12,
  },
  overlayText: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  timestampContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  timestamp: {
    color: '#FFFFFF',
    fontSize: 10,
    opacity: 0.7,
  },
  objectBoundingBox: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FF5722',
    borderRadius: 4,
    backgroundColor: 'transparent',
  },
  objectLabel: {
    position: 'absolute',
    top: -25,
    left: 0,
    backgroundColor: '#FF5722',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  objectLabelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  personBoundingBox: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 4,
    backgroundColor: 'transparent',
  },
  personLabel: {
    position: 'absolute',
    top: -30,
    left: 0,
    backgroundColor: '#2196F3',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  personLabelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  confidenceText: {
    color: '#FFFFFF',
    fontSize: 8,
    opacity: 0.8,
  },
});

export default AROverlay;
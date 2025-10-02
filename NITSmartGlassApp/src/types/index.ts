// Core Types for NIT Smart Glass App

export interface AIResponse {
  text: string;
  confidence: number;
  timestamp: Date;
  requiresAction?: boolean;
  actionType?: 'call' | 'message' | 'app_control' | 'music' | 'camera';
  actionData?: any;
}

export interface VoiceCommand {
  command: string;
  transcript: string;
  confidence: number;
  timestamp: Date;
}

export interface DetectedObject {
  id: string;
  label: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  timestamp: Date;
}

export interface DetectedPerson {
  id: string;
  name?: string;
  confidence: number;
  faceEmbedding: number[];
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  timestamp: Date;
}

export interface BluetoothDevice {
  id: string;
  name: string;
  address: string;
  connected: boolean;
  deviceType: 'esp32' | 'glasses' | 'other';
}

export interface GestureInput {
  gesture: 'tap' | 'swipe_left' | 'swipe_right' | 'swipe_up' | 'swipe_down' | 'double_tap' | 'long_press';
  intensity: number;
  timestamp: Date;
}

export interface PhoneAction {
  type: 'call' | 'message' | 'app_open' | 'app_close' | 'music_control' | 'camera';
  target?: string;
  data?: any;
}

export interface AROverlayData {
  text?: string;
  objects?: DetectedObject[];
  people?: DetectedPerson[];
  aiResponse?: string;
  timestamp: Date;
}

export interface AppSettings {
  offlineMode: boolean;
  modelPath: string;
  language: 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja';
  voiceEnabled: boolean;
  objectDetectionEnabled: boolean;
  faceRecognitionEnabled: boolean;
  bluetoothEnabled: boolean;
  arOverlayEnabled: boolean;
  privacyMode: boolean;
}

export interface DeviceStatus {
  batteryLevel: number;
  cpuUsage: number;
  memoryUsage: number;
  temperature: number;
  bluetoothConnected: boolean;
  cameraActive: boolean;
  microphoneActive: boolean;
  speakerActive: boolean;
  displayActive: boolean;
}

export interface ContactInfo {
  id: string;
  name: string;
  phoneNumber?: string;
  email?: string;
  photo?: string;
}

export interface ConversationContext {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
  }>;
  objects: DetectedObject[];
  people: DetectedPerson[];
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

export interface LLMModel {
  name: string;
  path: string;
  size: number;
  type: 'phi3' | 'mistral' | 'llama' | 'custom';
  quantization: 'q4_0' | 'q4_1' | 'q8_0' | 'f16' | 'f32';
  loaded: boolean;
}
// Navigation types for React Navigation

export type RootStackParamList = {
  Main: undefined;
  Settings?: {
    section?: 'general' | 'ai' | 'speech' | 'vision' | 'bluetooth' | 'privacy';
  };
  Calibration?: {
    type: 'gesture' | 'voice' | 'vision';
  };
  Contacts?: undefined;
  DeviceStatus?: undefined;
};
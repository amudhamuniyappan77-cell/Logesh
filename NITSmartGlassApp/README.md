# NIT Smart Glass App

## Complete AR Smart Glass Control System

The NIT Smart Glass app is designed to act as the complete brain of a wearable AR smart glass device. It combines AI chatbot, speech recognition, object/person detection, phone control, and AR overlay into one unified mobile application.

## 🚀 Core Features

### 🤖 Offline AI Chatbot (Local LLM)
- Runs on-device using GGUF format LLMs (Phi-3, Mistral, LLaMA)
- Works completely offline for privacy and reliability
- Handles natural conversation, Q&A, and personal assistant tasks
- Context-aware responses based on environmental data

### 🎤 Speech-to-Text (STT)
- Real-time voice command processing
- Converts speech to text using offline models
- Powered by Whisper.cpp or Vosk for privacy
- Continuous listening mode with gesture activation

### 🔊 Text-to-Speech (TTS)
- High-quality offline voice synthesis
- Multiple language support
- Plays audio through bone conduction speakers in glasses
- Configurable voice characteristics and speed

### 👁️ Object & Person Recognition
- Uses smartphone camera with TensorFlow Lite models
- YOLO-based object detection for 80+ object classes
- FaceNet-powered person recognition with face database
- Real-time processing with bounding box overlays

### 📱 Phone Control
- Make/answer calls, send SMS messages
- Open/close apps, control music playback
- Search contacts and recent calls
- Seamless integration with phone functions

### 🔗 Bluetooth / Gesture Input
- Connects with ESP32 module in smart glasses
- Reads gesture/touch inputs for hands-free control
- Supports tap, swipe, and long-press gestures
- Battery status and hardware monitoring

### 🥽 AR Overlay
- Displays AI responses on micro OLED display
- Shows object labels and person names
- Real-time information overlay
- Customizable positioning and opacity

## 🛠️ Technical Architecture

### Services Layer
- **AIService**: Local LLM processing and response generation
- **SpeechService**: STT/TTS with offline capabilities
- **VisionService**: Object/person detection using TensorFlow Lite
- **BluetoothService**: ESP32 communication and gesture handling
- **PhoneService**: Device function control and integration

### Components
- **MainScreen**: Central control hub with status monitoring
- **AROverlay**: Real-time augmented reality display
- Modular, reusable component architecture

### Data Flow
1. User voice command → STT → AI processing
2. AI generates response → TTS + AR display
3. Vision continuously detects objects/people
4. Bluetooth receives gesture inputs
5. Phone actions executed based on AI decisions

## 🔒 Key Advantages

- **100% Offline**: No internet required, complete privacy
- **Unified App**: Combines multiple functionalities in one app
- **Privacy First**: All data processing happens on-device
- **Assistive Technology**: Useful for visually impaired users
- **Scalable**: Extensible architecture for future enhancements

## 📱 Hardware Requirements

### Smartphone
- Android 8.0+ or iOS 12.0+
- 6GB+ RAM recommended for AI model
- ARM64 processor for ML model performance
- Bluetooth 5.0+ for ESP32 communication

### Smart Glass Hardware
- Micro OLED display (resolution: 640x480+)
- MEMS microphone with noise cancellation
- Bone conduction speakers
- ESP32 module with Bluetooth
- Touch/gesture sensors
- Rechargeable battery pack (5V, 2000mAh+)
- Optional: Built-in camera

## 🚀 Installation & Setup

### Prerequisites
```bash
# Install Node.js 16+
node --version

# Install React Native CLI
npm install -g @react-native-community/cli

# For iOS development (macOS only)
gem install cocoapods
```

### Development Setup
```bash
# Clone the repository
git clone <repository-url>
cd NITSmartGlassApp

# Install dependencies
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS (macOS only)
npm run ios
```

### Required Permissions

#### Android
Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.READ_CONTACTS" />
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.SEND_SMS" />
```

#### iOS
Add to `ios/NITSmartGlassApp/Info.plist`:
```xml
<key>NSCameraUsageDescription</key>
<string>Camera access for object and person recognition</string>
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access for voice commands</string>
<key>NSBluetoothPeripheralUsageDescription</key>
<string>Bluetooth access for smart glasses communication</string>
<key>NSContactsUsageDescription</key>
<string>Contacts access for making calls and sending messages</string>
```

## 🎯 Usage Guide

### Initial Setup
1. Launch the app and grant required permissions
2. Connect to your NIT Smart Glasses via Bluetooth
3. Load AI model (first launch may take 1-2 minutes)
4. Calibrate gesture sensitivity if needed

### Voice Commands
- **"Call Dad"** - Make a phone call
- **"Send message to Mom"** - Send SMS
- **"What do you see?"** - Describe current scene
- **"Take a photo"** - Capture image
- **"Play music"** - Control music playback
- **"Open camera app"** - Launch applications

### Gesture Controls
- **Single Tap**: Toggle voice listening
- **Double Tap**: Describe current scene
- **Swipe Up/Down**: Volume/brightness control
- **Swipe Left/Right**: Previous/next (music, menu)
- **Long Press**: Emergency actions or settings

### AR Display
- AI responses appear as overlay text
- Object detection shows bounding boxes with labels
- Person recognition displays names above faces
- Status indicators show system state

## 🔧 Configuration

### AI Model Configuration
```typescript
// Supported models in assets/models/
- phi3-mini-q4_0.gguf (2.3GB, fastest)
- mistral-7b-q4_0.gguf (3.8GB, balanced)
- llama2-7b-q4_0.gguf (3.6GB, most accurate)
```

### Bluetooth ESP32 Setup
```cpp
// ESP32 Arduino code example
#include "BluetoothSerial.h"

BluetoothSerial SerialBT;

void setup() {
  SerialBT.begin("NIT-Smart-Glasses");
  // Setup gesture sensors, display, audio
}

void loop() {
  // Read gesture inputs
  // Send data to phone app
  // Receive commands from phone
}
```

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Device Testing
- Test on multiple Android/iOS devices
- Verify Bluetooth connectivity with ESP32
- Test in various lighting conditions
- Validate offline operation

### Performance Monitoring
- Memory usage with AI model loaded
- Battery consumption during continuous use
- Real-time processing latency
- Bluetooth connection stability

## 🛣️ Development Roadmap

### Phase 1 (Current)
- [x] Core AI chatbot functionality
- [x] Speech recognition and synthesis
- [x] Object and person detection
- [x] Basic phone control integration
- [x] Bluetooth ESP32 communication
- [x] AR overlay system

### Phase 2 (Future)
- [ ] Advanced gesture recognition
- [ ] Multi-language support expansion
- [ ] Cloud sync for face database backup
- [ ] Advanced AR features (3D objects)
- [ ] Integration with IoT devices
- [ ] Voice training for personalization

### Phase 3 (Advanced)
- [ ] Li-Fi communication support
- [ ] Radar sensor integration
- [ ] Advanced AI model support
- [ ] Multiple user profiles
- [ ] Enterprise features
- [ ] API for third-party integrations

## 📄 License

MIT License - see LICENSE file for details.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

## 🆘 Support

For support, please contact:
- Email: support@nitsmartglass.com
- Documentation: https://docs.nitsmartglass.com
- Issues: GitHub Issues page

## 🙏 Acknowledgments

- TensorFlow Lite team for mobile ML framework
- React Native community for mobile development platform
- Whisper.cpp for offline speech recognition
- GGUF format contributors for LLM quantization
- ESP32 community for IoT hardware platform
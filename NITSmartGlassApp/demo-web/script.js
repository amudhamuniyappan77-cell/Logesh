// NIT Smart Glass Demo JavaScript

class NITSmartGlassDemo {
    constructor() {
        this.isListening = false;
        this.isProcessing = false;
        this.currentDetections = [];
        this.systemStatus = {
            battery: 85,
            memory: 62,
            temperature: 36,
            connection: 'Connected'
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startStatusUpdates();
        this.setupVoiceRecognition();
        this.initializeAI();
    }

    setupEventListeners() {
        // Control buttons
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleControlButton(e.currentTarget);
            });
        });

        // Chat functionality
        const sendBtn = document.getElementById('send-btn');
        const chatInput = document.getElementById('chat-input');
        const voiceBtn = document.getElementById('voice-btn');

        sendBtn.addEventListener('click', () => this.sendMessage());
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        voiceBtn.addEventListener('click', () => this.toggleVoiceInput());

        // Demo controls
        document.getElementById('simulate-detection').addEventListener('click', () => {
            this.simulateDetection();
        });
        
        document.getElementById('clear-detections').addEventListener('click', () => {
            this.clearDetections();
        });

        // Status indicators
        document.querySelectorAll('.indicator').forEach(indicator => {
            indicator.addEventListener('click', () => {
                this.toggleIndicator(indicator);
            });
        });
    }

    handleControlButton(button) {
        const feature = button.dataset.feature;
        const isActive = button.classList.contains('active');
        
        // Toggle active state
        if (isActive) {
            button.classList.remove('active');
            this.deactivateFeature(feature);
        } else {
            button.classList.add('active');
            this.activateFeature(feature);
        }

        this.updateStatusIndicator(feature, !isActive);
    }

    activateFeature(feature) {
        switch (feature) {
            case 'voice':
                this.startVoiceRecognition();
                this.showNotification('Voice control activated', 'success');
                break;
            case 'vision':
                this.startObjectDetection();
                this.showNotification('Object detection started', 'success');
                break;
            case 'bluetooth':
                this.connectBluetooth();
                this.showNotification('Connecting to smart glasses...', 'info');
                break;
            case 'phone':
                this.enablePhoneControl();
                this.showNotification('Phone control enabled', 'success');
                break;
        }
    }

    deactivateFeature(feature) {
        switch (feature) {
            case 'voice':
                this.stopVoiceRecognition();
                this.showNotification('Voice control deactivated', 'info');
                break;
            case 'vision':
                this.stopObjectDetection();
                this.showNotification('Object detection stopped', 'info');
                break;
            case 'bluetooth':
                this.disconnectBluetooth();
                this.showNotification('Disconnected from smart glasses', 'info');
                break;
            case 'phone':
                this.disablePhoneControl();
                this.showNotification('Phone control disabled', 'info');
                break;
        }
    }

    updateStatusIndicator(feature, active) {
        const indicatorMap = {
            'voice': 'voice-status',
            'vision': 'vision-status', 
            'bluetooth': 'bluetooth-status',
            'phone': 'ai-status'
        };
        
        const indicator = document.getElementById(indicatorMap[feature]);
        if (indicator) {
            if (active) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        }
    }

    // AI Chat Functions
    async sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        this.addMessage(message, 'user');
        input.value = '';
        
        this.showTyping();
        
        // Simulate AI processing delay
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
        
        const response = this.generateAIResponse(message);
        this.hideTyping();
        this.addMessage(response.text, 'ai');
        
        // Execute actions if needed
        if (response.action) {
            await this.executeAction(response.action);
        }
    }

    addMessage(text, type) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = this.formatMessage(text);
        
        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    formatMessage(text) {
        // Convert markdown-like formatting
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
    }

    generateAIResponse(input) {
        const lowerInput = input.toLowerCase();
        
        // Context-aware responses
        const responses = {
            'what do you see': {
                text: `I can see several objects in the current environment. Based on the camera feed, I detect: ${this.getDetectionSummary()}. The lighting conditions are good for recognition.`,
                action: null
            },
            'call mom': {
                text: 'Calling Mom now. Connecting to +1 (555) 123-4567...',
                action: { type: 'call', target: 'Mom' }
            },
            'call dad': {
                text: 'Calling Dad now. Connecting to +1 (555) 987-6543...',
                action: { type: 'call', target: 'Dad' }
            },
            'send message': {
                text: 'I can help you send a message. Who would you like to message and what should I send?',
                action: null
            },
            'play music': {
                text: 'Starting music playback. Playing your "Favorites" playlist.',
                action: { type: 'music', command: 'play' }
            },
            'pause music': {
                text: 'Music paused.',
                action: { type: 'music', command: 'pause' }
            },
            'next song': {
                text: 'Skipping to the next track.',
                action: { type: 'music', command: 'next' }
            },
            'take photo': {
                text: 'Taking a photo now. Image saved to your gallery.',
                action: { type: 'camera', command: 'capture' }
            },
            'open camera': {
                text: 'Opening camera app for you.',
                action: { type: 'app', target: 'camera' }
            },
            'battery level': {
                text: `Current battery level is ${this.systemStatus.battery}%. The smart glasses are operating normally with approximately 4-6 hours of usage remaining.`,
                action: null
            },
            'help': {
                text: `I can help you with various tasks:
                
**Voice Commands:**
• "What do you see?" - Describe the environment
• "Call [contact]" - Make phone calls
• "Send message to [contact]" - Send SMS
• "Play/pause music" - Control music
• "Take photo" - Capture images
• "Open [app]" - Launch applications

**Gesture Controls:**
• Single tap - Activate voice
• Double tap - Describe scene
• Swipe left/right - Navigate
• Long press - Emergency/settings`,
                action: null
            }
        };

        // Find matching response
        for (const [key, response] of Object.entries(responses)) {
            if (lowerInput.includes(key)) {
                return response;
            }
        }

        // Default conversational responses
        const defaultResponses = [
            "I understand. How can I assist you with that?",
            "That's interesting. What would you like me to do?",
            "I'm here to help. Can you be more specific about what you need?",
            "I can help you with voice commands, object recognition, phone control, and more. What would you like to try?",
            "Let me know if you'd like to use any of the smart glass features like calling someone, taking a photo, or describing what you see."
        ];

        return {
            text: defaultResponses[Math.floor(Math.random() * defaultResponses.length)],
            action: null
        };
    }

    async executeAction(action) {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        switch (action.type) {
            case 'call':
                this.showNotification(`📞 Calling ${action.target}...`, 'info');
                break;
            case 'music':
                this.showNotification(`🎵 Music ${action.command}`, 'success');
                break;
            case 'camera':
                this.showNotification('📸 Photo captured', 'success');
                break;
            case 'app':
                this.showNotification(`📱 Opening ${action.target}`, 'success');
                break;
        }
    }

    showTyping() {
        document.getElementById('typing-indicator').classList.add('active');
    }

    hideTyping() {
        document.getElementById('typing-indicator').classList.remove('active');
    }

    // Voice Recognition
    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onstart = () => {
                this.isListening = true;
                document.getElementById('voice-btn').classList.add('recording');
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                document.getElementById('chat-input').value = transcript;
                this.sendMessage();
            };

            this.recognition.onend = () => {
                this.isListening = false;
                document.getElementById('voice-btn').classList.remove('recording');
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showNotification('Voice recognition error', 'error');
            };
        } else {
            console.log('Speech recognition not supported');
        }
    }

    toggleVoiceInput() {
        if (!this.recognition) {
            this.showNotification('Voice recognition not supported in this browser', 'error');
            return;
        }

        if (this.isListening) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }

    startVoiceRecognition() {
        this.showNotification('Voice recognition ready. Click the microphone to speak.', 'info');
    }

    stopVoiceRecognition() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    // Object Detection Simulation
    simulateDetection() {
        const objects = [
            { type: 'person', name: 'Person', confidence: 85 + Math.random() * 15 },
            { type: 'laptop', name: 'Laptop', confidence: 70 + Math.random() * 25 },
            { type: 'phone', name: 'Cell Phone', confidence: 80 + Math.random() * 15 },
            { type: 'cup', name: 'Coffee Cup', confidence: 75 + Math.random() * 20 },
            { type: 'book', name: 'Book', confidence: 65 + Math.random() * 30 },
            { type: 'bottle', name: 'Water Bottle', confidence: 70 + Math.random() * 25 }
        ];

        const faces = [
            { name: 'John Doe', confidence: 90 + Math.random() * 10 },
            { name: 'Jane Smith', confidence: 85 + Math.random() * 15 },
            { name: 'Unknown Person', confidence: 70 + Math.random() * 20 }
        ];

        // Clear existing detections
        this.clearDetections();

        // Add random objects
        const numObjects = Math.floor(Math.random() * 3) + 1;
        const numFaces = Math.random() < 0.6 ? 1 : 0;

        for (let i = 0; i < numObjects; i++) {
            const obj = objects[Math.floor(Math.random() * objects.length)];
            this.addDetectionBox('object', obj.name, obj.confidence);
        }

        for (let i = 0; i < numFaces; i++) {
            const face = faces[Math.floor(Math.random() * faces.length)];
            this.addDetectionBox('face', face.name, face.confidence);
        }

        this.showNotification('New detections found!', 'success');
    }

    addDetectionBox(type, label, confidence) {
        const overlaysContainer = document.getElementById('detection-overlays');
        const box = document.createElement('div');
        
        box.className = `detection-box ${type}-detection`;
        box.style.top = (20 + Math.random() * 60) + '%';
        box.style.left = (10 + Math.random() * 70) + '%';
        box.style.width = (15 + Math.random() * 20) + '%';
        box.style.height = (15 + Math.random() * 20) + '%';

        const labelDiv = document.createElement('div');
        labelDiv.className = 'detection-label';
        labelDiv.textContent = `${label} (${Math.round(confidence)}%)`;
        
        box.appendChild(labelDiv);
        overlaysContainer.appendChild(box);

        this.currentDetections.push({ type, label, confidence });

        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (box.parentNode) {
                box.parentNode.removeChild(box);
            }
        }, 10000);
    }

    clearDetections() {
        const overlaysContainer = document.getElementById('detection-overlays');
        overlaysContainer.innerHTML = '';
        this.currentDetections = [];
    }

    getDetectionSummary() {
        if (this.currentDetections.length === 0) {
            return 'no specific objects currently detected';
        }
        
        const objectNames = this.currentDetections.map(det => det.label).join(', ');
        return objectNames;
    }

    // System Status Updates
    startStatusUpdates() {
        setInterval(() => {
            this.updateSystemStatus();
        }, 3000);
    }

    updateSystemStatus() {
        // Simulate realistic status changes
        this.systemStatus.battery = Math.max(20, this.systemStatus.battery - Math.random() * 0.5);
        this.systemStatus.memory = 50 + Math.random() * 30;
        this.systemStatus.temperature = 34 + Math.random() * 4;

        document.getElementById('battery-level').textContent = Math.round(this.systemStatus.battery) + '%';
        document.getElementById('memory-usage').textContent = Math.round(this.systemStatus.memory) + '%';
        document.getElementById('temperature').textContent = Math.round(this.systemStatus.temperature) + '°C';
        document.getElementById('connection-status').textContent = this.systemStatus.connection;
    }

    // Feature Control Methods
    startObjectDetection() {
        // Simulate starting object detection
        setTimeout(() => {
            this.simulateDetection();
        }, 2000);
    }

    stopObjectDetection() {
        this.clearDetections();
    }

    connectBluetooth() {
        setTimeout(() => {
            this.systemStatus.connection = 'Connected';
            this.showNotification('✓ Connected to NIT Smart Glasses', 'success');
        }, 2000);
    }

    disconnectBluetooth() {
        this.systemStatus.connection = 'Disconnected';
    }

    enablePhoneControl() {
        // Enable phone control features
    }

    disablePhoneControl() {
        // Disable phone control features
    }

    initializeAI() {
        // Simulate AI model loading
        setTimeout(() => {
            this.showNotification('AI model loaded successfully', 'success');
        }, 1000);
    }

    toggleIndicator(indicator) {
        indicator.classList.toggle('active');
        
        const iconName = indicator.querySelector('i').textContent;
        const isActive = indicator.classList.contains('active');
        
        let message = '';
        switch (iconName) {
            case 'psychology':
                message = isActive ? 'AI assistant activated' : 'AI assistant deactivated';
                break;
            case 'bluetooth':
                message = isActive ? 'Bluetooth enabled' : 'Bluetooth disabled';
                break;
            case 'mic':
                message = isActive ? 'Microphone active' : 'Microphone muted';
                break;
            case 'visibility':
                message = isActive ? 'Vision system active' : 'Vision system inactive';
                break;
        }
        
        this.showNotification(message, isActive ? 'success' : 'info');
    }

    // Notification System
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-card);
            color: var(--text-primary);
            padding: 1rem 1.5rem;
            border-radius: 8px;
            border-left: 4px solid var(--${type === 'success' ? 'success' : type === 'error' ? 'error' : type === 'info' ? 'secondary' : 'primary'}-color);
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new NITSmartGlassDemo();
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
import Voice from '@react-native-voice/voice';
import Tts from 'react-native-tts';
import { VoiceCommand } from '../types';

/**
 * Speech Service for Speech-to-Text (STT) and Text-to-Speech (TTS)
 * Uses offline models for privacy and reliability
 */
class SpeechService {
  private isListening = false;
  private isSpeaking = false;
  private onVoiceCommandCallback?: (command: VoiceCommand) => void;
  private onSpeechStartCallback?: () => void;
  private onSpeechEndCallback?: () => void;

  constructor() {
    this.initializeVoice();
    this.initializeTts();
  }

  // Initialize Speech-to-Text
  private async initializeVoice() {
    Voice.onSpeechStart = this.onSpeechStart.bind(this);
    Voice.onSpeechEnd = this.onSpeechEnd.bind(this);
    Voice.onSpeechResults = this.onSpeechResults.bind(this);
    Voice.onSpeechError = this.onSpeechError.bind(this);
    Voice.onSpeechPartialResults = this.onSpeechPartialResults.bind(this);

    // Check if voice recognition is available
    try {
      const isAvailable = await Voice.isAvailable();
      console.log('Voice recognition available:', isAvailable);
    } catch (error) {
      console.error('Voice recognition not available:', error);
    }
  }

  // Initialize Text-to-Speech
  private async initializeTts() {
    // Initialize TTS with offline voice
    Tts.setDefaultLanguage('en-US');
    Tts.setDefaultRate(0.5);
    Tts.setDefaultPitch(1.0);

    // Set up TTS event listeners
    Tts.addEventListener('tts-start', this.onTtsStart.bind(this));
    Tts.addEventListener('tts-finish', this.onTtsFinish.bind(this));
    Tts.addEventListener('tts-cancel', this.onTtsCancel.bind(this));

    // Get available voices (prioritize offline voices)
    try {
      const voices = await Tts.voices();
      const offlineVoices = voices.filter(voice => 
        voice.networkConnectionRequired === false
      );
      
      if (offlineVoices.length > 0) {
        // Prefer English offline voices
        const englishVoice = offlineVoices.find(voice => 
          voice.language.startsWith('en')
        );
        
        if (englishVoice) {
          Tts.setDefaultVoice(englishVoice.id);
        }
      }
      
      console.log('Available offline voices:', offlineVoices.length);
    } catch (error) {
      console.error('Error getting TTS voices:', error);
    }
  }

  // Start listening for voice commands
  async startListening(): Promise<boolean> {
    if (this.isListening) {
      console.log('Already listening');
      return true;
    }

    try {
      await Voice.start('en-US');
      this.isListening = true;
      return true;
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      return false;
    }
  }

  // Stop listening for voice commands
  async stopListening(): Promise<void> {
    if (!this.isListening) {
      return;
    }

    try {
      await Voice.stop();
      this.isListening = false;
    } catch (error) {
      console.error('Error stopping voice recognition:', error);
    }
  }

  // Speak text using TTS
  async speak(text: string, interrupt: boolean = true): Promise<boolean> {
    if (this.isSpeaking && interrupt) {
      await this.stopSpeaking();
    }

    try {
      await Tts.speak(text);
      return true;
    } catch (error) {
      console.error('Error speaking text:', error);
      return false;
    }
  }

  // Stop current speech
  async stopSpeaking(): Promise<void> {
    try {
      await Tts.stop();
      this.isSpeaking = false;
    } catch (error) {
      console.error('Error stopping speech:', error);
    }
  }

  // Set voice command callback
  setVoiceCommandCallback(callback: (command: VoiceCommand) => void) {
    this.onVoiceCommandCallback = callback;
  }

  // Set speech event callbacks
  setSpeechEventCallbacks(
    onStart?: () => void,
    onEnd?: () => void
  ) {
    this.onSpeechStartCallback = onStart;
    this.onSpeechEndCallback = onEnd;
  }

  // Voice recognition event handlers
  private onSpeechStart(e: any) {
    console.log('Speech recognition started');
    this.onSpeechStartCallback?.();
  }

  private onSpeechEnd(e: any) {
    console.log('Speech recognition ended');
    this.isListening = false;
    this.onSpeechEndCallback?.();
  }

  private onSpeechResults(e: any) {
    if (e.value && e.value.length > 0) {
      const transcript = e.value[0];
      const command: VoiceCommand = {
        command: this.extractCommand(transcript),
        transcript,
        confidence: 0.8, // Voice doesn't provide confidence, using default
        timestamp: new Date(),
      };

      console.log('Voice command received:', command);
      this.onVoiceCommandCallback?.(command);
    }
  }

  private onSpeechError(e: any) {
    console.error('Speech recognition error:', e.error);
    this.isListening = false;
  }

  private onSpeechPartialResults(e: any) {
    // Handle partial results if needed for real-time feedback
    if (e.value && e.value.length > 0) {
      console.log('Partial result:', e.value[0]);
    }
  }

  // TTS event handlers
  private onTtsStart(event: any) {
    console.log('TTS started');
    this.isSpeaking = true;
  }

  private onTtsFinish(event: any) {
    console.log('TTS finished');
    this.isSpeaking = false;
  }

  private onTtsCancel(event: any) {
    console.log('TTS cancelled');
    this.isSpeaking = false;
  }

  // Extract command type from transcript
  private extractCommand(transcript: string): string {
    const lowerTranscript = transcript.toLowerCase();
    
    // Command patterns
    if (lowerTranscript.includes('call')) return 'call';
    if (lowerTranscript.includes('message') || lowerTranscript.includes('text')) return 'message';
    if (lowerTranscript.includes('play music') || lowerTranscript.includes('play song')) return 'play_music';
    if (lowerTranscript.includes('pause music')) return 'pause_music';
    if (lowerTranscript.includes('next song')) return 'next_song';
    if (lowerTranscript.includes('previous song')) return 'previous_song';
    if (lowerTranscript.includes('open app')) return 'open_app';
    if (lowerTranscript.includes('close app')) return 'close_app';
    if (lowerTranscript.includes('take photo') || lowerTranscript.includes('capture')) return 'take_photo';
    if (lowerTranscript.includes('what do you see') || lowerTranscript.includes('describe')) return 'describe_scene';
    if (lowerTranscript.includes('help')) return 'help';
    if (lowerTranscript.includes('settings')) return 'settings';
    
    // Default to question/conversation
    return 'question';
  }

  // Configure TTS settings
  async configureTts(
    language: string = 'en-US',
    rate: number = 0.5,
    pitch: number = 1.0
  ) {
    try {
      await Tts.setDefaultLanguage(language);
      await Tts.setDefaultRate(rate);
      await Tts.setDefaultPitch(pitch);
      console.log(`TTS configured: ${language}, rate: ${rate}, pitch: ${pitch}`);
    } catch (error) {
      console.error('Error configuring TTS:', error);
    }
  }

  // Get available languages for TTS
  async getAvailableLanguages(): Promise<string[]> {
    try {
      const voices = await Tts.voices();
      const languages = [...new Set(voices.map(voice => voice.language))];
      return languages;
    } catch (error) {
      console.error('Error getting available languages:', error);
      return ['en-US'];
    }
  }

  // Check service status
  getStatus() {
    return {
      isListening: this.isListening,
      isSpeaking: this.isSpeaking,
      voiceAvailable: Voice.isAvailable(),
    };
  }

  // Toggle continuous listening mode
  async toggleContinuousListening(): Promise<boolean> {
    if (this.isListening) {
      await this.stopListening();
      return false;
    } else {
      const success = await this.startListening();
      return success;
    }
  }

  // Clean up resources
  async cleanup() {
    try {
      await this.stopListening();
      await this.stopSpeaking();
      
      // Remove event listeners
      Voice.destroy();
      Tts.removeAllListeners('tts-start');
      Tts.removeAllListeners('tts-finish');
      Tts.removeAllListeners('tts-cancel');
      
      console.log('Speech service cleaned up');
    } catch (error) {
      console.error('Error cleaning up speech service:', error);
    }
  }
}

export default new SpeechService();
import { AIResponse, ConversationContext, LLMModel } from '../types';

/**
 * AI Service for handling offline LLM operations
 * Supports GGUF format models (Phi-3, Mistral, LLaMA)
 */
class AIService {
  private model: LLMModel | null = null;
  private context: ConversationContext = {
    messages: [],
    objects: [],
    people: [],
  };
  private isProcessing = false;

  // Initialize the AI service with a specific model
  async initialize(modelPath: string): Promise<boolean> {
    try {
      // In a real implementation, this would load the GGUF model
      // For now, we'll simulate the model loading
      this.model = {
        name: 'Phi-3-mini',
        path: modelPath,
        size: 2300, // MB
        type: 'phi3',
        quantization: 'q4_0',
        loaded: true,
      };

      // Add system message to establish context
      this.context.messages.push({
        role: 'system',
        content: `You are an AI assistant running on NIT Smart Glasses. You help users with:
        - Answering questions and providing information
        - Controlling phone functions (calls, messages, apps, music)
        - Describing detected objects and people in the environment
        - Providing contextual assistance based on what the user sees
        
        Keep responses concise for voice output. When you need to perform actions like making calls or sending messages, clearly state the action you're taking.`,
        timestamp: new Date(),
      });

      return true;
    } catch (error) {
      console.error('Failed to initialize AI model:', error);
      return false;
    }
  }

  // Process user input and generate AI response
  async processInput(
    userInput: string,
    contextData?: {
      objects?: any[];
      people?: any[];
      location?: any;
    }
  ): Promise<AIResponse> {
    if (!this.model || this.isProcessing) {
      return {
        text: "AI assistant is not ready or busy processing another request.",
        confidence: 0.0,
        timestamp: new Date(),
      };
    }

    this.isProcessing = true;

    try {
      // Add user message to context
      this.context.messages.push({
        role: 'user',
        content: userInput,
        timestamp: new Date(),
      });

      // Update context with current environment data
      if (contextData) {
        this.context.objects = contextData.objects || [];
        this.context.people = contextData.people || [];
        this.context.location = contextData.location;
      }

      // Generate response based on input and context
      const response = await this.generateResponse(userInput);

      // Add assistant response to context
      this.context.messages.push({
        role: 'assistant',
        content: response.text,
        timestamp: new Date(),
      });

      // Keep context manageable (last 20 messages)
      if (this.context.messages.length > 20) {
        this.context.messages = this.context.messages.slice(-20);
      }

      return response;
    } catch (error) {
      console.error('Error processing AI input:', error);
      return {
        text: "I'm sorry, I encountered an error processing your request.",
        confidence: 0.0,
        timestamp: new Date(),
      };
    } finally {
      this.isProcessing = false;
    }
  }

  // Generate AI response (simulated for now)
  private async generateResponse(input: string): Promise<AIResponse> {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const lowerInput = input.toLowerCase();
    
    // Detect if this is a command that requires action
    let requiresAction = false;
    let actionType: AIResponse['actionType'];
    let actionData: any;

    // Phone call commands
    if (lowerInput.includes('call') && (lowerInput.includes('dad') || lowerInput.includes('mom') || lowerInput.includes('home'))) {
      requiresAction = true;
      actionType = 'call';
      actionData = { contact: this.extractContact(lowerInput) };
    }
    
    // Message commands
    else if (lowerInput.includes('send') && lowerInput.includes('message')) {
      requiresAction = true;
      actionType = 'message';
      actionData = { 
        contact: this.extractContact(lowerInput),
        message: this.extractMessage(lowerInput)
      };
    }
    
    // Music control
    else if (lowerInput.includes('play') || lowerInput.includes('pause') || lowerInput.includes('next song')) {
      requiresAction = true;
      actionType = 'music';
      actionData = { action: this.extractMusicAction(lowerInput) };
    }
    
    // App control
    else if (lowerInput.includes('open') && lowerInput.includes('app')) {
      requiresAction = true;
      actionType = 'app_control';
      actionData = { action: 'open', app: this.extractAppName(lowerInput) };
    }
    
    // Camera commands
    else if (lowerInput.includes('take photo') || lowerInput.includes('capture')) {
      requiresAction = true;
      actionType = 'camera';
      actionData = { action: 'capture' };
    }

    // Generate appropriate response text
    let responseText = this.generateContextualResponse(input, lowerInput);

    return {
      text: responseText,
      confidence: 0.85,
      timestamp: new Date(),
      requiresAction,
      actionType,
      actionData,
    };
  }

  private generateContextualResponse(input: string, lowerInput: string): string {
    // Contextual responses based on detected objects/people
    const contextInfo = this.buildContextString();
    
    if (lowerInput.includes('what do you see') || lowerInput.includes('describe')) {
      return contextInfo || "I can see your surroundings. Let me know what you'd like to know about.";
    }
    
    if (lowerInput.includes('call')) {
      const contact = this.extractContact(lowerInput);
      return `Calling ${contact} now.`;
    }
    
    if (lowerInput.includes('send message')) {
      const contact = this.extractContact(lowerInput);
      return `Sending message to ${contact}.`;
    }
    
    if (lowerInput.includes('play music') || lowerInput.includes('play song')) {
      return "Playing music now.";
    }
    
    if (lowerInput.includes('pause')) {
      return "Pausing music.";
    }
    
    if (lowerInput.includes('next song')) {
      return "Playing next song.";
    }
    
    if (lowerInput.includes('take photo')) {
      return "Taking a photo now.";
    }
    
    if (lowerInput.includes('weather')) {
      return "I don't have access to current weather data in offline mode. Please check a weather app.";
    }
    
    if (lowerInput.includes('time')) {
      const now = new Date();
      return `The current time is ${now.toLocaleTimeString()}.`;
    }
    
    if (lowerInput.includes('battery')) {
      return "I can help you check your device status. The battery level is displayed in your glasses overlay.";
    }
    
    // Default conversational responses
    const responses = [
      "I understand. How can I help you with that?",
      "That's interesting. What would you like me to do?",
      "I'm here to assist you. What do you need?",
      "Got it. Is there something specific I can help you with?",
      "I'm listening. How can I be of assistance?",
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private buildContextString(): string {
    let context = '';
    
    if (this.context.objects.length > 0) {
      const objectNames = this.context.objects.map(obj => obj.label).join(', ');
      context += `I can see: ${objectNames}. `;
    }
    
    if (this.context.people.length > 0) {
      const peopleCount = this.context.people.length;
      context += `There ${peopleCount === 1 ? 'is' : 'are'} ${peopleCount} person${peopleCount === 1 ? '' : 's'} in view. `;
    }
    
    return context;
  }

  private extractContact(input: string): string {
    if (input.includes('dad')) return 'Dad';
    if (input.includes('mom')) return 'Mom';
    if (input.includes('home')) return 'Home';
    if (input.includes('work')) return 'Work';
    return 'Unknown Contact';
  }

  private extractMessage(input: string): string {
    // Simple message extraction - in real implementation would be more sophisticated
    const messageMatch = input.match(/message\s+"([^"]+)"/i);
    return messageMatch ? messageMatch[1] : "Hello";
  }

  private extractMusicAction(input: string): string {
    if (input.includes('play')) return 'play';
    if (input.includes('pause')) return 'pause';
    if (input.includes('next')) return 'next';
    if (input.includes('previous')) return 'previous';
    return 'play';
  }

  private extractAppName(input: string): string {
    // Extract app name from "open [app] app" commands
    const appMatch = input.match(/open\s+(\w+)\s+app/i);
    return appMatch ? appMatch[1] : 'unknown';
  }

  // Update context with new environmental data
  updateContext(objects: any[], people: any[], location?: any) {
    this.context.objects = objects;
    this.context.people = people;
    if (location) {
      this.context.location = location;
    }
  }

  // Get current model status
  getModelStatus(): LLMModel | null {
    return this.model;
  }

  // Check if AI is ready to process requests
  isReady(): boolean {
    return this.model !== null && this.model.loaded && !this.isProcessing;
  }

  // Clear conversation context
  clearContext() {
    this.context.messages = this.context.messages.filter(msg => msg.role === 'system');
    this.context.objects = [];
    this.context.people = [];
    this.context.location = undefined;
  }
}

export default new AIService();
import * as Speech from 'expo-speech';
import { VoiceCommand } from '../types';

/**
 * Voice service for handling speech recognition and text-to-speech
 * Integrates with Gemini AI for natural language processing
 */
export class VoiceService {
  private isListening = false;
  private isSpeaking = false;

  /**
   * Start listening for voice commands
   */
  async startListening(): Promise<void> {
    if (this.isListening) return;
    
    this.isListening = true;
    // Note: In a real implementation, you would integrate with
    // expo-speech or react-native-voice for speech recognition
    console.log('Voice listening started...');
  }

  /**
   * Stop listening for voice commands
   */
  stopListening(): void {
    this.isListening = false;
    console.log('Voice listening stopped');
  }

  /**
   * Process voice command using Gemini AI
   * In a real implementation, this would call the Gemini API
   */
  async processVoiceCommand(audioText: string): Promise<VoiceCommand> {
    // Mock implementation - replace with actual Gemini API call
    const command = this.parseCommand(audioText.toLowerCase());
    
    return {
      id: `cmd_${Date.now()}`,
      command: audioText,
      intent: command.intent,
      parameters: command.parameters,
      confidence: 0.85,
    };
  }

  /**
   * Simple command parsing (replace with Gemini AI)
   */
  private parseCommand(text: string): { intent: VoiceCommand['intent']; parameters: Record<string, any> } {
    // Navigation commands
    if (text.includes('navigate') || text.includes('go to') || text.includes('find')) {
      const roomMatch = text.match(/room\s+(\d+)/i);
      const buildingMatch = text.match(/(admin|library|hostel|academic)\s*(block|building)?/i);
      
      return {
        intent: 'navigate',
        parameters: {
          destination: roomMatch ? `Room ${roomMatch[1]}` : buildingMatch ? buildingMatch[0] : null,
          avoidStairs: text.includes('avoid stairs') || text.includes('accessible'),
          building: buildingMatch ? buildingMatch[1] : null,
          room: roomMatch ? roomMatch[1] : null,
        },
      };
    }

    // Search commands
    if (text.includes('search') || text.includes('where is') || text.includes('locate')) {
      return {
        intent: 'search',
        parameters: {
          query: text.replace(/(search|where is|locate)/gi, '').trim(),
        },
      };
    }

    // Report commands
    if (text.includes('report') || text.includes('broken') || text.includes('blocked')) {
      return {
        intent: 'report',
        parameters: {
          issue: text,
          type: text.includes('elevator') ? 'broken_elevator' : 
                text.includes('blocked') ? 'blocked_path' : 'maintenance',
        },
      };
    }

    // Help commands
    return {
      intent: 'help',
      parameters: {},
    };
  }

  /**
   * Speak text using text-to-speech
   */
  async speak(text: string, options?: { rate?: number; pitch?: number }): Promise<void> {
    if (this.isSpeaking) {
      Speech.stop();
    }

    this.isSpeaking = true;

    const speechOptions = {
      language: 'en-US',
      pitch: options?.pitch || 1.0,
      rate: options?.rate || 0.8,
      onDone: () => {
        this.isSpeaking = false;
      },
      onError: () => {
        this.isSpeaking = false;
      },
    };

    Speech.speak(text, speechOptions);
  }

  /**
   * Stop current speech
   */
  stopSpeaking(): void {
    Speech.stop();
    this.isSpeaking = false;
  }

  /**
   * Generate voice instructions for navigation
   */
  generateNavigationAnnouncement(instruction: string, distance?: number): string {
    let announcement = instruction;
    
    if (distance && distance > 0) {
      if (distance < 5) {
        announcement = `In a few steps, ${instruction.toLowerCase()}`;
      } else if (distance < 20) {
        announcement = `In ${Math.round(distance)} meters, ${instruction.toLowerCase()}`;
      } else {
        announcement = `Continue for ${Math.round(distance)} meters, then ${instruction.toLowerCase()}`;
      }
    }

    return announcement;
  }

  /**
   * Generate accessibility announcements
   */
  generateAccessibilityAnnouncement(feature: string): string {
    const announcements = {
      elevator: 'Elevator available for accessible route',
      ramp: 'Accessible ramp available',
      stairs: 'Stairs ahead - alternative route suggested',
      restroom: 'Accessible restroom nearby',
      entrance: 'Accessible entrance located',
    };

    return announcements[feature as keyof typeof announcements] || `${feature} detected`;
  }

  /**
   * Check if currently listening
   */
  get listening(): boolean {
    return this.isListening;
  }

  /**
   * Check if currently speaking
   */
  get speaking(): boolean {
    return this.isSpeaking;
  }
}

export const voiceService = new VoiceService();
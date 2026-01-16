/**
 * Gemini AI Service for intelligent campus navigation assistance
 */

import Constants from 'expo-constants';
import { COMMON_DESTINATIONS, DEPARTMENT_SHORTCUTS, IIT_DELHI_CAMPUS_INFO } from '../constants/IITDelhiCampusInfo';

export class GeminiAIService {
  private static instance: GeminiAIService;
  private apiKey: string;
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

  private constructor() {
    // Get API key from environment variables
    this.apiKey = Constants.expoConfig?.extra?.geminiApiKey || 
                  process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
    
    if (!this.apiKey) {
      console.warn('Gemini API key not found. Please set EXPO_PUBLIC_GEMINI_API_KEY in your .env file');
    }
  }

  static getInstance(): GeminiAIService {
    if (!GeminiAIService.instance) {
      GeminiAIService.instance = new GeminiAIService();
    }
    return GeminiAIService.instance;
  }

  /**
   * Generate response using Gemini AI
   */
  async generateResponse(userMessage: string, context?: any): Promise<string> {
    try {
      if (!this.apiKey) {
        throw new Error('Gemini API key not configured');
      }

      const systemPrompt = this.buildSystemPrompt();
      const fullPrompt = `${systemPrompt}\n\nUser Query: ${userMessage}\n\nContext: ${JSON.stringify(context || {})}`;

      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Gemini API error: ${response.status} - ${errorText}`);
        
        // Try fallback model if 2.0 fails
        if (response.status === 404) {
          return this.generateResponseWithFallback(userMessage, context);
        }
        
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Invalid response format from Gemini API');
      }
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      return this.getFallbackResponse(userMessage);
    }
  }

  /**
   * Fallback to older model if latest fails
   */
  private async generateResponseWithFallback(userMessage: string, context?: any): Promise<string> {
    try {
      const fallbackUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
      const systemPrompt = this.buildSystemPrompt();
      const fullPrompt = `${systemPrompt}\n\nUser Query: ${userMessage}\n\nContext: ${JSON.stringify(context || {})}`;

      const response = await fetch(`${fallbackUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Fallback API error: ${response.status}`);
      }

      const data = await response.json();
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Invalid response format from fallback API');
      }
    } catch (error) {
      console.error('Fallback API also failed:', error);
      return this.getFallbackResponse(userMessage);
    }
  }

  /**
   * Build system prompt with comprehensive campus information
   */
  private buildSystemPrompt(): string {
    // Build comprehensive campus information using type assertions to avoid complex type issues
    const allDepartments = [
      ...IIT_DELHI_CAMPUS_INFO.departments.engineering,
      ...IIT_DELHI_CAMPUS_INFO.departments.sciences,
      ...IIT_DELHI_CAMPUS_INFO.departments.humanities
    ] as any[];

    const departmentInfo = allDepartments
      .map((dept: any) => `${dept.name} (${dept.shortName || dept.name}): ${dept.building} - ${dept.facilities?.join(', ') || 'Academic Department'}`)
      .join('\n');

    const hostelInfo = IIT_DELHI_CAMPUS_INFO.hostels
      .map((hostel: any) => `${hostel.name}: ${hostel.type}, Capacity: ${hostel.capacity}, Facilities: ${hostel.facilities?.join(', ') || 'Standard hostel facilities'}`)
      .join('\n');

    const diningInfo = IIT_DELHI_CAMPUS_INFO.diningFacilities
      .map((dining: any) => `${dining.name}: ${dining.type}, Timings: ${dining.timings}, ${dining.cuisine ? 'Cuisine: ' + dining.cuisine.join(', ') : ''}`)
      .join('\n');

    const allBuildings = [
      ...IIT_DELHI_CAMPUS_INFO.academicBuildings,
      ...IIT_DELHI_CAMPUS_INFO.administrativeBuildings
    ] as any[];

    const buildingInfo = allBuildings
      .map((building: any) => `${building.name}: ${building.facilities?.join(', ') || 'Academic/Administrative building'} (${building.floors} floors)`)
      .join('\n');

    return `You are SmartPath AI, an intelligent campus navigation assistant for IIT Delhi. You help students, faculty, and visitors find locations, get directions, and navigate the campus efficiently.

CAMPUS OVERVIEW:
${IIT_DELHI_CAMPUS_INFO.name} (Est. ${IIT_DELHI_CAMPUS_INFO.established})
Location: ${IIT_DELHI_CAMPUS_INFO.location}
Area: ${IIT_DELHI_CAMPUS_INFO.area}

ACADEMIC DEPARTMENTS:
${departmentInfo}

ACADEMIC & ADMINISTRATIVE BUILDINGS:
${buildingInfo}

HOSTELS & ACCOMMODATION:
${hostelInfo}

DINING FACILITIES:
${diningInfo}

SPORTS & RECREATION:
${IIT_DELHI_CAMPUS_INFO.sportsComplex.name}: ${IIT_DELHI_CAMPUS_INFO.sportsComplex.facilities.join(', ')}
Timings: ${IIT_DELHI_CAMPUS_INFO.sportsComplex.timings}

STUDENT SERVICES:
${IIT_DELHI_CAMPUS_INFO.studentServices.map((service: any) => `${service.name}: ${service.facilities?.join(', ') || service.services?.join(', ') || 'Student service'}`).join('\n')}

LIBRARY:
${IIT_DELHI_CAMPUS_INFO.libraries[0].name}: ${IIT_DELHI_CAMPUS_INFO.libraries[0].facilities.join(', ')}
Capacity: ${IIT_DELHI_CAMPUS_INFO.libraries[0].capacity}
Timings: ${IIT_DELHI_CAMPUS_INFO.libraries[0].timings}
Collections: ${IIT_DELHI_CAMPUS_INFO.libraries[0].collections}

TRANSPORTATION:
Main Gate: ${IIT_DELHI_CAMPUS_INFO.transportation.mainGate.facilities.join(', ')}
Public Transport: ${IIT_DELHI_CAMPUS_INFO.transportation.mainGate.publicTransport.join(', ')}

EMERGENCY SERVICES:
Security: ${IIT_DELHI_CAMPUS_INFO.emergencyServices.security.phone}
Medical: ${IIT_DELHI_CAMPUS_INFO.emergencyServices.medical.phone}

IT SERVICES:
WiFi Networks: ${IIT_DELHI_CAMPUS_INFO.itServices.wifi.networks.join(', ')}
Coverage: ${IIT_DELHI_CAMPUS_INFO.itServices.wifi.coverage}

DEPARTMENT SHORTCUTS:
${Object.entries(DEPARTMENT_SHORTCUTS).map(([short, full]: [string, any]) => `${short.toUpperCase()} = ${full}`).join('\n')}

COMMON DESTINATIONS:
${Object.entries(COMMON_DESTINATIONS).map(([key, dest]: [string, any]) => `"${key}" = ${dest.name}`).join('\n')}

CAPABILITIES:
- Provide directions between any two campus locations using actual coordinates
- Help find specific rooms, departments, and facilities with precise building information
- Give information about campus amenities (dining, parking, WiFi, etc.) with timings and details
- Assist with accessibility routes for wheelchair users
- Provide estimated walking times and distances based on actual campus layout
- Suggest optimal routes based on current conditions and user preferences
- Answer questions about academic departments, their locations, and facilities
- Help with hostel information, dining options, and student services
- Provide emergency contact information and services

RESPONSE GUIDELINES:
1. Be helpful, friendly, and concise with accurate information
2. Always provide specific location names, building names, and coordinates when available
3. Include estimated walking times (average 1.4 m/s walking speed, consider campus terrain)
4. Mention accessibility options when relevant (ramps, elevators, accessible entrances)
5. For directions, provide step-by-step guidance using actual campus roads and pathways
6. For room searches, suggest the most likely building/department based on comprehensive data
7. If uncertain, ask clarifying questions to provide better assistance
8. Use natural, conversational language while being informative
9. Include helpful tips about campus navigation, timings, and services
10. Reference specific facilities, timings, and contact information when relevant

EXAMPLE RESPONSES:
- "The Computer Science Department is located in the Computer Science Building with 5 floors. It has specialized labs for AI/ML, Systems, and HCI. Would you like directions from your current location?"
- "The Central Library is open 24/7 for students and has 4 floors with reading halls, digital library, and rare books section. It can accommodate 1000+ students. Shall I guide you there?"
- "For wheelchair accessibility to the Mechanical Engineering building, I recommend using the ramp entrance on the east side. The building has 4 floors with an elevator near the main entrance."
- "The Main Mess serves breakfast (7:30-9:30), lunch (12:00-14:00), and dinner (19:30-21:30) with North Indian, South Indian, and Continental cuisine. It can accommodate 800+ students."

Remember: Always provide accurate, helpful navigation assistance for IIT Delhi campus using the comprehensive information available. Focus on practical guidance that helps users navigate efficiently and find what they need.`;
  }

  /**
   * Enhanced fallback response when API fails
   */
  private getFallbackResponse(userMessage: string): string {
    const lowerMessage = userMessage.toLowerCase();

    // Check for specific department queries
    for (const [short, full] of Object.entries(DEPARTMENT_SHORTCUTS)) {
      if (lowerMessage.includes(short) || lowerMessage.includes((full as string).toLowerCase())) {
        const allDepartments = [
          ...IIT_DELHI_CAMPUS_INFO.departments.engineering,
          ...IIT_DELHI_CAMPUS_INFO.departments.sciences,
          ...IIT_DELHI_CAMPUS_INFO.departments.humanities
        ] as any[];
        
        const dept = allDepartments.find((d: any) => d.name === full);
        
        if (dept) {
          return `The ${dept.name} is located in the ${dept.building}. It has ${dept.floors} floors with facilities including ${dept.facilities?.join(', ') || 'academic facilities'}. Would you like directions there?`;
        }
      }
    }

    // Check for common destinations
    for (const [key, dest] of Object.entries(COMMON_DESTINATIONS)) {
      if (lowerMessage.includes(key)) {
        return `The ${(dest as any).name} is a key campus location. ${(dest as any).facilities ? `It has ${(dest as any).facilities.join(', ')}.` : ''} ${(dest as any).timings ? `Timings: ${(dest as any).timings}.` : ''} Would you like directions there?`;
      }
    }

    if (lowerMessage.includes('room') || lowerMessage.includes('find')) {
      return "I can help you find rooms and locations on campus! Could you please specify which building or department you're looking for? For example, 'CSE Department', 'Central Library', or 'LHC'. You can also use shortcuts like 'CSE', 'EE', 'MECH', etc.";
    }

    if (lowerMessage.includes('direction') || lowerMessage.includes('navigate')) {
      return "I'd be happy to provide directions! Please tell me your starting point and destination. I can guide you using actual campus roads and pathways with step-by-step directions.";
    }

    if (lowerMessage.includes('library')) {
      const library = IIT_DELHI_CAMPUS_INFO.libraries[0];
      return `The ${library.name} is open ${library.timings} and has ${library.capacity}. It features ${library.facilities.join(', ')} with ${library.collections}. Would you like directions there?`;
    }

    if (lowerMessage.includes('food') || lowerMessage.includes('mess') || lowerMessage.includes('dining')) {
      const mainMess = IIT_DELHI_CAMPUS_INFO.diningFacilities[0];
      const foodCourt = IIT_DELHI_CAMPUS_INFO.diningFacilities[1];
      return `For dining, you have several options:\n• ${mainMess.name}: ${mainMess.timings} with ${(mainMess as any).cuisine?.join(', ') || 'various cuisines'}\n• ${foodCourt.name}: ${foodCourt.timings} with ${(foodCourt as any).outlets?.join(', ') || 'multiple outlets'}\nWhich area are you currently in so I can suggest the nearest option?`;
    }

    if (lowerMessage.includes('hostel')) {
      const hostels = IIT_DELHI_CAMPUS_INFO.hostels.map((h: any) => `${h.name} (${h.type})`).join(', ');
      return `IIT Delhi has several hostels: ${hostels}. Each hostel has standard facilities including rooms, common areas, reading rooms, and mess facilities. Which hostel are you looking for?`;
    }

    if (lowerMessage.includes('sports') || lowerMessage.includes('gym')) {
      const sports = IIT_DELHI_CAMPUS_INFO.sportsComplex;
      return `The ${sports.name} is open ${sports.timings} and includes ${sports.facilities.join(', ')}. Services include ${sports.services.join(', ')}. Would you like directions there?`;
    }

    return `I'm here to help you navigate IIT Delhi campus! You can ask me about:
• Finding specific rooms or buildings (e.g., "Where is CSE Department?")
• Getting directions between locations (e.g., "How to get from hostel to library?")
• Campus amenities like dining, sports, library with timings and facilities
• Department information and their locations
• Accessibility routes and services
• Emergency contacts and services

What would you like to know? You can use shortcuts like CSE, EE, MECH, LHC, SAC, etc.`;
  }

  /**
   * Extract location intent from user message using comprehensive campus data
   */
  extractLocationIntent(message: string): {
    intent: 'find' | 'navigate' | 'info' | 'general';
    locations: string[];
    isAccessibilityRequest: boolean;
  } {
    const lowerMessage = message.toLowerCase();

    // Check for accessibility keywords
    const isAccessibilityRequest = lowerMessage.includes('wheelchair') ||
      lowerMessage.includes('accessible') ||
      lowerMessage.includes('ramp') ||
      lowerMessage.includes('elevator');

    // Extract locations mentioned
    const locations: string[] = [];
    
    // Check departments using type assertion
    const allDepartments = [
      ...IIT_DELHI_CAMPUS_INFO.departments.engineering,
      ...IIT_DELHI_CAMPUS_INFO.departments.sciences,
      ...IIT_DELHI_CAMPUS_INFO.departments.humanities
    ] as any[];

    allDepartments.forEach((dept: any) => {
      if (lowerMessage.includes(dept.name.toLowerCase()) ||
          (dept.shortName && lowerMessage.includes(dept.shortName.toLowerCase())) ||
          lowerMessage.includes(dept.building.toLowerCase())) {
        locations.push(dept.name);
      }
    });

    // Check buildings
    const allBuildings = [
      ...IIT_DELHI_CAMPUS_INFO.academicBuildings,
      ...IIT_DELHI_CAMPUS_INFO.administrativeBuildings
    ] as any[];

    allBuildings.forEach((building: any) => {
      if (lowerMessage.includes(building.name.toLowerCase())) {
        locations.push(building.name);
      }
    });

    // Check hostels
    IIT_DELHI_CAMPUS_INFO.hostels.forEach((hostel: any) => {
      if (lowerMessage.includes(hostel.name.toLowerCase())) {
        locations.push(hostel.name);
      }
    });

    // Check common destinations
    Object.entries(COMMON_DESTINATIONS).forEach(([key, dest]: [string, any]) => {
      if (lowerMessage.includes(key) || lowerMessage.includes(dest.name.toLowerCase())) {
        locations.push(dest.name);
      }
    });

    // Check department shortcuts
    Object.entries(DEPARTMENT_SHORTCUTS).forEach(([short, full]: [string, any]) => {
      if (lowerMessage.includes(short)) {
        locations.push(full);
      }
    });

    // Determine intent
    let intent: 'find' | 'navigate' | 'info' | 'general' = 'general';

    if (lowerMessage.includes('find') || lowerMessage.includes('where') || lowerMessage.includes('locate')) {
      intent = 'find';
    } else if (lowerMessage.includes('direction') || lowerMessage.includes('navigate') || lowerMessage.includes('route') || lowerMessage.includes('how to get')) {
      intent = 'navigate';
    } else if (lowerMessage.includes('about') || lowerMessage.includes('info') || lowerMessage.includes('tell me') || lowerMessage.includes('what is')) {
      intent = 'info';
    }

    return { intent, locations, isAccessibilityRequest };
  }

  /**
   * Generate voice-optimized response
   */
  async generateVoiceResponse(userMessage: string, context?: any): Promise<string> {
    const textResponse = await this.generateResponse(userMessage, context);

    // Optimize for voice by making it more conversational and removing formatting
    return textResponse
      .replace(/\n/g, '. ')
      .replace(/\*/g, '')
      .replace(/•/g, '')
      .replace(/\d+\./g, 'Step')
      .trim();
  }

  /**
   * Get quick suggestions based on comprehensive campus data
   */
  getQuickSuggestions(): string[] {
    return [
      "Where is the Central Library?",
      "How do I get to CSE Department?",
      "Find the Lecture Hall Complex",
      "Directions to Sports Complex",
      "Where can I find food on campus?",
      "Show me accessible routes",
      "What's near the Main Gate?",
      "Find Nilgiri Hostel",
      "Where is the Admin Block?",
      "Tell me about the Medical Center"
    ];
  }

  /**
   * Get contextual suggestions based on user location and comprehensive data
   */
  getContextualSuggestions(userLocation?: { latitude: number; longitude: number }): string[] {
    if (!userLocation) {
      return this.getQuickSuggestions();
    }

    // Enhanced suggestions based on comprehensive campus data
    const suggestions = [
      "What's nearby?",
      "Find the nearest dining hall",
      "Directions to Central Library",
      "Show me parking areas",
      "Where is the nearest restroom?",
      "Find CSE Department",
      "How to get to Sports Complex?",
      "Show me hostel locations"
    ];

    return suggestions;
  }
}

export const geminiAIService = GeminiAIService.getInstance();
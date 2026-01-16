export interface Location {
  latitude: number;
  longitude: number;
}

export interface Building {
  id: string;
  name: string;
  shortName: string;
  location: Location;
  floors: Floor[];
  entrances: Entrance[];
}

export interface Floor {
  id: string;
  buildingId: string;
  level: number;
  name: string;
  mapImageUrl?: string;
  nodes: NavigationNode[];
  edges: NavigationEdge[];
}

export interface NavigationNode {
  id: string;
  floorId: string;
  x: number; // Pixel coordinates on floor plan
  y: number;
  type: 'room' | 'hallway' | 'entrance' | 'elevator' | 'stairs' | 'restroom' | 'exit';
  name?: string;
  roomNumber?: string;
  isAccessible: boolean;
  amenities?: string[];
}

export interface NavigationEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  weight: number; // Distance or time
  isAccessible: boolean;
  type: 'hallway' | 'stairs' | 'elevator' | 'door';
  difficulty?: 'easy' | 'moderate' | 'difficult';
}

export interface Entrance {
  id: string;
  buildingId: string;
  name: string;
  location: Location;
  isAccessible: boolean;
  isMainEntrance: boolean;
}

export interface Route {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  path: NavigationNode[];
  totalDistance: number;
  estimatedTime: number;
  isAccessible: boolean;
  instructions: RouteInstruction[];
}

export interface RouteInstruction {
  id: string;
  step: number;
  instruction: string;
  direction: 'straight' | 'left' | 'right' | 'up' | 'down';
  distance: number;
  nodeId: string;
}

export interface Obstacle {
  id: string;
  nodeId?: string;
  edgeId?: string;
  type: 'construction' | 'maintenance' | 'broken_elevator' | 'blocked_path' | 'temporary';
  description: string;
  reportedBy: string;
  reportedAt: Date;
  severity: 'low' | 'medium' | 'high';
  isActive: boolean;
}

export interface UserPreferences {
  accessibilityMode: boolean;
  voiceGuidance: boolean;
  language: string;
  avoidStairs: boolean;
  avoidCrowdedAreas: boolean;
  preferElevators: boolean;
}

export interface SearchResult {
  id: string;
  type: 'room' | 'building' | 'amenity';
  name: string;
  description?: string;
  buildingId: string;
  floorId?: string;
  nodeId?: string;
  location?: Location;
}

export interface VoiceCommand {
  id: string;
  command: string;
  intent: 'navigate' | 'search' | 'report' | 'help';
  parameters: Record<string, any>;
  confidence: number;
}

export type NavigationMode = 'walking' | 'wheelchair' | 'visual_impaired';
export type FloorLevel = 'G' | '1' | '2' | '3' | '4' | '5';
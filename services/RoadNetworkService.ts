/**
 * Road Network Service for IIT Delhi Campus
 * Implements Dijkstra's algorithm for shortest path finding on actual roads
 */

export interface RoadNode {
  id: string;
  name: string;
  coordinates: { latitude: number; longitude: number };
  type: 'junction' | 'building' | 'gate' | 'landmark';
}

export interface RoadEdge {
  from: string;
  to: string;
  distance: number;
  roadName?: string;
  isAccessible: boolean;
}

export interface PathResult {
  nodes: RoadNode[];
  totalDistance: number;
  estimatedTime: number;
  instructions: string[];
}

export class RoadNetworkService {
  private static instance: RoadNetworkService;
  private nodes: Map<string, RoadNode> = new Map();
  private edges: Map<string, RoadEdge[]> = new Map();

  private constructor() {
    this.initializeRoadNetwork();
  }

  static getInstance(): RoadNetworkService {
    if (!RoadNetworkService.instance) {
      RoadNetworkService.instance = new RoadNetworkService();
    }
    return RoadNetworkService.instance;
  }

  private initializeRoadNetwork() {
    // Define road network nodes for IIT Delhi campus (Accurate Coordinates)
    const roadNodes: RoadNode[] = [
      // Main Artery (Main Road from Gate 1 to Hostels)
      { id: 'MAIN_GATE', name: 'Main Entry Gate', coordinates: { latitude: 28.5458, longitude: 77.1966 }, type: 'gate' },
      { id: 'J_TEXTILE', name: 'Textile Junction', coordinates: { latitude: 28.5455, longitude: 77.1952 }, type: 'junction' },
      { id: 'J_ADMIN', name: 'Admin Junction', coordinates: { latitude: 28.5448, longitude: 77.1942 }, type: 'junction' },
      { id: 'J_BHARTI', name: 'Bharti Junction', coordinates: { latitude: 28.5444, longitude: 77.1932 }, type: 'junction' },
      { id: 'J_LIBRARY', name: 'Library Junction', coordinates: { latitude: 28.5444, longitude: 77.1925 }, type: 'junction' },
      { id: 'J_DOGRA', name: 'Dogra Junction', coordinates: { latitude: 28.5444, longitude: 77.1918 }, type: 'junction' },

      // North Branch (Towards LHC and Hostels)
      { id: 'J_LHC_TURN', name: 'LHC Turn', coordinates: { latitude: 28.5453, longitude: 77.1932 }, type: 'junction' },
      { id: 'J_HOSTEL_CIRCLE', name: 'Hostel Circle', coordinates: { latitude: 28.5458, longitude: 77.1938 }, type: 'junction' },
      { id: 'J_MECH_NORTH', name: 'Mechanical North', coordinates: { latitude: 28.5455, longitude: 77.1935 }, type: 'junction' },

      // Buildings (Specific high-fidelity coordinates)
      { id: 'ADMIN', name: 'Admin Block', coordinates: { latitude: 28.5449, longitude: 77.1943 }, type: 'building' },
      { id: 'LIBRARY', name: 'Central Library', coordinates: { latitude: 28.5445, longitude: 77.1925 }, type: 'building' },
      { id: 'LHC', name: 'Lecture Hall Complex', coordinates: { latitude: 28.5452, longitude: 77.1930 }, type: 'building' },
      { id: 'BHARTI', name: 'Bharti Building', coordinates: { latitude: 28.5441, longitude: 77.1932 }, type: 'building' },
      { id: 'CSE', name: 'Computer Science Dept', coordinates: { latitude: 28.5453, longitude: 77.1940 }, type: 'building' },
      { id: 'EE', name: 'Electrical Engineering', coordinates: { latitude: 28.5450, longitude: 77.1942 }, type: 'building' },
      { id: 'NILGIRI', name: 'Nilgiri Hostel', coordinates: { latitude: 28.5458, longitude: 77.1938 }, type: 'building' },
      { id: 'SAC', name: 'Student Activity Center', coordinates: { latitude: 28.5447, longitude: 77.1922 }, type: 'building' },
      { id: 'SPORTS', name: 'Sports Complex', coordinates: { latitude: 28.5460, longitude: 77.1925 }, type: 'building' },
    ];

    // Define road connections (edges)
    const roadEdges: RoadEdge[] = [
      // The Main Campus Artery (East-West)
      { from: 'MAIN_GATE', to: 'J_TEXTILE', distance: 160, roadName: 'Main Road', isAccessible: true },
      { from: 'J_TEXTILE', to: 'J_ADMIN', distance: 130, roadName: 'Main Road', isAccessible: true },
      { from: 'J_ADMIN', to: 'J_BHARTI', distance: 110, roadName: 'Main Road', isAccessible: true },
      { from: 'J_BHARTI', to: 'J_LIBRARY', distance: 70, roadName: 'Main Road', isAccessible: true },
      { from: 'J_LIBRARY', to: 'J_DOGRA', distance: 80, roadName: 'Main Road', isAccessible: true },

      // Northern Connectors
      { from: 'J_BHARTI', to: 'J_LHC_TURN', distance: 100, roadName: 'Academic Path', isAccessible: true },
      { from: 'J_LHC_TURN', to: 'J_HOSTEL_CIRCLE', distance: 80, roadName: 'Hostel Link', isAccessible: true },
      { from: 'J_HOSTEL_CIRCLE', to: 'J_TEXTILE', distance: 220, roadName: 'Outer Ring', isAccessible: true },

      // Building Direct Links
      { from: 'J_ADMIN', to: 'ADMIN', distance: 20, roadName: 'Driveway', isAccessible: true },
      { from: 'J_LIBRARY', to: 'LIBRARY', distance: 15, roadName: 'Walkway', isAccessible: true },
      { from: 'J_LHC_TURN', to: 'LHC', distance: 25, roadName: 'Entrance Path', isAccessible: true },
      { from: 'J_BHARTI', to: 'BHARTI', distance: 30, roadName: 'Entrance Path', isAccessible: true },
      { from: 'J_HOSTEL_CIRCLE', to: 'NILGIRI', distance: 10, roadName: 'Hostel Entry', isAccessible: true },
      { from: 'J_HOSTEL_CIRCLE', to: 'CSE', distance: 60, roadName: 'CSE Walk', isAccessible: true },
      { from: 'J_TEXTILE', to: 'EE', distance: 120, roadName: 'EE Road', isAccessible: true },
    ];

    // Initialize nodes map
    roadNodes.forEach(node => {
      this.nodes.set(node.id, node);
    });

    // Initialize edges map (bidirectional)
    roadEdges.forEach(edge => {
      if (!this.edges.has(edge.from)) {
        this.edges.set(edge.from, []);
      }
      if (!this.edges.has(edge.to)) {
        this.edges.set(edge.to, []);
      }

      this.edges.get(edge.from)!.push(edge);
      // Add reverse edge
      this.edges.get(edge.to)!.push({
        from: edge.to,
        to: edge.from,
        distance: edge.distance,
        roadName: edge.roadName,
        isAccessible: edge.isAccessible,
      });
    });
  }

  /**
   * Find shortest path using Dijkstra's algorithm
   */
  findShortestPath(startNodeId: string, endNodeId: string, accessibleOnly: boolean = false): PathResult | null {
    if (!this.nodes.has(startNodeId) || !this.nodes.has(endNodeId)) {
      return null;
    }

    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const unvisited = new Set<string>();

    // Initialize distances
    for (const nodeId of this.nodes.keys()) {
      distances.set(nodeId, Infinity);
      previous.set(nodeId, null);
      unvisited.add(nodeId);
    }
    distances.set(startNodeId, 0);

    while (unvisited.size > 0) {
      // Find unvisited node with minimum distance
      let currentNode: string | null = null;
      let minDistance = Infinity;

      for (const nodeId of unvisited) {
        const distance = distances.get(nodeId)!;
        if (distance < minDistance) {
          minDistance = distance;
          currentNode = nodeId;
        }
      }

      if (!currentNode || minDistance === Infinity) {
        break;
      }

      unvisited.delete(currentNode);

      if (currentNode === endNodeId) {
        break;
      }

      // Check neighbors
      const neighbors = this.edges.get(currentNode) || [];
      for (const edge of neighbors) {
        if (!unvisited.has(edge.to)) continue;
        if (accessibleOnly && !edge.isAccessible) continue;

        const alt = distances.get(currentNode)! + edge.distance;
        if (alt < distances.get(edge.to)!) {
          distances.set(edge.to, alt);
          previous.set(edge.to, currentNode);
        }
      }
    }

    // Reconstruct path
    const path: string[] = [];
    let current: string | null = endNodeId;

    while (current !== null) {
      path.unshift(current);
      current = previous.get(current) || null;
    }

    if (path.length === 0 || path[0] !== startNodeId) {
      return null; // No path found
    }

    // Convert to nodes and generate instructions
    const pathNodes = path.map(nodeId => this.nodes.get(nodeId)!);
    const totalDistance = distances.get(endNodeId)!;
    const estimatedTime = Math.ceil(totalDistance / 1.4); // Walking speed 1.4 m/s
    const instructions = this.generateInstructions(path);

    return {
      nodes: pathNodes,
      totalDistance,
      estimatedTime,
      instructions,
    };
  }

  /**
   * Generate turn-by-turn instructions
   */
  private generateInstructions(path: string[]): string[] {
    const instructions: string[] = [];

    for (let i = 0; i < path.length - 1; i++) {
      const currentNodeId = path[i];
      const nextNodeId = path[i + 1];
      const currentNode = this.nodes.get(currentNodeId)!;
      const nextNode = this.nodes.get(nextNodeId)!;

      // Find the edge between current and next node
      const edges = this.edges.get(currentNodeId) || [];
      const edge = edges.find(e => e.to === nextNodeId);

      if (edge) {
        if (i === 0) {
          instructions.push(`Start at ${currentNode.name}`);
        }

        if (edge.roadName) {
          instructions.push(`Continue on ${edge.roadName} towards ${nextNode.name} (${Math.round(edge.distance)}m)`);
        } else {
          instructions.push(`Head towards ${nextNode.name} (${Math.round(edge.distance)}m)`);
        }

        if (i === path.length - 2) {
          instructions.push(`Arrive at ${nextNode.name}`);
        }
      }
    }

    return instructions;
  }

  /**
   * Find nearest road node to a coordinate
   */
  findNearestNode(coordinate: { latitude: number; longitude: number }): RoadNode | null {
    let nearestNode: RoadNode | null = null;
    let minDistance = Infinity;

    for (const node of this.nodes.values()) {
      const distance = this.calculateDistance(coordinate, node.coordinates);
      if (distance < minDistance) {
        minDistance = distance;
        nearestNode = node;
      }
    }

    return nearestNode;
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  private calculateDistance(
    coord1: { latitude: number; longitude: number },
    coord2: { latitude: number; longitude: number }
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (coord1.latitude * Math.PI) / 180;
    const φ2 = (coord2.latitude * Math.PI) / 180;
    const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
    const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Get all nodes for visualization
   */
  getAllNodes(): RoadNode[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Get all edges for visualization
   */
  getAllEdges(): RoadEdge[] {
    const allEdges: RoadEdge[] = [];
    for (const edges of this.edges.values()) {
      allEdges.push(...edges);
    }
    // Remove duplicates (since we have bidirectional edges)
    const uniqueEdges = allEdges.filter((edge, index, arr) =>
      arr.findIndex(e =>
        (e.from === edge.from && e.to === edge.to) ||
        (e.from === edge.to && e.to === edge.from)
      ) === index
    );
    return uniqueEdges;
  }
}

export const roadNetworkService = RoadNetworkService.getInstance();
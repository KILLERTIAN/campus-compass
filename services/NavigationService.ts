import { NavigationEdge, NavigationNode, Route, RouteInstruction, UserPreferences } from '../types';

/**
 * Dijkstra's Algorithm implementation for indoor navigation
 * Supports accessibility-aware pathfinding
 */
export class NavigationService {
  private nodes: Map<string, NavigationNode> = new Map();
  private edges: Map<string, NavigationEdge[]> = new Map();

  constructor(nodes: NavigationNode[], edges: NavigationEdge[]) {
    this.loadGraph(nodes, edges);
  }

  private loadGraph(nodes: NavigationNode[], edges: NavigationEdge[]) {
    // Load nodes
    nodes.forEach(node => {
      this.nodes.set(node.id, node);
    });

    // Load edges (adjacency list)
    edges.forEach(edge => {
      if (!this.edges.has(edge.fromNodeId)) {
        this.edges.set(edge.fromNodeId, []);
      }
      if (!this.edges.has(edge.toNodeId)) {
        this.edges.set(edge.toNodeId, []);
      }
      
      this.edges.get(edge.fromNodeId)!.push(edge);
      // Add reverse edge for bidirectional navigation
      const reverseEdge: NavigationEdge = {
        ...edge,
        id: `${edge.id}_reverse`,
        fromNodeId: edge.toNodeId,
        toNodeId: edge.fromNodeId,
      };
      this.edges.get(edge.toNodeId)!.push(reverseEdge);
    });
  }

  /**
   * Find optimal route using Dijkstra's algorithm
   */
  findRoute(
    fromNodeId: string,
    toNodeId: string,
    preferences: UserPreferences
  ): Route | null {
    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const visited = new Set<string>();
    const queue = new Set<string>();

    // Initialize distances
    this.nodes.forEach((_, nodeId) => {
      distances.set(nodeId, Infinity);
      previous.set(nodeId, null);
      queue.add(nodeId);
    });
    distances.set(fromNodeId, 0);

    while (queue.size > 0) {
      // Find node with minimum distance
      let currentNode: string | null = null;
      let minDistance = Infinity;
      
      for (const nodeId of queue) {
        const distance = distances.get(nodeId)!;
        if (distance < minDistance) {
          minDistance = distance;
          currentNode = nodeId;
        }
      }

      if (!currentNode || minDistance === Infinity) break;

      queue.delete(currentNode);
      visited.add(currentNode);

      if (currentNode === toNodeId) break;

      // Check neighbors
      const neighbors = this.edges.get(currentNode) || [];
      for (const edge of neighbors) {
        if (visited.has(edge.toNodeId)) continue;

        // Skip inaccessible edges if accessibility mode is enabled
        if (preferences.accessibilityMode && !edge.isAccessible) continue;
        
        // Skip stairs if user prefers to avoid them
        if (preferences.avoidStairs && edge.type === 'stairs') continue;

        const neighbor = this.nodes.get(edge.toNodeId);
        if (!neighbor) continue;

        // Skip inaccessible nodes if accessibility mode is enabled
        if (preferences.accessibilityMode && !neighbor.isAccessible) continue;

        const alt = distances.get(currentNode)! + this.calculateEdgeWeight(edge, preferences);
        
        if (alt < distances.get(edge.toNodeId)!) {
          distances.set(edge.toNodeId, alt);
          previous.set(edge.toNodeId, currentNode);
        }
      }
    }

    // Reconstruct path
    const path: NavigationNode[] = [];
    let current: string | null = toNodeId;
    
    while (current !== null) {
      const node = this.nodes.get(current);
      if (node) {
        path.unshift(node);
      }
      current = previous.get(current) || null;
    }

    if (path.length === 0 || path[0].id !== fromNodeId) {
      return null; // No route found
    }

    const totalDistance = distances.get(toNodeId)!;
    const estimatedTime = this.calculateEstimatedTime(totalDistance, preferences);
    const instructions = this.generateInstructions(path);

    return {
      id: `route_${Date.now()}`,
      fromNodeId,
      toNodeId,
      path,
      totalDistance,
      estimatedTime,
      isAccessible: preferences.accessibilityMode,
      instructions,
    };
  }

  private calculateEdgeWeight(edge: NavigationEdge, preferences: UserPreferences): number {
    let weight = edge.weight;

    // Penalize non-accessible routes
    if (preferences.accessibilityMode && !edge.isAccessible) {
      weight *= 10;
    }

    // Penalize stairs for accessibility
    if (preferences.avoidStairs && edge.type === 'stairs') {
      weight *= 5;
    }

    // Prefer elevators for accessibility
    if (preferences.preferElevators && edge.type === 'elevator') {
      weight *= 0.8;
    }

    return weight;
  }

  private calculateEstimatedTime(distance: number, preferences: UserPreferences): number {
    // Average walking speed: 1.4 m/s (5 km/h)
    // Wheelchair speed: 1.1 m/s (4 km/h)
    const baseSpeed = preferences.accessibilityMode ? 1.1 : 1.4;
    return Math.ceil(distance / baseSpeed);
  }

  private generateInstructions(path: NavigationNode[]): RouteInstruction[] {
    const instructions: RouteInstruction[] = [];

    for (let i = 0; i < path.length - 1; i++) {
      const current = path[i];
      const next = path[i + 1];
      
      // Find the edge between current and next
      const edges = this.edges.get(current.id) || [];
      const edge = edges.find(e => e.toNodeId === next.id);
      
      if (edge) {
        const instruction = this.generateStepInstruction(current, next, edge, i + 1);
        instructions.push(instruction);
      }
    }

    return instructions;
  }

  private generateStepInstruction(
    from: NavigationNode,
    to: NavigationNode,
    edge: NavigationEdge,
    step: number
  ): RouteInstruction {
    let instruction = '';
    let direction: RouteInstruction['direction'] = 'straight';

    switch (edge.type) {
      case 'stairs':
        instruction = `Take the stairs to ${to.name || 'next floor'}`;
        direction = to.y < from.y ? 'up' : 'down';
        break;
      case 'elevator':
        instruction = `Take the elevator to ${to.name || 'next floor'}`;
        direction = to.y < from.y ? 'up' : 'down';
        break;
      case 'door':
        instruction = `Go through the door to ${to.name || 'continue'}`;
        break;
      default:
        if (to.type === 'room' && to.roomNumber) {
          instruction = `Continue to Room ${to.roomNumber}`;
        } else {
          instruction = `Continue straight to ${to.name || 'next point'}`;
        }
    }

    return {
      id: `instruction_${step}`,
      step,
      instruction,
      direction,
      distance: edge.weight,
      nodeId: to.id,
    };
  }

  /**
   * Find nearby amenities (restrooms, elevators, etc.)
   */
  findNearbyAmenities(nodeId: string, amenityType: string, maxDistance: number = 100): NavigationNode[] {
    const startNode = this.nodes.get(nodeId);
    if (!startNode) return [];

    const amenities: NavigationNode[] = [];
    
    this.nodes.forEach(node => {
      if (node.amenities?.includes(amenityType)) {
        const distance = this.calculateDistance(startNode, node);
        if (distance <= maxDistance) {
          amenities.push(node);
        }
      }
    });

    return amenities.sort((a, b) => 
      this.calculateDistance(startNode, a) - this.calculateDistance(startNode, b)
    );
  }

  private calculateDistance(node1: NavigationNode, node2: NavigationNode): number {
    const dx = node1.x - node2.x;
    const dy = node1.y - node2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
import { Building, Floor, NavigationEdge, NavigationNode, Obstacle } from '../types';

/**
 * Mock data service for IIT Delhi campus
 * In a real implementation, this would connect to Firebase/backend
 */
export class CampusDataService {
  private static instance: CampusDataService;
  private buildings: Building[] = [];
  private obstacles: Obstacle[] = [];

  private constructor() {
    this.initializeMockData();
  }

  static getInstance(): CampusDataService {
    if (!CampusDataService.instance) {
      CampusDataService.instance = new CampusDataService();
    }
    return CampusDataService.instance;
  }

  private initializeMockData() {
    // Comprehensive IIT Delhi campus buildings
    this.buildings = [
      {
        id: 'admin',
        name: 'Admin Block',
        shortName: 'ADMIN',
        location: { latitude: 28.5449, longitude: 77.1928 },
        floors: this.generateMockFloors('admin', 5),
        entrances: [
          {
            id: 'admin_main',
            buildingId: 'admin',
            name: 'Main Entrance',
            location: { latitude: 28.5449, longitude: 77.1928 },
            isAccessible: true,
            isMainEntrance: true,
          },
          {
            id: 'admin_side',
            buildingId: 'admin',
            name: 'Side Entrance',
            location: { latitude: 28.5450, longitude: 77.1929 },
            isAccessible: false,
            isMainEntrance: false,
          },
        ],
      },
      {
        id: 'library',
        name: 'Central Library',
        shortName: 'LIB',
        location: { latitude: 28.5445, longitude: 77.1925 },
        floors: this.generateMockFloors('library', 4),
        entrances: [
          {
            id: 'lib_main',
            buildingId: 'library',
            name: 'Main Entrance',
            location: { latitude: 28.5445, longitude: 77.1925 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'lhc',
        name: 'Lecture Hall Complex',
        shortName: 'LHC',
        location: { latitude: 28.5452, longitude: 77.1930 },
        floors: this.generateMockFloors('lhc', 3),
        entrances: [
          {
            id: 'lhc_main',
            buildingId: 'lhc',
            name: 'Main Entrance',
            location: { latitude: 28.5452, longitude: 77.1930 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'nilgiri',
        name: 'Nilgiri Hostel',
        shortName: 'NILGIRI',
        location: { latitude: 28.5458, longitude: 77.1938 },
        floors: this.generateMockFloors('nilgiri', 4),
        entrances: [
          {
            id: 'nilgiri_main',
            buildingId: 'nilgiri',
            name: 'Main Gate',
            location: { latitude: 28.5458, longitude: 77.1938 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'dogra',
        name: 'Dogra Hall',
        shortName: 'DOGRA',
        location: { latitude: 28.5445, longitude: 77.1915 },
        floors: this.generateMockFloors('dogra', 4),
        entrances: [
          {
            id: 'dogra_main',
            buildingId: 'dogra',
            name: 'Main Gate',
            location: { latitude: 28.5445, longitude: 77.1915 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'bharti',
        name: 'Bharti Building',
        shortName: 'BHARTI',
        location: { latitude: 28.5441, longitude: 77.1932 },
        floors: this.generateMockFloors('bharti', 6),
        entrances: [
          {
            id: 'bharti_main',
            buildingId: 'bharti',
            name: 'Main Entrance',
            location: { latitude: 28.5441, longitude: 77.1932 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'main_gate',
        name: 'Main Gate',
        shortName: 'GATE',
        location: { latitude: 28.5440, longitude: 77.1920 },
        floors: this.generateMockFloors('main_gate', 1),
        entrances: [
          {
            id: 'main_gate_entry',
            buildingId: 'main_gate',
            name: 'Main Gate Entry',
            location: { latitude: 28.5440, longitude: 77.1920 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'sac',
        name: 'Student Activity Center',
        shortName: 'SAC',
        location: { latitude: 28.5447, longitude: 77.1922 },
        floors: this.generateMockFloors('sac', 3),
        entrances: [
          {
            id: 'sac_main',
            buildingId: 'sac',
            name: 'Main Entrance',
            location: { latitude: 28.5447, longitude: 77.1922 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'mechanical',
        name: 'Mechanical Engineering',
        shortName: 'MECH',
        location: { latitude: 28.5455, longitude: 77.1935 },
        floors: this.generateMockFloors('mechanical', 4),
        entrances: [
          {
            id: 'mech_main',
            buildingId: 'mechanical',
            name: 'Main Entrance',
            location: { latitude: 28.5455, longitude: 77.1935 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
      {
        id: 'cse',
        name: 'Computer Science & Engineering',
        shortName: 'CSE',
        location: { latitude: 28.5453, longitude: 77.1940 },
        floors: this.generateMockFloors('cse', 5),
        entrances: [
          {
            id: 'cse_main',
            buildingId: 'cse',
            name: 'Main Entrance',
            location: { latitude: 28.5453, longitude: 77.1940 },
            isAccessible: true,
            isMainEntrance: true,
          },
        ],
      },
    ];

    // Mock obstacles
    this.obstacles = [
      {
        id: 'obs1',
        nodeId: 'admin_1_elevator1',
        type: 'broken_elevator',
        description: 'Elevator out of service for maintenance',
        reportedBy: 'maintenance_team',
        reportedAt: new Date(),
        severity: 'high',
        isActive: true,
      },
      {
        id: 'obs2',
        edgeId: 'lib_g_hallway1',
        type: 'construction',
        description: 'Renovation work in progress',
        reportedBy: 'student_user',
        reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        severity: 'medium',
        isActive: true,
      },
    ];
  }

  private generateMockFloors(buildingId: string, floorCount: number): Floor[] {
    const floors: Floor[] = [];
    
    for (let i = 0; i < floorCount; i++) {
      const floorLevel = i === 0 ? 'G' : i.toString();
      const floorId = `${buildingId}_${floorLevel}`;
      
      const nodes = this.generateMockNodes(floorId, buildingId, i);
      const edges = this.generateMockEdges(nodes);
      
      floors.push({
        id: floorId,
        buildingId,
        level: i,
        name: `Floor ${floorLevel}`,
        mapImageUrl: `https://example.com/maps/${buildingId}_floor_${i}.png`,
        nodes,
        edges,
      });
    }
    
    return floors;
  }

  private generateMockNodes(floorId: string, buildingId: string, floorLevel: number): NavigationNode[] {
    const nodes: NavigationNode[] = [];
    
    // Generate entrance nodes
    if (floorLevel === 0) {
      nodes.push({
        id: `${floorId}_entrance`,
        floorId,
        x: 50,
        y: 300,
        type: 'entrance',
        name: 'Main Entrance',
        isAccessible: true,
      });
    }

    // Generate elevator nodes
    nodes.push({
      id: `${floorId}_elevator1`,
      floorId,
      x: 100,
      y: 200,
      type: 'elevator',
      name: 'Elevator 1',
      isAccessible: true,
      amenities: ['elevator'],
    });

    // Generate stair nodes
    nodes.push({
      id: `${floorId}_stairs1`,
      floorId,
      x: 150,
      y: 200,
      type: 'stairs',
      name: 'Staircase 1',
      isAccessible: false,
    });

    // Generate room nodes
    const roomCount = buildingId === 'admin' ? 15 : buildingId === 'library' ? 8 : 12;
    for (let i = 1; i <= roomCount; i++) {
      const roomNumber = `${floorLevel === 0 ? 'G' : floorLevel}${i.toString().padStart(2, '0')}`;
      nodes.push({
        id: `${floorId}_room_${i}`,
        floorId,
        x: 200 + (i % 5) * 80,
        y: 100 + Math.floor(i / 5) * 60,
        type: 'room',
        name: `Room ${roomNumber}`,
        roomNumber,
        isAccessible: i % 3 === 0, // Every 3rd room is accessible
      });
    }

    // Generate restroom nodes
    nodes.push({
      id: `${floorId}_restroom1`,
      floorId,
      x: 80,
      y: 350,
      type: 'restroom',
      name: 'Restroom',
      isAccessible: true,
      amenities: ['restroom', 'accessible'],
    });

    // Generate hallway nodes for connectivity
    for (let i = 0; i < 10; i++) {
      nodes.push({
        id: `${floorId}_hallway_${i}`,
        floorId,
        x: 120 + i * 40,
        y: 250,
        type: 'hallway',
        isAccessible: true,
      });
    }

    return nodes;
  }

  private generateMockEdges(nodes: NavigationNode[]): NavigationEdge[] {
    const edges: NavigationEdge[] = [];
    
    // Connect nodes with edges (simplified connectivity)
    for (let i = 0; i < nodes.length - 1; i++) {
      const fromNode = nodes[i];
      const toNode = nodes[i + 1];
      
      // Calculate distance
      const distance = Math.sqrt(
        Math.pow(toNode.x - fromNode.x, 2) + Math.pow(toNode.y - fromNode.y, 2)
      );

      edges.push({
        id: `edge_${fromNode.id}_${toNode.id}`,
        fromNodeId: fromNode.id,
        toNodeId: toNode.id,
        weight: distance,
        isAccessible: fromNode.isAccessible && toNode.isAccessible,
        type: this.determineEdgeType(fromNode, toNode),
      });
    }

    return edges;
  }

  private determineEdgeType(fromNode: NavigationNode, toNode: NavigationNode): NavigationEdge['type'] {
    if (fromNode.type === 'stairs' || toNode.type === 'stairs') {
      return 'stairs';
    }
    if (fromNode.type === 'elevator' || toNode.type === 'elevator') {
      return 'elevator';
    }
    if (fromNode.type === 'room' || toNode.type === 'room') {
      return 'door';
    }
    return 'hallway';
  }

  // Public API methods
  async getBuildings(): Promise<Building[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.buildings;
  }

  async getBuildingById(id: string): Promise<Building | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.buildings.find(b => b.id === id) || null;
  }

  async getFloorById(buildingId: string, floorLevel: number): Promise<Floor | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const building = this.buildings.find(b => b.id === buildingId);
    return building?.floors.find(f => f.level === floorLevel) || null;
  }

  async searchRooms(query: string): Promise<NavigationNode[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const results: NavigationNode[] = [];
    this.buildings.forEach(building => {
      building.floors.forEach(floor => {
        floor.nodes.forEach(node => {
          if (
            node.type === 'room' &&
            (node.name?.toLowerCase().includes(query.toLowerCase()) ||
             node.roomNumber?.toLowerCase().includes(query.toLowerCase()))
          ) {
            results.push(node);
          }
        });
      });
    });
    
    return results;
  }

  async getActiveObstacles(): Promise<Obstacle[]> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.obstacles.filter(obs => obs.isActive);
  }

  async reportObstacle(obstacle: Omit<Obstacle, 'id' | 'reportedAt'>): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const newObstacle: Obstacle = {
      ...obstacle,
      id: `obs_${Date.now()}`,
      reportedAt: new Date(),
    };
    
    this.obstacles.push(newObstacle);
  }

  async updateObstacleStatus(obstacleId: string, isActive: boolean): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const obstacle = this.obstacles.find(obs => obs.id === obstacleId);
    if (obstacle) {
      obstacle.isActive = isActive;
    }
  }
}

export const campusDataService = CampusDataService.getInstance();
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { roadNetworkService } from '../services/RoadNetworkService';

const { width, height } = Dimensions.get('window');

interface SimpleMapProps {
  locations: Array<{
    id: string;
    name: string;
    coords: { latitude: number; longitude: number };
  }>;
  onLocationPress?: (location: any) => void;
  userLocation?: { latitude: number; longitude: number };
  selectedLocation?: any;
  showRoute?: boolean;
  routePath?: Array<{ latitude: number; longitude: number }>;
}

export function SimpleMap({ 
  locations, 
  onLocationPress, 
  userLocation, 
  selectedLocation,
  showRoute,
  routePath = []
}: SimpleMapProps) {
  
  const [is3D, setIs3D] = useState(false);
  const [showRoadNetwork, setShowRoadNetwork] = useState(false);
  
  // Get road network data
  const roadNodes = roadNetworkService.getAllNodes();
  const roadEdges = roadNetworkService.getAllEdges();
  
  // Convert lat/lng to screen coordinates (simplified)
  const coordsToScreen = (lat: number, lng: number) => {
    // IIT Delhi bounds (approximate)
    const bounds = {
      north: 28.5470,
      south: 28.5430,
      east: 77.1950,
      west: 77.1900,
    };
    
    const x = ((lng - bounds.west) / (bounds.east - bounds.west)) * width;
    const y = ((bounds.north - lat) / (bounds.north - bounds.south)) * (height * 0.7);
    
    return { x: Math.max(20, Math.min(width - 20, x)), y: Math.max(20, Math.min(height * 0.7 - 20, y)) };
  };

  const toggle3D = () => {
    setIs3D(!is3D);
  };

  const toggleRoadNetwork = () => {
    setShowRoadNetwork(!showRoadNetwork);
  };

  return (
    <View style={styles.container}>
      {/* Background Map Image Placeholder */}
      <View style={[styles.mapBackground, is3D && styles.map3D]}>
        <View style={styles.gridOverlay}>
          {/* Grid lines to simulate map */}
          {Array.from({ length: 10 }).map((_, i) => (
            <View key={`h-${i}`} style={[styles.gridLine, { top: (i * height * 0.07) }]} />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <View key={`v-${i}`} style={[styles.gridLineVertical, { left: (i * width * 0.125) }]} />
          ))}
        </View>
        
        {/* Campus Area Indicator */}
        <View style={[styles.campusArea, is3D && styles.campusArea3D]}>
          <Text style={styles.campusLabel}>IIT Delhi Campus</Text>
        </View>
        
        {/* Road Network Visualization */}
        {showRoadNetwork && roadEdges.map((edge, index) => {
          const fromNode = roadNodes.find(n => n.id === edge.from);
          const toNode = roadNodes.find(n => n.id === edge.to);
          
          if (!fromNode || !toNode) return null;
          
          const fromScreen = coordsToScreen(fromNode.coordinates.latitude, fromNode.coordinates.longitude);
          const toScreen = coordsToScreen(toNode.coordinates.latitude, toNode.coordinates.longitude);
          
          const distance = Math.sqrt(
            Math.pow(toScreen.x - fromScreen.x, 2) + Math.pow(toScreen.y - fromScreen.y, 2)
          );
          
          const angle = Math.atan2(toScreen.y - fromScreen.y, toScreen.x - fromScreen.x) * 180 / Math.PI;
          
          return (
            <View
              key={`edge-${index}`}
              style={[
                styles.roadEdge,
                {
                  left: fromScreen.x,
                  top: fromScreen.y,
                  width: distance,
                  transform: [{ rotate: `${angle}deg` }],
                }
              ]}
            />
          );
        })}
        
        {/* Road Nodes */}
        {showRoadNetwork && roadNodes.map((node) => {
          const screenPos = coordsToScreen(node.coordinates.latitude, node.coordinates.longitude);
          
          return (
            <View
              key={`node-${node.id}`}
              style={[
                styles.roadNode,
                {
                  left: screenPos.x - 4,
                  top: screenPos.y - 4,
                },
                node.type === 'junction' && styles.junctionNode,
                node.type === 'building' && styles.buildingNode,
                node.type === 'gate' && styles.gateNode,
              ]}
            />
          );
        })}
        
        {/* Route Path */}
        {showRoute && routePath.length > 1 && routePath.map((point, index) => {
          if (index === routePath.length - 1) return null;
          
          const currentScreen = coordsToScreen(point.latitude, point.longitude);
          const nextScreen = coordsToScreen(routePath[index + 1].latitude, routePath[index + 1].longitude);
          
          const distance = Math.sqrt(
            Math.pow(nextScreen.x - currentScreen.x, 2) + Math.pow(nextScreen.y - currentScreen.y, 2)
          );
          
          const angle = Math.atan2(nextScreen.y - currentScreen.y, nextScreen.x - currentScreen.x) * 180 / Math.PI;
          
          return (
            <View
              key={`route-${index}`}
              style={[
                styles.routeSegment,
                {
                  left: currentScreen.x,
                  top: currentScreen.y,
                  width: distance,
                  transform: [{ rotate: `${angle}deg` }],
                }
              ]}
            />
          );
        })}
        
        {/* Location Markers */}
        {locations.map((location) => {
          const screenPos = coordsToScreen(location.coords.latitude, location.coords.longitude);
          const isSelected = selectedLocation?.id === location.id;
          
          return (
            <TouchableOpacity
              key={location.id}
              style={[
                styles.marker,
                {
                  left: screenPos.x - 15,
                  top: screenPos.y - 30,
                },
                isSelected && styles.selectedMarker,
                is3D && styles.marker3D
              ]}
              onPress={() => onLocationPress?.(location)}
            >
              <View style={[styles.markerPin, isSelected && styles.selectedMarkerPin]}>
                <Ionicons 
                  name="location" 
                  size={16} 
                  color={isSelected ? "white" : "#007AFF"} 
                />
              </View>
              <Text style={[styles.markerLabel, isSelected && styles.selectedMarkerLabel]}>
                {location.name}
              </Text>
            </TouchableOpacity>
          );
        })}
        
        {/* User Location */}
        {userLocation && (
          <View
            style={[
              styles.userMarker,
              {
                left: coordsToScreen(userLocation.latitude, userLocation.longitude).x - 10,
                top: coordsToScreen(userLocation.latitude, userLocation.longitude).y - 10,
              },
              is3D && styles.userMarker3D
            ]}
          >
            <View style={styles.userDot} />
            <View style={styles.userPulse} />
          </View>
        )}
      </View>
      
      {/* Map Controls */}
      <View style={styles.mapControls}>
        <TouchableOpacity 
          style={[styles.controlButton, showRoadNetwork && styles.controlButtonActive]}
          onPress={toggleRoadNetwork}
        >
          <Ionicons name="git-network" size={16} color="white" />
          <Text style={styles.controlText}>Roads</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.controlButton, is3D && styles.controlButtonActive]}
          onPress={toggle3D}
        >
          <Ionicons name="cube" size={16} color="white" />
          <Text style={styles.controlText}>{is3D ? '3D' : '2D'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton}>
          <Ionicons name="layers" size={16} color="white" />
          <Text style={styles.controlText}>Satellite</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  mapBackground: {
    flex: 1,
    backgroundColor: '#2d4a2b', // Satellite-like green
    position: 'relative',
  },
  map3D: {
    transform: [{ perspective: 1000 }, { rotateX: '15deg' }],
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'white',
  },
  gridLineVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'white',
  },
  campusArea: {
    position: 'absolute',
    top: '20%',
    left: '20%',
    right: '20%',
    bottom: '30%',
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(0, 122, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  campusArea3D: {
    transform: [{ rotateX: '-15deg' }],
  },
  campusLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  // Road Network Styles
  roadEdge: {
    position: 'absolute',
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    transformOrigin: '0 50%',
    zIndex: 1,
  },
  roadNode: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 2,
  },
  junctionNode: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  buildingNode: {
    backgroundColor: 'rgba(0, 122, 255, 0.8)',
  },
  gateNode: {
    backgroundColor: 'rgba(255, 149, 0, 0.8)',
  },
  
  // Route Styles
  routeSegment: {
    position: 'absolute',
    height: 4,
    backgroundColor: '#007AFF',
    transformOrigin: '0 50%',
    zIndex: 3,
    borderRadius: 2,
  },
  
  marker: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 10,
  },
  marker3D: {
    transform: [{ rotateX: '-15deg' }],
  },
  markerPin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  selectedMarker: {
    zIndex: 20,
  },
  selectedMarkerPin: {
    backgroundColor: '#007AFF',
    transform: [{ scale: 1.2 }],
  },
  markerLabel: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    textAlign: 'center',
    minWidth: 60,
  },
  selectedMarkerLabel: {
    backgroundColor: '#007AFF',
    color: 'white',
  },
  userMarker: {
    position: 'absolute',
    width: 20,
    height: 20,
    zIndex: 15,
  },
  userMarker3D: {
    transform: [{ rotateX: '-15deg' }],
  },
  userDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
    position: 'absolute',
    top: 4,
    left: 4,
    borderWidth: 2,
    borderColor: 'white',
  },
  userPulse: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 122, 255, 0.3)',
    position: 'absolute',
  },
  
  mapControls: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'column',
    gap: 8,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  controlButtonActive: {
    backgroundColor: 'rgba(0, 122, 255, 0.8)',
  },
  controlText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
});
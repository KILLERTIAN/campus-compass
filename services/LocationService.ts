import * as Location from 'expo-location';
import { Location as LocationType } from '../types';

/**
 * Location service for handling GPS and indoor positioning
 */
export class LocationService {
  private static instance: LocationService;
  private currentLocation: LocationType | null = null;
  private watchSubscription: Location.LocationSubscription | null = null;
  private locationCallbacks: ((location: LocationType) => void)[] = [];

  private constructor() {}

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  /**
   * Request location permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        console.warn('Foreground location permission not granted');
        return false;
      }

      // For navigation, we also need background location
      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      
      if (backgroundStatus !== 'granted') {
        console.warn('Background location permission not granted');
        // Still return true as foreground is sufficient for basic functionality
      }

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  /**
   * Get current location
   */
  async getCurrentLocation(): Promise<LocationType | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: 1000,
        distanceInterval: 1,
      });

      const currentLoc: LocationType = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      this.currentLocation = currentLoc;
      this.notifyLocationCallbacks(currentLoc);

      return currentLoc;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  /**
   * Start watching location changes
   */
  async startLocationTracking(): Promise<boolean> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return false;
      }

      if (this.watchSubscription) {
        this.stopLocationTracking();
      }

      this.watchSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 2000, // Update every 2 seconds
          distanceInterval: 2, // Update every 2 meters
        },
        (location) => {
          const currentLoc: LocationType = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          this.currentLocation = currentLoc;
          this.notifyLocationCallbacks(currentLoc);
        }
      );

      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  }

  /**
   * Stop watching location changes
   */
  stopLocationTracking(): void {
    if (this.watchSubscription) {
      this.watchSubscription.remove();
      this.watchSubscription = null;
    }
  }

  /**
   * Subscribe to location updates
   */
  onLocationUpdate(callback: (location: LocationType) => void): () => void {
    this.locationCallbacks.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.locationCallbacks.indexOf(callback);
      if (index > -1) {
        this.locationCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Get cached current location
   */
  getCachedLocation(): LocationType | null {
    return this.currentLocation;
  }

  /**
   * Calculate distance between two points (in meters)
   */
  calculateDistance(point1: LocationType, point2: LocationType): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (point1.latitude * Math.PI) / 180;
    const φ2 = (point2.latitude * Math.PI) / 180;
    const Δφ = ((point2.latitude - point1.latitude) * Math.PI) / 180;
    const Δλ = ((point2.longitude - point1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Calculate bearing between two points (in degrees)
   */
  calculateBearing(point1: LocationType, point2: LocationType): number {
    const φ1 = (point1.latitude * Math.PI) / 180;
    const φ2 = (point2.latitude * Math.PI) / 180;
    const Δλ = ((point2.longitude - point1.longitude) * Math.PI) / 180;

    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

    const θ = Math.atan2(y, x);
    return ((θ * 180) / Math.PI + 360) % 360;
  }

  /**
   * Check if location is within IIT Delhi campus bounds
   */
  isWithinCampus(location: LocationType): boolean {
    // IIT Delhi campus approximate bounds
    const campusBounds = {
      north: 28.5470,
      south: 28.5430,
      east: 77.1950,
      west: 77.1900,
    };

    return (
      location.latitude >= campusBounds.south &&
      location.latitude <= campusBounds.north &&
      location.longitude >= campusBounds.west &&
      location.longitude <= campusBounds.east
    );
  }

  /**
   * Get nearest campus location
   */
  getNearestCampusLocation(userLocation: LocationType, campusLocations: Array<{ coords: LocationType; name: string }>): { location: any; distance: number } | null {
    if (campusLocations.length === 0) return null;

    let nearest = campusLocations[0];
    let minDistance = this.calculateDistance(userLocation, nearest.coords);

    for (let i = 1; i < campusLocations.length; i++) {
      const distance = this.calculateDistance(userLocation, campusLocations[i].coords);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = campusLocations[i];
      }
    }

    return { location: nearest, distance: minDistance };
  }

  private notifyLocationCallbacks(location: LocationType): void {
    this.locationCallbacks.forEach(callback => {
      try {
        callback(location);
      } catch (error) {
        console.error('Error in location callback:', error);
      }
    });
  }
}

export const locationService = LocationService.getInstance();
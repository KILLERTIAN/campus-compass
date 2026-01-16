import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Keyboard,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { CAMPUS_DATA } from '../../constants/CampusData';
import { Colors } from '../../constants/Colors';
import { locationService } from '../../services/LocationService';
import { roadNetworkService } from '../../services/RoadNetworkService';
import { voiceService } from '../../services/VoiceService';

const { width } = Dimensions.get('window');

type ScreenState = 'EXPLORE' | 'DIRECTIONS' | 'NAVIGATING';

const IIT_DELHI_GATE = { latitude: 28.54583, longitude: 77.19657 };



export default function NavigationScreen() {
  const colors = Colors.light;
  const { destination } = useLocalSearchParams();

  const [screenState, setScreenState] = useState<ScreenState>('EXPLORE');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof CAMPUS_DATA>([]);
  const [selectedPlace, setSelectedPlace] = useState<typeof CAMPUS_DATA[0] | null>(null);
  const [transitMode, setTransitMode] = useState<'walk' | 'car'>('walk');

  const [userLocation, setUserLocation] = useState(IIT_DELHI_GATE);
  const [camera, setCamera] = useState({ coordinates: IIT_DELHI_GATE, zoom: 17, pitch: 45 });
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    if (destination) {
      const place = CAMPUS_DATA.find(p => p.name.toLowerCase().includes((destination as string).toLowerCase()));
      if (place) handleSelectPlace(place);
    }
  }, [destination]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.length > 0) {
      const filtered = CAMPUS_DATA.filter(p =>
        p.name.toLowerCase().includes(text.toLowerCase()) ||
        (p as any).type.toLowerCase().includes(text.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectPlace = (place: typeof CAMPUS_DATA[0]) => {
    Keyboard.dismiss();
    setSelectedPlace(place);
    setSearchQuery(place.name);
    setSearchResults([]);
    setScreenState('DIRECTIONS');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Calculate route using Dijkstra's algorithm
    calculateRoute(place);

    setCamera({
      coordinates: {
        latitude: (userLocation.latitude + place.coords.latitude) / 2,
        longitude: (userLocation.longitude + place.coords.longitude) / 2,
      },
      zoom: 16,
      pitch: 45,
    });
  };

  // Navigation State
  const [routePath, setRoutePath] = useState<Array<{ latitude: number; longitude: number }>>([]);
  const [routeInstructions, setRouteInstructions] = useState<string[]>([]);

  const calculateRoute = async (destination: typeof CAMPUS_DATA[0]) => {
    if (!userLocation) return;

    try {
      // Find nearest road nodes
      const startNode = roadNetworkService.findNearestNode(userLocation);
      const endNode = roadNetworkService.findNearestNode(destination.coords);

      if (!startNode || !endNode) {
        console.warn('Could not find road nodes for route calculation');
        return;
      }

      // Calculate shortest path using Dijkstra's algorithm
      const pathResult = roadNetworkService.findShortestPath(
        startNode.id,
        endNode.id,
        false // accessibleOnly - can be made configurable
      );

      if (pathResult) {
        // Convert road nodes to coordinates for visualization
        const coordinates = [
          userLocation,
          ...pathResult.nodes.map((node: any) => node.coordinates),
          destination.coords
        ];

        setRoutePath(coordinates);
        setRouteInstructions(pathResult.instructions);

        console.log('Route calculated:', {
          distance: pathResult.totalDistance,
          time: pathResult.estimatedTime,
          instructions: pathResult.instructions
        });
      } else {
        console.warn('No route found');
        // Fallback to direct path
        setRoutePath([userLocation, destination.coords]);
        setRouteInstructions(['Head directly to ' + destination.name]);
      }
    } catch (error) {
      console.error('Error calculating route:', error);
      // Fallback to direct path
      setRoutePath([userLocation, destination.coords]);
      setRouteInstructions(['Head directly to ' + destination.name]);
    }
  };

  const startNavigation = () => {
    if (!selectedPlace) return;
    setScreenState('NAVIGATING');
    setUserLocation(IIT_DELHI_GATE);

    if (voiceEnabled) {
      voiceService.speak(`Ready.Navigation starting to ${selectedPlace.name}.`);
    }

    let wpIndex = 0;
    let step = 0;
    const stepsInSegment = 12;

    const interval = setInterval(() => {
      if (wpIndex >= routePath.length - 1 || screenState !== 'NAVIGATING') {
        clearInterval(interval);
        if (wpIndex >= routePath.length - 1) {
          if (voiceEnabled) {
            voiceService.speak(`You have arrived.`);
          }
          Alert.alert("Arrival", `You have reached ${selectedPlace.name} `);
          setScreenState('EXPLORE');
        }
        return;
      }

      step++;
      const start = routePath[wpIndex];
      const end = routePath[wpIndex + 1];
      const lat = start.latitude + (end.latitude - start.latitude) * (step / stepsInSegment);
      const lng = start.longitude + (end.longitude - start.longitude) * (step / stepsInSegment);

      const pos = { latitude: lat, longitude: lng };
      setUserLocation(pos);
      setCamera(prev => ({ ...prev, coordinates: pos, zoom: 18.5, pitch: 45 }));

      if (step >= stepsInSegment) {
        wpIndex++;
        step = 0;
      }
    }, 600);
  };

  const cancelSelection = () => {
    setScreenState('EXPLORE');
    setSelectedPlace(null);
    setSearchQuery('');
    setCamera({ coordinates: IIT_DELHI_GATE, zoom: 17, pitch: 45 });
    setUserLocation(IIT_DELHI_GATE);
  };

  const s = (() => {
    if (!selectedPlace) return { time: '0', dist: '0', eta: '--' };
    const dist = locationService.calculateDistance(userLocation, selectedPlace.coords);
    const time = Math.ceil(dist / 1.1 / 60);
    const eta = new Date(Date.now() + time * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return { time: `${time} `, dist: `${Math.round(dist)} m`, eta };
  })();

  return (
    <View style={[styles.container, { backgroundColor: colors.systemBackground }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mapContainer}>
        {Platform.OS === 'ios' ? (
          <AppleMaps.View
            style={styles.map}
            cameraPosition={camera as any}
            properties={{
              isMyLocationEnabled: true,
              mapType: 'HYBRID' as any,
              isPitchEnabled: true,
              isRotateEnabled: true,
              showsBuildings: true
            } as any}
            polylines={screenState !== 'EXPLORE' && routePath.length > 0 ? [{ id: 'route-line', coordinates: routePath, color: colors.primary, width: 6 }] : []}
          />
        ) : (
          <GoogleMaps.View
            style={styles.map}
            cameraPosition={camera as any}
            properties={{
              isMyLocationEnabled: true,
              mapType: 'HYBRID' as any,
              isPitchEnabled: true,
              isRotateEnabled: true,
            } as any}
            polylines={screenState !== 'EXPLORE' && routePath.length > 0 ? [{ id: 'route-line', coordinates: routePath, color: colors.primary, width: 6 }] : []}
          />
        )}

        {screenState === 'NAVIGATING' && (
          <View style={styles.navHUD}>
            <BlurView intensity={90} tint="light" style={styles.hudCard}>
              <View style={styles.hudTop}>
                <Ionicons name="arrow-up-outline" size={32} color={colors.primary} style={{ transform: [{ rotate: '45deg' }] }} />
                <View><Text style={[styles.hudDist, { color: colors.label }]}>Calculated Path</Text><Text style={[styles.hudAction, { color: colors.secondaryLabel }]}>Following best route</Text></View>
              </View>
              <TouchableOpacity
                style={[styles.hudVoice, { backgroundColor: voiceEnabled ? colors.primary + '20' : colors.systemGray6 }]}
                onPress={() => setVoiceEnabled(!voiceEnabled)}
              >
                <Ionicons name={voiceEnabled ? "volume-high" : "volume-mute"} size={22} color={voiceEnabled ? colors.primary : colors.systemGray} />
              </TouchableOpacity>
              <View style={[styles.hudSep, { backgroundColor: colors.separator }]} />
              <Text style={[styles.hudNext, { color: colors.secondaryLabel }]}>En route: {selectedPlace?.name}</Text>
            </BlurView>
          </View>
        )}
      </View>

      <View style={[styles.bottomUI, { paddingBottom: 110 }]}>
        {screenState === 'EXPLORE' && (
          <View style={styles.sheet}>
            {searchResults.length > 0 && (
              <BlurView intensity={95} tint="light" style={styles.results}>
                {searchResults.map(p => (
                  <TouchableOpacity key={p.id} style={styles.resItem} onPress={() => handleSelectPlace(p)}>
                    <View style={[styles.resIcon, { backgroundColor: colors.primary + '15' }]}><Ionicons name="location" size={18} color={colors.primary} /></View>
                    <View><Text style={[styles.resTitle, { color: colors.label }]}>{p.name}</Text><Text style={[styles.resType, { color: colors.secondaryLabel }]}>{p.description}</Text></View>
                  </TouchableOpacity>
                ))}
              </BlurView>
            )}
            <BlurView intensity={95} tint="light" style={styles.searchBar}>
              <View style={[styles.handle, { backgroundColor: colors.systemGray4 }]} />
              <View style={styles.searchRow}>
                <View style={[styles.searchBox, { backgroundColor: colors.systemGray6 }]}>
                  <Ionicons name="search" size={20} color={colors.systemGray} />
                  <TextInput style={[styles.input, { color: colors.label }]} placeholder="Search buildings or depts" placeholderTextColor={colors.systemGray} value={searchQuery} onChangeText={handleSearch} />
                  <Ionicons name="mic" size={20} color={colors.primary} />
                </View>
              </View>
              <View style={styles.scRow}>
                <TouchableOpacity onPress={() => handleSelectPlace(CAMPUS_DATA[2])} style={styles.sc}><View style={[styles.scI, { backgroundColor: colors.systemBlue }]}><Ionicons name="business" size={24} color="white" /></View><Text style={[styles.scL, { color: colors.label }]}>Admin</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => handleSelectPlace(CAMPUS_DATA[3])} style={styles.sc}><View style={[styles.scI, { backgroundColor: colors.systemOrange }]}><Ionicons name="library" size={24} color="white" /></View><Text style={[styles.scL, { color: colors.label }]}>Library</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => handleSelectPlace(CAMPUS_DATA[4])} style={styles.sc}><View style={[styles.scI, { backgroundColor: colors.systemGreen }]}><Ionicons name="school" size={24} color="white" /></View><Text style={[styles.scL, { color: colors.label }]}>LHC</Text></TouchableOpacity>
                <TouchableOpacity style={styles.sc}><View style={[styles.scIG, { backgroundColor: colors.systemGray6 }]}><Ionicons name="add" size={24} color={colors.primary} /></View><Text style={[styles.scL, { color: colors.label }]}>More</Text></TouchableOpacity>
              </View>
            </BlurView>
          </View>
        )}

        {screenState === 'DIRECTIONS' && (
          <BlurView intensity={95} tint="light" style={styles.dirSheet}>
            <View style={[styles.handle, { backgroundColor: colors.systemGray4 }]} />
            <View style={styles.dirHeader}><Text style={[styles.dirTitle, { color: colors.label }]}>Navigate to {selectedPlace?.name}</Text><TouchableOpacity onPress={cancelSelection} style={[styles.close, { backgroundColor: colors.systemGray6 }]}><Ionicons name="close" size={22} color={colors.label} /></TouchableOpacity></View>
            <View style={[styles.transit, { backgroundColor: colors.systemGray6 }]}>
              <TouchableOpacity onPress={() => setTransitMode('walk')} style={[styles.tBtn, transitMode === 'walk' && styles.tOn]}><Ionicons name="walk" size={20} color={transitMode === 'walk' ? 'white' : colors.systemGray} /></TouchableOpacity>
              <TouchableOpacity onPress={() => setTransitMode('car')} style={[styles.tBtn, transitMode === 'car' && styles.tOn]}><Ionicons name="car" size={20} color={transitMode === 'car' ? 'white' : colors.systemGray} /></TouchableOpacity>
            </View>
            <View style={[styles.locCard, { backgroundColor: colors.systemGray6 }]}>
              <View style={styles.row}><Ionicons name="navigate" size={16} color={colors.systemBlue} /><Text style={[styles.locT, { color: colors.label }]}>Main Entry Gate (IIT Delhi)</Text></View>
              <View style={[styles.sep, { backgroundColor: colors.separator }]} />
              <View style={styles.row}><Ionicons name="location" size={16} color={colors.systemPurple} /><Text style={[styles.locT, { color: colors.label }]}>{selectedPlace?.name} • Building</Text></View>
            </View>
            <View style={styles.footer}>
              <View><Text style={[styles.time, { color: colors.label }]}>{s.time} min</Text><Text style={[styles.sub, { color: colors.secondaryLabel }]}>{s.eta} • {s.dist}</Text></View>
              <TouchableOpacity style={[styles.go, { backgroundColor: colors.systemGreen }]} onPress={startNavigation}><Text style={styles.goT}>GO</Text></TouchableOpacity>
            </View>
          </BlurView>
        )}

        {screenState === 'NAVIGATING' && (
          <BlurView intensity={95} tint="light" style={styles.navBar}>
            <View style={styles.navStats}>
              <View style={styles.navS}><Text style={[styles.navV, { color: colors.label }]}>{s.eta}</Text><Text style={[styles.navL, { color: colors.secondaryLabel }]}>arrival</Text></View>
              <View style={styles.navS}><Text style={[styles.navV, { color: colors.label }]}>{s.time}</Text><Text style={[styles.navL, { color: colors.secondaryLabel }]}>min</Text></View>
              <View style={styles.navS}><Text style={[styles.navV, { color: colors.label }]}>{s.dist.replace('m', '')}</Text><Text style={[styles.navL, { color: colors.secondaryLabel }]}>meters</Text></View>
            </View>
            <TouchableOpacity style={[styles.end, { backgroundColor: colors.systemRed }]} onPress={cancelSelection}><Ionicons name="close" size={22} color="white" /></TouchableOpacity>
          </BlurView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapContainer: { flex: 1 },
  map: { ...StyleSheet.absoluteFillObject },
  navHUD: { position: 'absolute', top: 60, left: 16, right: 16 },
  hudCard: { borderRadius: 24, padding: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 },
  hudTop: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  hudVoice: { position: 'absolute', top: 20, right: 20, width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hudDist: { fontSize: 26, fontWeight: '800' },
  hudAction: { fontSize: 17, fontWeight: '500' },
  hudSep: { height: 1, marginVertical: 15, opacity: 0.3 },
  hudNext: { fontSize: 15, fontWeight: '600' },

  bottomUI: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 16 },
  sheet: { gap: 10 },
  results: { borderRadius: 24, overflow: 'hidden', padding: 10, maxHeight: 220, shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.05, shadowRadius: 15 },
  resItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 0.5, borderBottomColor: '#F2F2F7' },
  resIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  resTitle: { fontWeight: '700', fontSize: 17 },
  resType: { fontSize: 13, fontWeight: '500' },

  searchBar: { borderRadius: 28, padding: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.05, shadowRadius: 20 },
  handle: { width: 36, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 15 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 15, marginBottom: 20 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 15, height: 54 },
  input: { flex: 1, fontSize: 17, marginLeft: 10 },
  scRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sc: { alignItems: 'center', gap: 8 },
  scI: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  scIG: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  scL: { fontSize: 13, fontWeight: '600' },

  dirSheet: { borderRadius: 28, padding: 22, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.05, shadowRadius: 20 },
  dirHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  dirTitle: { fontSize: 24, fontWeight: '800' },
  close: { borderRadius: 20, padding: 6 },
  transit: { flexDirection: 'row', borderRadius: 14, padding: 4, marginBottom: 20 },
  tBtn: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  tOn: { backgroundColor: '#7C3AED' },
  locCard: { borderRadius: 18, padding: 18, gap: 12, marginBottom: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  locT: { fontSize: 16, fontWeight: '700' },
  sep: { height: 1, marginLeft: 30, opacity: 0.5 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { fontSize: 28, fontWeight: '800' },
  sub: { fontSize: 15, fontWeight: '500' },
  go: { width: 80, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 },
  goT: { color: 'white', fontWeight: '900', fontSize: 20 },

  navBar: { height: 80, borderRadius: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, justifyContent: 'space-between', overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: -5 }, shadowOpacity: 0.05, shadowRadius: 15 },
  navStats: { flexDirection: 'row', gap: 40 },
  navS: { alignItems: 'center' },
  navV: { fontSize: 22, fontWeight: '800' },
  navL: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  end: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }
});
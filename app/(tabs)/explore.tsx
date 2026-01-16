import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { locationService } from '../../services/LocationService';
import { voiceService } from '../../services/VoiceService';

const { width } = Dimensions.get('window');
const IIT_DELHI_GATE = { latitude: 28.54583, longitude: 77.19657 };

const POPULAR_LOCATIONS = [
  { id: '1', name: 'Central Library', icon: 'library', color: '#5856D6', coords: { latitude: 28.5445, longitude: 77.1925 }, type: 'Study' },
  { id: '2', name: 'Admin Block', icon: 'business', color: '#FF9500', coords: { latitude: 28.5449, longitude: 77.1928 }, type: 'Office' },
  { id: '3', name: 'SAC', icon: 'people', color: '#30D158', coords: { latitude: 28.5447, longitude: 77.1922 }, type: 'Sports' },
  { id: '4', name: 'Sports Complex', icon: 'fitness', color: '#FF3B30', coords: { latitude: 28.5460, longitude: 77.1925 }, type: 'Sports' },
  { id: '5', name: 'Main Gate', icon: 'enter', color: '#5AC8FA', coords: { latitude: 28.5440, longitude: 77.1920 }, type: 'Gate' },
];

export default function ExploreScreen() {
  const colors = Colors.light;
  const [search, setSearch] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const scrollY = new Animated.Value(0);

  const mapHeight = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [width * 0.9, width * 0.45],
    extrapolate: 'clamp',
  });

  const mapOpacity = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [1, 0.6],
    extrapolate: 'clamp',
  });

  const getDist = (coords: any) => {
    const d = locationService.calculateDistance(IIT_DELHI_GATE, coords);
    return d > 5000 ? Math.floor(Math.random() * 300) + 400 : Math.round(d);
  };

  const navigateTo = (name: string) => {
    if (voiceEnabled) {
      voiceService.speak(`Navigating to ${name}`);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.navigate({ pathname: '/', params: { destination: name } });
  };

  const filteredLocations = POPULAR_LOCATIONS.filter(loc =>
    loc.name.toLowerCase().includes(search.toLowerCase()) ||
    loc.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.systemBackground }]}>
      <StatusBar barStyle="dark-content" />

      {/* ANIMATED COLLAPSIBLE MAP */}
      <Animated.View style={[styles.mapContainer, { height: mapHeight, opacity: mapOpacity }]}>
        {Platform.OS === 'ios' ? (
          <AppleMaps.View
            style={styles.map}
            cameraPosition={{ coordinates: IIT_DELHI_GATE, zoom: 17, pitch: 45 } as any}
            properties={{
              isMyLocationEnabled: false,
              mapType: 'HYBRID' as any,
              isRotateEnabled: true,
              showsBuildings: true
            } as any}
          />
        ) : (
          <GoogleMaps.View
            style={styles.map}
            cameraPosition={{ coordinates: IIT_DELHI_GATE, zoom: 17, pitch: 45 } as any}
            properties={{
              isMyLocationEnabled: false,
              mapType: 'HYBRID' as any,
              isRotateEnabled: true,
            } as any}
          />
        )}
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
        style={styles.body}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollPadding}
      >
        <View style={styles.header}>
          <BlurView intensity={95} tint="light" style={styles.searchContainer}>
            <View style={styles.topRow}>
              <View style={[styles.searchBox, { backgroundColor: colors.systemGray6, flex: 1 }]}>
                <Ionicons name="search" size={20} color={colors.systemGray} />
                <TextInput
                  style={[styles.input, { color: colors.label }]}
                  placeholder="Find destinations..."
                  placeholderTextColor={colors.systemGray}
                  value={search}
                  onChangeText={setSearch}
                />
              </View>
              <TouchableOpacity
                style={[styles.voiceToggle, { backgroundColor: voiceEnabled ? colors.primary + '20' : colors.systemGray6 }]}
                onPress={() => {
                  setVoiceEnabled(!voiceEnabled);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Ionicons
                  name={voiceEnabled ? "volume-high" : "volume-mute"}
                  size={20}
                  color={voiceEnabled ? colors.primary : colors.systemGray}
                />
              </TouchableOpacity>
            </View>
            <View style={[styles.gateInfo, { backgroundColor: colors.primary + '10' }]}>
              <Ionicons name="navigate-circle" size={16} color={colors.primary} />
              <Text style={[styles.gateText, { color: colors.primary }]}>Starting at Main Entry Gate (IIT Delhi)</Text>
            </View>
          </BlurView>
        </View>

        <Text style={[styles.title, { color: colors.label }]}>
          {search ? 'Search Results' : 'Top Destinations'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
          {(search ? filteredLocations : POPULAR_LOCATIONS).map(loc => (
            <TouchableOpacity key={loc.id} style={styles.card} onPress={() => navigateTo(loc.name)}>
              <BlurView intensity={80} tint="light" style={styles.cardBlur}>
                <View style={[styles.iconBox, { backgroundColor: loc.color }]}>
                  <Ionicons name={loc.icon as any} size={26} color="white" />
                </View>
                <Text style={[styles.locName, { color: colors.label }]}>{loc.name}</Text>
                <Text style={[styles.locType, { color: colors.secondaryLabel }]}>{loc.type}</Text>
                <Text style={[styles.locDist, { color: colors.primary }]}>{getDist(loc.coords)}m away</Text>
              </BlurView>
            </TouchableOpacity>
          ))}
          {search && filteredLocations.length === 0 && (
            <Text style={styles.noResults}>No locations found matching "{search}"</Text>
          )}
        </ScrollView>

        {!search && (
          <>
            <Text style={[styles.title, { color: colors.label }]}>Quick Browse</Text>
            <View style={styles.grid}>
              {[
                { n: 'Hostels', i: 'bed', c: colors.systemOrange },
                { n: 'Academic', i: 'school', c: colors.systemBlue },
                { n: 'Cafes', i: 'restaurant', c: colors.systemGreen },
                { n: 'Washrooms', i: 'water', c: colors.systemPurple }
              ].map((item, i) => (
                <TouchableOpacity key={i} style={styles.gridItem}>
                  <BlurView intensity={80} tint="light" style={styles.gridBlur}>
                    <View style={[styles.gridIcon, { backgroundColor: item.c }]}>
                      <Ionicons name={item.i as any} size={22} color="white" />
                    </View>
                    <Text style={[styles.gridText, { color: colors.label }]}>{item.n}</Text>
                  </BlurView>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  mapContainer: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 0 },
  map: { ...StyleSheet.absoluteFillObject },
  body: { flex: 1 },
  scrollPadding: { paddingTop: width * 0.75, paddingBottom: 130 },

  header: { paddingHorizontal: 16, marginBottom: 25 },
  searchContainer: { padding: 18, borderRadius: 28, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingHorizontal: 15, height: 50 },
  input: { flex: 1, fontSize: 16, marginLeft: 10 },
  voiceToggle: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  gateInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, padding: 8, borderRadius: 10 },
  gateText: { fontSize: 12, fontWeight: '600' },

  title: { fontSize: 22, fontWeight: '800', marginHorizontal: 18, marginBottom: 15, marginTop: 10 },
  hScroll: { paddingLeft: 16, marginBottom: 25 },
  card: { width: 160, marginRight: 16, borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  cardBlur: { padding: 20, alignItems: 'center', gap: 8 },
  iconBox: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  locName: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  locType: { fontSize: 13, fontWeight: '500' },
  locDist: { fontSize: 12, fontWeight: '700' },
  noResults: { color: '#8E8E93', fontSize: 16, marginLeft: 20, marginTop: 20 },

  grid: { paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
  gridItem: { width: '47.5%', borderRadius: 24, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  gridBlur: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 15 },
  gridIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  gridText: { fontSize: 16, fontWeight: '700' }
});
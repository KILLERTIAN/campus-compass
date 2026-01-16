import { BlurView } from 'expo-blur';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { Theme } from '../../constants/Theme';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { FloorLevel } from '../../types';

interface FloorSelectorProps {
  floors: FloorLevel[];
  selectedFloor: FloorLevel;
  onFloorSelect: (floor: FloorLevel) => void;
  style?: ViewStyle;
}

export function FloorSelector({
  floors,
  selectedFloor,
  onFloorSelect,
  style,
}: FloorSelectorProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <BlurView
      intensity={80}
      tint={colorScheme === 'dark' ? 'dark' : 'light'}
      style={[styles.container, style]}
    >
      <View style={styles.selector}>
        {floors.map((floor) => {
          const isSelected = selectedFloor === floor;
          return (
            <TouchableOpacity
              key={floor}
              style={[
                styles.floorButton,
                isSelected && { backgroundColor: colors.primary },
              ]}
              onPress={() => onFloorSelect(floor)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.floorText,
                  {
                    color: isSelected ? '#FFFFFF' : colors.label,
                  },
                ]}
              >
                {floor}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 30, // More rounded for iOS look
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    ...Theme.shadows.md,
  },
  selector: {
    padding: 4,
    gap: 4,
  },
  floorButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  floorText: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Text' : 'sans-serif',
  },
});
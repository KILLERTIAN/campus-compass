import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ViewStyle
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { Theme } from '../../constants/Theme';
import { useColorScheme } from '../../hooks/use-color-scheme';

interface SearchBarProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: (text: string) => void;
  onVoicePress?: () => void;
  style?: ViewStyle;
  showVoiceButton?: boolean;
  isListening?: boolean;
}

export function SearchBar({
  placeholder = 'Search rooms, buildings...',
  value,
  onChangeText,
  onSubmit,
  onVoicePress,
  style,
  showVoiceButton = true,
  isListening = false,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState('');
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const currentValue = value !== undefined ? value : internalValue;

  const handleChangeText = (text: string) => {
    if (value === undefined) {
      setInternalValue(text);
    }
    onChangeText?.(text);
  };

  const handleSubmit = () => {
    onSubmit?.(currentValue);
  };

  const containerStyles = [
    styles.container,
    {
      borderColor: colors.separator + '40', // Semi-transparent border
    },
    style,
  ];

  return (
    <BlurView
      intensity={80}
      tint={colorScheme === 'dark' ? 'dark' : 'light'}
      style={containerStyles}
    >
      <Ionicons
        name="search"
        size={20}
        color={colors.systemGray}
        style={styles.searchIcon}
      />

      <TextInput
        style={[
          styles.input,
          {
            color: colors.label,
            ...Theme.typography.body,
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.systemGray}
        value={currentValue}
        onChangeText={handleChangeText}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />

      {showVoiceButton && (
        <TouchableOpacity
          style={[
            styles.voiceButton,
            { backgroundColor: isListening ? colors.primary : colors.systemGray6 },
          ]}
          onPress={onVoicePress}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isListening ? "mic" : "mic-outline"}
            size={20}
            color={isListening ? '#FFFFFF' : colors.primary}
          />
        </TouchableOpacity>
      )}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54, // Slightly taller for premium feel
    borderRadius: 27, // Fully rounded
    paddingHorizontal: Theme.spacing.md,
    borderWidth: 1,
    overflow: 'hidden',
    ...Theme.shadows.sm,
  },
  searchIcon: {
    marginRight: Theme.spacing.xs,
  },
  input: {
    flex: 1,
    height: '100%',
    fontWeight: '500',
  },
  voiceButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
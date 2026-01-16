import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { Theme } from '../../constants/Theme';
import { useColorScheme } from '../../hooks/use-color-scheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'destructive';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const buttonStyles = [
    styles.button,
    styles[size],
    styles[variant],
    {
      backgroundColor: getBackgroundColor(variant, colors, disabled),
      borderColor: getBorderColor(variant, colors, disabled),
    },
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${size}Text`],
    {
      color: getTextColor(variant, colors, disabled),
    },
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={getTextColor(variant, colors, disabled)}
        />
      ) : (
        <>
          {icon}
          <Text style={textStyles}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

function getBackgroundColor(variant: string, colors: any, disabled: boolean) {
  if (disabled) return colors.systemGray5;
  
  switch (variant) {
    case 'primary':
      return colors.primary;
    case 'secondary':
      return colors.secondarySystemBackground;
    case 'tertiary':
      return 'transparent';
    case 'destructive':
      return colors.danger;
    default:
      return colors.primary;
  }
}

function getBorderColor(variant: string, colors: any, disabled: boolean) {
  if (disabled) return colors.systemGray4;
  
  switch (variant) {
    case 'secondary':
      return colors.separator;
    case 'tertiary':
      return colors.primary;
    default:
      return 'transparent';
  }
}

function getTextColor(variant: string, colors: any, disabled: boolean) {
  if (disabled) return colors.systemGray;
  
  switch (variant) {
    case 'primary':
      return '#FFFFFF';
    case 'secondary':
      return colors.primary;
    case 'tertiary':
      return colors.primary;
    case 'destructive':
      return '#FFFFFF';
    default:
      return '#FFFFFF';
  }
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    gap: Theme.spacing.sm,
  },
  
  // Sizes
  small: {
    height: Theme.components.smallButton.height,
    paddingHorizontal: Theme.components.smallButton.paddingHorizontal,
    borderRadius: Theme.components.smallButton.borderRadius,
  },
  medium: {
    height: Theme.components.button.height,
    paddingHorizontal: Theme.components.button.paddingHorizontal,
    borderRadius: Theme.components.button.borderRadius,
  },
  large: {
    height: 56,
    paddingHorizontal: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.lg,
  },
  
  // Variants
  primary: {},
  secondary: {},
  tertiary: {},
  destructive: {},
  
  disabled: {
    opacity: Theme.opacity.disabled,
  },
  
  // Text styles
  text: {
    ...Theme.typography.body,
    fontWeight: '600',
  },
  smallText: {
    ...Theme.typography.footnote,
    fontWeight: '600',
  },
  mediumText: {
    ...Theme.typography.body,
    fontWeight: '600',
  },
  largeText: {
    ...Theme.typography.headline,
    fontWeight: '600',
  },
});
import { BlurView } from 'expo-blur';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../../constants/Colors';
import { Theme } from '../../constants/Theme';
import { useColorScheme } from '../../hooks/use-color-scheme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'glass' | 'elevated';
  padding?: keyof typeof Theme.spacing;
}

export function Card({
  children,
  style,
  variant = 'default',
  padding = 'md'
}: CardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  if (variant === 'glass') {
    return (
      <BlurView
        intensity={20}
        tint={colorScheme ?? 'light'}
        style={[
          styles.card,
          styles.glass,
          { paddingHorizontal: Theme.spacing[padding], paddingVertical: Theme.spacing[padding] },
          style,
        ]}
      >
        {children}
      </BlurView>
    );
  }

  const cardStyles = [
    styles.card,
    {
      backgroundColor: colors.secondarySystemBackground,
      paddingHorizontal: Theme.spacing[padding],
      paddingVertical: Theme.spacing[padding],
    },
    variant === 'elevated' && Theme.shadows.lg,
    style,
  ];

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Theme.components.card.borderRadius,
    overflow: 'hidden',
  },
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.1)',
    ...Theme.shadows.md,
  },
});
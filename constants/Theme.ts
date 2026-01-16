/**
 * iOS-first design system for Smartpath with Purple Theme
 * Typography, spacing, and layout constants
 */

export const Theme = {
  // Typography (iOS Dynamic Type inspired)
  typography: {
    largeTitle: {
      fontSize: 34,
      lineHeight: 41,
      fontWeight: '700' as const,
      letterSpacing: 0.37,
    },
    title1: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700' as const,
      letterSpacing: 0.36,
    },
    title2: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '700' as const,
      letterSpacing: 0.35,
    },
    title3: {
      fontSize: 20,
      lineHeight: 25,
      fontWeight: '600' as const,
      letterSpacing: 0.38,
    },
    headline: {
      fontSize: 17,
      lineHeight: 22,
      fontWeight: '600' as const,
      letterSpacing: -0.41,
    },
    body: {
      fontSize: 17,
      lineHeight: 22,
      fontWeight: '400' as const,
      letterSpacing: -0.41,
    },
    callout: {
      fontSize: 16,
      lineHeight: 21,
      fontWeight: '400' as const,
      letterSpacing: -0.32,
    },
    subheadline: {
      fontSize: 15,
      lineHeight: 20,
      fontWeight: '400' as const,
      letterSpacing: -0.24,
    },
    footnote: {
      fontSize: 13,
      lineHeight: 18,
      fontWeight: '400' as const,
      letterSpacing: -0.08,
    },
    caption1: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '400' as const,
      letterSpacing: 0,
    },
    caption2: {
      fontSize: 11,
      lineHeight: 13,
      fontWeight: '400' as const,
      letterSpacing: 0.07,
    },
  },

  // Spacing (iOS Human Interface Guidelines)
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    xxxl: 44,
  },

  // Border radius
  borderRadius: {
    xs: 4,
    sm: 6,
    md: 10,
    lg: 14,
    xl: 20,
    xxl: 28,
    full: 9999,
  },

  // Shadows (iOS-style)
  shadows: {
    sm: {
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    lg: {
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 5,
    },
    xl: {
      shadowColor: '#8B5CF6',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 8,
    },
  },

  // Layout
  layout: {
    headerHeight: 44,
    tabBarHeight: 83,
    safeAreaPadding: 16,
    minTouchTarget: 44,
    cardPadding: 20,
    sectionSpacing: 24,
  },

  // Animation durations (iOS-style)
  animation: {
    fast: 200,
    normal: 300,
    slow: 500,
    spring: {
      damping: 0.8,
      stiffness: 100,
    },
  },

  // Opacity levels
  opacity: {
    disabled: 0.3,
    pressed: 0.6,
    overlay: 0.8,
    glass: 0.9,
  },

  // Component-specific styles
  components: {
    input: {
      height: 50,
      borderRadius: 14,
      paddingHorizontal: 16,
    },
    button: {
      height: 50,
      borderRadius: 14,
      paddingHorizontal: 20,
    },
    smallButton: {
      height: 36,
      borderRadius: 10,
      paddingHorizontal: 16,
    },
    card: {
      borderRadius: 16,
      padding: 20,
    },
    tabBar: {
      height: 83,
      borderRadius: 0,
    },
  },

  // Gradients
  gradients: {
    primary: ['#8B5CF6', '#EC4899'],
    secondary: ['#A78BFA', '#F472B6'],
    accent: ['#EC4899', '#F59E0B'],
  },
};

export type TypographyStyle = keyof typeof Theme.typography;
export type SpacingSize = keyof typeof Theme.spacing;
export type BorderRadiusSize = keyof typeof Theme.borderRadius;
export type ShadowSize = keyof typeof Theme.shadows;
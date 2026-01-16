/**
 * iOS-first color system for Smartpath with Purple Theme
 * Consistent across iOS and Android platforms
 */

export const Colors = {
  light: {
    // Purple Theme System Colors
    systemBlue: '#5856D6',
    systemGreen: '#34C759',
    systemRed: '#FF3B30',
    systemOrange: '#FF9500',
    systemYellow: '#FFCC00',
    systemPurple: '#AF52DE',
    systemTeal: '#5AC8FA',
    systemIndigo: '#5856D6',
    systemPink: '#FF2D55',

    // Grays (iOS standard)
    systemGray: '#8E8E93',
    systemGray2: '#AEAEB2',
    systemGray3: '#C7C7CC',
    systemGray4: '#D1D1D6',
    systemGray5: '#E5E5EA',
    systemGray6: '#F2F2F7',

    // Backgrounds
    systemBackground: '#FFFFFF',
    secondarySystemBackground: '#F2F2F7',
    tertiarySystemBackground: '#FFFFFF',

    // Grouped Backgrounds
    systemGroupedBackground: '#F2F2F7',
    secondarySystemGroupedBackground: '#FFFFFF',
    tertiarySystemGroupedBackground: '#F2F2F7',

    // Labels
    label: '#000000',
    secondaryLabel: '#3C3C4399', // 60% opacity
    tertiaryLabel: '#3C3C434D', // 30% opacity
    quaternaryLabel: '#3C3C432D', // 18% opacity

    // Separators
    separator: '#C6C6C8',
    opaqueSeparator: '#C6C6C8',

    // App-specific colors - Purple Theme (Vibrant)
    primary: '#7C3AED', // Rich Violet
    primaryDark: '#6D28D9',
    primaryLight: '#A78BFA',
    accent: '#F472B6', // Pink accent
    warning: '#F59E0B',
    danger: '#EF4444',
    success: '#10B981',

    // Map colors
    mapBackground: '#FFFFFF',
    routeColor: '#7C3AED',
    accessibleRouteColor: '#10B981',
    obstacleColor: '#EF4444',

    // Purple gradient colors
    gradientStart: '#8B5CF6',
    gradientEnd: '#6366F1',

    // Common aliases
    background: '#FFFFFF',
    text: '#000000',
    icon: '#7C3AED',
  },

  dark: {
    // Purple Theme System Colors (Dark)
    systemBlue: '#818CF8', // Indigo-400
    systemGreen: '#34D399', // Emerald-400
    systemRed: '#F87171', // Red-400
    systemOrange: '#FBBF24', // Amber-400
    systemYellow: '#FDE047', // Yellow-300
    systemPurple: '#A78BFA', // Violet-400
    systemTeal: '#2DD4BF', // Teal-400
    systemIndigo: '#818CF8', // Indigo-400
    systemPink: '#F472B6', // Pink-400

    // Grays (Dark)
    systemGray: '#9CA3AF', // Gray-400
    systemGray2: '#6B7280', // Gray-500
    systemGray3: '#4B5563', // Gray-600
    systemGray4: '#374151', // Gray-700
    systemGray5: '#1F2937', // Gray-800
    systemGray6: '#111827', // Gray-900

    // Backgrounds (Dark)
    systemBackground: '#000000',
    secondarySystemBackground: '#111827',
    tertiarySystemBackground: '#1F2937',

    // Grouped Backgrounds (Dark)
    systemGroupedBackground: '#000000',
    secondarySystemGroupedBackground: '#111827',
    tertiarySystemGroupedBackground: '#1F2937',

    // Labels (Dark)
    label: '#F9FAFB', // Gray-50
    secondaryLabel: '#D1D5DB', // Gray-300
    tertiaryLabel: '#9CA3AF', // Gray-400
    quaternaryLabel: '#6B7280', // Gray-500

    // Separators (Dark)
    separator: '#374151', // Gray-700
    opaqueSeparator: '#4B5563', // Gray-600

    // App-specific colors (Dark) - Purple Theme
    primary: '#A78BFA', // Violet-400
    primaryDark: '#8B5CF6', // Violet-500
    primaryLight: '#C4B5FD', // Violet-300
    accent: '#F472B6', // Pink-400
    warning: '#FBBF24', // Amber-400
    danger: '#F87171', // Red-400
    success: '#34D399', // Emerald-400

    // Map colors (Dark)
    mapBackground: '#111827',
    routeColor: '#A78BFA',
    accessibleRouteColor: '#34D399',
    obstacleColor: '#F87171',

    // Purple gradient colors (Dark)
    gradientStart: '#A78BFA', // Violet-400
    gradientEnd: '#F472B6', // Pink-400

    // Common aliases
    background: '#000000',
    text: '#F9FAFB',
    icon: '#A78BFA',
  },
};

export type ColorScheme = 'light' | 'dark';
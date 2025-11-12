import { Platform } from 'react-native';

/**
 * Theme type definition for the app's design system.
 * Provides a consistent set of colors, spacing, border radius, shadows, and typography.
 */
export type Theme = {
  colors: {
    bg: string;
    card: string;
    text: string;
    subtext: string;
    primary: string;
    danger: string;
    border: string;
    muted: string;
  };
  spacing: (n: number) => number;
  radius: { sm: number; md: number; lg: number; pill: number };
  shadow: {
    card: {
      shadowColor: string;
      shadowOpacity: number;
      shadowRadius: number;
      shadowOffset: { width: number; height: number };
      elevation: number;
    };
  };
  typography: {
    title: { fontSize: number; fontWeight: '700' };
    subtitle: { fontSize: number; fontWeight: '600' };
    body: { fontSize: number; fontWeight: '400' };
    small: { fontSize: number; fontWeight: '400' };
  };
};

/**
 * Default theme configuration for the app.
 * Uses a light color scheme with consistent spacing (4px base unit) and typography scales.
 * Shadow styles are platform-aware (iOS vs Android).
 */
export const theme: Theme = {
  colors: {
    bg: '#FFFFFF',
    card: '#F8FAFC',
    text: '#0B1020',
    subtext: '#6B7280',
    primary: '#3B82F6',
    danger: '#EF4444',
    border: '#E5E7EB',
    muted: '#F3F4F6'
  },
  spacing: (n: number) => 4 * n,
  radius: { sm: 8, md: 12, lg: 16, pill: 999 },
  shadow: {
    card: {
      shadowColor: '#000',
      shadowOpacity: Platform.select({ ios: 0.08, default: 0.12 }) as number,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
      elevation: 2
    }
  },
  typography: {
    title: { fontSize: 22, fontWeight: '700' },
    subtitle: { fontSize: 18, fontWeight: '600' },
    body: { fontSize: 16, fontWeight: '400' },
    small: { fontSize: 13, fontWeight: '400' }
  }
};

/**
 * Color map for Pokemon types.
 * Maps lowercase type names to their canonical hex color values.
 * Used by TypeChip component to display type-specific colors.
 */
export const typeColorMap: Record<string, string> = {
  normal: '#A8A77A',
  fire: '#EE8130',
  water: '#6390F0',
  electric: '#F7D02C',
  grass: '#7AC74C',
  ice: '#96D9D6',
  fighting: '#C22E28',
  poison: '#A33EA1',
  ground: '#E2BF65',
  flying: '#A98FF3',
  psychic: '#F95587',
  bug: '#A6B91A',
  rock: '#B6A136',
  ghost: '#735797',
  dragon: '#6F35FC',
  dark: '#705746',
  steel: '#B7B7CE',
  fairy: '#D685AD'
};

export const theme = {
  colors: {
    primary: '#FF6B35',
    primaryDark: '#E85A2A',
    secondary: '#4ECDC4',
    background: {
      light: '#FFFFFF',
      dark: '#0A0E27',
    },
    surface: {
      light: '#F8F9FA',
      dark: '#1A1F3A',
    },
    card: {
      light: '#FFFFFF',
      dark: '#252B48',
    },
    text: {
      light: '#1A1A1A',
      dark: '#FFFFFF',
    },
    textSecondary: {
      light: '#6B7280',
      dark: '#9CA3AF',
    },
    border: {
      light: '#E5E7EB',
      dark: '#374151',
    },
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    gradient: {
      start: '#FF6B35',
      end: '#F7931E',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export type Theme = typeof theme;

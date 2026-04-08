export type ResolvedTheme = 'light' | 'dark';
type GradientStops = readonly [string, string, ...string[]];

export interface AppTheme {
  mode: ResolvedTheme;
  isDark: boolean;
  colors: {
    background: string;
    backgroundElevated: string;
    surface: string;
    surfaceElevated: string;
    surfaceSoft: string;
    card: string;
    border: string;
    borderSoft: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    input: string;
    placeholder: string;
    tint: string;
    success: string;
    expense: string;
    warning: string;
    accent: string;
    shadow: string;
    backdrop: string;
  };
  gradients: {
    appBackground: GradientStops;
    balanceCard: GradientStops;
    incomeCard: GradientStops;
    expenseCard: GradientStops;
    accentCard: GradientStops;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  radii: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    pill: number;
  };
}

export const darkTheme: AppTheme = {
  mode: 'dark',
  isDark: true,
  colors: {
    background: '#000000',
    backgroundElevated: '#050505',
    surface: '#0A0A0A',
    surfaceElevated: '#111111',
    surfaceSoft: '#161616',
    card: '#0A0A0A',
    border: 'rgba(255, 255, 255, 0.08)',
    borderSoft: 'rgba(255, 255, 255, 0.04)',
    textPrimary: '#FFFFFF',
    textSecondary: '#A0A0A0',
    textMuted: '#666666',
    input: '#050505',
    placeholder: '#404040',
    tint: '#00E5FF',
    success: '#00FFA3',
    expense: '#FF2D55',
    warning: '#FFB800',
    accent: '#00E5FF',
    shadow: '#000000',
    backdrop: 'rgba(0, 0, 0, 0.85)',
  },
  gradients: {
    appBackground: ['#000000', '#000000'],
    balanceCard: ['#0A0A0A', '#111111'],
    incomeCard: ['#00FFA320', '#00FFA310'],
    expenseCard: ['#FF2D5520', '#FF2D5510'],
    accentCard: ['#00E5FF20', '#00E5FF10'],
  },
  spacing: { xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32 },
  radii: { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 },
};

export const lightTheme: AppTheme = {
  mode: 'light',
  isDark: false,
  colors: {
    background: '#FFFFFF',
    backgroundElevated: '#F8F9FA',
    surface: '#FFFFFF',
    surfaceElevated: '#F3F4F6',
    surfaceSoft: '#E5E7EB',
    card: '#FFFFFF',
    border: 'rgba(0, 0, 0, 0.1)',
    borderSoft: 'rgba(0, 0, 0, 0.05)',
    textPrimary: '#000000',
    textSecondary: '#4B5563',
    textMuted: '#6B7280',
    input: '#F9FAFB',
    placeholder: '#9CA3AF',
    tint: '#007AFF',
    success: '#10B981',
    expense: '#EF4444',
    warning: '#F59E0B',
    accent: '#007AFF',
    shadow: 'rgba(0, 0, 0, 0.05)',
    backdrop: 'rgba(0, 0, 0, 0.4)',
  },
  gradients: {
    appBackground: ['#FFFFFF', '#FFFFFF'],
    balanceCard: ['#F9FAFB', '#F3F4F6'],
    incomeCard: ['#10B98115', '#10B98108'],
    expenseCard: ['#EF444415', '#EF444408'],
    accentCard: ['#007AFF15', '#007AFF08'],
  },
  spacing: { xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32 },
  radii: { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 },
};

export const themes = {
  dark: darkTheme,
  light: lightTheme,
};

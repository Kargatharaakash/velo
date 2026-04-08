jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');

  return {
    __esModule: true,
    default: {
      View,
      createAnimatedComponent: (Component: unknown) => Component,
    },
    FadeInDown: {
      delay: () => ({}),
      springify: () => ({}),
    },
    createAnimatedComponent: (Component: unknown) => Component,
    useAnimatedProps: (updater: () => unknown) => updater(),
    useAnimatedStyle: (updater: () => unknown) => updater(),
    useSharedValue: (value: unknown) => ({ value }),
    withTiming: (value: unknown) => value,
  };
});
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');
jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');

jest.mock('@/src/providers/app-provider', () => {
  const { darkTheme } = require('@/src/theme/palette');

  return {
    useAppBootstrap: () => ({
      theme: darkTheme,
      themePreference: 'dark',
      navigationTheme: 'dark',
      isBootstrapped: true,
      refreshToken: 0,
      selectedMonthKey: '2026-04',
      setThemePreference: jest.fn(),
      setSelectedMonthKey: jest.fn(),
      bumpRefreshToken: jest.fn(),
      resetDemo: jest.fn(),
      clearAllTransactions: jest.fn(),
    }),
  };
});

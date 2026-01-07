import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { View } from 'react-native';

// This forces the React Navigation base to be dark
const DarkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0B1C2B', // The base layer background
    card: '#0B1C2B',       // Header/Nav background
    text: '#FFFFFF',
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={DarkTheme}>
      {/* The View wrapper with background color ensures 
        no white peek-through during the transition 
      */}
      <View style={{ flex: 1, backgroundColor: '#0B1C2B' }}>
        <Stack
          screenOptions={{
            headerShown: false,
            // This property styles the 'box' that holds your screens
            contentStyle: { backgroundColor: '#0B1C2B' },
            // This ensures the animation doesn't reveal a white background
            animation: 'slide_from_right', 
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="otp" />
          <Stack.Screen name="register" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </View>
    </ThemeProvider>
  );
}
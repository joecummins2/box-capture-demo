import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="home" options={{ headerShown: false }} />
      <Stack.Screen name="projects" options={{ title: 'Projects' }} />
      <Stack.Screen name="box-search" options={{ title: 'Box Search' }} />
      <Stack.Screen name="box-list" options={{ title: 'Boxes' }} />
      <Stack.Screen name="box-capture" options={{ title: 'Capture Box' }} />
      <Stack.Screen name="box-new" options={{ title: 'New Box' }} />
    </Stack>
  );
}

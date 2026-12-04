import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bottle },
        headerTintColor: colors.foam,
        headerTitleStyle: { fontWeight: '800' },
        tabBarActiveTintColor: colors.bottle,
        tabBarInactiveTintColor: 'rgba(42,20,16,0.45)',
        tabBarStyle: { backgroundColor: colors.foam, borderTopColor: colors.line },
        sceneStyle: { backgroundColor: colors.foam },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Analisar', tabBarIcon: ({ color, size }) => <Ionicons name="scan-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="diario" options={{ title: 'Diário', tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="conta" options={{ title: 'Conta', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} /> }} />
    </Tabs>
  );
}

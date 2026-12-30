import { Tabs } from 'expo-router';
import { Compass, Ticket, Users, User, ScanLine } from 'lucide-react-native';
import { Platform } from 'react-native';
import { useMobileLang } from '@/i18n/MobileLangContext';

export default function TabsLayout() {
  const { t } = useMobileLang();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7C3AED',
        tabBarInactiveTintColor: '#71717A',
        tabBarStyle: {
          backgroundColor: '#0F0F14',
          borderTopColor: 'rgba(255, 255, 255, 0.08)',
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 66,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.explore,
          tabBarIcon: ({ color, size }) => <Compass color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: t.tabs.wallet,
          tabBarIcon: ({ color, size }) => <Ticket color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="galera"
        options={{
          title: t.tabs.squad,
          tabBarIcon: ({ color, size }) => <Users color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="portaria"
        options={{
          title: t.tabs.doorCheckin,
          tabBarIcon: ({ color, size }) => <ScanLine color={color} size={size - 2} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: t.tabs.profile,
          tabBarIcon: ({ color, size }) => <User color={color} size={size - 2} />,
        }}
      />
    </Tabs>
  );
}

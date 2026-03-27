import { Tabs } from 'expo-router';
import { Home, LayoutGrid, PieChart } from 'lucide-react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProvider } from '../store/AppContext';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#0a0a0a',
            borderTopWidth: 1,
            borderTopColor: '#262626',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarActiveTintColor: '#4ade80',
          tabBarInactiveTintColor: '#737373',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Today',
            tabBarIcon: ({ color }) => <Home color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="grids"
          options={{
            title: 'Grids',
            tabBarIcon: ({ color }) => <LayoutGrid color={color} size={24} />,
          }}
        />
        <Tabs.Screen
          name="insights"
          options={{
            title: 'Insights',
            tabBarIcon: ({ color }) => <PieChart color={color} size={24} />,
          }}
        />
      </Tabs>
    </AppProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  newButton: {
    backgroundColor: '#4ade80',
    borderRadius: 8,
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

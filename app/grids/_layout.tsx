import { Stack } from 'expo-router';
import React from 'react';

export default function GridsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0a0a0a' } }} />
  );
}

import { Link, useRouter } from 'expo-router';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HeatmapGrid } from '../../components/HeatmapGrid';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAppContext } from '../../store/AppContext';

export default function GridsScreen() {
  const { state, reorderGrids } = useAppContext();
  const router = useRouter();

  const moveGrid = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === state.grids.length - 1) return;
    
    const newGrids = [...state.grids];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    [newGrids[index], newGrids[targetIdx]] = [newGrids[targetIdx], newGrids[index]];
    reorderGrids(newGrids);
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Your Habits</Text>
        <TouchableOpacity style={styles.newButton} onPress={() => router.push('/grids/create')}>
          <Plus size={24} color="#000" />
        </TouchableOpacity>
      </View>
      
      {state.grids.length === 0 ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.emptyText}>You haven't created any habits yet. Go to New to start!</Text>
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          {state.grids.map((grid, index) => (
            <View key={grid.id} style={styles.gridCardWrapper}>
              <View style={styles.gridTopActions}>
                <TouchableOpacity onPress={() => moveGrid(index, 'up')} disabled={index === 0} style={{ padding: 4, opacity: index === 0 ? 0.2 : 1 }}>
                  <ArrowUp size={20} color="#737373" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => moveGrid(index, 'down')} disabled={index === state.grids.length - 1} style={{ padding: 4, opacity: index === state.grids.length - 1 ? 0.2 : 1, marginLeft: 16 }}>
                  <ArrowDown size={20} color="#737373" />
                </TouchableOpacity>
              </View>
              <Link href={`/grids/${grid.id}` as any} asChild>
                <TouchableOpacity activeOpacity={0.8}>
                  <HeatmapGrid 
                    grid={grid} 
                    logs={state.logs.filter(l => l.gridId === grid.id)} 
                  />
                </TouchableOpacity>
              </Link>
            </View>
          ))}
          <View style={styles.bottomPadding} />
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  newButton: {
    backgroundColor: '#4ade80',
    padding: 8,
    borderRadius: 8,
  },
  title: {
    color: '#fafafa',
    fontSize: 32,
    fontWeight: '700',
  },
  gridCardWrapper: {
    marginBottom: 20,
    backgroundColor: '#171717',
    borderRadius: 12,
    padding: 8,
  },
  gridTopActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: -16,
    zIndex: 10,
    paddingHorizontal: 8,
  },
  emptyText: {
    color: '#737373',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  bottomPadding: {
    height: 40,
  }
});

import { format, subDays } from 'date-fns';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Grid, Log } from '../store/AppContext';

type HeatmapGridProps = {
  grid: Grid;
  logs: Log[];
};

const WEEKS_TO_SHOW = 12; // About 3 months
const DAYS_TO_SHOW = WEEKS_TO_SHOW * 7;

export const HeatmapGrid: React.FC<HeatmapGridProps> = ({ grid, logs }) => {
  
  // Create a map of date -> value
  const logMap = useMemo(() => {
    const map: Record<string, number> = {};
    logs.forEach(l => {
      map[l.date] = l.value;
    });
    return map;
  }, [logs]);

  // Generate grid cells
  const cells = useMemo(() => {
    const today = new Date();
    const result = [];
    
    // We want the last DAYS_TO_SHOW days
    for (let i = DAYS_TO_SHOW - 1; i >= 0; i--) {
      const d = subDays(today, i);
      const dateStr = format(d, 'yyyy-MM-dd');
      const val = logMap[dateStr] || 0;
      
      // Calculate intensity (0 to 1) limit by maxScore
      const intensity = Math.min(val / grid.maxScore, 1);
      
      let backgroundColor = '#262626'; // Empty (dark gray)
      if (intensity > 0) {
        if (intensity <= 0.33) backgroundColor = '#0f5132';
        else if (intensity <= 0.66) backgroundColor = '#198754';
        else backgroundColor = '#4ade80';
      }

      result.push({
        date: dateStr,
        backgroundColor
      });
    }
    return result;
  }, [logMap, grid.maxScore]);

  // We organize cells into columns of 7 to mimic GitHub
  const columns = useMemo(() => {
    const cols = [];
    for (let i = 0; i < cells.length; i += 7) {
      cols.push(cells.slice(i, i + 7));
    }
    return cols;
  }, [cells]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{grid.name}</Text>
      
      <View style={styles.gridContainer}>
        {columns.map((col, colIdx) => (
          <View key={`col-${colIdx}`} style={styles.column}>
            {col.map((cell, cellIdx) => (
              <View 
                key={`cell-${cell.date}`} 
                style={[styles.cell, { backgroundColor: cell.backgroundColor }]} 
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#171717',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#262626'
  },
  title: {
    color: '#e5e5e5',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  gridContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  column: {
    flexDirection: 'column',
    marginRight: 4,
  },
  cell: {
    width: 14,
    height: 14,
    borderRadius: 3,
    marginBottom: 4,
  }
});

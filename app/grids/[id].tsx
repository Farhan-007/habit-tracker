import { format, subDays } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAppContext } from '../../store/AppContext';

export default function GridDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, editGrid, deleteGrid, manuallySetLog } = useAppContext();

  const grid = useMemo(() => state.grids.find(g => g.id === id), [state.grids, id]);
  
  if (!grid) {
    return (
      <ScreenContainer>
        <Text style={styles.errorText}>Habit not found or deleted.</Text>
      </ScreenContainer>
    );
  }

  // Edit states for properties
  const [name, setName] = useState(grid.name);
  const [maxScoreStr, setMaxScoreStr] = useState(grid.maxScore.toString());

  const handleSaveProperties = () => {
    editGrid(grid.id, {
      name,
      maxScore: parseInt(maxScoreStr) || 1
    });
  };

  const handleDelete = () => {
    deleteGrid(grid.id);
    router.back();
  };

  // Build last 30 days log list
  const recentDays = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = subDays(today, i);
      const dateStr = format(d, 'yyyy-MM-dd');
      const logVal = state.logs.find(l => l.gridId === grid.id && l.date === dateStr)?.value || 0;
      list.push({ dateStr, logVal, rawDate: d });
    }
    return list;
  }, [state.logs, grid.id]);

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="#fafafa" size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Habit Details</Text>
      </View>

      <View style={styles.configSection}>
        <Text style={styles.sectionTitle}>Configuration</Text>
        
        <Text style={styles.label}>Name</Text>
        <TextInput 
          style={styles.input}
          value={name}
          onChangeText={setName}
          onBlur={handleSaveProperties}
        />

        {grid.type === 'numeric' && (
          <>
            <Text style={styles.label}>Daily Target (Max Score)</Text>
            <TextInput 
              style={styles.input}
              value={maxScoreStr}
              keyboardType="numeric"
              onChangeText={setMaxScoreStr}
              onBlur={handleSaveProperties}
            />
          </>
        )}

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Trash2 size={16} color="#ef4444" style={{marginRight: 8}} />
          <Text style={styles.deleteButtonText}>Delete Habit</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 24, marginBottom: 12 }]}>Data Logs (Last 30 Days)</Text>
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.headCell, styles.dateCol]}>Date</Text>
          <Text style={[styles.headCell, styles.valCol]}>Value</Text>
        </View>

        <ScrollView style={styles.tableBody}>
          {recentDays.map((item) => (
            <View key={item.dateStr} style={styles.tableRow}>
              <View style={[styles.cell, styles.dateCol]}>
                <Text style={styles.dateText}>{format(item.rawDate, 'MMM d, yyyy')}</Text>
              </View>
              <View style={[styles.cell, styles.valCol]}>
                <TextInput
                  style={[styles.input, styles.valInput]}
                  keyboardType="numeric"
                  value={item.logVal.toString()}
                  onChangeText={(val) => {
                    const num = parseInt(val);
                    if (!isNaN(num)) {
                       manuallySetLog(grid.id, item.dateStr, num);
                    } else if (val === '') {
                       manuallySetLog(grid.id, item.dateStr, 0); // Clear it out
                    }
                  }}
                />
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: '#fafafa',
    fontSize: 24,
    fontWeight: '700',
  },
  errorText: {
    color: '#f87171',
    marginTop: 40,
    textAlign: 'center',
  },
  configSection: {
    backgroundColor: '#171717',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262626',
  },
  sectionTitle: {
    color: '#fafafa',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  label: {
    color: '#a3a3a3',
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#0a0a0a',
    color: '#fafafa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#262626',
    marginBottom: 16,
    fontSize: 16,
  },
  tableContainer: {
    flex: 1,
    backgroundColor: '#171717',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#262626',
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#0a0a0a',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  headCell: {
    color: '#a3a3a3',
    fontWeight: '600',
    fontSize: 12,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
  },
  tableBody: {
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
    alignItems: 'center',
  },
  cell: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  dateCol: { flex: 2 },
  valCol: { flex: 1 },
  dateText: {
    color: '#e5e5e5',
    fontSize: 15,
  },
  valInput: {
    marginBottom: 0,
    paddingVertical: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#450a0a',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#7f1d1d',
  },
  deleteButtonText: {
    color: '#f87171',
    fontWeight: 'bold',
  }
});

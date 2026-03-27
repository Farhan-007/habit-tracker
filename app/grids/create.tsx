import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '../../components/ScreenContainer';
import { GridType, useAppContext } from '../../store/AppContext';

export default function CreateGridScreen() {
  const { addGrid } = useAppContext();
  const [name, setName] = useState('');
  const [type, setType] = useState<GridType>('binary');
  const [maxScoreStr, setMaxScoreStr] = useState('1');

  const handleCreate = () => {
    if (!name.trim()) return;
    const maxScore = parseInt(maxScoreStr) || 1;
    addGrid(name.trim(), type, type === 'binary' ? 1 : maxScore);
    
    // Reset and nav
    setName('');
    setType('binary');
    setMaxScoreStr('1');
    router.push('/grids');
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>New Habit</Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Workout, Study, Read"
          placeholderTextColor="#737373"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Type of Tracker</Text>
        <View style={styles.typeSelector}>
          <TouchableOpacity 
            style={[styles.typeButton, type === 'binary' && styles.typeButtonActive]}
            onPress={() => { setType('binary'); setMaxScoreStr('1'); }}
          >
            <Text style={[styles.typeButtonText, type === 'binary' && styles.typeButtonTextActive]}>Yes / No</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeButton, type === 'numeric' && styles.typeButtonActive]}
            onPress={() => setType('numeric')}
          >
            <Text style={[styles.typeButtonText, type === 'numeric' && styles.typeButtonTextActive]}>Numeric Target</Text>
          </TouchableOpacity>
        </View>
      </View>

      {type === 'numeric' && (
        <View style={styles.formGroup}>
          <Text style={styles.label}>Daily Target Value (for color max intensity)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={maxScoreStr}
            onChangeText={setMaxScoreStr}
            placeholder="e.g. 10"
            placeholderTextColor="#737373"
          />
        </View>
      )}

      <TouchableOpacity 
        style={[styles.submitButton, !name.trim() && styles.submitButtonDisabled]} 
        onPress={handleCreate}
        disabled={!name.trim()}
      >
        <Text style={styles.submitButtonText}>Create Habit</Text>
      </TouchableOpacity>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 32,
  },
  title: {
    color: '#fafafa',
    fontSize: 32,
    fontWeight: '700',
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    color: '#d4d4d4',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#171717',
    color: '#fafafa',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#262626',
    fontSize: 16,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#262626',
    backgroundColor: '#171717',
    alignItems: 'center',
  },
  typeButtonActive: {
    borderColor: '#4ade80',
    backgroundColor: '#14532d', // dark green tint
  },
  typeButtonText: {
    color: '#a3a3a3',
    fontWeight: '600',
    fontSize: 16,
  },
  typeButtonTextActive: {
    color: '#4ade80',
  },
  submitButton: {
    backgroundColor: '#4ade80',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: '#166534',
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  }
});

import { Check } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Task } from '../store/AppContext';

type TaskItemProps = {
  task: Task;
  onToggle: () => void;
  onDelete?: () => void;
};

const PRIORITY_COLORS = {
  low: '#4ade80',
  medium: '#facc15',
  high: '#f87171'
};

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.checkboxContainer} onPress={onToggle}>
        {task.status === 'done' ? (
          <View style={styles.checkedBox}>
            <Check size={14} color="#000" strokeWidth={3} />
          </View>
        ) : (
          <View style={styles.uncheckedBox} />
        )}
      </TouchableOpacity>
      
      <View style={styles.textContainer}>
        <Text style={[styles.title, task.status === 'done' && styles.titleCompleted]}>
          {task.title}
        </Text>
        {task.gridId && (
          <Text style={styles.linkedText}>Linked to grid</Text>
        )}
      </View>
      
      <View style={[styles.priorityIndicator, { backgroundColor: PRIORITY_COLORS[task.priority] }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#171717',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#262626'
  },
  checkboxContainer: {
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4ade80',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uncheckedBox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#525252',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#f5f5f5',
    fontSize: 16,
    fontWeight: '500',
  },
  titleCompleted: {
    color: '#737373',
    textDecorationLine: 'line-through',
  },
  linkedText: {
    color: '#a3a3a3',
    fontSize: 12,
    marginTop: 4,
  },
  priorityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 12,
  }
});

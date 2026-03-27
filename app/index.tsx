import { format } from 'date-fns';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAppContext } from '../store/AppContext';

export default function HomeScreen() {
  const { state, addTask, deleteTask, editTask, reorderTasksForDate } = useAppContext();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = [...state.tasks].filter(t => t.date === today);

  const handleCreateEmptyRow = () => {
    addTask('', 'medium');
  };

  const moveRow = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === todayTasks.length - 1) return;
    
    const newTasks = [...todayTasks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    [newTasks[index], newTasks[targetIdx]] = [newTasks[targetIdx], newTasks[index]];
    
    reorderTasksForDate(today, newTasks);
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Sheet</Text>
        <Text style={styles.dateText}>{format(new Date(), 'EEEE, MMM d')}</Text>
      </View>

      <View style={styles.tableContainer}>
        <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ flex: 1 }}>
            <View style={styles.tableHeader}>
              <Text style={[styles.headCell, styles.dragCol]}></Text>
              <Text style={[styles.headCell, styles.titleCol]}>Task Title</Text>
              <Text style={[styles.headCell, styles.dateCol]}>Date</Text>
              <Text style={[styles.headCell, styles.priorityCol]}>Priority</Text>
              <Text style={[styles.headCell, styles.checkCol]}>Status</Text>
              <Text style={[styles.headCell, styles.notesCol]}>Notes / Details</Text>
              <Text style={[styles.headCell, styles.actionCol]}></Text>
            </View>
            
            <ScrollView style={styles.tableBody}>
              {todayTasks.map((task, index) => (
                <View key={task.id} style={styles.tableRow}>
                  <View style={[styles.cell, styles.dragCol, styles.centerAlign]}>
                    <TouchableOpacity onPress={() => moveRow(index, 'up')} disabled={index === 0} style={{ padding: 4, opacity: index === 0 ? 0.2 : 1 }}>
                      <ArrowUp size={16} color="#737373" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => moveRow(index, 'down')} disabled={index === todayTasks.length - 1} style={{ padding: 4, opacity: index === todayTasks.length - 1 ? 0.2 : 1 }}>
                      <ArrowDown size={16} color="#737373" />
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.cell, styles.titleCol]}>
                    <TextInput
                      style={[styles.input, task.status === 'done' && styles.inputCompleted]}
                      value={task.title}
                      onChangeText={(val) => editTask(task.id, { title: val })}
                      placeholder="Enter task..."
                      placeholderTextColor="#525252"
                    />
                  </View>
                  <View style={[styles.cell, styles.dateCol]}>
                    <TextInput
                      style={[styles.input, styles.dateInput]}
                      value={task.date}
                      onChangeText={(val) => editTask(task.id, { date: val })}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#525252"
                    />
                  </View>
                  <View style={[styles.cell, styles.priorityCol]}>
                    <TouchableOpacity 
                      onPress={() => {
                        const nextPriority = task.priority === 'low' ? 'medium' : task.priority === 'medium' ? 'high' : 'low';
                        editTask(task.id, { priority: nextPriority });
                      }}
                    >
                      <Text style={[styles.priorityBadge, 
                        task.priority === 'high' ? { color: '#ef4444' } : 
                        task.priority === 'medium' ? { color: '#f59e0b' } : { color: '#3b82f6' }
                      ]}>
                        {task.priority.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.cell, styles.checkCol, styles.centerAlign]}>
                    <TouchableOpacity 
                      style={[styles.statusBadge, 
                        task.status === 'done' ? styles.statusDone : 
                        task.status === 'in-progress' ? styles.statusDoing : styles.statusTodo
                      ]}
                      onPress={() => {
                        const nextStatus = task.status === 'todo' ? 'in-progress' : task.status === 'in-progress' ? 'done' : 'todo';
                        editTask(task.id, { status: nextStatus });
                      }}
                    >
                      <Text style={[styles.statusText, 
                        task.status === 'done' ? styles.statusTextDone :
                        task.status === 'in-progress' ? styles.statusTextDoing : styles.statusTextTodo 
                      ]}>
                        {task.status === 'todo' ? 'TODO ▼' : task.status === 'in-progress' ? 'DOING ▼' : 'DONE ▼'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={[styles.cell, styles.notesCol]}>
                    <TextInput
                      style={[styles.input, styles.noteInput]}
                      value={task.notes || ''}
                      onChangeText={(val) => editTask(task.id, { notes: val })}
                      placeholder="Add notes..."
                      placeholderTextColor="#525252"
                    />
                  </View>
                  <View style={[styles.cell, styles.actionCol, styles.centerAlign]}>
                    <TouchableOpacity onPress={() => deleteTask(task.id)} style={styles.deleteBtn}>
                      <Trash2 size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              <TouchableOpacity style={styles.addRowButton} onPress={handleCreateEmptyRow}>
                <Plus size={16} color="#737373" />
                <Text style={styles.addRowText}>Add row</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 0, 
    flex: 1
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  dateText: {
    color: '#a3a3a3',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
  title: {
    color: '#fafafa',
    fontSize: 32,
    fontWeight: '700',
  },
  tableContainer: {
    flex: 1,
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
    backgroundColor: '#0a0a0a',
    paddingVertical: 12,
    minWidth: 860,
  },
  headCell: {
    color: '#a3a3a3',
    fontWeight: '600',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 12,
  },
  tableBody: {
    flex: 1,
    minWidth: 860,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#171717',
    alignItems: 'center',
  },
  cell: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  centerAlign: {
    alignItems: 'center',
  },
  checkCol: { width: 80 },
  dragCol: { width: 40 },
  titleCol: { width: 220 },
  dateCol: { width: 110 },
  priorityCol: { width: 100 },
  notesCol: { width: 260 },
  actionCol: { width: 50 },
  input: {
    color: '#e5e5e5',
    fontSize: 15,
    padding: 8,
  },
  inputCompleted: {
    color: '#737373',
    textDecorationLine: 'line-through',
  },
  dateInput: {
    color: '#a3a3a3',
    fontSize: 13,
  },
  noteInput: {
    color: '#a3a3a3',
    fontSize: 14,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
  },
  statusTodo: {
    backgroundColor: '#171717',
    borderColor: '#404040',
  },
  statusDoing: {
    backgroundColor: '#1e3a8a',
    borderColor: '#3b82f6',
  },
  statusDone: {
    backgroundColor: '#14532d',
    borderColor: '#22c55e',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  statusTextTodo: {
    color: '#a3a3a3',
  },
  statusTextDoing: {
    color: '#bfdbfe',
  },
  statusTextDone: {
    color: '#86efac',
  },
  priorityBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    overflow: 'hidden',
    borderRadius: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    textAlign: 'center',
  },
  prioLow: { backgroundColor: '#14532d', color: '#4ade80' },
  prioMed: { backgroundColor: '#713f12', color: '#facc15' },
  prioHigh: { backgroundColor: '#7f1d1d', color: '#f87171' },
  addRowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  addRowText: {
    color: '#737373',
    marginLeft: 8,
    fontSize: 14,
  },
  deleteBtn: {
    padding: 8,
  }
});

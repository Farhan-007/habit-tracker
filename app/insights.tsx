import { format, subDays } from 'date-fns';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { DownloadCloud } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { useAppContext } from '../store/AppContext';

export default function InsightsScreen() {
  const { state } = useAppContext();

  // Calculate simple statistics
  const stats = useMemo(() => {
    let totalLogs = state.logs.length;
    let completedTasks = state.tasks.filter(t => t.status === 'done').length;

    // A very simple "current streak" logic:
    // Check consecutive days with at least one log
    let streak = 0;
    let checkDate = new Date();
    
    // Check if today has a log
    const hasLogToday = state.logs.some(l => l.date === format(checkDate, 'yyyy-MM-dd'));
    if (!hasLogToday) {
      // If not, check from yesterday
      checkDate = subDays(checkDate, 1);
    }
    
    while (true) {
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      const hasLog = state.logs.some(l => l.date === dateStr);
      if (hasLog) {
        streak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }

    return { totalLogs, completedTasks, streak };
  }, [state.logs, state.tasks]);

  const handleExportCSV = async () => {
    try {
      let csvContent = "Type,ID,Name/Title,Date,Value/Completed,Notes\n";
      
      // Export Habits
      state.grids.forEach(g => {
        csvContent += `Habit,${g.id},"${g.name}",,${g.maxScore},\n`;
      });
      
      // Export Logs
      state.logs.forEach(l => {
        const gridName = state.grids.find(g => g.id === l.gridId)?.name || 'Unknown';
        csvContent += `Log,${l.gridId},"${gridName}",${l.date},${l.value},\n`;
      });

      // Export Tasks
      state.tasks.forEach(t => {
        csvContent += `Task,${t.id},"${t.title}",${t.date},${t.status},"${t.notes || ''}"\n`;
      });

      if (Platform.OS === 'web') {
        Alert.alert("Export", "CSV Export is generally optimized for the Mobile App. On web, simply copy your logged payload.");
        console.log(csvContent);
        return;
      }

      const fileName = `HabitTracker_Export_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`;
      const fileUri = `${(FileSystem as any).documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, csvContent);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert("Error", "Sharing is not available on your device.");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to export data.");
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
      </View>

      <ScrollView>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Current Daily Streak</Text>
          <Text style={styles.statValue}>{stats.streak} {stats.streak === 1 ? 'Day' : 'Days'} 🔥</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Tasks Completed</Text>
          <Text style={styles.statValue}>{stats.completedTasks}</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Habit Actions Logged</Text>
          <Text style={styles.statValue}>{stats.totalLogs}</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Active Habits</Text>
          <Text style={styles.statValue}>{state.grids.length}</Text>
        </View>

        <TouchableOpacity style={styles.exportCard} onPress={handleExportCSV}>
          <DownloadCloud color="#000" size={24} style={{ marginRight: 12 }} />
          <Text style={styles.exportText}>Export Data to Google Sheets (CSV)</Text>
        </TouchableOpacity>
      </ScrollView>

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
  statCard: {
    backgroundColor: '#171717',
    padding: 24,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#262626',
    alignItems: 'center',
  },
  exportCard: {
    flexDirection: 'row',
    backgroundColor: '#4ade80',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#a3a3a3',
    fontSize: 16,
    marginBottom: 8,
  },
  statValue: {
    color: '#4ade80',
    fontSize: 36,
    fontWeight: 'bold',
  }
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import React, { createContext, useContext, useEffect, useState } from 'react';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export type User = { id: string };
export type GridType = 'binary' | 'numeric';
export type Grid = { id: string; name: string; type: GridType; maxScore: number };
export type Task = { 
  id: string; 
  title: string; 
  date: string; 
  status: 'todo' | 'in-progress' | 'done';
  gridId?: string; 
  priority: 'low' | 'medium' | 'high';
  notes?: string;
};
export type Log = { date: string; gridId: string; value: number };

type AppState = {
  user: User | null;
  grids: Grid[];
  tasks: Task[];
  logs: Log[];
};

type AppContextType = {
  state: AppState;
  addTask: (title: string, priority: Task['priority'], gridId?: string) => void;
  addGrid: (name: string, type: GridType, maxScore: number) => void;
  updateLog: (gridId: string, date: string, valueDelta: number) => void;
  deleteTask: (taskId: string) => void;
  editTask: (taskId: string, updates: Partial<Task>) => void;
  editGrid: (gridId: string, updates: Partial<Grid>) => void;
  deleteGrid: (gridId: string) => void;
  reorderTasksForDate: (date: string, newTasks: Task[]) => void;
  reorderGrids: (newGrids: Grid[]) => void;
  manuallySetLog: (gridId: string, date: string, value: number) => void;
};

const initialState: AppState = { user: null, grids: [], tasks: [], logs: [] };

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(initialState);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveState(state);
    }
  }, [state, isLoaded]);

  const loadState = async () => {
    try {
      const storedState = await AsyncStorage.getItem('@habit_tracker_state');
      if (storedState) {
        setState(JSON.parse(storedState));
      } else {
        const newUser = { id: uuidv4() };
        setState(prev => ({ ...prev, user: newUser }));
      }
    } catch (e) {
      console.error('Failed to load state', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveState = async (newState: AppState) => {
    try {
      await AsyncStorage.setItem('@habit_tracker_state', JSON.stringify(newState));
    } catch (e) {
      console.error('Failed to save state', e);
    }
  };

  const addTask = (title: string, priority: Task['priority'], gridId?: string) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const newTask: Task = { id: uuidv4(), title, date: today, status: 'todo', gridId, priority };
    setState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
  };

  const updateLog = (gridId: string, date: string, valueDelta: number) => {
    setState(prev => {
      const existingLogIndex = prev.logs.findIndex(l => l.gridId === gridId && l.date === date);
      let newLogs = [...prev.logs];
      
      if (existingLogIndex >= 0) {
        const newValue = newLogs[existingLogIndex].value + valueDelta;
        if (newValue <= 0) {
          newLogs.splice(existingLogIndex, 1);
        } else {
          newLogs[existingLogIndex] = { ...newLogs[existingLogIndex], value: newValue };
        }
      } else if (valueDelta > 0) {
        newLogs.push({ date, gridId, value: valueDelta });
      }
      
      return { ...prev, logs: newLogs };
    });
  };

  const addGrid = (name: string, type: GridType, maxScore: number) => {
    const newGrid: Grid = { id: uuidv4(), name, type, maxScore };
    setState(prev => ({ ...prev, grids: [...prev.grids, newGrid] }));
  };

  const editGrid = (gridId: string, updates: Partial<Grid>) => {
    setState(prev => ({
      ...prev,
      grids: prev.grids.map(g => g.id === gridId ? { ...g, ...updates } : g)
    }));
  };

  const deleteGrid = (gridId: string) => {
    setState(prev => ({
      ...prev,
      grids: prev.grids.filter(g => g.id !== gridId),
      logs: prev.logs.filter(l => l.gridId !== gridId),
      tasks: prev.tasks.map(t => t.gridId === gridId ? { ...t, gridId: undefined } : t)
    }));
  };

  const reorderTasksForDate = (date: string, newTasks: Task[]) => {
    setState(prev => {
      const otherTasks = prev.tasks.filter(t => t.date !== date);
      return { ...prev, tasks: [...otherTasks, ...newTasks] };
    });
  };

  const reorderGrids = (newGrids: Grid[]) => {
    setState(prev => ({ ...prev, grids: newGrids }));
  };

  const manuallySetLog = (gridId: string, date: string, value: number) => {
    setState(prev => {
      let newLogs = [...prev.logs];
      const existingLogIndex = newLogs.findIndex(l => l.gridId === gridId && l.date === date);

      if (existingLogIndex >= 0) {
        if (value <= 0) {
          newLogs.splice(existingLogIndex, 1);
        } else {
          newLogs[existingLogIndex] = { ...newLogs[existingLogIndex], value };
        }
      } else if (value > 0) {
        newLogs.push({ date, gridId, value });
      }

      return { ...prev, logs: newLogs };
    });
  };

  const editTask = (taskId: string, updates: Partial<Task>) => {
    setState(prev => {
      const taskIndex = prev.tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return prev;
      
      const oldTask = prev.tasks[taskIndex];
      const newTask = { ...oldTask, ...updates };

      let nextState = { ...prev, tasks: [...prev.tasks] };
      nextState.tasks[taskIndex] = newTask;

      if (oldTask.gridId && oldTask.status !== newTask.status) {
        let delta = 0;
        if (oldTask.status !== 'done' && newTask.status === 'done') delta = 1;
        if (oldTask.status === 'done' && newTask.status !== 'done') delta = -1;
        
        if (delta !== 0) {
          const grid = prev.grids.find(g => g.id === oldTask.gridId);
          if (grid) {
            const today = oldTask.date;
            const existingLogIndex = nextState.logs.findIndex(l => l.gridId === oldTask.gridId && l.date === today);
            let newLogs = [...nextState.logs];

            if (existingLogIndex >= 0) {
              const newValue = Math.min(newLogs[existingLogIndex].value + delta, grid.maxScore);
              if (newValue <= 0) {
                newLogs.splice(existingLogIndex, 1);
              } else {
                newLogs[existingLogIndex] = { ...newLogs[existingLogIndex], value: newValue };
              }
            } else if (delta > 0) {
              newLogs.push({ date: today, gridId: oldTask.gridId, value: delta });
            }
            nextState.logs = newLogs;
          }
        }
      }

      return nextState;
    });
  };

  const deleteTask = (taskId: string) => {
    setState(prev => {
      const task = prev.tasks.find(t => t.id === taskId);
      if (!task) return prev;
      
      let nextState = { ...prev };
      
      if (task.status === 'done' && task.gridId) {
        const today = task.date;
        const existingLogIndex = nextState.logs.findIndex(l => l.gridId === task.gridId && l.date === today);
        if (existingLogIndex >= 0) {
           let newLogs = [...nextState.logs];
           const newValue = newLogs[existingLogIndex].value - 1;
           if (newValue <= 0) {
             newLogs.splice(existingLogIndex, 1);
           } else {
             newLogs[existingLogIndex] = { ...newLogs[existingLogIndex], value: newValue };
           }
           nextState.logs = newLogs;
        }
      }
      
      nextState.tasks = nextState.tasks.filter(t => t.id !== taskId);
      return nextState;
    });
  };

  if (!isLoaded) return null;

  return (
    <AppContext.Provider value={{
      state, addTask, addGrid, updateLog, deleteTask,
      editTask, editGrid, deleteGrid, reorderTasksForDate, reorderGrids, manuallySetLog
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) throw new Error('useAppContext must be used within AppProvider');
  return context;
};

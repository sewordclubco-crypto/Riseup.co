import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import {
  Task, Habit, Goal, Note, PomodoroSession, AppSettings, DEFAULT_SETTINGS,
  SubTask, Milestone, ChecklistItem, Priority, Category, RecurringType, HabitFrequency, GoalType, NoteType
} from '@/lib/types';
import {
  getTasks, saveTasks, getHabits, saveHabits, getGoals, saveGoals,
  getNotes, saveNotes, getSessions, saveSessions, getSettings, saveSettings,
  generateId, getToday
} from '@/lib/storage';

interface DataContextValue {
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  notes: Note[];
  sessions: PomodoroSession[];
  settings: AppSettings;
  loading: boolean;
  addTask: (title: string, priority: Priority, category: Category, deadline: string | null, recurring: RecurringType) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  addSubTask: (taskId: string, title: string) => void;
  toggleSubTask: (taskId: string, subTaskId: string) => void;
  deleteSubTask: (taskId: string, subTaskId: string) => void;
  addHabit: (title: string, frequency: HabitFrequency, color: string) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitCompletion: (id: string, date: string) => void;
  addGoal: (title: string, description: string, type: GoalType, deadline: string | null) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addMilestone: (goalId: string, title: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  deleteMilestone: (goalId: string, milestoneId: string) => void;
  addNote: (title: string, type: NoteType, folder: string) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  addSession: (session: Omit<PomodoroSession, 'id'>) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  getTasksForDate: (date: string) => Task[];
  getTodayStats: () => { tasksCompleted: number; totalTasks: number; focusMinutes: number; habitsCompleted: number; totalHabits: number };
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [sessions, setSessions] = useState<PomodoroSession[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [t, h, g, n, s, st] = await Promise.all([
        getTasks(), getHabits(), getGoals(), getNotes(), getSessions(), getSettings()
      ]);
      setTasks(t);
      setHabits(h);
      setGoals(g);
      setNotes(n);
      setSessions(s);
      setSettings(st);
      setLoading(false);
    })();
  }, []);

  const addTask = useCallback((title: string, priority: Priority, category: Category, deadline: string | null, recurring: RecurringType) => {
    setTasks(prev => {
      const next = [...prev, {
        id: generateId(), title, description: '', priority, category, deadline,
        subtasks: [], completed: false, recurring, createdAt: new Date().toISOString(), order: prev.length
      }];
      saveTasks(next);
      return next;
    });
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => {
      const next = prev.map(t => t.id === id ? { ...t, ...updates } : t);
      saveTasks(next);
      return next;
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => {
      const next = prev.filter(t => t.id !== id);
      saveTasks(next);
      return next;
    });
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => {
      const next = prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
      saveTasks(next);
      return next;
    });
  }, []);

  const addSubTask = useCallback((taskId: string, title: string) => {
    setTasks(prev => {
      const next = prev.map(t => t.id === taskId ? {
        ...t, subtasks: [...t.subtasks, { id: generateId(), title, completed: false }]
      } : t);
      saveTasks(next);
      return next;
    });
  }, []);

  const toggleSubTask = useCallback((taskId: string, subTaskId: string) => {
    setTasks(prev => {
      const next = prev.map(t => t.id === taskId ? {
        ...t, subtasks: t.subtasks.map(st => st.id === subTaskId ? { ...st, completed: !st.completed } : st)
      } : t);
      saveTasks(next);
      return next;
    });
  }, []);

  const deleteSubTask = useCallback((taskId: string, subTaskId: string) => {
    setTasks(prev => {
      const next = prev.map(t => t.id === taskId ? {
        ...t, subtasks: t.subtasks.filter(st => st.id !== subTaskId)
      } : t);
      saveTasks(next);
      return next;
    });
  }, []);

  const addHabit = useCallback((title: string, frequency: HabitFrequency, color: string) => {
    setHabits(prev => {
      const next = [...prev, { id: generateId(), title, frequency, completions: {}, color, createdAt: new Date().toISOString() }];
      saveHabits(next);
      return next;
    });
  }, []);

  const updateHabit = useCallback((id: string, updates: Partial<Habit>) => {
    setHabits(prev => {
      const next = prev.map(h => h.id === id ? { ...h, ...updates } : h);
      saveHabits(next);
      return next;
    });
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => {
      const next = prev.filter(h => h.id !== id);
      saveHabits(next);
      return next;
    });
  }, []);

  const toggleHabitCompletion = useCallback((id: string, date: string) => {
    setHabits(prev => {
      const next = prev.map(h => {
        if (h.id !== id) return h;
        const completions = { ...h.completions };
        completions[date] = !completions[date];
        if (!completions[date]) delete completions[date];
        return { ...h, completions };
      });
      saveHabits(next);
      return next;
    });
  }, []);

  const addGoal = useCallback((title: string, description: string, type: GoalType, deadline: string | null) => {
    setGoals(prev => {
      const next = [...prev, { id: generateId(), title, description, type, deadline, milestones: [], createdAt: new Date().toISOString() }];
      saveGoals(next);
      return next;
    });
  }, []);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setGoals(prev => {
      const next = prev.map(g => g.id === id ? { ...g, ...updates } : g);
      saveGoals(next);
      return next;
    });
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setGoals(prev => {
      const next = prev.filter(g => g.id !== id);
      saveGoals(next);
      return next;
    });
  }, []);

  const addMilestone = useCallback((goalId: string, title: string) => {
    setGoals(prev => {
      const next = prev.map(g => g.id === goalId ? {
        ...g, milestones: [...g.milestones, { id: generateId(), title, completed: false }]
      } : g);
      saveGoals(next);
      return next;
    });
  }, []);

  const toggleMilestone = useCallback((goalId: string, milestoneId: string) => {
    setGoals(prev => {
      const next = prev.map(g => g.id === goalId ? {
        ...g, milestones: g.milestones.map(m => m.id === milestoneId ? { ...m, completed: !m.completed } : m)
      } : g);
      saveGoals(next);
      return next;
    });
  }, []);

  const deleteMilestone = useCallback((goalId: string, milestoneId: string) => {
    setGoals(prev => {
      const next = prev.map(g => g.id === goalId ? {
        ...g, milestones: g.milestones.filter(m => m.id !== milestoneId)
      } : g);
      saveGoals(next);
      return next;
    });
  }, []);

  const addNote = useCallback((title: string, type: NoteType, folder: string) => {
    const now = new Date().toISOString();
    setNotes(prev => {
      const next = [...prev, { id: generateId(), title, content: '', type, checklist: [], folder, createdAt: now, updatedAt: now }];
      saveNotes(next);
      return next;
    });
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setNotes(prev => {
      const next = prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n);
      saveNotes(next);
      return next;
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => {
      const next = prev.filter(n => n.id !== id);
      saveNotes(next);
      return next;
    });
  }, []);

  const addSession = useCallback((session: Omit<PomodoroSession, 'id'>) => {
    setSessions(prev => {
      const next = [...prev, { ...session, id: generateId() }];
      saveSessions(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      saveSettings(next);
      return next;
    });
  }, []);

  const getTasksForDate = useCallback((date: string) => {
    return tasks.filter(t => {
      if (t.deadline) {
        return t.deadline.split('T')[0] === date;
      }
      return t.createdAt.split('T')[0] === date;
    });
  }, [tasks]);

  const getTodayStats = useCallback(() => {
    const today = getToday();
    const todayTasks = tasks.filter(t => {
      const taskDate = t.deadline ? t.deadline.split('T')[0] : t.createdAt.split('T')[0];
      return taskDate === today;
    });
    const todaySessions = sessions.filter(s => s.date === today && s.completed);
    const todayHabits = habits.filter(h => h.completions[today]);

    return {
      tasksCompleted: todayTasks.filter(t => t.completed).length,
      totalTasks: todayTasks.length,
      focusMinutes: todaySessions.reduce((sum, s) => sum + s.focusMinutes, 0),
      habitsCompleted: todayHabits.length,
      totalHabits: habits.length,
    };
  }, [tasks, sessions, habits]);

  const value = useMemo(() => ({
    tasks, habits, goals, notes, sessions, settings, loading,
    addTask, updateTask, deleteTask, toggleTask, addSubTask, toggleSubTask, deleteSubTask,
    addHabit, updateHabit, deleteHabit, toggleHabitCompletion,
    addGoal, updateGoal, deleteGoal, addMilestone, toggleMilestone, deleteMilestone,
    addNote, updateNote, deleteNote, addSession, updateSettings, getTasksForDate, getTodayStats,
  }), [tasks, habits, goals, notes, sessions, settings, loading,
    addTask, updateTask, deleteTask, toggleTask, addSubTask, toggleSubTask, deleteSubTask,
    addHabit, updateHabit, deleteHabit, toggleHabitCompletion,
    addGoal, updateGoal, deleteGoal, addMilestone, toggleMilestone, deleteMilestone,
    addNote, updateNote, deleteNote, addSession, updateSettings, getTasksForDate, getTodayStats]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

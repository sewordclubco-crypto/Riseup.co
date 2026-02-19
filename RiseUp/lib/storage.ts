import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { Task, Habit, Goal, Note, PomodoroSession, AppSettings, DEFAULT_SETTINGS } from './types';

const KEYS = {
  TASKS: '@focusflow_tasks',
  HABITS: '@focusflow_habits',
  GOALS: '@focusflow_goals',
  NOTES: '@focusflow_notes',
  SESSIONS: '@focusflow_sessions',
  SETTINGS: '@focusflow_settings',
};

export function generateId(): string {
  return Crypto.randomUUID();
}

async function getItem<T>(key: string, fallback: T): Promise<T> {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getTasks(): Promise<Task[]> {
  return getItem<Task[]>(KEYS.TASKS, []);
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await setItem(KEYS.TASKS, tasks);
}

export async function getHabits(): Promise<Habit[]> {
  return getItem<Habit[]>(KEYS.HABITS, []);
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await setItem(KEYS.HABITS, habits);
}

export async function getGoals(): Promise<Goal[]> {
  return getItem<Goal[]>(KEYS.GOALS, []);
}

export async function saveGoals(goals: Goal[]): Promise<void> {
  await setItem(KEYS.GOALS, goals);
}

export async function getNotes(): Promise<Note[]> {
  return getItem<Note[]>(KEYS.NOTES, []);
}

export async function saveNotes(notes: Note[]): Promise<void> {
  await setItem(KEYS.NOTES, notes);
}

export async function getSessions(): Promise<PomodoroSession[]> {
  return getItem<PomodoroSession[]>(KEYS.SESSIONS, []);
}

export async function saveSessions(sessions: PomodoroSession[]): Promise<void> {
  await setItem(KEYS.SESSIONS, sessions);
}

export async function getSettings(): Promise<AppSettings> {
  return getItem<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await setItem(KEYS.SETTINGS, settings);
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export function getWeekDates(): string[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - dayOfWeek);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export function getMonthDates(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dates: (string | null)[] = [];
  for (let i = 0; i < firstDay; i++) {
    dates.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month, i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDateFull(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function getStreakCount(completions: { [date: string]: boolean }): number {
  let streak = 0;
  const today = new Date();
  const d = new Date(today);
  while (true) {
    const dateStr = d.toISOString().split('T')[0];
    if (completions[dateStr]) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      if (dateStr === today.toISOString().split('T')[0]) {
        d.setDate(d.getDate() - 1);
        continue;
      }
      break;
    }
  }
  return streak;
}

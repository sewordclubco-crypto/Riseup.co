export type Priority = 'high' | 'medium' | 'low';
export type Category = 'work' | 'study' | 'fitness' | 'personal' | 'faith' | 'other';
export type RecurringType = 'none' | 'daily' | 'weekly' | 'monthly';
export type HabitFrequency = 'daily' | 'weekly';
export type GoalType = 'short' | 'long';
export type NoteType = 'text' | 'checklist';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: Category;
  deadline: string | null;
  subtasks: SubTask[];
  completed: boolean;
  recurring: RecurringType;
  createdAt: string;
  order: number;
}

export interface HabitCompletion {
  [date: string]: boolean;
}

export interface Habit {
  id: string;
  title: string;
  frequency: HabitFrequency;
  completions: HabitCompletion;
  color: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  type: GoalType;
  deadline: string | null;
  milestones: Milestone[];
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  type: NoteType;
  checklist: ChecklistItem[];
  folder: string;
  createdAt: string;
  updatedAt: string;
}

export interface PomodoroSession {
  id: string;
  date: string;
  focusMinutes: number;
  breakMinutes: number;
  completed: boolean;
}

export interface AppSettings {
  focusDuration: number;
  breakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  focusDuration: 25,
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
};

export const CATEGORIES: { label: string; value: Category }[] = [
  { label: 'Work', value: 'work' },
  { label: 'Study', value: 'study' },
  { label: 'Fitness', value: 'fitness' },
  { label: 'Personal', value: 'personal' },
  { label: 'Faith', value: 'faith' },
  { label: 'Other', value: 'other' },
];

export const PRIORITIES: { label: string; value: Priority }[] = [
  { label: 'High', value: 'high' },
  { label: 'Medium', value: 'medium' },
  { label: 'Low', value: 'low' },
];

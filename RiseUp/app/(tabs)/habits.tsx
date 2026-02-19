import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, TextInput, Modal,
  useColorScheme, Platform, Alert, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { getToday, getWeekDates, getStreakCount } from '@/lib/storage';
import { HabitFrequency } from '@/lib/types';

const HABIT_COLORS = ['#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444', '#10B981', '#6366F1'];

function ProgressCircle({ progress, size, strokeWidth, color, colors }: {
  progress: number; size: number; strokeWidth: number; color: string; colors: any;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference * (1 - progress);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        width: size, height: size, borderRadius: size / 2,
        borderWidth: strokeWidth, borderColor: colors.surfaceSecondary,
        position: 'absolute',
      }} />
      <View style={{
        width: size, height: size, borderRadius: size / 2,
        borderWidth: strokeWidth, borderColor: color,
        borderTopColor: progress >= 1 ? color : 'transparent',
        borderRightColor: progress >= 0.25 ? color : 'transparent',
        borderBottomColor: progress >= 0.5 ? color : 'transparent',
        borderLeftColor: progress >= 0.75 ? color : 'transparent',
        position: 'absolute',
        transform: [{ rotate: '-90deg' }],
      }} />
      <Text style={{ color: colors.text, fontFamily: 'Inter_700Bold', fontSize: size * 0.22 }}>
        {Math.round(progress * 100)}%
      </Text>
    </View>
  );
}

function HabitCard({ habit, weekDates, today, onToggle, onDelete, colors }: {
  habit: any; weekDates: string[]; today: string; onToggle: (date: string) => void; onDelete: () => void; colors: any;
}) {
  const streak = getStreakCount(habit.completions);
  const weekCompleted = weekDates.filter(d => habit.completions[d]).length;
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <View style={[styles.habitCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.habitHeader}>
        <View style={[styles.habitColorDot, { backgroundColor: habit.color }]} />
        <View style={styles.habitInfo}>
          <Text style={[styles.habitTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>{habit.title}</Text>
          <View style={styles.streakRow}>
            <Ionicons name="flame" size={14} color="#F59E0B" />
            <Text style={[styles.streakText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>
              {streak} day streak
            </Text>
          </View>
        </View>
        <Pressable onPress={onDelete} hitSlop={8}>
          <Ionicons name="trash-outline" size={18} color={colors.textTertiary} />
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {weekDates.map((date, i) => {
          const done = habit.completions[date];
          const isToday = date === today;
          return (
            <Pressable
              key={date}
              onPress={() => {
                if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onToggle(date);
              }}
              style={styles.dayCol}
            >
              <Text style={[styles.dayLabel, { color: isToday ? colors.primary : colors.textTertiary, fontFamily: 'Inter_500Medium' }]}>
                {dayNames[i]}
              </Text>
              <View style={[styles.dayCircle, {
                backgroundColor: done ? habit.color : 'transparent',
                borderColor: isToday ? habit.color : colors.border,
                borderWidth: done ? 0 : 2,
              }]}>
                {done && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.habitFooter}>
        <Text style={[styles.weekProgress, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
          {weekCompleted}/7 this week
        </Text>
        <View style={[styles.progressBar, { backgroundColor: colors.surfaceSecondary }]}>
          <View style={[styles.progressFill, { backgroundColor: habit.color, width: `${(weekCompleted / 7) * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

export default function HabitsScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { habits, addHabit, toggleHabitCompletion, deleteHabit } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFreq, setNewFreq] = useState<HabitFrequency>('daily');
  const [newColor, setNewColor] = useState(HABIT_COLORS[0]);

  const today = getToday();
  const weekDates = getWeekDates();

  const totalToday = habits.length;
  const doneToday = habits.filter(h => h.completions[today]).length;
  const progress = totalToday > 0 ? doneToday / totalToday : 0;

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addHabit(newTitle.trim(), newFreq, newColor);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewTitle('');
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (Platform.OS === 'web') {
      deleteHabit(id);
    } else {
      Alert.alert('Delete Habit', 'This will remove all streak data. Continue?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(id) },
      ]);
    }
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 12 + webTopPadding, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Habits</Text>
          <Pressable onPress={() => setShowAdd(true)} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>

        {habits.length > 0 && (
          <Animated.View entering={FadeInDown.duration(400)} style={[styles.overviewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.overviewLeft}>
              <Text style={[styles.overviewTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>Today</Text>
              <Text style={[styles.overviewSub, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
                {doneToday} of {totalToday} completed
              </Text>
            </View>
            <ProgressCircle progress={progress} size={56} strokeWidth={4} color={colors.primary} colors={colors} />
          </Animated.View>
        )}

        {habits.map((habit, index) => (
          <Animated.View key={habit.id} entering={FadeInDown.delay(index * 80).duration(400)}>
            <HabitCard
              habit={habit}
              weekDates={weekDates}
              today={today}
              onToggle={(date) => toggleHabitCompletion(habit.id, date)}
              onDelete={() => handleDelete(habit.id)}
              colors={colors}
            />
          </Animated.View>
        ))}

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="flame-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>No habits yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              Build consistency by tracking daily habits
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowAdd(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 16 }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.textTertiary }]} />
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>New Habit</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
              placeholder="Habit name..."
              placeholderTextColor={colors.textTertiary}
              value={newTitle}
              onChangeText={setNewTitle}
              autoFocus
            />
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Color</Text>
            <View style={styles.colorRow}>
              {HABIT_COLORS.map(c => (
                <Pressable key={c} onPress={() => setNewColor(c)}
                  style={[styles.colorCircle, { backgroundColor: c, borderWidth: newColor === c ? 3 : 0, borderColor: '#fff' }]}
                />
              ))}
            </View>
            <Pressable style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleAdd}>
              <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Add Habit</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 28 },
  addBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  overviewCard: {
    flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 16,
  },
  overviewLeft: { flex: 1 },
  overviewTitle: { fontSize: 16, marginBottom: 4 },
  overviewSub: { fontSize: 13 },
  habitCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  habitHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  habitColorDot: { width: 12, height: 12, borderRadius: 6, marginRight: 10 },
  habitInfo: { flex: 1 },
  habitTitle: { fontSize: 15, marginBottom: 2 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  streakText: { fontSize: 12 },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  dayCol: { alignItems: 'center', gap: 6 },
  dayLabel: { fontSize: 11 },
  dayCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  habitFooter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  weekProgress: { fontSize: 12, minWidth: 80 },
  progressBar: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, marginTop: 12 },
  emptySubtext: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, marginBottom: 16 },
  input: { fontSize: 16, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  fieldLabel: { fontSize: 13, marginBottom: 8 },
  colorRow: { flexDirection: 'row', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  colorCircle: { width: 32, height: 32, borderRadius: 16 },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16 },
});

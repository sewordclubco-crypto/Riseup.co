import React from 'react';
import { StyleSheet, Text, View, ScrollView, useColorScheme, Platform, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { getToday, getWeekDates, getStreakCount } from '@/lib/storage';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

function StatCard({ icon, iconColor, label, value, delay, colors }: {
  icon: keyof typeof Ionicons.glyphMap; iconColor: string; label: string; value: string; delay: number; colors: any;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400)} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.statIconWrap, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <Text style={[styles.statValue, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>{label}</Text>
    </Animated.View>
  );
}

function WeekBar({ data, colors }: { data: { day: string; value: number; max: number }[]; colors: any }) {
  return (
    <View style={styles.weekBarRow}>
      {data.map((d, i) => (
        <View key={i} style={styles.weekBarCol}>
          <View style={[styles.weekBarTrack, { backgroundColor: colors.surfaceSecondary }]}>
            <Animated.View
              entering={FadeInDown.delay(100 * i).duration(500)}
              style={[styles.weekBarFill, {
                backgroundColor: colors.primary,
                height: d.max > 0 ? `${Math.max(8, (d.value / d.max) * 100)}%` : '8%',
              }]}
            />
          </View>
          <Text style={[styles.weekBarLabel, { color: colors.textTertiary, fontFamily: 'Inter_500Medium' }]}>{d.day}</Text>
        </View>
      ))}
    </View>
  );
}

function HabitStreakItem({ title, streak, color, colors }: { title: string; streak: number; color: string; colors: any }) {
  return (
    <View style={[styles.streakItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.streakDot, { backgroundColor: color }]} />
      <Text style={[styles.streakTitle, { color: colors.text, fontFamily: 'Inter_500Medium' }]} numberOfLines={1}>{title}</Text>
      <View style={styles.streakBadge}>
        <Ionicons name="flame" size={14} color="#F59E0B" />
        <Text style={[styles.streakCount, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>{streak}</Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { tasks, habits, sessions, goals, loading } = useData();

  const today = getToday();
  const weekDates = getWeekDates();
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const todayTasks = tasks.filter(t => {
    const d = t.deadline ? t.deadline.split('T')[0] : t.createdAt.split('T')[0];
    return d === today;
  });
  const completedToday = todayTasks.filter(t => t.completed).length;
  const todaySessions = sessions.filter(s => s.date === today && s.completed);
  const focusMinutes = todaySessions.reduce((sum, s) => sum + s.focusMinutes, 0);
  const habitsCompletedToday = habits.filter(h => h.completions[today]).length;
  const goalsProgress = goals.length > 0
    ? Math.round(goals.reduce((sum, g) => {
        const done = g.milestones.filter(m => m.completed).length;
        const total = g.milestones.length || 1;
        return sum + (done / total);
      }, 0) / goals.length * 100)
    : 0;

  const weekData = weekDates.map((date, i) => {
    const dayTasks = tasks.filter(t => {
      const d = t.deadline ? t.deadline.split('T')[0] : t.createdAt.split('T')[0];
      return d === date && t.completed;
    });
    return { day: dayNames[i], value: dayTasks.length, max: 0 };
  });
  const maxWeek = Math.max(...weekData.map(d => d.value), 1);
  weekData.forEach(d => d.max = maxWeek);

  const topHabits = habits
    .map(h => ({ ...h, streak: getStreakCount(h.completions) }))
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 4);

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + webTopPadding }]}>
        <Text style={[styles.loadingText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, {
          paddingTop: insets.top + 16 + webTopPadding,
          paddingBottom: 100,
        }]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={[styles.greeting, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
          <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Dashboard</Text>
        </Animated.View>

        <View style={styles.statsGrid}>
          <StatCard icon="checkmark-circle" iconColor={colors.success} label="Tasks Done" value={`${completedToday}/${todayTasks.length}`} delay={100} colors={colors} />
          <StatCard icon="time" iconColor={colors.primary} label="Focus Time" value={`${focusMinutes}m`} delay={200} colors={colors} />
          <StatCard icon="flame" iconColor="#F59E0B" label="Habits" value={`${habitsCompletedToday}/${habits.length}`} delay={300} colors={colors} />
          <StatCard icon="flag" iconColor={colors.categoryWork} label="Goals" value={`${goalsProgress}%`} delay={400} colors={colors} />
        </View>

        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>Weekly Activity</Text>
          <WeekBar data={weekData} colors={colors} />
        </Animated.View>

        {topHabits.length > 0 && (
          <Animated.View entering={FadeInDown.delay(600).duration(400)}>
            <Text style={[styles.sectionTitle2, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>Habit Streaks</Text>
            {topHabits.map(h => (
              <HabitStreakItem key={h.id} title={h.title} streak={h.streak} color={h.color} colors={colors} />
            ))}
          </Animated.View>
        )}

        {tasks.filter(t => !t.completed).length > 0 && (
          <Animated.View entering={FadeInDown.delay(700).duration(400)}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle2, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>Upcoming Tasks</Text>
              <Pressable onPress={() => router.push('/(tabs)/tasks')}>
                <Text style={[styles.seeAll, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>See All</Text>
              </Pressable>
            </View>
            {tasks.filter(t => !t.completed).slice(0, 3).map(task => (
              <Pressable
                key={task.id}
                style={[styles.taskPreview, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
              >
                <View style={[styles.priorityDot, {
                  backgroundColor: task.priority === 'high' ? colors.priorityHigh :
                    task.priority === 'medium' ? colors.priorityMedium : colors.priorityLow
                }]} />
                <Text style={[styles.taskPreviewTitle, { color: colors.text, fontFamily: 'Inter_500Medium' }]} numberOfLines={1}>{task.title}</Text>
                {task.deadline && (
                  <Text style={[styles.taskPreviewDate, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                    {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                )}
              </Pressable>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  loadingText: { fontSize: 16, textAlign: 'center', marginTop: 100 },
  greeting: { fontSize: 14, marginBottom: 4 },
  title: { fontSize: 28, marginBottom: 20 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1, minWidth: '45%', padding: 16, borderRadius: 16, borderWidth: 1,
  },
  statIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  statValue: { fontSize: 22, marginBottom: 2 },
  statLabel: { fontSize: 12 },
  sectionCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 20 },
  sectionTitle: { fontSize: 16, marginBottom: 16 },
  sectionTitle2: { fontSize: 16, marginBottom: 12 },
  weekBarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 100 },
  weekBarCol: { alignItems: 'center', flex: 1 },
  weekBarTrack: { width: 24, height: 80, borderRadius: 12, justifyContent: 'flex-end', overflow: 'hidden' },
  weekBarFill: { width: '100%', borderRadius: 12, minHeight: 6 },
  weekBarLabel: { fontSize: 11, marginTop: 6 },
  streakItem: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8,
  },
  streakDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  streakTitle: { flex: 1, fontSize: 14 },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  streakCount: { fontSize: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { fontSize: 13 },
  taskPreview: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 8,
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  taskPreviewTitle: { flex: 1, fontSize: 14 },
  taskPreviewDate: { fontSize: 12, marginLeft: 8 },
});

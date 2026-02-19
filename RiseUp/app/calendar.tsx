import React, { useState, useMemo } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, useColorScheme, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { getMonthDates, getToday } from '@/lib/storage';
import { router } from 'expo-router';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { tasks } = useData();

  const today = getToday();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(today);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const dates = useMemo(() => getMonthDates(year, month), [year, month]);

  const tasksByDate = useMemo(() => {
    const map: { [date: string]: typeof tasks } = {};
    tasks.forEach(t => {
      const d = t.deadline ? t.deadline.split('T')[0] : t.createdAt.split('T')[0];
      if (!map[d]) map[d] = [];
      map[d].push(t);
    });
    return map;
  }, [tasks]);

  const selectedTasks = selectedDate ? (tasksByDate[selectedDate] || []) : [];

  const prevMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const nextMonth = () => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Calendar</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[styles.monthNav, { paddingHorizontal: 20 }]}>
          <Pressable onPress={prevMonth} hitSlop={8}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <Text style={[styles.monthTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
            {MONTH_NAMES[month]} {year}
          </Text>
          <Pressable onPress={nextMonth} hitSlop={8}>
            <Ionicons name="chevron-forward" size={22} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.dayNamesRow}>
          {DAY_NAMES.map(d => (
            <View key={d} style={styles.dayNameCell}>
              <Text style={[styles.dayNameText, { color: colors.textTertiary, fontFamily: 'Inter_500Medium' }]}>{d}</Text>
            </View>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {dates.map((date, i) => {
            if (!date) return <View key={`empty-${i}`} style={styles.dateCell} />;
            const isToday = date === today;
            const isSelected = date === selectedDate;
            const hasTasks = tasksByDate[date] && tasksByDate[date].length > 0;
            const dayNum = new Date(date + 'T00:00:00').getDate();
            return (
              <Pressable
                key={date}
                style={[styles.dateCell, isSelected && { backgroundColor: colors.primary }]}
                onPress={() => setSelectedDate(date)}
              >
                <Text style={[styles.dateText, {
                  color: isSelected ? '#fff' : isToday ? colors.primary : colors.text,
                  fontFamily: isToday || isSelected ? 'Inter_700Bold' : 'Inter_400Regular',
                }]}>{dayNum}</Text>
                {hasTasks && !isSelected && <View style={[styles.taskDot, { backgroundColor: colors.primary }]} />}
                {hasTasks && isSelected && <View style={[styles.taskDot, { backgroundColor: '#fff' }]} />}
              </Pressable>
            );
          })}
        </View>

        {selectedDate && (
          <Animated.View entering={FadeInDown.duration(300)} style={[styles.detailSection, { paddingHorizontal: 20 }]}>
            <Text style={[styles.detailTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>
            {selectedTasks.length > 0 ? selectedTasks.map(task => (
              <Pressable
                key={task.id}
                style={[styles.taskItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => router.push({ pathname: '/task/[id]', params: { id: task.id } })}
              >
                <View style={[styles.priorityDot, {
                  backgroundColor: task.priority === 'high' ? colors.priorityHigh :
                    task.priority === 'medium' ? colors.priorityMedium : colors.priorityLow
                }]} />
                <Text style={[styles.taskTitle, {
                  color: task.completed ? colors.textTertiary : colors.text,
                  fontFamily: 'Inter_500Medium',
                  textDecorationLine: task.completed ? 'line-through' : 'none',
                }]} numberOfLines={1}>{task.title}</Text>
                {task.completed && <Ionicons name="checkmark-circle" size={18} color={colors.success} />}
              </Pressable>
            )) : (
              <Text style={[styles.noTasks, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                No tasks for this day
              </Text>
            )}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 22 },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  monthTitle: { fontSize: 18 },
  dayNamesRow: { flexDirection: 'row', paddingHorizontal: 10 },
  dayNameCell: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  dayNameText: { fontSize: 12 },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10 },
  dateCell: {
    width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 20,
  },
  dateText: { fontSize: 15 },
  taskDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 2 },
  detailSection: { marginTop: 16 },
  detailTitle: { fontSize: 16, marginBottom: 12 },
  taskItem: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8,
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  taskTitle: { flex: 1, fontSize: 14 },
  noTasks: { fontSize: 14, textAlign: 'center', paddingVertical: 20 },
});

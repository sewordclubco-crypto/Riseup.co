import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, TextInput, useColorScheme, Platform, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { PRIORITIES, CATEGORIES, Priority, Category, RecurringType } from '@/lib/types';
import { router, useLocalSearchParams } from 'expo-router';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { tasks, updateTask, addSubTask, toggleSubTask, deleteSubTask, toggleTask } = useData();

  const task = tasks.find(t => t.id === id);
  const [newSubtask, setNewSubtask] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(task?.title || '');
  const [descValue, setDescValue] = useState(task?.description || '');

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Task not found</Text>
        </View>
      </View>
    );
  }

  const priorityColor = task.priority === 'high' ? colors.priorityHigh :
    task.priority === 'medium' ? colors.priorityMedium : colors.priorityLow;

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    addSubTask(task.id, newSubtask.trim());
    setNewSubtask('');
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSaveTitle = () => {
    if (titleValue.trim()) {
      updateTask(task.id, { title: titleValue.trim() });
    }
    setEditingTitle(false);
  };

  const handleSaveDesc = () => {
    updateTask(task.id, { description: descValue });
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <Pressable
          onPress={() => {
            toggleTask(task.id);
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          style={[styles.doneBtn, { backgroundColor: task.completed ? colors.success : colors.surfaceSecondary }]}
        >
          <Ionicons name={task.completed ? 'checkmark' : 'checkmark'} size={18} color={task.completed ? '#fff' : colors.textSecondary} />
        </Pressable>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]} showsVerticalScrollIndicator={false}>
          {editingTitle ? (
            <TextInput
              style={[styles.titleInput, { color: colors.text, borderColor: colors.border, fontFamily: 'Inter_700Bold' }]}
              value={titleValue}
              onChangeText={setTitleValue}
              onBlur={handleSaveTitle}
              autoFocus
            />
          ) : (
            <Pressable onPress={() => setEditingTitle(true)}>
              <Text style={[styles.taskTitle, {
                color: task.completed ? colors.textTertiary : colors.text,
                fontFamily: 'Inter_700Bold',
                textDecorationLine: task.completed ? 'line-through' : 'none',
              }]}>{task.title}</Text>
            </Pressable>
          )}

          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: priorityColor + '15' }]}>
              <Text style={[styles.badgeText, { color: priorityColor, fontFamily: 'Inter_500Medium' }]}>{task.priority}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.primary + '15' }]}>
              <Text style={[styles.badgeText, { color: colors.primary, fontFamily: 'Inter_500Medium' }]}>{task.category}</Text>
            </View>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>PRIORITY</Text>
          <View style={styles.optionRow}>
            {PRIORITIES.map(p => (
              <Pressable key={p.value} onPress={() => updateTask(task.id, { priority: p.value })}
                style={[styles.optionBtn, {
                  backgroundColor: task.priority === p.value ? (
                    p.value === 'high' ? colors.priorityHigh : p.value === 'medium' ? colors.priorityMedium : colors.priorityLow
                  ) + '20' : colors.surfaceSecondary,
                  borderColor: task.priority === p.value ? (
                    p.value === 'high' ? colors.priorityHigh : p.value === 'medium' ? colors.priorityMedium : colors.priorityLow
                  ) : colors.border,
                }]}>
                <Text style={[styles.optionText, {
                  color: task.priority === p.value ? (
                    p.value === 'high' ? colors.priorityHigh : p.value === 'medium' ? colors.priorityMedium : colors.priorityLow
                  ) : colors.textSecondary,
                  fontFamily: 'Inter_500Medium',
                }]}>{p.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>CATEGORY</Text>
          <View style={styles.optionRow}>
            {CATEGORIES.map(c => (
              <Pressable key={c.value} onPress={() => updateTask(task.id, { category: c.value })}
                style={[styles.optionBtn, {
                  backgroundColor: task.category === c.value ? colors.primary + '20' : colors.surfaceSecondary,
                  borderColor: task.category === c.value ? colors.primary : colors.border,
                }]}>
                <Text style={[styles.optionText, {
                  color: task.category === c.value ? colors.primary : colors.textSecondary,
                  fontFamily: 'Inter_500Medium',
                }]}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>DESCRIPTION</Text>
          <TextInput
            style={[styles.descInput, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
            placeholder="Add a description..."
            placeholderTextColor={colors.textTertiary}
            value={descValue}
            onChangeText={setDescValue}
            onBlur={handleSaveDesc}
            multiline
          />

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>
            SUBTASKS ({task.subtasks.filter(s => s.completed).length}/{task.subtasks.length})
          </Text>
          {task.subtasks.map(sub => (
            <View key={sub.id} style={[styles.subtaskRow, { borderColor: colors.border }]}>
              <Pressable onPress={() => toggleSubTask(task.id, sub.id)} hitSlop={8}>
                <View style={[styles.subCheck, {
                  borderColor: sub.completed ? colors.success : colors.textTertiary,
                  backgroundColor: sub.completed ? colors.success : 'transparent',
                }]}>
                  {sub.completed && <Ionicons name="checkmark" size={12} color="#fff" />}
                </View>
              </Pressable>
              <Text style={[styles.subText, {
                color: sub.completed ? colors.textTertiary : colors.text,
                fontFamily: 'Inter_400Regular',
                textDecorationLine: sub.completed ? 'line-through' : 'none',
              }]}>{sub.title}</Text>
              <Pressable onPress={() => deleteSubTask(task.id, sub.id)} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.textTertiary} />
              </Pressable>
            </View>
          ))}
          <View style={[styles.addSubRow, { borderColor: colors.border }]}>
            <TextInput
              style={[styles.subInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
              placeholder="Add subtask..."
              placeholderTextColor={colors.textTertiary}
              value={newSubtask}
              onChangeText={setNewSubtask}
              onSubmitEditing={handleAddSubtask}
              returnKeyType="done"
            />
            <Pressable onPress={handleAddSubtask} hitSlop={8}>
              <Ionicons name="add-circle" size={24} color={colors.primary} />
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  doneBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },
  taskTitle: { fontSize: 24, marginBottom: 12 },
  titleInput: { fontSize: 24, borderBottomWidth: 1, paddingBottom: 8, marginBottom: 12 },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 12, textTransform: 'capitalize' },
  sectionLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 8, marginTop: 16 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  optionText: { fontSize: 13 },
  descInput: { fontSize: 14, padding: 12, borderRadius: 12, borderWidth: 1, minHeight: 80, textAlignVertical: 'top' },
  subtaskRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 10,
  },
  subCheck: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  subText: { flex: 1, fontSize: 14 },
  addSubRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 10,
  },
  subInput: { flex: 1, fontSize: 14, padding: 0 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16 },
});

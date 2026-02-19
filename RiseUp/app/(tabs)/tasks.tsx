import React, { useState, useCallback } from 'react';
import {
  StyleSheet, Text, View, FlatList, Pressable, TextInput, Modal,
  useColorScheme, Platform, Alert, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInRight, SlideInRight, SlideOutRight, Layout } from 'react-native-reanimated';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { Priority, Category, RecurringType, CATEGORIES, PRIORITIES, Task } from '@/lib/types';
import { router } from 'expo-router';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TaskItem({ task, onToggle, onPress, onDelete, colors }: {
  task: Task; onToggle: () => void; onPress: () => void; onDelete: () => void; colors: any;
}) {
  const priorityColor = task.priority === 'high' ? colors.priorityHigh :
    task.priority === 'medium' ? colors.priorityMedium : colors.priorityLow;
  const completedSubs = task.subtasks.filter(s => s.completed).length;

  return (
    <Pressable style={[styles.taskItem, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={onPress}>
      <Pressable
        onPress={() => {
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onToggle();
        }}
        style={styles.checkWrap}
        hitSlop={8}
      >
        <View style={[styles.checkbox, {
          borderColor: task.completed ? colors.success : priorityColor,
          backgroundColor: task.completed ? colors.success : 'transparent',
        }]}>
          {task.completed && <Ionicons name="checkmark" size={14} color="#fff" />}
        </View>
      </Pressable>
      <View style={styles.taskContent}>
        <Text style={[styles.taskTitle, {
          color: task.completed ? colors.textTertiary : colors.text,
          fontFamily: 'Inter_500Medium',
          textDecorationLine: task.completed ? 'line-through' : 'none',
        }]} numberOfLines={1}>{task.title}</Text>
        <View style={styles.taskMeta}>
          <View style={[styles.categoryBadge, { backgroundColor: priorityColor + '15' }]}>
            <Text style={[styles.categoryText, { color: priorityColor, fontFamily: 'Inter_500Medium' }]}>
              {task.priority}
            </Text>
          </View>
          {task.subtasks.length > 0 && (
            <Text style={[styles.subCount, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              {completedSubs}/{task.subtasks.length}
            </Text>
          )}
          {task.deadline && (
            <Text style={[styles.deadlineText, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
          )}
        </View>
      </View>
      <Pressable onPress={onDelete} hitSlop={8}>
        <Ionicons name="trash-outline" size={18} color={colors.textTertiary} />
      </Pressable>
    </Pressable>
  );
}

export default function TasksScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { tasks, addTask, toggleTask, deleteTask } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newCategory, setNewCategory] = useState<Category>('personal');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  const filteredTasks = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'done') return t.completed;
    return true;
  }).sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const p = { high: 0, medium: 1, low: 2 };
    return p[a.priority] - p[b.priority];
  });

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addTask(newTitle.trim(), newPriority, newCategory, null, 'none');
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewTitle('');
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (Platform.OS === 'web') {
      deleteTask(id);
    } else {
      Alert.alert('Delete Task', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteTask(id) },
      ]);
    }
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Tasks</Text>
        <Pressable
          onPress={() => setShowAdd(true)}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={[styles.filterRow, { borderBottomColor: colors.border }]}>
        {(['all', 'active', 'done'] as const).map(f => (
          <Pressable key={f} onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}>
            <Text style={[styles.filterText, {
              color: filter === f ? colors.primary : colors.textTertiary,
              fontFamily: filter === f ? 'Inter_600SemiBold' : 'Inter_400Regular',
            }]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 50).duration(300)} layout={Layout.springify()}>
            <TaskItem
              task={item}
              onToggle={() => toggleTask(item.id)}
              onPress={() => router.push({ pathname: '/task/[id]', params: { id: item.id } })}
              onDelete={() => handleDelete(item.id)}
              colors={colors}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>
              No tasks yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              Tap + to create your first task
            </Text>
          </View>
        }
      />

      <Modal visible={showAdd} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowAdd(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 16 }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.textTertiary }]} />
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>New Task</Text>

            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
              placeholder="What do you need to do?"
              placeholderTextColor={colors.textTertiary}
              value={newTitle}
              onChangeText={setNewTitle}
              autoFocus
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Priority</Text>
            <View style={styles.optionRow}>
              {PRIORITIES.map(p => (
                <Pressable key={p.value} onPress={() => setNewPriority(p.value)}
                  style={[styles.optionBtn, {
                    backgroundColor: newPriority === p.value ? (
                      p.value === 'high' ? colors.priorityHigh :
                      p.value === 'medium' ? colors.priorityMedium : colors.priorityLow
                    ) + '20' : colors.surfaceSecondary,
                    borderColor: newPriority === p.value ? (
                      p.value === 'high' ? colors.priorityHigh :
                      p.value === 'medium' ? colors.priorityMedium : colors.priorityLow
                    ) : colors.border,
                  }]}>
                  <Text style={[styles.optionText, {
                    color: newPriority === p.value ? (
                      p.value === 'high' ? colors.priorityHigh :
                      p.value === 'medium' ? colors.priorityMedium : colors.priorityLow
                    ) : colors.textSecondary,
                    fontFamily: 'Inter_500Medium',
                  }]}>{p.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Category</Text>
            <View style={styles.optionRow}>
              {CATEGORIES.slice(0, 4).map(c => (
                <Pressable key={c.value} onPress={() => setNewCategory(c.value)}
                  style={[styles.optionBtn, {
                    backgroundColor: newCategory === c.value ? colors.primary + '20' : colors.surfaceSecondary,
                    borderColor: newCategory === c.value ? colors.primary : colors.border,
                  }]}>
                  <Text style={[styles.optionText, {
                    color: newCategory === c.value ? colors.primary : colors.textSecondary,
                    fontFamily: 'Inter_500Medium',
                  }]}>{c.label}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleAdd}>
              <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Add Task</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 28 },
  addBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, borderBottomWidth: 1, marginBottom: 8 },
  filterBtn: { paddingVertical: 10, paddingHorizontal: 16, marginRight: 8 },
  filterText: { fontSize: 14 },
  listContent: { paddingHorizontal: 20, paddingTop: 8 },
  taskItem: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8,
  },
  checkWrap: { marginRight: 12 },
  checkbox: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  taskContent: { flex: 1 },
  taskTitle: { fontSize: 15, marginBottom: 4 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  categoryText: { fontSize: 11, textTransform: 'capitalize' },
  subCount: { fontSize: 11 },
  deadlineText: { fontSize: 11 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, marginTop: 12 },
  emptySubtext: { fontSize: 13, marginTop: 4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, marginBottom: 16 },
  input: {
    fontSize: 16, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 16,
  },
  fieldLabel: { fontSize: 13, marginBottom: 8 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  optionBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  optionText: { fontSize: 13 },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16 },
});

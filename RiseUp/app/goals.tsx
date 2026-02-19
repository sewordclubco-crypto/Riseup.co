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
import { GoalType } from '@/lib/types';
import { router } from 'expo-router';

export default function GoalsScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { goals, addGoal, deleteGoal } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<GoalType>('short');

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addGoal(newTitle.trim(), newDesc.trim(), newType, null);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewTitle('');
    setNewDesc('');
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (Platform.OS === 'web') {
      deleteGoal(id);
    } else {
      Alert.alert('Delete Goal', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) },
      ]);
    }
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Goals</Text>
        <Pressable onPress={() => setShowAdd(true)} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {goals.map((goal, index) => {
          const done = goal.milestones.filter(m => m.completed).length;
          const total = goal.milestones.length;
          const progress = total > 0 ? done / total : 0;
          return (
            <Animated.View key={goal.id} entering={FadeInDown.delay(index * 80).duration(400)}>
              <Pressable
                style={[styles.goalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => router.push({ pathname: '/goal/[id]', params: { id: goal.id } })}
              >
                <View style={styles.goalHeader}>
                  <View style={[styles.typeBadge, { backgroundColor: goal.type === 'short' ? colors.primary + '20' : colors.categoryWork + '20' }]}>
                    <Text style={[styles.typeText, { color: goal.type === 'short' ? colors.primary : colors.categoryWork, fontFamily: 'Inter_500Medium' }]}>
                      {goal.type === 'short' ? 'Short-term' : 'Long-term'}
                    </Text>
                  </View>
                  <Pressable onPress={() => handleDelete(goal.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={16} color={colors.textTertiary} />
                  </Pressable>
                </View>
                <Text style={[styles.goalTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>{goal.title}</Text>
                {goal.description ? (
                  <Text style={[styles.goalDesc, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]} numberOfLines={2}>{goal.description}</Text>
                ) : null}
                <View style={styles.progressRow}>
                  <View style={[styles.progressTrack, { backgroundColor: colors.surfaceSecondary }]}>
                    <View style={[styles.progressFill, {
                      backgroundColor: colors.primary,
                      width: `${progress * 100}%`,
                    }]} />
                  </View>
                  <Text style={[styles.progressText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>
                    {Math.round(progress * 100)}%
                  </Text>
                </View>
                <Text style={[styles.milestoneCount, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                  {done}/{total} milestones
                </Text>
              </Pressable>
            </Animated.View>
          );
        })}

        {goals.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="flag-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>No goals yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              Set goals and track your progress
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowAdd(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 16 }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.textTertiary }]} />
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>New Goal</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
              placeholder="Goal title..."
              placeholderTextColor={colors.textTertiary}
              value={newTitle}
              onChangeText={setNewTitle}
              autoFocus
            />
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
              placeholder="Description (optional)"
              placeholderTextColor={colors.textTertiary}
              value={newDesc}
              onChangeText={setNewDesc}
              multiline
            />
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Type</Text>
            <View style={styles.optionRow}>
              {(['short', 'long'] as const).map(t => (
                <Pressable key={t} onPress={() => setNewType(t)}
                  style={[styles.optionBtn, {
                    backgroundColor: newType === t ? colors.primary + '20' : colors.surfaceSecondary,
                    borderColor: newType === t ? colors.primary : colors.border,
                  }]}>
                  <Text style={[styles.optionText, {
                    color: newType === t ? colors.primary : colors.textSecondary,
                    fontFamily: 'Inter_500Medium',
                  }]}>{t === 'short' ? 'Short-term' : 'Long-term'}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleAdd}>
              <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Create Goal</Text>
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
  title: { fontSize: 22, flex: 1, marginLeft: 12 },
  addBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },
  goalCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 12 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  typeText: { fontSize: 11 },
  goalTitle: { fontSize: 16, marginBottom: 4 },
  goalDesc: { fontSize: 13, marginBottom: 12 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  progressTrack: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: 12, minWidth: 35, textAlign: 'right' },
  milestoneCount: { fontSize: 12, marginTop: 6 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, marginTop: 12 },
  emptySubtext: { fontSize: 13, marginTop: 4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, marginBottom: 16 },
  input: { fontSize: 16, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  fieldLabel: { fontSize: 13, marginBottom: 8 },
  optionRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  optionBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  optionText: { fontSize: 13 },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16 },
});

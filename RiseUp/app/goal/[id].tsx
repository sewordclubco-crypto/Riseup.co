import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, TextInput, useColorScheme, Platform, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { router, useLocalSearchParams } from 'expo-router';

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { goals, updateGoal, addMilestone, toggleMilestone, deleteMilestone } = useData();

  const goal = goals.find(g => g.id === id);
  const [newMilestone, setNewMilestone] = useState('');

  if (!goal) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Goal not found</Text>
        </View>
      </View>
    );
  }

  const done = goal.milestones.filter(m => m.completed).length;
  const total = goal.milestones.length;
  const progress = total > 0 ? done / total : 0;

  const handleAddMilestone = () => {
    if (!newMilestone.trim()) return;
    addMilestone(goal.id, newMilestone.trim());
    setNewMilestone('');
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]} showsVerticalScrollIndicator={false}>
          <View style={[styles.typeBadge, { backgroundColor: goal.type === 'short' ? colors.primary + '20' : colors.categoryWork + '20' }]}>
            <Text style={[styles.typeText, { color: goal.type === 'short' ? colors.primary : colors.categoryWork, fontFamily: 'Inter_500Medium' }]}>
              {goal.type === 'short' ? 'Short-term' : 'Long-term'}
            </Text>
          </View>

          <Text style={[styles.goalTitle, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>{goal.title}</Text>
          {goal.description ? (
            <Text style={[styles.goalDesc, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>{goal.description}</Text>
          ) : null}

          <View style={[styles.progressCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>Progress</Text>
              <Text style={[styles.progressPct, { color: colors.primary, fontFamily: 'Inter_700Bold' }]}>{Math.round(progress * 100)}%</Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.surfaceSecondary }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${progress * 100}%` }]} />
            </View>
            <Text style={[styles.progressSub, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              {done} of {total} milestones completed
            </Text>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>MILESTONES</Text>
          {goal.milestones.map(m => (
            <View key={m.id} style={[styles.milestoneRow, { borderColor: colors.border }]}>
              <Pressable onPress={() => {
                toggleMilestone(goal.id, m.id);
                if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }} hitSlop={8}>
                <View style={[styles.mCheck, {
                  borderColor: m.completed ? colors.success : colors.textTertiary,
                  backgroundColor: m.completed ? colors.success : 'transparent',
                }]}>
                  {m.completed && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
              </Pressable>
              <Text style={[styles.mText, {
                color: m.completed ? colors.textTertiary : colors.text,
                fontFamily: 'Inter_400Regular',
                textDecorationLine: m.completed ? 'line-through' : 'none',
              }]}>{m.title}</Text>
              <Pressable onPress={() => deleteMilestone(goal.id, m.id)} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.textTertiary} />
              </Pressable>
            </View>
          ))}

          <View style={[styles.addRow, { borderColor: colors.border }]}>
            <TextInput
              style={[styles.addInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
              placeholder="Add milestone..."
              placeholderTextColor={colors.textTertiary}
              value={newMilestone}
              onChangeText={setNewMilestone}
              onSubmitEditing={handleAddMilestone}
              returnKeyType="done"
            />
            <Pressable onPress={handleAddMilestone} hitSlop={8}>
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
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 12 },
  typeText: { fontSize: 12 },
  goalTitle: { fontSize: 24, marginBottom: 8 },
  goalDesc: { fontSize: 15, lineHeight: 22, marginBottom: 20 },
  progressCard: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 24 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressLabel: { fontSize: 15 },
  progressPct: { fontSize: 20 },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 4 },
  progressSub: { fontSize: 12 },
  sectionLabel: { fontSize: 11, letterSpacing: 1, marginBottom: 10 },
  milestoneRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, gap: 10,
  },
  mCheck: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  mText: { flex: 1, fontSize: 15 },
  addRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, gap: 10,
  },
  addInput: { flex: 1, fontSize: 15, padding: 0 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16 },
});

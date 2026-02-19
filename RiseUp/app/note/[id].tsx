import React, { useState } from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, TextInput, useColorScheme, Platform, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { generateId } from '@/lib/storage';
import { ChecklistItem } from '@/lib/types';
import { router, useLocalSearchParams } from 'expo-router';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { notes, updateNote } = useData();

  const note = notes.find(n => n.id === id);
  const [titleValue, setTitleValue] = useState(note?.title || '');
  const [contentValue, setContentValue] = useState(note?.content || '');
  const [newCheckItem, setNewCheckItem] = useState('');

  if (!note) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Note not found</Text>
        </View>
      </View>
    );
  }

  const handleSave = () => {
    updateNote(note.id, { title: titleValue.trim() || 'Untitled', content: contentValue });
  };

  const handleAddCheckItem = () => {
    if (!newCheckItem.trim()) return;
    const items: ChecklistItem[] = [...(note.checklist || []), { id: generateId(), text: newCheckItem.trim(), checked: false }];
    updateNote(note.id, { checklist: items });
    setNewCheckItem('');
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const toggleCheckItem = (itemId: string) => {
    const items = (note.checklist || []).map(c => c.id === itemId ? { ...c, checked: !c.checked } : c);
    updateNote(note.id, { checklist: items });
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const deleteCheckItem = (itemId: string) => {
    const items = (note.checklist || []).filter(c => c.id !== itemId);
    updateNote(note.id, { checklist: items });
  };

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Pressable onPress={() => { handleSave(); router.back(); }} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Pressable onPress={handleSave} hitSlop={8}>
          <Ionicons name="checkmark" size={24} color={colors.primary} />
        </Pressable>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]} showsVerticalScrollIndicator={false}>
          <TextInput
            style={[styles.titleInput, { color: colors.text, fontFamily: 'Inter_700Bold' }]}
            value={titleValue}
            onChangeText={setTitleValue}
            onBlur={handleSave}
            placeholder="Title"
            placeholderTextColor={colors.textTertiary}
          />

          {note.type === 'text' ? (
            <TextInput
              style={[styles.contentInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
              value={contentValue}
              onChangeText={setContentValue}
              onBlur={handleSave}
              placeholder="Start writing..."
              placeholderTextColor={colors.textTertiary}
              multiline
              textAlignVertical="top"
            />
          ) : (
            <View>
              {(note.checklist || []).map(item => (
                <View key={item.id} style={[styles.checkRow, { borderColor: colors.border }]}>
                  <Pressable onPress={() => toggleCheckItem(item.id)} hitSlop={8}>
                    <View style={[styles.checkbox, {
                      borderColor: item.checked ? colors.success : colors.textTertiary,
                      backgroundColor: item.checked ? colors.success : 'transparent',
                    }]}>
                      {item.checked && <Ionicons name="checkmark" size={14} color="#fff" />}
                    </View>
                  </Pressable>
                  <Text style={[styles.checkText, {
                    color: item.checked ? colors.textTertiary : colors.text,
                    fontFamily: 'Inter_400Regular',
                    textDecorationLine: item.checked ? 'line-through' : 'none',
                  }]}>{item.text}</Text>
                  <Pressable onPress={() => deleteCheckItem(item.id)} hitSlop={8}>
                    <Ionicons name="close" size={16} color={colors.textTertiary} />
                  </Pressable>
                </View>
              ))}
              <View style={[styles.addCheckRow, { borderColor: colors.border }]}>
                <TextInput
                  style={[styles.checkInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
                  placeholder="Add item..."
                  placeholderTextColor={colors.textTertiary}
                  value={newCheckItem}
                  onChangeText={setNewCheckItem}
                  onSubmitEditing={handleAddCheckItem}
                  returnKeyType="done"
                />
                <Pressable onPress={handleAddCheckItem} hitSlop={8}>
                  <Ionicons name="add-circle" size={24} color={colors.primary} />
                </Pressable>
              </View>
            </View>
          )}

          <Text style={[styles.dateText, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
            Last edited {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },
  titleInput: { fontSize: 24, marginBottom: 16, padding: 0 },
  contentInput: { fontSize: 16, lineHeight: 24, minHeight: 200, padding: 0 },
  checkRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 10,
  },
  checkbox: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkText: { flex: 1, fontSize: 15 },
  addCheckRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 10,
  },
  checkInput: { flex: 1, fontSize: 15, padding: 0 },
  dateText: { fontSize: 12, marginTop: 24, textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 16 },
});

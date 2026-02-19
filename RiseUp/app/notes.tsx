import React, { useState, useMemo } from 'react';
import {
  StyleSheet, Text, View, FlatList, Pressable, TextInput, Modal,
  useColorScheme, Platform, Alert, KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { NoteType } from '@/lib/types';
import { router } from 'expo-router';

export default function NotesScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { notes, addNote, deleteNote } = useData();
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<NoteType>('text');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return notes;
    const q = search.toLowerCase();
    return notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }, [notes, search]);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addNote(newTitle.trim(), newType, 'General');
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewTitle('');
    setShowAdd(false);
  };

  const handleDelete = (id: string) => {
    if (Platform.OS === 'web') {
      deleteNote(id);
    } else {
      Alert.alert('Delete Note', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteNote(id) },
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
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Notes</Text>
        <Pressable onPress={() => setShowAdd(true)} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={[styles.searchWrap, { paddingHorizontal: 20 }]}>
        <View style={[styles.searchBar, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text, fontFamily: 'Inter_400Regular' }]}
            placeholder="Search notes..."
            placeholderTextColor={colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 50).duration(300)} layout={Layout.springify()}>
            <Pressable
              style={[styles.noteCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push({ pathname: '/note/[id]', params: { id: item.id } })}
            >
              <View style={styles.noteHeader}>
                <Ionicons name={item.type === 'checklist' ? 'list' : 'document-text'} size={18} color={colors.primary} />
                <Text style={[styles.noteTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={16} color={colors.textTertiary} />
                </Pressable>
              </View>
              {item.content ? (
                <Text style={[styles.notePreview, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]} numberOfLines={2}>
                  {item.content}
                </Text>
              ) : (
                <Text style={[styles.notePreview, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                  No content yet
                </Text>
              )}
              <Text style={[styles.noteDate, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
                {new Date(item.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
            </Pressable>
          </Animated.View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>
              {search ? 'No matching notes' : 'No notes yet'}
            </Text>
          </View>
        }
      />

      <Modal visible={showAdd} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowAdd(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 16 }]}>
            <View style={[styles.modalHandle, { backgroundColor: colors.textTertiary }]} />
            <Text style={[styles.modalTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>New Note</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceSecondary, color: colors.text, borderColor: colors.border, fontFamily: 'Inter_400Regular' }]}
              placeholder="Note title..."
              placeholderTextColor={colors.textTertiary}
              value={newTitle}
              onChangeText={setNewTitle}
              autoFocus
            />
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: 'Inter_500Medium' }]}>Type</Text>
            <View style={styles.optionRow}>
              {([{ value: 'text' as const, label: 'Text', icon: 'document-text' as const }, { value: 'checklist' as const, label: 'Checklist', icon: 'list' as const }]).map(t => (
                <Pressable key={t.value} onPress={() => setNewType(t.value)}
                  style={[styles.optionBtn, {
                    backgroundColor: newType === t.value ? colors.primary + '20' : colors.surfaceSecondary,
                    borderColor: newType === t.value ? colors.primary : colors.border,
                  }]}>
                  <Ionicons name={t.icon} size={16} color={newType === t.value ? colors.primary : colors.textSecondary} />
                  <Text style={[styles.optionText, {
                    color: newType === t.value ? colors.primary : colors.textSecondary,
                    fontFamily: 'Inter_500Medium',
                  }]}>{t.label}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleAdd}>
              <Text style={[styles.submitText, { fontFamily: 'Inter_600SemiBold' }]}>Create Note</Text>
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
  searchWrap: { marginBottom: 8 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 12, borderWidth: 1, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, padding: 0 },
  listContent: { paddingHorizontal: 20, paddingTop: 8 },
  noteCard: { padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  noteTitle: { flex: 1, fontSize: 15 },
  notePreview: { fontSize: 13, marginBottom: 6, lineHeight: 18 },
  noteDate: { fontSize: 11 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, marginTop: 12 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, marginBottom: 16 },
  input: { fontSize: 16, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  fieldLabel: { fontSize: 13, marginBottom: 8 },
  optionRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  optionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  optionText: { fontSize: 13 },
  submitBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16 },
});

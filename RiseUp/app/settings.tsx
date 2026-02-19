import React from 'react';
import {
  StyleSheet, Text, View, ScrollView, Pressable, useColorScheme, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { router } from 'expo-router';

function SettingRow({ label, value, onIncrease, onDecrease, colors }: {
  label: string; value: number; onIncrease: () => void; onDecrease: () => void; colors: any;
}) {
  return (
    <View style={[styles.settingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.settingLabel, { color: colors.text, fontFamily: 'Inter_500Medium' }]}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable onPress={onDecrease} style={[styles.stepBtn, { backgroundColor: colors.surfaceSecondary }]}>
          <Ionicons name="remove" size={18} color={colors.text} />
        </Pressable>
        <Text style={[styles.stepValue, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>{value} min</Text>
        <Pressable onPress={onIncrease} style={[styles.stepBtn, { backgroundColor: colors.surfaceSecondary }]}>
          <Ionicons name="add" size={18} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useData();
  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Settings</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold' }]}>POMODORO TIMER</Text>

        <SettingRow
          label="Focus Duration"
          value={settings.focusDuration}
          onIncrease={() => updateSettings({ focusDuration: Math.min(90, settings.focusDuration + 5) })}
          onDecrease={() => updateSettings({ focusDuration: Math.max(5, settings.focusDuration - 5) })}
          colors={colors}
        />

        <SettingRow
          label="Break Duration"
          value={settings.breakDuration}
          onIncrease={() => updateSettings({ breakDuration: Math.min(30, settings.breakDuration + 1) })}
          onDecrease={() => updateSettings({ breakDuration: Math.max(1, settings.breakDuration - 1) })}
          colors={colors}
        />

        <SettingRow
          label="Long Break"
          value={settings.longBreakDuration}
          onIncrease={() => updateSettings({ longBreakDuration: Math.min(60, settings.longBreakDuration + 5) })}
          onDecrease={() => updateSettings({ longBreakDuration: Math.max(5, settings.longBreakDuration - 5) })}
          colors={colors}
        />

        <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: 'Inter_600SemiBold', marginTop: 24 }]}>ABOUT</Text>
        <View style={[styles.aboutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.aboutTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>FocusFlow</Text>
          <Text style={[styles.aboutText, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>
            Your all-in-one productivity companion. All data is stored locally on your device.
          </Text>
          <Text style={[styles.aboutVersion, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>Version 1.0.0</Text>by tahali mehdi
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 22 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 12 },
  sectionTitle: { fontSize: 12, letterSpacing: 1, marginBottom: 12 },
  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 8,
  },
  settingLabel: { fontSize: 15 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontSize: 15, minWidth: 55, textAlign: 'center' },
  aboutCard: { padding: 16, borderRadius: 14, borderWidth: 1 },
  aboutTitle: { fontSize: 18, marginBottom: 6 },
  aboutText: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  aboutVersion: { fontSize: 12 },
});

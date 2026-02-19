import React from 'react';
import { StyleSheet, Text, View, Pressable, useColorScheme, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { router } from 'expo-router';

function MenuItem({ icon, iconColor, title, subtitle, onPress, delay, colors }: {
  icon: keyof typeof Ionicons.glyphMap; iconColor: string; title: string; subtitle: string;
  onPress: () => void; delay: number; colors: any;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400)}>
      <Pressable style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={onPress}>
        <View style={[styles.menuIcon, { backgroundColor: iconColor + '15' }]}>
          <Ionicons name={icon} size={22} color={iconColor} />
        </View>
        <View style={styles.menuText}>
          <Text style={[styles.menuTitle, { color: colors.text, fontFamily: 'Inter_600SemiBold' }]}>{title}</Text>
          <Text style={[styles.menuSub, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>{subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
      </Pressable>
    </Animated.View>
  );
}

export default function MoreScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { goals, notes } = useData();

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, {
          paddingTop: insets.top + 12 + webTopPadding,
          paddingBottom: 100,
        }]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>More</Text>

        <MenuItem
          icon="flag" iconColor="#6366F1"
          title="Goals" subtitle={`${goals.length} goals tracked`}
          onPress={() => router.push('/goals')}
          delay={100} colors={colors}
        />
        <MenuItem
          icon="document-text" iconColor="#3B82F6"
          title="Notes" subtitle={`${notes.length} notes`}
          onPress={() => router.push('/notes')}
          delay={200} colors={colors}
        />
        <MenuItem
          icon="calendar" iconColor="#10B981"
          title="Calendar" subtitle="View your schedule"
          onPress={() => router.push('/calendar')}
          delay={300} colors={colors}
        />
        <MenuItem
          icon="settings" iconColor="#64748B"
          title="Settings" subtitle="Timer & preferences"
          onPress={() => router.push('/settings')}
          delay={400} colors={colors}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  title: { fontSize: 28, marginBottom: 20 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 10,
  },
  menuIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  menuText: { flex: 1 },
  menuTitle: { fontSize: 16, marginBottom: 2 },
  menuSub: { fontSize: 13 },
});

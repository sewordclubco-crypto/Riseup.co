import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, Pressable, useColorScheme, Platform, Vibration,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming, withRepeat, Easing } from 'react-native-reanimated';
import { useThemeColors } from '@/constants/colors';
import { useData } from '@/contexts/DataContext';
import { getToday } from '@/lib/storage';

type TimerState = 'idle' | 'focus' | 'break';

export default function TimerScreen() {
  const colorScheme = useColorScheme();
  const colors = useThemeColors(colorScheme);
  const insets = useSafeAreaInsets();
  const { settings, sessions, addSession } = useData();

  const [state, setState] = useState<TimerState>('idle');
  const [timeLeft, setTimeLeft] = useState(settings.focusDuration * 60);
  const [sessionCount, setSessionCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const today = getToday();
  const todaySessions = sessions.filter(s => s.date === today && s.completed);
  const todayFocusMinutes = todaySessions.reduce((sum, s) => sum + s.focusMinutes, 0);

  const pulseValue = useSharedValue(1);
  const progressValue = useSharedValue(0);

  useEffect(() => {
    if (state === 'focus') {
      pulseValue.value = withRepeat(
        withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        -1, true
      );
    } else {
      pulseValue.value = withTiming(1, { duration: 300 });
    }
  }, [state]);

  const totalDuration = state === 'break' ? settings.breakDuration * 60 : settings.focusDuration * 60;

  useEffect(() => {
    const prog = 1 - (timeLeft / totalDuration);
    progressValue.value = withTiming(prog, { duration: 300 });
  }, [timeLeft, totalDuration]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }],
  }));

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          handleTimerEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [state, settings]);

  const handleTimerEnd = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Vibration.vibrate([0, 500, 200, 500]);
    }
    setState(prev => {
      if (prev === 'focus') {
        addSession({
          date: getToday(),
          focusMinutes: settings.focusDuration,
          breakMinutes: 0,
          completed: true,
        });
        setSessionCount(c => c + 1);
        setTimeLeft(settings.breakDuration * 60);
        return 'break';
      } else {
        setTimeLeft(settings.focusDuration * 60);
        return 'idle';
      }
    });
  }, [settings, addSession]);

  const handleStart = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setState('focus');
    setTimeLeft(settings.focusDuration * 60);
    setTimeout(startTimer, 0);
  };

  const handlePause = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleResume = () => {
    startTimer();
  };

  const handleReset = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setState('idle');
    setTimeLeft(settings.focusDuration * 60);
  };

  useEffect(() => {
    if ((state === 'focus' || state === 'break') && !intervalRef.current && timeLeft > 0) {
      startTimer();
    }
  }, [state]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const webTopPadding = Platform.OS === 'web' ? 67 : 0;

  const stateColor = state === 'focus' ? colors.primary : state === 'break' ? colors.accent : colors.textTertiary;
  const stateLabel = state === 'focus' ? 'Focus Time' : state === 'break' ? 'Break Time' : 'Ready to Focus';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 + webTopPadding }]}>
        <Text style={[styles.title, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>Focus</Text>
      </View>

      <View style={styles.timerArea}>
        <Animated.View entering={FadeIn.duration(600)}>
          <Text style={[styles.stateLabel, { color: stateColor, fontFamily: 'Inter_600SemiBold' }]}>{stateLabel}</Text>
        </Animated.View>

        <Animated.View style={[styles.timerRing, pulseStyle, {
          borderColor: stateColor,
          backgroundColor: stateColor + '08',
        }]}>
          <View style={[styles.timerInner, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.timeText, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>{timeDisplay}</Text>
            <Text style={[styles.sessionLabel, { color: colors.textTertiary, fontFamily: 'Inter_400Regular' }]}>
              Session {sessionCount + (state === 'focus' ? 1 : 0)}
            </Text>
          </View>
        </Animated.View>

        <View style={styles.controls}>
          {state === 'idle' ? (
            <Pressable style={[styles.mainBtn, { backgroundColor: colors.primary }]} onPress={handleStart}>
              <Ionicons name="play" size={28} color="#fff" />
            </Pressable>
          ) : (
            <View style={styles.controlRow}>
              <Pressable style={[styles.controlBtn, { backgroundColor: colors.surfaceSecondary }]} onPress={handleReset}>
                <Ionicons name="refresh" size={22} color={colors.textSecondary} />
              </Pressable>
              {intervalRef.current ? (
                <Pressable style={[styles.mainBtn, { backgroundColor: stateColor }]} onPress={handlePause}>
                  <Ionicons name="pause" size={28} color="#fff" />
                </Pressable>
              ) : (
                <Pressable style={[styles.mainBtn, { backgroundColor: stateColor }]} onPress={handleResume}>
                  <Ionicons name="play" size={28} color="#fff" />
                </Pressable>
              )}
              <Pressable style={[styles.controlBtn, { backgroundColor: colors.surfaceSecondary }]} onPress={handleReset}>
                <Ionicons name="stop" size={22} color={colors.error} />
              </Pressable>
            </View>
          )}
        </View>
      </View>

      <Animated.View entering={FadeIn.delay(300).duration(400)} style={[styles.statsRow, { borderTopColor: colors.border }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>{sessionCount}</Text>
          <Text style={[styles.statDesc, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>Sessions</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>{todayFocusMinutes}m</Text>
          <Text style={[styles.statDesc, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>Focus Today</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.text, fontFamily: 'Inter_700Bold' }]}>{settings.focusDuration}m</Text>
          <Text style={[styles.statDesc, { color: colors.textSecondary, fontFamily: 'Inter_400Regular' }]}>Duration</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 28 },
  timerArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 40 },
  stateLabel: { fontSize: 16, marginBottom: 24, textTransform: 'uppercase', letterSpacing: 2 },
  timerRing: {
    width: 240, height: 240, borderRadius: 120, borderWidth: 4,
    alignItems: 'center', justifyContent: 'center',
  },
  timerInner: {
    width: 210, height: 210, borderRadius: 105, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  timeText: { fontSize: 48 },
  sessionLabel: { fontSize: 13, marginTop: 4 },
  controls: { marginTop: 32 },
  controlRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  mainBtn: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  controlBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  statsRow: {
    flexDirection: 'row', paddingVertical: 20, paddingHorizontal: 20, borderTopWidth: 1, marginBottom: 100,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 22, marginBottom: 2 },
  statDesc: { fontSize: 12 },
  statDivider: { width: 1, height: 40 },
});

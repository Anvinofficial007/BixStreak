import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Animated } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getStreakData } from '../utils/storage';
import { colors } from '../theme/colors';

export default function HomeScreen({ navigation }) {
  const [streakData, setStreakData] = useState({ streak: 0, todayTime: 0, isCompletedToday: false });
  const scaleAnim = useState(new Animated.Value(1))[0];

  const loadData = async () => {
    const data = await getStreakData();
    setStreakData(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    if (streakData.isCompletedToday) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.2, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true }),
      ]).start();
    }
  }, [streakData.isCompletedToday]);

  const MIN_TIME = 300; // 5 minutes in seconds
  const progressPercent = Math.min((streakData.todayTime / MIN_TIME) * 100, 100);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>BixStreak</Text>
      </View>

      <View style={styles.widgetCard}>
        <Animated.View style={[styles.streakContainer, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.flameIcon}>🔥</Text>
          <Text style={styles.streakNumber}>{streakData.streak}</Text>
        </Animated.View>
        <Text style={styles.streakLabel}>Day Streak</Text>

        <View style={styles.progressContainer}>
          <View style={styles.progressBarBackground}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {streakData.isCompletedToday 
              ? "Goal Reached! Awesome job today." 
              : `Practice Time: ${Math.floor(streakData.todayTime / 60)}m ${streakData.todayTime % 60}s / 5m`}
          </Text>
        </View>
      </View>

      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Practice')}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {streakData.isCompletedToday ? "Practice More" : "Start Practice"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  widgetCard: {
    margin: 20,
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    borderWidth: 2,
    borderColor: colors.border,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  flameIcon: {
    fontSize: 50,
    marginRight: 10,
  },
  streakNumber: {
    fontSize: 64,
    fontWeight: '900',
    color: colors.secondaryDark,
  },
  streakLabel: {
    fontSize: 18,
    color: colors.textLight,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 30,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
  },
  progressBarBackground: {
    width: '100%',
    height: 16,
    backgroundColor: colors.border,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  progressText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  actionContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: colors.primaryDark,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

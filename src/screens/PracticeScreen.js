import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { addPracticeTime, getStreakData } from '../utils/storage';
import { colors } from '../theme/colors';

export default function PracticeScreen({ navigation }) {
  const [sessionTime, setSessionTime] = useState(0);
  const [totalTimeToday, setTotalTimeToday] = useState(0);
  const [isGoalReached, setIsGoalReached] = useState(false);
  const sessionTimeRef = useRef(0);
  const timerIntervalRef = useRef(null);
  
  useEffect(() => {
    // Fetch initial time
    const initData = async () => {
      const data = await getStreakData();
      setTotalTimeToday(data.todayTime);
      if (data.todayTime >= 300) {
        setIsGoalReached(true);
      }
    };
    initData();

    // Start tracking time in the background
    timerIntervalRef.current = setInterval(async () => {
      sessionTimeRef.current += 1;
      setSessionTime(sessionTimeRef.current);
      
      setTotalTimeToday(prev => {
        const newTotal = prev + 1;
        if (newTotal === 300) {
          setIsGoalReached(true);
        }
        return newTotal;
      });
      
      // Every 5 seconds, sync with storage so we don't lose progress if app crashes
      if (sessionTimeRef.current % 5 === 0) {
        const { newlyCompleted } = await addPracticeTime(5);
        if (newlyCompleted) {
          Alert.alert("Goal Reached! 🌟", "You've practiced for 5 minutes today. Your streak increased!", [
            { text: "Keep Going", style: "cancel" },
            { text: "Go Home", onPress: () => navigation.navigate("Home") }
          ]);
        }
      }
    }, 1000);

    return () => {
      // Clean up and save any remaining odd seconds when unmounting
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      const remainder = sessionTimeRef.current % 5;
      if (remainder > 0) {
        addPracticeTime(remainder);
      }
    };
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDisplayTime = () => {
    return `${formatTime(Math.min(totalTimeToday, 300))} / 05:00`;
  };

  return (
    <View style={styles.container}>
      <WebView 
        source={{ uri: 'https://www.indiabix.com/' }} 
        style={styles.webview}
        startInLoadingState={true}
      />
      <View style={[styles.overlay, isGoalReached && styles.overlaySuccess]}>
        <Text style={[styles.timerText, isGoalReached && styles.timerTextSuccess]}>
          {isGoalReached ? "Goal Reached! 🎉" : getDisplayTime()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  webview: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  overlaySuccess: {
    backgroundColor: '#4CAF50',
  },
  timerText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timerTextSuccess: {
    color: '#fff',
  }
});

import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { addPracticeTime } from '../utils/storage';
import { colors } from '../theme/colors';

export default function PracticeScreen({ navigation }) {
  const [sessionTime, setSessionTime] = useState(0);
  const sessionTimeRef = useRef(0);
  const timerIntervalRef = useRef(null);
  
  useEffect(() => {
    // Start tracking time in the background
    timerIntervalRef.current = setInterval(async () => {
      sessionTimeRef.current += 1;
      setSessionTime(sessionTimeRef.current);
      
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

  return (
    <View style={styles.container}>
      <WebView 
        source={{ uri: 'https://www.indiabix.com/' }} 
        style={styles.webview}
        startInLoadingState={true}
      />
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
  }
});

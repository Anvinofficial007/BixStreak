import AsyncStorage from '@react-native-async-storage/async-storage';

const STREAK_KEY = '@bixstreak_count';
const LAST_DATE_KEY = '@bixstreak_last_date';
const TODAY_TIME_KEY = '@bixstreak_today_time'; // Track time spent today
const LAST_PRACTICE_DATE_KEY = '@bixstreak_last_practice_date'; // Track the date for today's time

// Helper to get today's date string in YYYY-MM-DD
const getTodayString = () => new Date().toISOString().split('T')[0];

export const getStreakData = async () => {
  try {
    const streakStr = await AsyncStorage.getItem(STREAK_KEY);
    const lastDate = await AsyncStorage.getItem(LAST_DATE_KEY);
    const todayTimeStr = await AsyncStorage.getItem(TODAY_TIME_KEY);
    const lastPracticeDate = await AsyncStorage.getItem(LAST_PRACTICE_DATE_KEY);
    
    let streak = streakStr ? parseInt(streakStr, 10) : 0;
    let todayTime = todayTimeStr ? parseInt(todayTimeStr, 10) : 0;
    
    const today = getTodayString();
    
    if (lastPracticeDate !== today) {
      // It's a new day for practice!
      todayTime = 0; // Reset today's time
      await AsyncStorage.setItem(TODAY_TIME_KEY, '0');
      await AsyncStorage.setItem(LAST_PRACTICE_DATE_KEY, today);
    }
    
    if (lastDate && lastDate !== today) {
      // Check if the streak is broken
      const lastDateObj = new Date(lastDate);
      const todayObj = new Date(today);
      const diffTime = Math.abs(todayObj - lastDateObj);
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays > 1) {
        // Streak broken
        streak = 0;
        await AsyncStorage.setItem(STREAK_KEY, '0');
      }
    }
    
    return { streak, todayTime, isCompletedToday: lastDate === today && todayTime >= 300 }; // 300 seconds = 5 min minimum
  } catch (e) {
    console.error("Error reading streak data", e);
    return { streak: 0, todayTime: 0, isCompletedToday: false };
  }
};

export const addPracticeTime = async (secondsToAdd) => {
  try {
    const today = getTodayString();
    const data = await getStreakData();
    let { streak, todayTime } = data;
    const lastDate = await AsyncStorage.getItem(LAST_DATE_KEY);
    
    let newTodayTime = todayTime + secondsToAdd;
    await AsyncStorage.setItem(TODAY_TIME_KEY, newTodayTime.toString());
    await AsyncStorage.setItem(LAST_PRACTICE_DATE_KEY, today);
    
    // If they hit the 5 min (300 sec) mark just now, increment streak!
    if (todayTime < 300 && newTodayTime >= 300) {
      // Check if they already have a streak recorded for today just in case
      if (lastDate !== today) {
        streak += 1;
        await AsyncStorage.setItem(STREAK_KEY, streak.toString());
        await AsyncStorage.setItem(LAST_DATE_KEY, today);
        return { streak, time: newTodayTime, newlyCompleted: true };
      }
    }
    
    return { streak, time: newTodayTime, newlyCompleted: false };
  } catch (e) {
    console.error("Error adding practice time", e);
    return { streak: 0, time: 0, newlyCompleted: false };
  }
};

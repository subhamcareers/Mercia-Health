import { useCallback, useState } from 'react';
import { supabase } from '../supabase';

export function useGamification() {
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const DEVICE_USER_ID = '00000000-0000-0000-0000-000000000000'; // Hardcoded bypass

  const fetchProfileStats = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('xp_points, streak_days')
      .eq('id', DEVICE_USER_ID)
      .single();

    if (!error && data) {
      setXp(data.xp_points);
      setStreak(data.streak_days);
    }
  }, []);

  const awardXP = async (pointsToAdd: number) => {
    try {
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', DEVICE_USER_ID)
        .single();

      if (currentProfile) {
        const today = new Date().toISOString().split('T')[0]; 
        let newStreak = currentProfile.streak_days;
        
        if (currentProfile.last_logged_date !== today) {
           newStreak += 1;
        }

        const newXp = currentProfile.xp_points + pointsToAdd;

        await supabase
          .from('profiles')
          .update({ xp_points: newXp, streak_days: newStreak, last_logged_date: today })
          .eq('id', DEVICE_USER_ID);

        setXp(newXp);
        setStreak(newStreak);
      }
    } catch (error) {
      console.error("Failed to update XP:", error);
    }
  };

  return { xp, streak, fetchProfileStats, awardXP };
}
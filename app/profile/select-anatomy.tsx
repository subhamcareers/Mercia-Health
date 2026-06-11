import * as Haptics from 'expo-haptics';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../supabase';

export default function AnatomySelector() {
  const updateGender = async (gender: 'male' | 'female') => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Get the current user session
    const { data: { session } } = await supabase.auth.getSession();
    
    // Update the profiles table
    await supabase
      .from('profiles')
      .update({ gender })
      .eq('id', session?.user.id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Your Anatomy</Text>
      <View style={styles.choiceContainer}>
        <TouchableOpacity style={styles.card} onPress={() => updateGender('male')}>
          <Text style={styles.cardText}>Male</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.card} onPress={() => updateGender('female')}>
          <Text style={styles.cardText}>Female</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 24, textAlign: 'center', marginBottom: 20 },
  choiceContainer: { flexDirection: 'row', justifyContent: 'space-around' },
  card: { padding: 40, backgroundColor: '#1e293b', borderRadius: 20 }
});
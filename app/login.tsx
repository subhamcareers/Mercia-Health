import * as Haptics from 'expo-haptics';
import { Button, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../supabase'; // Import your client

export default function LoginScreen() {
  async function signInWithGoogle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) console.log(error);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Mercia</Text>
      <View style={styles.buttonContainer}>
        <Button title="Enter Mercia (Login)" onPress={signInWithGoogle} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 40 },
  buttonContainer: { width: '80%', padding: 20, backgroundColor: '#3b82f6', borderRadius: 15 }
});
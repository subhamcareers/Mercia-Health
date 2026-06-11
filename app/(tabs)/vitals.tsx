import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../supabase'; // Using your existing database connection

// ==========================================
// NEW: Gamification Engine Import
// ==========================================
import { useGamification } from '../../hooks/useGamification';

export default function VitalsScreen() {
  
  // ==========================================
  // THE BRAIN (State Management)
  // ==========================================
  const [painLevel, setPainLevel] = useState<number>(0);
  const [bloodPressure, setBloodPressure] = useState<string>('');
  const [heartRate, setHeartRate] = useState<string>('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Initialize the XP engine
  const { awardXP } = useGamification();

  const submitVitals = async () => {
    setIsSubmitting(true);
    setSuccessMessage(null);

    try {
      // 1. Send data to Supabase
      const { error } = await supabase
        .from('vitals')
        .insert([{
          pain_level: painLevel,
          blood_pressure: bloodPressure || null, // Optional field
          heart_rate: heartRate ? parseInt(heartRate) : null // Optional field
        }]);

      if (error) throw error;

      // ==========================================
      // 💥 2. AWARD XP HERE 💥
      // ==========================================
      await awardXP(50); // Give them 50 XP for logging vitals!

      // 3. Show success and reset form
      setSuccessMessage("✅ Vitals logged! +50 XP Earned!");
      setPainLevel(0);
      setBloodPressure('');
      setHeartRate('');

      // Clear the success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);

    } catch (error) {
      console.error("Error saving vitals:", error);
      alert("Failed to save vitals. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // THE BODY (UI)
  // ==========================================
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        
        <Text style={styles.title}>Daily Check-in</Text>
        <Text style={styles.subtitle}>How are you feeling today?</Text>

        <View style={styles.card}>
          {/* Pain Scale Section */}
          <Text style={styles.label}>Pain Level: <Text style={styles.boldLabel}>{painLevel}/10</Text></Text>
          <Text style={styles.helperText}>0 is no pain, 10 is worst possible pain.</Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10}
            step={1}
            value={painLevel}
            onValueChange={setPainLevel}
            minimumTrackTintColor="#FF8A65" // Orange accent
            maximumTrackTintColor="#E0E0E0"
            thumbTintColor="#FF8A65"
          />

          {/* Blood Pressure Section */}
          <Text style={styles.label}>Blood Pressure (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 120/80"
            placeholderTextColor="#999"
            value={bloodPressure}
            onChangeText={setBloodPressure}
            keyboardType="default" // Needs default to type the slash '/'
          />

          {/* Heart Rate Section */}
          <Text style={styles.label}>Heart Rate (bpm) (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 72"
            placeholderTextColor="#999"
            value={heartRate}
            onChangeText={setHeartRate}
            keyboardType="numeric" // Number pad pops up
          />

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, isSubmitting && styles.disabledButton]} 
            onPress={submitVitals}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Save Daily Log</Text>
            )}
          </TouchableOpacity>

          {/* Success Banner */}
          {successMessage && (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40, alignItems: 'center' },
  
  title: { fontSize: 28, fontWeight: 'bold', marginTop: 40, width: '100%' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 5, marginBottom: 20, width: '100%' },
  
  card: {
    backgroundColor: '#fff',
    width: '100%',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  
  label: { fontSize: 16, color: '#333', marginTop: 15, fontWeight: '500' },
  boldLabel: { fontWeight: 'bold', color: '#111', fontSize: 18 },
  helperText: { fontSize: 12, color: '#999', marginBottom: 10 },
  
  slider: { width: '100%', height: 40, marginBottom: 10 },
  
  input: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    marginTop: 8,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  
  submitButton: { backgroundColor: '#673AB7', padding: 15, borderRadius: 10, marginTop: 30, alignItems: 'center' },
  disabledButton: { backgroundColor: '#B39DDB' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  
  successBanner: { backgroundColor: '#E8F5E9', padding: 15, borderRadius: 10, marginTop: 20, alignItems: 'center', borderColor: '#4CAF50', borderWidth: 1 },
  successText: { color: '#2E7D32', fontWeight: 'bold' }
});
import { Ionicons } from '@expo/vector-icons'; // NEW: Professional Icons
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCamera } from '../../hooks/useCamera';
import { useReminders } from '../../hooks/useReminders';


import { useFocusEffect } from 'expo-router';

import { useGamification } from '../../hooks/useGamification';
import { supabase } from '../../supabase';


export default function ProfileScreen() {
  const { testInstantNotification, scheduleDailyReminder } = useReminders();
  const { takePhoto, pickFromGallery, imageUri, loadingStep, extractedData } = useCamera(); 
  
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [reminderSetFor, setReminderSetFor] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const { xp, streak, fetchProfileStats } = useGamification();

  useFocusEffect(
    useCallback(() => {
      fetchProfileStats();
    }, [fetchProfileStats])
  );

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: Linking.createURL('/(tabs)/profile'), skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, Linking.createURL('/(tabs)/profile'));
        if (result.type === 'success') Alert.alert("Success", "Successfully connected with Google!");
      }
    } catch (error: any) {
      Alert.alert("Authentication Error", error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const onTimeSelected = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
      const hours = selectedDate.getHours();
      const minutes = selectedDate.getMinutes();
      scheduleDailyReminder("Time for your check-in!", "Take a second to log your vitals.", hours, minutes);
      setReminderSetFor(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Hero Stats</Text>

        {/* GAMIFICATION STATS CARD */}
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <View style={styles.iconCircleBlue}>
              <Ionicons name="star" size={24} color="#3b82f6" />
            </View>
            <View>
              <Text style={styles.statValue}>{xp}</Text>
              <Text style={styles.statLabel}>Total XP</Text>
            </View>
          </View>
          
          <View style={styles.statPill}>
            <View style={styles.iconCircleOrange}>
              <Ionicons name="flame" size={24} color="#f97316" />
            </View>
            <View>
              <Text style={styles.statValue}>{streak} Days</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>
        </View>
        
        {/* Interactive Sync Button */}
        <TouchableOpacity style={[styles.googleButton, authLoading && { opacity: 0.7 }]} onPress={handleGoogleSignIn} disabled={authLoading}>
          {authLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={styles.btnRow}>
              <Ionicons name="logo-google" size={20} color="#fff" />
              <Text style={styles.buttonText}>Sync with Google</Text>
            </View>
          )}
        </TouchableOpacity>
        
        {/* Reminder Card */}
        <View style={styles.reminderCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="notifications" size={20} color="#0f172a" />
            <Text style={styles.cardTitle}>Daily Check-in</Text>
          </View>
          <Text style={styles.cardSubtitle}>{reminderSetFor ? `Alarm active for ${reminderSetFor}` : 'No daily alarm set.'}</Text>
          <TouchableOpacity style={styles.timeButton} onPress={() => setShowPicker(true)}>
            <Text style={styles.buttonText}>Set Alarm Time</Text>
          </TouchableOpacity>
          {showPicker && <DateTimePicker value={date} mode="time" onChange={onTimeSelected} />}
        </View>

        {/* Scanner Section */}
        <View style={styles.scannerSection}>
          <Text style={styles.sectionTitle}>Medical Scanner</Text>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.scanButton, loadingStep && styles.disabledButton]} onPress={takePhoto} disabled={!!loadingStep}>
              <Ionicons name="camera" size={20} color="#fff" />
              <Text style={styles.buttonText}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.galleryButton, loadingStep && styles.disabledButton]} onPress={pickFromGallery} disabled={!!loadingStep}>
              <Ionicons name="images" size={20} color="#fff" />
              <Text style={styles.buttonText}>Gallery</Text>
            </TouchableOpacity>
          </View>

          {/* High-Tech Loading State */}
          {loadingStep && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#3b82f6" />
              <View style={styles.loadingTextStack}>
                <Text style={styles.loadingHeader}>AI Processing</Text>
                <Text style={styles.loadingText}>{loadingStep}</Text>
              </View>
            </View>
          )}

          {/* The Result Card */}
          {extractedData && !loadingStep && (
            <View style={styles.successCard}>
              <View style={styles.successHeaderRow}>
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text style={styles.successHeader}>Securely Logged</Text>
              </View>
              <Text style={styles.medText}>Medicine: <Text style={styles.bold}>{extractedData.medicine}</Text></Text>
              <Text style={styles.medText}>Dosage: <Text style={styles.bold}>{extractedData.dosage}</Text></Text>
            </View>
          )}

          {/* Professional Image Preview */}
          {imageUri && (
             <View style={styles.imagePreviewContainer}>
               <Image source={{ uri: imageUri }} style={styles.preview} />
               <View style={styles.imageOverlay}>
                 <Ionicons name="scan-outline" size={40} color="rgba(255,255,255,0.5)" />
               </View>
             </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { alignItems: 'center', paddingBottom: 120 }, // Extra padding for the floating tab bar
  title: { fontSize: 28, fontWeight: '900', marginTop: 40, color: '#0f172a' },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', width: '85%', marginTop: 20 },
  statPill: { flex: 0.48, backgroundColor: '#fff', padding: 15, borderRadius: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  iconCircleBlue: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  iconCircleOrange: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff7ed', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  statValue: { fontSize: 20, fontWeight: '900', color: '#0f172a' },
  statLabel: { fontSize: 13, color: '#64748b', fontWeight: '600' },

  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  googleButton: { backgroundColor: '#3b82f6', padding: 16, borderRadius: 14, marginTop: 20, width: '85%', alignItems: 'center', shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  
  reminderCard: { backgroundColor: '#fff', width: '85%', padding: 24, borderRadius: 20, marginTop: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  cardSubtitle: { fontSize: 14, color: '#64748b', marginBottom: 20 },
  timeButton: { backgroundColor: '#0f172a', padding: 16, borderRadius: 12, alignItems: 'center' },
  
  scannerSection: { width: '85%', marginTop: 30 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#0f172a' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 15 },
  
  scanButton: { backgroundColor: '#0f172a', padding: 16, borderRadius: 12, flex: 0.48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  galleryButton: { backgroundColor: '#334155', padding: 16, borderRadius: 12, flex: 0.48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, 
  disabledButton: { backgroundColor: '#cbd5e1' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  
  loadingContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eff6ff', padding: 20, borderRadius: 16, width: '100%', marginVertical: 10, borderWidth: 1, borderColor: '#bfdbfe' },
  loadingTextStack: { marginLeft: 15 },
  loadingHeader: { color: '#1e3a8a', fontWeight: 'bold', fontSize: 16 },
  loadingText: { color: '#3b82f6', fontSize: 14, marginTop: 2 },
  
  successCard: { backgroundColor: '#f0fdf4', padding: 20, borderRadius: 16, width: '100%', marginVertical: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  successHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  successHeader: { color: '#166534', fontWeight: 'bold', fontSize: 16 },
  medText: { fontSize: 15, color: '#334155', marginBottom: 4 },
  bold: { fontWeight: 'bold', color: '#0f172a' },
  
  imagePreviewContainer: { width: '100%', height: 220, marginTop: 15, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
  preview: { width: '100%', height: '100%', opacity: 0.8 },
  imageOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(15, 23, 42, 0.2)' }
});
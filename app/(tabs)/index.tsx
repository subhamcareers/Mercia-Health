import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import BodyMap3D from '../../components/BodyMap3D';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../supabase';

export default function Dashboard() {
  // --- CORE UI STATE ---
  const { session, signInWithGoogle, signOut } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);
  const [allowMultiSelect, setAllowMultiSelect] = useState(false);
  
  // Profile Settings
  const [gender, setGender] = useState('Female'); 
  const [waterReminders, setWaterReminders] = useState(true);
  const [greeting, setGreeting] = useState('Good Morning,');
  const [currentDate, setCurrentDate] = useState('');

  // --- HEALTH METRICS STATE ---
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [water, setWater] = useState(2.0);
  const [sleep, setSleep] = useState(6.5);
  const [steps, setSteps] = useState(4500);

  // --- EMOTIONAL & HOLISTIC STATE ---
  const [mood, setMood] = useState('');
  const [energy, setEnergy] = useState('');
  const [digestion, setDigestion] = useState('');
  
  // --- FEMALE SPECIFIC STATE ---
  const [periodFlow, setPeriodFlow] = useState('');
  const [periodSymptoms, setPeriodSymptoms] = useState<string[]>([]);

  // --- LIFECYCLE (Time & Greetings) ---
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning,');
    else if (hour < 18) setGreeting('Good Afternoon,');
    else setGreeting('Good Evening,');

    const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('en-US', dateOptions));
  }, []);

  // --- HANDLERS ---
  const clearSelections = () => setSelectedRegions([]);
  const adjustWater = (amount: number) => setWater(prev => Math.max(0, Number((prev + amount).toFixed(1))));
  const adjustSleep = (amount: number) => setSleep(prev => Math.max(0, Number((prev + amount).toFixed(1))));

  const togglePeriodSymptom = (symptom: string) => {
    setPeriodSymptoms(prev => 
      prev.includes(symptom) ? prev.filter(s => s !== symptom) : [...prev, symptom]
    );
  };

  const saveDailyLog = async () => {
    const healthRecord = {
      gender_mode: gender,
      vitals: { water_liters: water, sleep_hours: sleep, steps: steps },
      mental_state: { mood: mood, energy: energy },
      holistic_state: { digestion: digestion },
      female_cycle: gender === 'Female' ? { flow: periodFlow, symptoms: periodSymptoms } : null,
      physical_pain_regions: selectedRegions,
      logged_at: new Date().toISOString(), 
    };

    try {
      const { data, error } = await supabase.from('daily_logs').insert([healthRecord]);

      if (error) {
        console.error("DB Error:", error.message);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Toast.show({
          type: 'error',
          text1: 'Save Failed',
          text2: 'Could not connect to the database. Try again.',
          position: 'top',
        });
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Toast.show({
          type: 'success',
          text1: '⚔️ Quest Complete!',
          text2: 'Your daily health record has been secured.',
          position: 'top',
          visibilityTime: 3000, 
        });
        
        clearSelections();
        setPeriodSymptoms([]);
        setMood('');
        setEnergy('');
      }
    } catch (err) {
      console.error("Network Error:", err);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Toast.show({
        type: 'error',
        text1: 'Network Error',
        text2: 'Please check your internet connection.',
        position: 'top',
      });
    }
  };

  const dynamicBackground = gender === 'Female' ? '#FFF0EB' : '#F4F9FF'; 

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: dynamicBackground }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* App Header & Profile */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}</Text>
            <View style={styles.dateNavigator}>
              <Ionicons name="chevron-back" size={18} color="#666" />
              <Text style={styles.dateText}>Today, {currentDate}</Text>
              <Ionicons name="chevron-forward" size={18} color="#ccc" />
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.profileAvatar}
            onPress={() => setProfileVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name={gender === 'Female' ? "woman" : "man"} size={24} color="#007AFF" />
          </TouchableOpacity>
        </View>

        {/* --- INTERACTIVE VITALS TRACKER --- */}
        <Text style={styles.sectionTitle}>Daily Vitals</Text>
        <View style={styles.vitalsRow}>
          <View style={styles.vitalCard}>
            <Ionicons name="water" size={24} color="#007AFF" />
            <Text style={styles.vitalLabel}>Water (L)</Text>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => adjustWater(-0.25)} hitSlop={10}>
                <Ionicons name="remove-circle" size={28} color="#E5E5EA" />
              </TouchableOpacity>
              <Text style={styles.vitalValue}>{water}</Text>
              <TouchableOpacity onPress={() => adjustWater(0.25)} hitSlop={10}>
                <Ionicons name="add-circle" size={28} color="#007AFF" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.vitalCard}>
            <Ionicons name="moon" size={24} color="#5856D6" />
            <Text style={styles.vitalLabel}>Sleep (Hr)</Text>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => adjustSleep(-0.5)} hitSlop={10}>
                <Ionicons name="remove-circle" size={28} color="#E5E5EA" />
              </TouchableOpacity>
              <Text style={styles.vitalValue}>{sleep}</Text>
              <TouchableOpacity onPress={() => adjustSleep(0.5)} hitSlop={10}>
                <Ionicons name="add-circle" size={28} color="#5856D6" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* --- FEMALE CYCLE TRACKER (CONDITIONAL) --- */}
        {gender === 'Female' && (
          <>
            <Text style={styles.sectionTitle}>Cycle & Hormones</Text>
            <View style={styles.trackerCard}>
              <Text style={styles.subLabel}>Current Flow</Text>
              <View style={styles.pillContainer}>
                {['None', 'Spotting', 'Light', 'Medium', 'Heavy'].map((level) => (
                  <TouchableOpacity 
                    key={level} 
                    style={[styles.pill, periodFlow === level && styles.pillActiveFemale]}
                    onPress={() => setPeriodFlow(level)}
                  >
                    <Text style={[styles.pillText, periodFlow === level && styles.pillTextActive]}>{level}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.subLabel, { marginTop: 15 }]}>Symptoms</Text>
              <View style={styles.pillContainer}>
                {['Cramps', 'Bloating', 'Tender Breasts', 'Acne', 'Cravings'].map((symp) => (
                  <TouchableOpacity 
                    key={symp} 
                    style={[styles.pill, periodSymptoms.includes(symp) && styles.pillActiveFemale]}
                    onPress={() => togglePeriodSymptom(symp)}
                  >
                    <Text style={[styles.pillText, periodSymptoms.includes(symp) && styles.pillTextActive]}>{symp}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}

        {/* --- EMOTIONAL & MENTAL WELLBEING --- */}
        <Text style={styles.sectionTitle}>Emotional State</Text>
        <View style={styles.trackerCard}>
          <Text style={styles.subLabel}>Primary Mood</Text>
          <View style={styles.pillContainer}>
            {['Calm', 'Happy', 'Anxious', 'Depressed', 'Irritable', 'Apathetic', 'Overwhelmed'].map((state) => (
              <TouchableOpacity 
                key={state} 
                style={[styles.pill, mood === state && styles.pillActive]}
                onPress={() => setMood(state)}
              >
                <Text style={[styles.pillText, mood === state && styles.pillTextActive]}>{state}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.subLabel, { marginTop: 15 }]}>Energy Levels</Text>
          <View style={styles.pillContainer}>
            {['Exhausted', 'Sluggish', 'Normal', 'Energetic', 'Restless'].map((level) => (
              <TouchableOpacity 
                key={level} 
                style={[styles.pill, energy === level && styles.pillActive]}
                onPress={() => setEnergy(level)}
              >
                <Text style={[styles.pillText, energy === level && styles.pillTextActive]}>{level}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* --- HOLISTIC HEALTH (DIGESTION/GUT) --- */}
        <Text style={styles.sectionTitle}>Gut & Digestion</Text>
        <View style={styles.pillContainer}>
          {['Great', 'Bloated', 'Acid Reflux', 'Nausea', 'Constipation'].map((state) => (
            <TouchableOpacity 
              key={state} 
              style={[styles.pill, digestion === state && styles.pillActive]}
              onPress={() => setDigestion(state)}
            >
              <Text style={[styles.pillText, digestion === state && styles.pillTextActive]}>{state}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* --- PHYSICAL PAIN 3D TRIGGER --- */}
        <Text style={styles.sectionTitle}>Physical Pain & Anatomy</Text>
        <TouchableOpacity 
          style={styles.painButton} 
          activeOpacity={0.9}
          onPress={() => setModalVisible(true)}
        >
          <View style={styles.painButtonContent}>
            <Ionicons name="body-outline" size={32} color="#fff" />
            <View style={{ marginLeft: 15 }}>
              <Text style={styles.painTitle}>Log Physical Pain</Text>
              <Text style={styles.painSubtitle}>
                {selectedRegions.length > 0 
                  ? `${selectedRegions.length} Regions Tracked` 
                  : 'Tap to open the 3D body map'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#fff" />
        </TouchableOpacity>

        {selectedRegions.length > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Targeted Pain Zones:</Text>
            <View style={styles.summaryBadgeRow}>
              {selectedRegions.map(region => (
                <View key={region} style={styles.summaryBadge}>
                  <Text style={styles.summaryBadgeText}>{region}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.saveDayButton} onPress={saveDailyLog} activeOpacity={0.8}>
          <Text style={styles.saveDayButtonText}>Save Today's Record</Text>
          <Ionicons name="checkmark-circle" size={24} color="#fff" />
        </TouchableOpacity>

      </ScrollView>

      {/* --- PROFILE & SETTINGS MODAL --- */}
      <Modal 
  animationType="fade" 
  transparent={true} 
  visible={profileVisible} 
  onRequestClose={() => setProfileVisible(false)} // <-- This is required for Android
>
        <View style={styles.modalOverlay}>
          <View style={styles.profileModalContent}>
            
            {/* Header with Close Button */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Profile & Settings</Text>
              <TouchableOpacity onPress={() => setProfileVisible(false)}>
                <Ionicons name="close-circle" size={32} color="#E5E5EA" />
              </TouchableOpacity>
            </View>

            {/* DYNAMIC AUTH SECTION */}
            {!session ? (
              <View style={[styles.profileDetailsRow, { flexDirection: 'column', alignItems: 'flex-start' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                  <View style={[styles.profileAvatar, { width: 80, height: 80, borderRadius: 40, backgroundColor: '#E5E5EA' }]}>
                    <Ionicons name="person" size={40} color="#888" />
                  </View>
                  <View style={{ marginLeft: 20 }}>
                    <Text style={{ fontSize: 22, fontWeight: '800' }}>Guest User</Text>
                    <Text style={{ color: '#666', marginTop: 4 }}>Unregistered</Text>
                  </View>
                </View>
                {/* Google Sign In Button */}
                
<TouchableOpacity 
  style={[styles.saveDayButton, { width: '100%', marginTop: 20, backgroundColor: '#4285F4' }]} 
  onPress={() => {
    try {
      console.log("Google Button Triggered"); // Checks your terminal
      signInWithGoogle();
    } catch (error) {
      alert("Auth Error: Check your terminal");
    }
  }}
>
  <Ionicons name="logo-google" size={20} color="#fff" />
  <Text style={styles.saveDayButtonText}>Connect Google</Text>
</TouchableOpacity>
              </View>
            ) : (
              <View style={[styles.profileDetailsRow, { flexDirection: 'column', alignItems: 'flex-start' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
                  <View style={[styles.profileAvatar, { width: 80, height: 80, borderRadius: 40, backgroundColor: '#dcfce7' }]}>
                    <Ionicons name="person" size={40} color="#10b981" />
                  </View>
                  <View style={{ marginLeft: 20, flex: 1 }}>
                    <Text style={{ fontSize: 22, fontWeight: '800' }}>
                      {session.user.user_metadata?.full_name || 'Hero'}
                    </Text>
                    <Text style={{ color: '#666', marginTop: 4, fontSize: 12 }}>
                      {session.user.email}
                    </Text>
                  </View>
                </View>
                {/* Sign Out Button */}
                <TouchableOpacity 
                  style={[styles.saveDayButton, { width: '100%', marginTop: 20, backgroundColor: '#F2F2F7' }]} 
                  onPress={signOut}
                >
                  <Text style={[styles.saveDayButtonText, { color: '#FF3B30' }]}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.sectionTitle}>Account Preferences</Text>
            <View style={styles.settingRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="transgender" size={24} color="#007AFF" />
                <Text style={styles.settingLabel}>App Gender Mode</Text>
              </View>
              <View style={{ flexDirection: 'row', backgroundColor: '#F0F4F8', borderRadius: 12, padding: 4 }}>
                <TouchableOpacity 
                  style={[styles.genderToggleBtn, gender === 'Female' && styles.genderToggleActive]}
                  onPress={() => setGender('Female')}
                >
                  <Text style={[styles.genderToggleText, gender === 'Female' && styles.genderToggleTextActive]}>F</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.genderToggleBtn, gender === 'Male' && styles.genderToggleActive]}
                  onPress={() => setGender('Male')}
                >
                  <Text style={[styles.genderToggleText, gender === 'Male' && styles.genderToggleTextActive]}>M</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Notifications</Text>
            <View style={styles.settingRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="water-outline" size={24} color="#007AFF" />
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.settingLabel}>Water Reminders</Text>
                  <Text style={{ fontSize: 12, color: '#888', marginTop: 2 }}>Every 3 Hours</Text>
                </View>
              </View>
              <Switch 
                value={waterReminders} 
                onValueChange={(val) => setWaterReminders(val)} 
                trackColor={{ false: "#E5E5EA", true: "#34C759" }}
              />
            </View>

          </View>
        </View>
      </Modal>

      {/* --- MASSIVE FULL-SCALE 3D BODY MAP MODAL --- */}
      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.modalTitle}>Anatomical Log</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
                  <Text style={styles.modalSubtitle}>
                    {selectedRegions.length > 0 
                      ? `Selected: ${selectedRegions.join(' | ')}` 
                      : 'Switch to Drop Pins to place logs'}
                  </Text>
                </ScrollView>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={32} color="#E5E5EA" />
              </TouchableOpacity>
            </View>

            <View style={styles.configOptionRow}>
              <Text style={styles.configLabel}>Track Multiple Regions</Text>
              <TouchableOpacity 
                style={[styles.toggleTrack, allowMultiSelect && styles.toggleTrackActive]}
                onPress={() => {
                  setAllowMultiSelect(!allowMultiSelect);
                  clearSelections(); 
                }}
              >
                <View style={[styles.toggleThumb, allowMultiSelect && styles.toggleThumbActive]} />
              </TouchableOpacity>
            </View>
            
            <View style={{ flex: 1, marginBottom: 15 }}>
              <BodyMap3D 
                gender={gender} /* <-- THIS WAS MISSING! This tells the map which model to load */
                selectedRegions={selectedRegions}
                allowMultiSelect={allowMultiSelect}
                onRegionsUpdated={(regions) => setSelectedRegions(regions)} 
              />
            </View>

            <View style={styles.modalActionRow}>
              {selectedRegions.length > 0 && (
                <TouchableOpacity style={styles.clearButton} onPress={clearSelections}>
                  <Text style={styles.clearButtonText}>Reset Map</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity 
                style={[styles.actionButton, { flex: 1, marginTop: 0 }]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.actionButtonText}>Save Anomaly</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 24, paddingBottom: 60 },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 30 },
  greeting: { fontSize: 28, fontWeight: '900', color: '#111', letterSpacing: -0.5 },
  
  dateNavigator: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  dateText: { fontSize: 16, color: '#666', fontWeight: '600', marginHorizontal: 8 },
  
  profileAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#222', marginBottom: 15, marginTop: 15 },
  subLabel: { fontSize: 14, fontWeight: '700', color: '#666', marginBottom: 10 },
  
  vitalsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  vitalCard: { backgroundColor: '#fff', flex: 1, padding: 15, borderRadius: 20, marginHorizontal: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  vitalLabel: { fontSize: 14, color: '#888', fontWeight: '700', marginTop: 8, marginBottom: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  vitalValue: { fontSize: 20, fontWeight: '800', color: '#111' },

  trackerCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2, marginBottom: 10 },
  
  pillContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  pill: { backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 20, marginRight: 8, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 4, elevation: 1, borderWidth: 1, borderColor: '#E5E5EA' },
  pillActive: { backgroundColor: '#111', borderColor: '#111' },
  pillActiveFemale: { backgroundColor: '#FF2D55', borderColor: '#FF2D55' }, 
  pillText: { fontSize: 14, fontWeight: '600', color: '#666' },
  pillTextActive: { color: '#fff' },

  painButton: { flexDirection: 'row', backgroundColor: '#FF3B30', padding: 20, borderRadius: 24, alignItems: 'center', justifyContent: 'space-between', shadowColor: '#FF3B30', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  painButtonContent: { flexDirection: 'row', alignItems: 'center' },
  painTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  painSubtitle: { color: '#FFE5E5', fontSize: 14, marginTop: 4 },

  summaryCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginTop: 15, borderWidth: 1, borderColor: '#E5E5EA' },
  summaryTitle: { fontSize: 14, fontWeight: '700', color: '#666', marginBottom: 10 },
  summaryBadgeRow: { flexDirection: 'row', flexWrap: 'wrap' },
  summaryBadge: { backgroundColor: '#FFECEB', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 },
  summaryBadgeText: { color: '#FF3B30', fontWeight: '700', fontSize: 13 },

  saveDayButton: { flexDirection: 'row', backgroundColor: '#111', padding: 20, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: 30, gap: 10 },
  saveDayButtonText: { color: '#fff', fontSize: 18, fontWeight: '800' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: 24, height: '92%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  profileModalContent: { backgroundColor: '#fff', borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: 30, height: '70%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  modalTitle: { fontSize: 24, fontWeight: '900', color: '#111' },
  modalSubtitle: { color: '#007AFF', fontWeight: '700', marginTop: 4, fontSize: 14 },
  
  profileDetailsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, marginTop: 10 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  settingLabel: { fontSize: 16, fontWeight: '600', color: '#222', marginLeft: 12 },
  
  genderToggleBtn: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 10 },
  genderToggleActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 1 },
  genderToggleText: { fontSize: 14, fontWeight: '700', color: '#888' },
  genderToggleTextActive: { color: '#111' },

  configOptionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F2F2F7', padding: 14, borderRadius: 16, marginBottom: 15 },
  configLabel: { fontSize: 14, fontWeight: '700', color: '#3A3A3C', flex: 1, paddingRight: 10 },
  toggleTrack: { width: 50, height: 28, borderRadius: 14, backgroundColor: '#D1D1D6', padding: 2, justifyContent: 'center' },
  toggleTrackActive: { backgroundColor: '#34C759' },
  toggleThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 2, elevation: 1 },
  toggleThumbActive: { alignSelf: 'flex-end' },

  modalActionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  clearButton: { borderWidth: 1.5, borderColor: '#E5E5EA', padding: 20, borderRadius: 20, alignItems: 'center' },
  clearButtonText: { color: '#666', fontSize: 16, fontWeight: '700' },
  actionButton: { backgroundColor: '#111', padding: 20, borderRadius: 20, alignItems: 'center' },
  actionButtonText: { color: '#fff', fontSize: 18, fontWeight: '800' }
});
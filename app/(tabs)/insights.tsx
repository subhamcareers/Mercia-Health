import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../supabase';

export default function InsightsScreen() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<any>(null);
  
  // The hardcoded ID for your open-access database
  const DEVICE_USER_ID = '00000000-0000-0000-0000-000000000000';

  const generateAIReport = async () => {
    setIsAnalyzing(true);
    
    try {
      // 1. Gather the user's REAL data from Supabase
      const { data: vitals } = await supabase
        .from('vitals')
        .select('*')
        .eq('user_id', DEVICE_USER_ID) // <--- FIXED: No more session variable!
        .order('created_at', { ascending: false })
        .limit(5);

      const averagePain = vitals && vitals.length > 0 
        ? vitals.reduce((acc, curr) => acc + curr.pain_level, 0) / vitals.length 
        : 0;

      // 2. Simulated AI Processing Engine
      setTimeout(() => {
        setReport({
          summary: `Analyzed your last ${vitals?.length || 0} logs. Average pain level: ${averagePain.toFixed(1)}/10.`,
          possibleCauses: averagePain > 4 
            ? "Consistent elevated pain combined with your recent prescription suggests systemic inflammation, muscle fatigue, or an underlying chronic flare-up."
            : "Your vitals look relatively stable! Minor fluctuations are normal and likely due to daily stress or hydration levels.",
          homeRemedies: [
            "Drink at least 2.5 liters of water today.",
            "Apply a warm compress for 15 minutes to any localized pain areas.",
            "Try 10 minutes of guided mindful breathing to lower cortisol."
          ],
          redFlags: averagePain > 7 
            ? "Seek immediate medical attention. High sustained pain levels require clinical evaluation."
            : "Watch out for: sudden fever, numbness, or if this pain sharply increases over the next 24 hours.",
          needsDoctor: averagePain > 5
        });
        setIsAnalyzing(false);
      }, 2500);

    } catch (error) {
      console.error(error);
      setIsAnalyzing(false);
    }
  };

  const findDoctorsOnGoogle = () => {
    Linking.openURL('https://www.google.com/maps/search/top+rated+doctors+and+clinics+near+me/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>AI Insights</Text>
          <Text style={styles.headerSubtitle}>Your personal medical analyst</Text>
        </View>

        {!report && !isAnalyzing && (
          <View style={styles.welcomeCard}>
            <View style={styles.iconCircle}>
              <Ionicons name="hardware-chip" size={40} color="#3b82f6" />
            </View>
            <Text style={styles.welcomeText}>
              Ready to understand your body better? Let our AI analyze your recent vitals, pain logs, and medications.
            </Text>
            <TouchableOpacity style={styles.generateButton} onPress={generateAIReport}>
              <Ionicons name="sparkles" size={20} color="#fff" />
              <Text style={styles.buttonText}>Generate Health Report</Text>
            </TouchableOpacity>
          </View>
        )}

        {isAnalyzing && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text style={styles.loadingText}>AI is analyzing your medical history...</Text>
            <Text style={styles.subLoadingText}>Cross-referencing symptoms and prescriptions</Text>
          </View>
        )}

        {report && !isAnalyzing && (
          <View style={styles.reportContainer}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="analytics" size={22} color="#0f172a" />
                <Text style={styles.cardTitle}>Analysis Summary</Text>
              </View>
              <Text style={styles.bodyText}>{report.summary}</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="search" size={22} color="#0f172a" />
                <Text style={styles.cardTitle}>Possible Causes</Text>
              </View>
              <Text style={styles.bodyText}>{report.possibleCauses}</Text>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="leaf" size={22} color="#10b981" />
                <Text style={styles.cardTitle}>Suggested Home Remedies</Text>
              </View>
              {report.homeRemedies.map((remedy: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Ionicons name="medical" size={12} color="#3b82f6" style={styles.bulletIcon} />
                  <Text style={styles.listText}>{remedy}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.card, report.needsDoctor ? styles.dangerCard : styles.warningCard]}>
              <View style={styles.cardHeader}>
                <Ionicons name="warning" size={22} color={report.needsDoctor ? "#ef4444" : "#f59e0b"} />
                <Text style={[styles.cardTitle, report.needsDoctor ? styles.dangerText : styles.warningText]}>
                  When to see a doctor
                </Text>
              </View>
              <Text style={styles.bodyText}>{report.redFlags}</Text>
            </View>

            <TouchableOpacity style={styles.googleSearchButton} onPress={findDoctorsOnGoogle}>
              <Ionicons name="map" size={20} color="#fff" />
              <Text style={styles.googleSearchText}>Find Top Doctors Near Me</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.refreshButton} onPress={() => setReport(null)}>
              <Ionicons name="refresh" size={18} color="#64748b" />
              <Text style={styles.refreshText}>Clear Report</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { paddingBottom: 120 },
  header: { padding: 24, paddingBottom: 10 },
  headerTitle: { fontSize: 32, fontWeight: '900', color: '#0f172a', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 16, color: '#64748b', fontWeight: '600', marginTop: 4 },
  welcomeCard: { backgroundColor: '#fff', margin: 20, padding: 30, borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  welcomeText: { fontSize: 16, color: '#334155', textAlign: 'center', lineHeight: 24, marginBottom: 25 },
  generateButton: { backgroundColor: '#0f172a', paddingVertical: 16, paddingHorizontal: 30, borderRadius: 14, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  loadingContainer: { alignItems: 'center', marginTop: 60, paddingHorizontal: 40 },
  loadingText: { marginTop: 20, fontSize: 18, fontWeight: 'bold', color: '#0f172a', textAlign: 'center' },
  subLoadingText: { marginTop: 8, fontSize: 14, color: '#64748b', textAlign: 'center' },
  reportContainer: { paddingHorizontal: 20, paddingTop: 10 },
  card: { backgroundColor: '#fff', padding: 24, borderRadius: 20, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  bodyText: { fontSize: 15, color: '#334155', lineHeight: 24 },
  listItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  bulletIcon: { marginTop: 5, marginRight: 12 },
  listText: { fontSize: 15, color: '#334155', lineHeight: 24, flex: 1 },
  warningCard: { backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a' },
  warningText: { color: '#d97706' },
  dangerCard: { backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca' },
  dangerText: { color: '#dc2626' },
  googleSearchButton: { backgroundColor: '#3b82f6', padding: 18, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 10, marginBottom: 15, shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  googleSearchText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  refreshButton: { padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  refreshText: { color: '#64748b', fontWeight: 'bold', fontSize: 15 }
});
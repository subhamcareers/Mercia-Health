import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../supabase';

export default function HistoryScreen() {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any>({});
  const [markedDates, setMarkedDates] = useState<any>({});
  
  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedLog, setSelectedLog] = useState<any>(null);

  // useFocusEffect ensures the data refreshes every time you navigate to this tab
  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [])
  );

  const fetchHistory = async () => {
    try {
      // Fetch logs without restricting to a session
      const { data, error } = await supabase
        .from('daily_logs')
        .select('*')
        .order('logged_at', { ascending: false });

      if (error) throw error;

      // Process the data into the format the Calendar needs
      const processedLogs: any = {};
      const marks: any = {};

      data?.forEach((log) => {
        const dateStr = log.logged_at.split('T')[0]; 
        processedLogs[dateStr] = log;

        const hasPain = log.physical_pain_regions && log.physical_pain_regions.length > 0;
        const dotColor = hasPain ? '#FF3B30' : '#34C759';

        marks[dateStr] = {
          marked: true,
          dotColor: dotColor,
          selectedColor: '#111',
        };
      });

      setLogs(processedLogs);
      setMarkedDates(marks);
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    if (logs[day.dateString]) {
      setSelectedLog(logs[day.dateString]);
      setModalVisible(true);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Journey</Text>
        <Text style={styles.headerSubtitle}>Your anatomical heat map</Text>
      </View>

      <View style={styles.calendarCard}>
        <Calendar
          theme={{
            backgroundColor: '#ffffff',
            calendarBackground: '#ffffff',
            textSectionTitleColor: '#b6c1cd',
            selectedDayBackgroundColor: '#111',
            selectedDayTextColor: '#ffffff',
            todayTextColor: '#007AFF',
            dayTextColor: '#2d4150',
            textDisabledColor: '#d9e1e8',
            dotColor: '#007AFF',
            selectedDotColor: '#ffffff',
            arrowColor: '#111',
            monthTextColor: '#111',
            textDayFontWeight: '500',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '600',
            textMonthFontSize: 18,
          }}
          markedDates={{
            ...markedDates,
            [selectedDate]: { ...markedDates[selectedDate], selected: true }
          }}
          onDayPress={handleDayPress}
          enableSwipeMonths={true}
        />
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#34C759' }]} />
          <Text style={styles.legendText}>Clean Day</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FF3B30' }]} />
          <Text style={styles.legendText}>Pain Logged</Text>
        </View>
      </View>

      {/* --- DAILY DETAIL MODAL --- */}
      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Daily Record</Text>
                <Text style={styles.modalDate}>{selectedDate}</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={32} color="#E5E5EA" />
              </TouchableOpacity>
            </View>

            {selectedLog && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionTitle}>Vitals</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Ionicons name="water" size={24} color="#007AFF" />
                    <Text style={styles.statValue}>{selectedLog.vitals?.water_liters || 0} L</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Ionicons name="moon" size={24} color="#5856D6" />
                    <Text style={styles.statValue}>{selectedLog.vitals?.sleep_hours || 0} Hr</Text>
                  </View>
                </View>

                <Text style={styles.sectionTitle}>Mental & Holistic</Text>
                <View style={styles.pillContainer}>
                  <View style={styles.infoPill}>
                    <Text style={styles.infoPillText}>Mood: {selectedLog.mental_state?.mood || 'N/A'}</Text>
                  </View>
                  <View style={styles.infoPill}>
                    <Text style={styles.infoPillText}>Energy: {selectedLog.mental_state?.energy || 'N/A'}</Text>
                  </View>
                  <View style={styles.infoPill}>
                    <Text style={styles.infoPillText}>Gut: {selectedLog.holistic_state?.digestion || 'N/A'}</Text>
                  </View>
                </View>

                <Text style={styles.sectionTitle}>Pain & Anomalies</Text>
                {selectedLog.physical_pain_regions && selectedLog.physical_pain_regions.length > 0 ? (
                  <View style={styles.pillContainer}>
                    {selectedLog.physical_pain_regions.map((region: string, idx: number) => (
                      <View key={idx} style={[styles.infoPill, { backgroundColor: '#FFECEB', borderColor: '#FFECEB' }]}>
                        <Text style={[styles.infoPillText, { color: '#FF3B30' }]}>{region}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.emptyText}>No pain logged on this day. Great job!</Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FA' },
  header: { padding: 24, paddingBottom: 10 },
  headerTitle: { fontSize: 32, fontWeight: '900', color: '#111', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 16, color: '#666', fontWeight: '600', marginTop: 4 },
  calendarCard: { backgroundColor: '#fff', margin: 20, borderRadius: 24, padding: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 5 },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 13, color: '#666', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: 24, height: '80%', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  modalTitle: { fontSize: 24, fontWeight: '900', color: '#111' },
  modalDate: { color: '#007AFF', fontWeight: '700', marginTop: 4, fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#222', marginBottom: 12, marginTop: 20 },
  statsRow: { flexDirection: 'row', gap: 15 },
  statBox: { flex: 1, backgroundColor: '#F2F2F7', padding: 20, borderRadius: 20, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10 },
  statValue: { fontSize: 20, fontWeight: '800', color: '#111' },
  pillContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  infoPill: { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#E5E5EA' },
  infoPillText: { fontSize: 14, fontWeight: '700', color: '#444' },
  emptyText: { color: '#888', fontSize: 16, marginTop: 10, fontStyle: 'italic' }
});
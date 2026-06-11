import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../supabase';

export default function AnalyticsScreen() {
  const [vitals, setVitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchVitals();
    }, [])
  );

  const fetchVitals = async () => {
    try {
      const { data, error } = await supabase
        .from('vitals')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(7);

      if (error) throw error;
      if (data) setVitals(data);
    } catch (error) {
      console.error("Error fetching vitals:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#111" />
      </View>
    );
  }

  const chartData = {
    labels: vitals.length > 0 ? vitals.map(v => {
      const date = new Date(v.created_at);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }) : ['No Data'],
    datasets: [
      {
        data: vitals.length > 0 ? vitals.map(v => v.pain_level) : [0],
        color: (opacity = 1) => `rgba(103, 58, 183, ${opacity})`,
        strokeWidth: 3
      }
    ],
    legend: ["Average Pain Level (0-10)"]
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Analytics</Text>
          <Text style={styles.headerSubtitle}>7-Day Health Trends</Text>
        </View>

        {vitals.length === 0 ? (
           <View style={styles.emptyCard}>
             <Text style={styles.emptyText}>No data yet. Log your vitals today to generate your chart!</Text>
           </View>
        ) : (
          <View style={styles.chartContainer}>
            <LineChart
              data={chartData}
              width={Dimensions.get("window").width - 40}
              height={240}
              yAxisSuffix=""
              yAxisInterval={1}
              fromZero={true}
              chartConfig={{
                backgroundColor: "#ffffff",
                backgroundGradientFrom: "#ffffff",
                backgroundGradientTo: "#ffffff",
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(103, 58, 183, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
                style: { borderRadius: 16 },
                propsForDots: { r: "5", strokeWidth: "2", stroke: "#4A148C" }
              }}
              bezier
              style={styles.chartStyle}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  scrollContent: { paddingBottom: 120 },
  header: { padding: 24, paddingBottom: 20 },
  headerTitle: { fontSize: 32, fontWeight: '900', color: '#0f172a', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 16, color: '#64748b', fontWeight: '600', marginTop: 4 },
  chartContainer: { backgroundColor: '#fff', marginHorizontal: 20, borderRadius: 24, paddingTop: 20, paddingBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 5, alignItems: 'center' },
  chartStyle: { marginVertical: 8, borderRadius: 16 },
  emptyCard: { backgroundColor: '#fff', padding: 20, marginHorizontal: 20, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  emptyText: { color: '#64748b', fontSize: 16, fontStyle: 'italic', textAlign: 'center' }
});
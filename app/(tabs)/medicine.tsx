import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../supabase';

export default function MedicinesScreen() {
  const [medications, setMedications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // This function fetches the data from your cloud database
  const fetchMedicines = async () => {
    try {
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .order('created_at', { ascending: false }); // Newest first

      if (error) throw error;
      if (data) setMedications(data);
    } catch (error) {
      console.error("Error fetching medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  // Run the fetch function when the screen opens
  useEffect(() => {
    fetchMedicines();
  }, []);

  // How each individual medicine card looks
  const renderMedicineCard = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Text style={styles.iconText}>💊</Text>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.medicineName}>{item.name}</Text>
        <Text style={styles.dosageText}>{item.dosage}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Medicine Cabinet</Text>
      <Text style={styles.subtitle}>All your scanned prescriptions.</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#673AB7" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={medications}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMedicineCard}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Your cabinet is empty. Scan a prescription to add one!</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  title: { fontSize: 28, fontWeight: 'bold', marginTop: 40, paddingHorizontal: 20 },
  subtitle: { fontSize: 16, color: '#666', marginTop: 5, paddingHorizontal: 20, marginBottom: 20 },
  
  listContainer: { paddingHorizontal: 20, paddingBottom: 30 },
  
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  iconContainer: {
    backgroundColor: '#E1BEE7', // Light purple
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconText: { fontSize: 24 },
  infoContainer: { flex: 1 },
  medicineName: { fontSize: 18, fontWeight: 'bold', color: '#111' },
  dosageText: { fontSize: 14, color: '#666', marginTop: 3 },
  
  emptyText: { textAlign: 'center', color: '#999', marginTop: 50, fontSize: 16 }
});
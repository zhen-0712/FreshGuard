// ─── app/(tabs)/redeem.js ─────────────────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import { mockUser } from '../../data/mockData';
import AIBot from '../../components/AIBot';

const ITEMS = [
  { id: 'coupons',   label: 'Coupons',        icon: 'ticket-outline',       lib: 'ion', route: '/redeem/coupons',   color: Colors.primary },
  { id: 'pet',       label: 'Pet Zone',        icon: 'paw',                  lib: 'mc',  route: '/redeem/pet',       color: '#FF9500' },
  { id: 'foodbank',  label: 'Food Bank',       icon: 'silverware-fork-knife', lib: 'mc', route: '/redeem/foodbank',  color: '#34C759' },
  { id: 'community', label: 'Community Deals', icon: 'people-outline',       lib: 'ion', route: '/redeem/community', color: '#007AFF' },
];

export default function RedeemScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Redeem</Text>
          <TouchableOpacity>
            <Ionicons name="notifications-outline" size={22} color="#1A1A1A" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{mockUser.points.toLocaleString()}</Text>
            <Text style={styles.statLabel}>POINTS</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{mockUser.level}</Text>
            <Text style={styles.statLabel}>LEVEL</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {ITEMS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={styles.gridCard}
              onPress={() => router.push(item.route)}
              activeOpacity={0.85}
            >
              <View style={[styles.iconCircle, { backgroundColor: item.color + '18' }]}>
                {item.lib === 'ion'
                  ? <Ionicons name={item.icon} size={28} color={item.color} />
                  : <MaterialCommunityIcons name={item.icon} size={28} color={item.color} />
                }
              </View>
              <Text style={styles.gridLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <AIBot />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#F5F5F5' },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  statsRow:    { flexDirection: 'row', margin: 16, gap: 12 },
  statCard:    { flex: 1, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 18, alignItems: 'center', ...Shadow.sm },
  statNum:     { fontSize: 26, fontWeight: '800', color: Colors.primary },
  statLabel:   { fontSize: 11, color: '#666', letterSpacing: 1.5, fontWeight: '600', marginTop: 2 },
  grid:        { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 12, marginBottom: 16 },
  gridCard:    { width: '47%', backgroundColor: '#fff', borderRadius: 16, paddingVertical: 28, alignItems: 'center', gap: 10, ...Shadow.sm },
  iconCircle:  { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  gridLabel:   { fontSize: 14, fontWeight: '600', color: '#1A1A1A', textAlign: 'center' },
});

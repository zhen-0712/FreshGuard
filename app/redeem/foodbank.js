// ─── app/redeem/foodbank.js ───────────────────────────────────────────────────
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import AIBot from '../../components/AIBot';

let Location = null;
try { Location = require('expo-location'); } catch (_) {}

// ── Default: National Central University (桃園市中壢區中大路300號) ─────────────
const NCU_LAT = 24.9681;
const NCU_LNG = 121.1944;

// ── Nearest food banks to NCU ─────────────────────────────────────────────────
const FOOD_BANKS_BASE = [
  {
    id: 'fb1',
    name: 'Taoyuan City Food Bank (中壢)',
    lat: 24.9710, lng: 121.2250,
    address: '桃園市中壢區環中東路二段350號',
    hours: 'Mon–Fri  9:00am–5:00pm',
    phone: '+886 3 425-1234',
    accepts: ['Canned goods', 'Dry goods', 'Baby food', 'Non-perishables'],
  },
  {
    id: 'fb2',
    name: 'Zhongli Community Kitchen (中壢社區廚房)',
    lat: 24.9600, lng: 121.2100,
    address: '桃園市中壢區中央西路一段88號',
    hours: 'Tue, Thu, Sat  10:00am–4:00pm',
    phone: '+886 3 422-5678',
    accepts: ['Fresh produce', 'Dairy products', 'Bread & baked goods'],
  },
  {
    id: 'fb3',
    name: 'NCU Campus Sharing Station (中大愛心食物站)',
    lat: 24.9685, lng: 121.1960,
    address: '桃園市中壢區中大路300號（中央大學學生活動中心）',
    hours: 'Mon–Sun  8:00am–8:00pm',
    phone: '+886 3 426-7000',
    accepts: ['All non-perishables', 'Sealed packaged foods', 'Beverages'],
  },
];

function getDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

function openMap(address) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  Linking.openURL(url).catch(() => Alert.alert('Cannot open map', 'Please install a maps app.'));
}

export default function FoodBankScreen() {
  const router = useRouter();
  const [location,    setLocation]    = useState(null);
  const [locError,    setLocError]    = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [expandedId,  setExpandedId]  = useState(null);

  useEffect(() => {
    (async () => {
      if (!Location) {
        // expo-location not installed — fall back to NCU coordinates
        setLocation({ latitude: NCU_LAT, longitude: NCU_LNG });
        setLocError('Using default location (NCU)');
        setLoading(false);
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // Permission denied — still use NCU as sensible fallback
        setLocation({ latitude: NCU_LAT, longitude: NCU_LNG });
        setLocError('Location permission denied — showing NCU area');
        setLoading(false);
        return;
      }
      try {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocation(loc.coords);
      } catch {
        setLocation({ latitude: NCU_LAT, longitude: NCU_LNG });
        setLocError('Unable to get GPS — showing NCU area');
      }
      setLoading(false);
    })();
  }, []);

  const banks = FOOD_BANKS_BASE.map(fb => ({
    ...fb,
    distance: location
      ? `${getDistanceKm(location.latitude, location.longitude, fb.lat, fb.lng)} km`
      : null,
    status: 'Open Now',
  })).sort((a, b) =>
    a.distance && b.distance ? parseFloat(a.distance) - parseFloat(b.distance) : 0
  );

  const isRealGPS = location && !locError;
  const locationLabel = loading
    ? 'Getting your location…'
    : isRealGPS
    ? `Located · Showing ${banks.length} food banks sorted by distance`
    : locError
    ? `${locError} · Showing ${banks.length} nearest locations`
    : `Showing ${banks.length} food banks near NCU`;

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Nearby Food Banks</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>

        {/* Map placeholder */}
        <View style={s.mapBox}>
          <MaterialCommunityIcons name="map-legend" size={40} color={Colors.primary} />
          <Text style={s.mapCity}>
            {isRealGPS
              ? `Near You (${location.latitude.toFixed(3)}, ${location.longitude.toFixed(3)})`
              : 'Zhongli · Taoyuan (NCU Area)'}
          </Text>
          {[{ t: 40, l: 80 }, { t: 80, l: 150 }, { t: 55, l: 215 }].map((p, i) => (
            <View key={i} style={[s.pin, { top: p.t, left: p.l }]}>
              <MaterialCommunityIcons name="map-marker" size={22} color={Colors.primary} />
            </View>
          ))}
          {/* User dot */}
          <View style={[s.userDot, { top: 68, left: 125 }]} />
        </View>

        {/* Status bar */}
        <View style={[s.statusBar, {
          backgroundColor: isRealGPS ? '#F0FAF4' : locError ? '#FFF5EE' : '#F5F5F5',
        }]}>
          {loading
            ? <Ionicons name="locate-outline" size={14} color="#888" />
            : isRealGPS
            ? <Ionicons name="location" size={14} color={Colors.success} />
            : <Ionicons name="warning-outline" size={14} color={Colors.warning} />}
          <Text style={[s.statusText, {
            color: isRealGPS ? Colors.success : locError ? Colors.warning : '#888',
          }]}>
            {locationLabel}
          </Text>
          {locError && !loading && (
            <TouchableOpacity onPress={() => Linking.openSettings?.()}>
              <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '700' }}>Allow</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Bank list */}
        <View style={s.section}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <MaterialCommunityIcons name="format-list-bulleted" size={16} color={Colors.primary} />
            <Text style={s.sectionTitle}>Available Locations</Text>
          </View>

          <View style={s.bankList}>
            {banks.map((fb, idx) => (
              <View key={fb.id}>
                <TouchableOpacity
                  style={[s.bankRow, idx < banks.length - 1 && { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }]}
                  onPress={() => setExpandedId(expandedId === fb.id ? null : fb.id)}
                  activeOpacity={0.8}
                >
                  <View style={s.bankIcon}>
                    <MaterialCommunityIcons name="store" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.bankName}>{fb.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                      {fb.distance && <Text style={s.bankDist}>{fb.distance}</Text>}
                      {fb.distance && <Text style={{ color: '#DDD' }}>·</Text>}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <View style={s.openDot} />
                        <Text style={s.openText}>{fb.status}</Text>
                      </View>
                    </View>
                    <Text style={s.bankAddr} numberOfLines={1}>{fb.address}</Text>
                  </View>
                  <TouchableOpacity style={s.navBtn} onPress={() => openMap(fb.address)}>
                    <Ionicons name="navigate-outline" size={13} color="#fff" />
                    <Text style={s.navText}>Go</Text>
                  </TouchableOpacity>
                </TouchableOpacity>

                {expandedId === fb.id && (
                  <View style={s.expanded}>
                    <View style={s.detailRow}>
                      <Ionicons name="time-outline" size={14} color="#888" />
                      <Text style={s.detailText}>{fb.hours}</Text>
                    </View>
                    <View style={s.detailRow}>
                      <Ionicons name="call-outline" size={14} color="#888" />
                      <TouchableOpacity onPress={() => Linking.openURL(`tel:${fb.phone}`)}>
                        <Text style={[s.detailText, { color: Colors.primary, fontWeight: '600' }]}>{fb.phone}</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={s.detailRow}>
                      <Ionicons name="checkmark-circle-outline" size={14} color={Colors.success} />
                      <Text style={s.detailText}>Accepts: {fb.accepts.join(', ')}</Text>
                    </View>
                    <TouchableOpacity style={s.fullMapBtn} onPress={() => openMap(fb.address)}>
                      <Ionicons name="navigate-outline" size={15} color="#fff" />
                      <Text style={s.fullMapBtnTxt}>Get Directions</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Donation guide */}
        <View style={s.guideCard}>
          <Text style={s.guideTitle}>📦 How to Donate</Text>
          {[
            'Bring your food items to the nearest food bank.',
            'Staff will assess food quality and remaining shelf life.',
            'Scan your App QR code to earn points.',
            'Redeem points for coupons or pet rewards!',
          ].map((step, i) => (
            <View key={i} style={s.stepRow}>
              <View style={s.stepNum}><Text style={s.stepNumTxt}>{i + 1}</Text></View>
              <Text style={s.stepText}>{step}</Text>
            </View>
          ))}
          <View style={s.pointsHint}>
            <MaterialCommunityIcons name="star" size={14} color="#FF9500" />
            <Text style={s.pointsText}>Earn 50–200 points per donation (based on quality)</Text>
          </View>
        </View>
      </ScrollView>
      <AIBot />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#F5F5F5' },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:      { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  mapBox:       { height: 180, backgroundColor: '#D8E8D4', justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden' },
  mapCity:      { fontSize: 14, color: '#555', marginTop: 6 },
  pin:          { position: 'absolute' },
  userDot:      { position: 'absolute', width: 14, height: 14, borderRadius: 7, backgroundColor: '#007AFF', borderWidth: 2.5, borderColor: '#fff', shadowColor: '#007AFF', shadowOpacity: 0.5, shadowRadius: 4 },
  statusBar:    { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  statusText:   { flex: 1, fontSize: 12, fontWeight: '500' },
  section:      { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  bankList:     { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.sm },
  bankRow:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14, gap: 12 },
  bankIcon:     { width: 42, height: 42, borderRadius: 12, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  bankName:     { fontSize: 14, fontWeight: '700', color: '#1A1A1A' },
  bankDist:     { fontSize: 12, color: '#666' },
  bankAddr:     { fontSize: 11, color: '#AAA', marginTop: 2 },
  openDot:      { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  openText:     { fontSize: 12, color: Colors.success, fontWeight: '600' },
  navBtn:       { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.primary, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  navText:      { color: '#fff', fontWeight: '700', fontSize: 13 },
  expanded:     { paddingHorizontal: 16, paddingBottom: 14, paddingTop: 4, backgroundColor: '#FAFAFA', gap: 8 },
  detailRow:    { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  detailText:   { fontSize: 13, color: '#555', flex: 1, lineHeight: 19 },
  fullMapBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 10, marginTop: 6 },
  fullMapBtnTxt:{ color: '#fff', fontWeight: '700', fontSize: 14 },
  guideCard:    { marginHorizontal: 16, marginBottom: 16, backgroundColor: '#fff', borderRadius: 16, padding: 16, ...Shadow.sm, gap: 10 },
  guideTitle:   { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  stepRow:      { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  stepNum:      { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  stepNumTxt:   { fontSize: 12, fontWeight: '800', color: Colors.primary },
  stepText:     { flex: 1, fontSize: 13, color: '#555', lineHeight: 20, paddingTop: 2 },
  pointsHint:   { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF8E8', borderRadius: 12, padding: 10 },
  pointsText:   { flex: 1, fontSize: 13, color: '#FF9500', fontWeight: '600' },
});
// ─── app/redeem/community.js ──────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Linking, Platform, Modal, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import { mockCommunityDeals } from '../../data/mockData';
import AIBot from '../../components/AIBot';
import NotificationBell from '../../components/NotificationBell';

// Filters – wider so text never clips
const FILTERS = [
  { key: 'Nearest',       label: 'Nearest',       icon: 'location-outline' },
  { key: 'Expiring Soon', label: 'Expiring Soon',  icon: 'time-outline' },
  { key: 'Best Quality',  label: 'Best Quality',   icon: 'star-outline' },
  { key: 'Lowest Price',  label: 'Lowest Price',   icon: 'pricetag-outline' },
];

const openMap = (address) => {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  Linking.openURL(url).catch(() => {});
};

// ─── Deal Detail Modal ─────────────────────────────────────────────────────────
function DealDetailModal({ deal, onClose }) {
  if (!deal) return null;
  const isUrgent = deal.timeLeft.includes('min');
  const isFresh  = deal.quality >= 95;
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }} onPress={onClose} />
        <View style={dd.sheet}>
          <View style={dd.handle} />
          <View style={dd.imgBox}>
            <Image source={deal.imagePath} style={dd.img} resizeMode="cover" />
            <View style={dd.qualBadge}>
              <View style={[dd.qualDot, { backgroundColor: isFresh ? Colors.success : Colors.warning }]} />
              <Text style={dd.qualText}>{deal.quality}% Quality</Text>
            </View>
            <View style={[dd.timeBadge, { backgroundColor: isUrgent ? Colors.danger : Colors.warning }]}>
              <Ionicons name="time-outline" size={12} color="#fff" />
              <Text style={dd.timeText}>{deal.timeLeft} left</Text>
            </View>
          </View>
          <ScrollView contentContainerStyle={dd.body}>
            <View style={dd.titleRow}>
              <Text style={dd.dealName}>{deal.name}</Text>
              <Text style={dd.price}>${deal.price.toFixed(2)}</Text>
            </View>
            <Text style={dd.merchant}>{deal.merchant}</Text>
            <View style={dd.statsRow}>
              {[
                { icon: 'map-marker-outline', lib: 'mc', label: 'Distance', val: deal.distance },
                { icon: 'star-outline',       lib: 'mc', label: 'Quality',  val: `${deal.quality}%` },
                { icon: 'time-outline',       lib: 'ion', label: 'Time Left', val: deal.timeLeft },
                { icon: 'currency-usd',       lib: 'mc', label: 'Price',    val: `$${deal.price.toFixed(2)}` },
              ].map(st => (
                <View key={st.label} style={dd.statItem}>
                  {st.lib === 'mc'
                    ? <MaterialCommunityIcons name={st.icon} size={18} color={Colors.primary} />
                    : <Ionicons name={st.icon} size={18} color={Colors.primary} />}
                  <Text style={dd.statVal}>{st.val}</Text>
                  <Text style={dd.statLabel}>{st.label}</Text>
                </View>
              ))}
            </View>
            <Text style={dd.sectionTitle}>About This Deal</Text>
            <Text style={dd.desc}>This item is nearing its best-before date and offered at a reduced price to prevent food waste. Quality is verified by the merchant.</Text>
            <Text style={[dd.sectionTitle, { marginTop: 14 }]}>Pickup Information</Text>
            {[
              { icon: 'storefront-outline', lib: 'ion', t: deal.merchant },
              { icon: 'location-outline',   lib: 'ion', t: `${deal.distance} from your location` },
              { icon: 'time-outline',       lib: 'ion', t: `Available for the next ${deal.timeLeft}` },
              { icon: 'cash-multiple',      lib: 'mc',  t: 'Payment at merchant counter' },
            ].map((row, i) => (
              <View key={i} style={dd.pickupRow}>
                {row.lib === 'ion'
                  ? <Ionicons name={row.icon} size={15} color="#888" />
                  : <MaterialCommunityIcons name={row.icon} size={15} color="#888" />}
                <Text style={dd.pickupText}>{row.t}</Text>
              </View>
            ))}
            <View style={dd.disclaimer}>
              <Ionicons name="warning-outline" size={14} color="#888" />
              <Text style={dd.disclaimerText}>Visit the merchant in person to purchase. This app does not handle transactions.</Text>
            </View>
          </ScrollView>
          <View style={dd.footer}>
            <TouchableOpacity style={dd.cancelBtn} onPress={onClose}>
              <Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity style={dd.mapBtn} onPress={() => openMap(deal.merchant)}>
              <Ionicons name="navigate-outline" size={16} color="#fff" />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Get Directions</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const dd = StyleSheet.create({
  sheet:       { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  handle:      { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginTop: 10 },
  imgBox:      { height: 200, backgroundColor: '#F5F0E8', position: 'relative' },
  img:         { width: '100%', height: '100%' },
  qualBadge:   { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(30,30,30,0.75)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  qualDot:     { width: 8, height: 8, borderRadius: 4 },
  qualText:    { color: '#fff', fontSize: 12, fontWeight: '700' },
  timeBadge:   { position: 'absolute', bottom: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  timeText:    { color: '#fff', fontSize: 12, fontWeight: '700' },
  body:        { paddingHorizontal: 16, paddingVertical: 14, paddingBottom: 8 },
  titleRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  dealName:    { fontSize: 20, fontWeight: '800', color: '#1A1A1A', flex: 1, marginRight: 8 },
  price:       { fontSize: 22, fontWeight: '900', color: Colors.primary },
  merchant:    { fontSize: 13, color: '#888', marginBottom: 14 },
  statsRow:    { flexDirection: 'row', backgroundColor: Colors.primaryLight, borderRadius: 14, padding: 12, marginBottom: 14, gap: 4 },
  statItem:    { flex: 1, alignItems: 'center', gap: 3 },
  statVal:     { fontSize: 13, fontWeight: '800', color: '#1A1A1A' },
  statLabel:   { fontSize: 10, color: '#888' },
  sectionTitle:{ fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
  desc:        { fontSize: 13, color: '#555', lineHeight: 20 },
  pickupRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  pickupText:  { fontSize: 13, color: '#444' },
  disclaimer:  { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#FFF8E1', borderRadius: 10, padding: 10, marginTop: 12 },
  disclaimerText: { flex: 1, fontSize: 12, color: '#888', lineHeight: 17 },
  footer:      { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: Platform.OS === 'ios' ? 28 : 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  cancelBtn:   { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: '#F5F5F5', alignItems: 'center' },
  mapBtn:      { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.primary },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CommunityScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('Nearest');
  const [activeDeal, setActiveDeal] = useState(null);
  const [search, setSearch] = useState('');

  const sorted = [...mockCommunityDeals]
    .filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.merchant.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (activeFilter === 'Nearest')      return parseFloat(a.distance) - parseFloat(b.distance);
      if (activeFilter === 'Expiring Soon') {
        const toMin = t => t.includes('min') ? parseInt(t) : t.includes('hr') ? parseInt(t) * 60 : 9999;
        return toMin(a.timeLeft) - toMin(b.timeLeft);
      }
      if (activeFilter === 'Best Quality') return b.quality - a.quality;
      if (activeFilter === 'Lowest Price') return a.price - b.price;
      return 0;
    });

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Community Deals</Text>
        <NotificationBell />
      </View>

      {/* Search */}
      <View style={s.searchBar}>
        <Ionicons name="search-outline" size={16} color="#999" />
        <TextInput
          style={{ flex: 1, fontSize: 14, color: '#1A1A1A', padding: 0 }}
          placeholder="Search nearby deals…"
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter chips — wrapped in own container so spacing is independent of list */}
      <View style={s.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ width: '100%' }}
          contentContainerStyle={s.filterRow}
        >
          {FILTERS.map(f => {
            const active = activeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[s.chip, active && s.chipActive]}
                onPress={() => setActiveFilter(f.key)}
                activeOpacity={0.8}
              >
                <Ionicons name={f.icon} size={13} color={active ? Colors.primary : '#888'} />
                <Text style={[s.chipTxt, active && s.chipTxtActive]}>{f.label}</Text>
                {active && <Ionicons name="close" size={12} color={Colors.primary} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Deal list */}
      <ScrollView contentContainerStyle={s.list}>
        {sorted.length === 0 && (
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <Ionicons name="search-outline" size={48} color="#DDD" />
            <Text style={{ color: '#888', marginTop: 12, fontSize: 14 }}>No deals found</Text>
          </View>
        )}
        {sorted.map(deal => {
          const isUrgent = deal.timeLeft.includes('min');
          const isFresh  = deal.quality >= 95;
          return (
            <TouchableOpacity
              key={deal.id}
              style={s.dealCard}
              onPress={() => setActiveDeal(deal)}
              activeOpacity={0.9}
            >
              <View style={s.imgBox}>
                <Image source={deal.imagePath} style={s.dealImg} resizeMode="cover" />
                <View style={s.qualBadge}>
                  <View style={[s.qualDot, { backgroundColor: isFresh ? Colors.success : Colors.warning }]} />
                  <Text style={s.qualText}>{deal.quality}% Quality</Text>
                </View>
                <View style={[s.timeBadge, { backgroundColor: isUrgent ? Colors.danger : Colors.warning }]}>
                  <Ionicons name="time-outline" size={11} color="#fff" />
                  <Text style={s.timeText}>{deal.timeLeft} left</Text>
                </View>
              </View>

              <View style={s.dealInfo}>
                <View style={s.dealTopRow}>
                  <Text style={s.dealName}>{deal.name}</Text>
                  <Text style={s.dealPrice}>${deal.price.toFixed(2)}</Text>
                </View>
                <Text style={s.dealMerchant}>{deal.merchant}</Text>
                <View style={s.dealBottom}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Ionicons name="location-outline" size={13} color="#888" />
                    <Text style={s.distText}>{deal.distance} away</Text>
                  </View>
                  <TouchableOpacity style={s.mapBtn} onPress={() => openMap(deal.merchant)}>
                    <Ionicons name="navigate-outline" size={13} color={Colors.primary} />
                    <Text style={s.mapBtnTxt}>Directions</Text>
                  </TouchableOpacity>
                </View>
                <View style={s.disclaimerRow}>
                  <Ionicons name="warning-outline" size={12} color="#AAA" />
                  <Text style={s.disclaimerTxt}>Visit merchant directly to purchase.</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <DealDetailModal deal={activeDeal} onClose={() => setActiveDeal(null)} />
      <AIBot />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:      { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  searchBar:    { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, marginBottom: 8, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 12, ...Shadow.sm },
  // KEY FIX: paddingHorizontal: 16 on each side + no minWidth clamp → text never clips
  filterWrap:   { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  filterRow:    { paddingHorizontal: 16, paddingVertical: 10, gap: 8, alignItems: 'center' },
  chip:         { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#EEE', flexShrink: 0 },
  chipActive:   { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  chipTxt:      { fontSize: 13, color: '#666', fontWeight: '500', flexShrink: 0 },
  chipTxtActive:{ color: Colors.primary, fontWeight: '700', flexShrink: 0 },
  list:         { paddingHorizontal: 16, paddingBottom: 100, gap: 16, paddingTop: 12 },
  dealCard:     { backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', ...Shadow.sm },
  imgBox:       { height: 180, backgroundColor: '#F5F0E8', position: 'relative' },
  dealImg:      { width: '100%', height: '100%' },
  qualBadge:    { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(30,30,30,0.75)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  qualDot:      { width: 8, height: 8, borderRadius: 4 },
  qualText:     { color: '#fff', fontSize: 12, fontWeight: '700' },
  timeBadge:    { position: 'absolute', bottom: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  timeText:     { color: '#fff', fontSize: 12, fontWeight: '700' },
  dealInfo:     { padding: 14, gap: 6 },
  dealTopRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  dealName:     { fontSize: 17, fontWeight: '800', color: '#1A1A1A', flex: 1, marginRight: 8 },
  dealPrice:    { fontSize: 20, fontWeight: '900', color: Colors.primary },
  dealMerchant: { fontSize: 13, color: '#888' },
  dealBottom:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  distText:     { fontSize: 12, color: '#888' },
  mapBtn:       { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  mapBtnTxt:    { color: Colors.primary, fontSize: 13, fontWeight: '700' },
  disclaimerRow:{ flexDirection: 'row', alignItems: 'flex-start', gap: 5, marginTop: 4 },
  disclaimerTxt:{ flex: 1, fontSize: 11, color: '#AAA', lineHeight: 15 },
});
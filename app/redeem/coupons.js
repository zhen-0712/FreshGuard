// ─── app/redeem/coupons.js ────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import { mockCoupons, mockUser } from '../../data/mockData';
import AIBot from '../../components/AIBot';

// ─── Coupon detail modal ───────────────────────────────────────────────────────
function CouponDetailModal({ offer, merchant, onClose }) {
  if (!offer) return null;
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
        <View style={dm.sheet}>
          <View style={dm.handle} />

          {/* Header */}
          <View style={dm.headerRow}>
            <View style={dm.iconBox}>
              <MaterialCommunityIcons name="ticket-percent-outline" size={28} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={dm.offerTitle}>{offer.title}</Text>
              <Text style={dm.merchantName}>{merchant}</Text>
            </View>
          </View>

          {/* Points cost banner */}
          <View style={dm.pointsBanner}>
            <MaterialCommunityIcons name="star-circle" size={22} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={dm.pointsLabel}>POINTS REQUIRED</Text>
              <Text style={dm.pointsVal}>{offer.points} pts</Text>
            </View>
            <View style={dm.balanceBox}>
              <Text style={dm.balanceLabel}>Your Balance</Text>
              <Text style={[dm.balanceVal, { color: mockUser.points >= offer.points ? Colors.success : Colors.danger }]}>
                {mockUser.points.toLocaleString()} pts
              </Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={dm.body}>
            {/* Terms & Conditions */}
            <Text style={dm.sectionTitle}>Terms & Conditions</Text>
            {[
              `Valid at all ${merchant} locations.`,
              'Cannot be combined with other promotions.',
              'One redemption per customer per day.',
              'No cash value. Non-transferable.',
              'Merchant reserves the right to refuse service.',
            ].map((t, i) => (
              <View key={i} style={dm.termRow}>
                <Ionicons name="checkmark-circle-outline" size={15} color={Colors.success} />
                <Text style={dm.termText}>{t}</Text>
              </View>
            ))}

            {/* How to use */}
            <Text style={[dm.sectionTitle, { marginTop: 18 }]}>How to Use</Text>
            {[
              'Tap "Redeem Coupon" below.',
              'Show the QR code to the cashier.',
              'Points will be deducted from your account immediately.',
            ].map((step, i) => (
              <View key={i} style={dm.stepRow}>
                <View style={dm.stepNum}><Text style={dm.stepNumTxt}>{i + 1}</Text></View>
                <Text style={dm.stepText}>{step}</Text>
              </View>
            ))}

            {/* Additional info */}
            <View style={dm.infoBox}>
              <Ionicons name="information-circle-outline" size={16} color="#888" />
              <Text style={dm.infoText}>
                Coupon validity depends on merchant availability. Once redeemed, points cannot be refunded.
              </Text>
            </View>
          </ScrollView>

          {/* CTA */}
          <View style={dm.footer}>
            <TouchableOpacity style={dm.cancelBtn} onPress={onClose}>
              <Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[dm.redeemBtn, mockUser.points < offer.points && { opacity: 0.4 }]}
              disabled={mockUser.points < offer.points}
              onPress={onClose}
            >
              <MaterialCommunityIcons name="qrcode" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
                {mockUser.points >= offer.points ? 'Redeem Coupon' : 'Not Enough Points'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const dm = StyleSheet.create({
  sheet:       { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' },
  handle:      { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginTop: 10, marginBottom: 4 },
  headerRow:   { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  iconBox:     { width: 54, height: 54, borderRadius: 16, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  offerTitle:  { fontSize: 17, fontWeight: '800', color: '#1A1A1A', marginBottom: 3 },
  merchantName:{ fontSize: 13, color: '#888' },
  pointsBanner:{ flexDirection: 'row', alignItems: 'center', gap: 12, margin: 16, backgroundColor: Colors.primaryLight, borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: Colors.primary + '30' },
  pointsLabel: { fontSize: 10, color: Colors.primary, fontWeight: '700', letterSpacing: 1 },
  pointsVal:   { fontSize: 22, fontWeight: '900', color: Colors.primary },
  balanceBox:  { alignItems: 'flex-end' },
  balanceLabel:{ fontSize: 10, color: '#888', fontWeight: '600' },
  balanceVal:  { fontSize: 16, fontWeight: '800' },
  body:        { paddingHorizontal: 20, paddingBottom: 20 },
  sectionTitle:{ fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 10 },
  termRow:     { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  termText:    { flex: 1, fontSize: 13, color: '#555', lineHeight: 19 },
  stepRow:     { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  stepNum:     { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  stepNumTxt:  { color: '#fff', fontSize: 12, fontWeight: '800' },
  stepText:    { flex: 1, fontSize: 13, color: '#555', lineHeight: 19, paddingTop: 2 },
  infoBox:     { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#F5F5F5', borderRadius: 12, padding: 12, marginTop: 14 },
  infoText:    { flex: 1, fontSize: 12, color: '#888', lineHeight: 18 },
  footer:      { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: Platform.OS === 'ios' ? 28 : 16, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  cancelBtn:   { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: '#F5F5F5', alignItems: 'center' },
  redeemBtn:   { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.primary },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function CouponsScreen() {
  const router = useRouter();
  const [activeOffer, setActiveOffer] = useState(null);
  const [activeMerchant, setActiveMerchant] = useState('');
  const [expandedMerchant, setExpandedMerchant] = useState(mockCoupons[0]?.id || null);

  const openOffer = (offer, merchantName) => {
    setActiveOffer(offer);
    setActiveMerchant(merchantName);
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Coupons</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Points balance strip */}
      <View style={s.balanceStrip}>
        <MaterialCommunityIcons name="star-circle" size={20} color={Colors.primary} />
        <Text style={s.balanceTxt}>Available Balance: <Text style={{ color: Colors.primary, fontWeight: '800' }}>{mockUser.points.toLocaleString()} pts</Text></Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100, paddingTop: 12, gap: 10 }}>
        {/* Impact note */}
        <View style={s.impactBanner}>
          <MaterialCommunityIcons name="leaf" size={16} color={Colors.accent} />
          <Text style={s.impactText}>You've saved <Text style={{ fontWeight: '700', color: Colors.accent }}>12 kg</Text> of food this month — keep it up!</Text>
        </View>

        {/* Merchant sections */}
        {mockCoupons.map(m => (
          <View key={m.id} style={s.merchantCard}>
            {/* Merchant header */}
            <TouchableOpacity
              style={s.merchantHeader}
              onPress={() => setExpandedMerchant(expandedMerchant === m.id ? null : m.id)}
              activeOpacity={0.8}
            >
              <View style={s.merchantIcon}>
                <Ionicons name={m.merchantIcon} size={18} color={Colors.primary} />
              </View>
              <Text style={s.merchantName}>{m.merchant}</Text>
              <View style={s.offerCount}>
                <Text style={s.offerCountTxt}>{m.offers.length}</Text>
              </View>
              <Ionicons name={expandedMerchant === m.id ? 'chevron-up' : 'chevron-down'} size={16} color="#999" />
            </TouchableOpacity>

            {/* Offers */}
            {expandedMerchant === m.id && m.offers.map((offer, idx) => (
              <TouchableOpacity
                key={offer.id}
                style={[s.offerRow, idx < m.offers.length - 1 && s.offerBorder]}
                onPress={() => openOffer(offer, m.merchant)}
                activeOpacity={0.8}
              >
                <View style={s.offerLeft}>
                  <Text style={s.offerTitle}>{offer.title}</Text>
                  <View style={s.offerMeta}>
                    <MaterialCommunityIcons name="star" size={12} color={Colors.primary} />
                    <Text style={s.offerPoints}>{offer.points} pts required</Text>
                  </View>
                </View>
                <View style={s.infoBtn}>
                  <Text style={s.infoBtnTxt}>Info</Text>
                  <Ionicons name="chevron-forward" size={13} color={Colors.primary} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>

      <CouponDetailModal
        offer={activeOffer}
        merchant={activeMerchant}
        onClose={() => setActiveOffer(null)}
      />
      <AIBot />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#F5F5F5' },
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:       { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle:   { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  balanceStrip:  { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primaryLight, paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.primary + '20' },
  balanceTxt:    { fontSize: 13, color: '#444' },
  impactBanner:  { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.accentLight, borderRadius: 12, padding: 12, borderLeftWidth: 3, borderLeftColor: Colors.accent },
  impactText:    { flex: 1, fontSize: 13, color: '#1A1A1A', lineHeight: 18 },
  merchantCard:  { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.sm },
  merchantHeader:{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  merchantIcon:  { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  merchantName:  { flex: 1, fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  offerCount:    { backgroundColor: Colors.primaryLight, borderRadius: 999, width: 22, height: 22, justifyContent: 'center', alignItems: 'center' },
  offerCountTxt: { fontSize: 11, fontWeight: '800', color: Colors.primary },
  offerRow:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#FAFAFA', gap: 12 },
  offerBorder:   { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  offerLeft:     { flex: 1, gap: 5 },
  offerTitle:    { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  offerMeta:     { flexDirection: 'row', alignItems: 'center', gap: 4 },
  offerPoints:   { fontSize: 12, color: Colors.primary, fontWeight: '600' },
  infoBtn:       { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  infoBtnTxt:    { fontSize: 13, color: Colors.primary, fontWeight: '700' },
});

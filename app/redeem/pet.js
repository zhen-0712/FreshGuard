// ─── app/redeem/pet.js ────────────────────────────────────────────────────────
import React, { useState, useEffect, useRef, memo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Alert, Platform, LayoutAnimation, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import { mockUser } from '../../data/mockData';

const BG_IMAGE  = require('../../images/Gemini_Generated_Image_u7gl75u7gl75u7gl.png');
const PET_IMAGE = require('../../images/1-30__1_.png');

// ── Pet states ────────────────────────────────────────────────────────────────
const PET_STATES = {
  happy:  { label: 'Happy & Healthy', color: Colors.success, overlay: null  },
  moldy:  { label: 'Getting Moldy…',  color: Colors.warning, overlay: '🍄' },
  rotten: { label: 'Almost Gone!',    color: Colors.danger,  overlay: '💀' },
};

function getPetState(happiness) {
  if (happiness >= 60) return 'happy';
  if (happiness >= 30) return 'moldy';
  return 'rotten';
}

// ── Gacha items ───────────────────────────────────────────────────────────────
const GACHA_ITEMS = [
  { id: 'g1', icon: 'food-apple',       label: 'Apple Treat', rarity: 'Common',    color: '#E8F5E9' },
  { id: 'g2', icon: 'bow-tie',          label: 'Ribbon',      rarity: 'Rare',      color: '#E3F2FD' },
  { id: 'g3', icon: 'home-outline',     label: 'Pet House',   rarity: 'Epic',      color: '#F3E5F5' },
  { id: 'g4', icon: 'hat-fedora',       label: 'Straw Hat',   rarity: 'Rare',      color: '#E3F2FD' },
  { id: 'g5', icon: 'star-four-points', label: 'Golden Star', rarity: 'Legendary', color: '#FFF8E1' },
];

// ── Backpack items ────────────────────────────────────────────────────────────
const BACKPACK_ITEMS = [
  { id: 'b1', icon: 'food-apple',       label: 'Apple',       rarity: 'Common',    qty: 3 },
  { id: 'b2', icon: 'bow-tie',          label: 'Ribbon',      rarity: 'Rare',      qty: 1 },
  { id: 'b3', icon: 'star-four-points', label: 'Golden Star', rarity: 'Legendary', qty: 1 },
  { id: 'b4', icon: 'hat-fedora',       label: 'Straw Hat',   rarity: 'Rare',      qty: 2 },
  { id: 'b5', icon: 'home-outline',     label: 'Pet House',   rarity: 'Epic',      qty: 1 },
  { id: 'b6', icon: 'cookie-outline',   label: 'Cookie',      rarity: 'Common',    qty: 5 },
];

const RARITY_COLOR = { Common: '#888', Rare: '#2196F3', Epic: '#9C27B0', Legendary: '#FF9500' };

// ── Backpack Panel ────────────────────────────────────────────────────────────
function BackpackPanel() {
  const [open, setOpen] = useState(false);
  const rotation        = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.spring(rotation, { toValue: open ? 0 : 1, useNativeDriver: true, bounciness: 0 }).start();
    setOpen(o => !o);
  };

  const chevron = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <View style={bp.card}>
      <TouchableOpacity style={bp.header} onPress={toggle} activeOpacity={0.8}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <MaterialCommunityIcons name="bag-personal-outline" size={18} color={Colors.primary} />
          <Text style={bp.title}>Backpack</Text>
          <View style={bp.countBadge}>
            <Text style={bp.countTxt}>{BACKPACK_ITEMS.length}</Text>
          </View>
        </View>
        <Animated.View style={{ transform: [{ rotate: chevron }] }}>
          <Ionicons name="chevron-down" size={18} color="#888" />
        </Animated.View>
      </TouchableOpacity>

      {open && (
        <View style={bp.grid}>
          {BACKPACK_ITEMS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={bp.item}
              activeOpacity={0.75}
              onPress={() =>
                Alert.alert(`Use ${item.label}?`, `Rarity: ${item.rarity}\nQuantity: ×${item.qty}`, [
                  { text: 'Use', onPress: () => Alert.alert('✨ Used!', `${item.label} was used on your pet.`) },
                  { text: 'Cancel', style: 'cancel' },
                ])
              }
            >
              <View style={[bp.iconBox, { backgroundColor: RARITY_COLOR[item.rarity] + '20' }]}>
                <MaterialCommunityIcons name={item.icon} size={26} color={RARITY_COLOR[item.rarity]} />
              </View>
              <Text style={bp.itemLabel} numberOfLines={1}>{item.label}</Text>
              <Text style={[bp.itemRarity, { color: RARITY_COLOR[item.rarity] }]}>{item.rarity}</Text>
              {/* Quantity badge */}
              <View style={bp.qtyBadge}>
                <Text style={bp.qtyTxt}>×{item.qty}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const bp = StyleSheet.create({
  card:       { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.sm },
  header:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  title:      { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  countBadge: { backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  countTxt:   { fontSize: 11, fontWeight: '700', color: Colors.primary },
  grid:       { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 14, paddingTop: 0 },
  item:       { width: '30%', alignItems: 'center', gap: 5, position: 'relative', paddingBottom: 4 },
  iconBox:    { width: 58, height: 58, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  itemLabel:  { fontSize: 11, fontWeight: '600', color: '#333', textAlign: 'center' },
  itemRarity: { fontSize: 10, fontWeight: '700' },
  qtyBadge:   { position: 'absolute', top: 0, right: 2, backgroundColor: Colors.primary, borderRadius: 999, paddingHorizontal: 5, paddingVertical: 1 },
  qtyTxt:     { fontSize: 9, color: '#fff', fontWeight: '800' },
});

// ── Pet Display (image prefetch + placeholder) ────────────────────────────────
const PetDisplay = memo(function PetDisplay({ overlay }) {
  const [imgReady, setImgReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const bgUri  = Image.resolveAssetSource(BG_IMAGE).uri;
        const petUri = Image.resolveAssetSource(PET_IMAGE).uri;
        await Promise.all([Image.prefetch(bgUri), Image.prefetch(petUri)]);
      } catch (_) {}
      if (!cancelled) setImgReady(true);
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <View style={pd.wrap}>
      {imgReady
        ? <Image source={BG_IMAGE} style={pd.bg} resizeMode="cover" />
        : <View style={[pd.bg, { backgroundColor: '#D8F0E0' }]} />
      }

      <View style={pd.petWrap}>
        {imgReady
          ? <Image source={PET_IMAGE} style={pd.pet} resizeMode="contain" />
          : <MaterialCommunityIcons name="emoticon-happy-outline" size={72} color={Colors.primary} />
        }
        {overlay && (
          <View style={pd.overlayBadge}>
            <Text style={{ fontSize: 20 }}>{overlay}</Text>
          </View>
        )}
      </View>

      {/* Heart button — white circle */}
      <TouchableOpacity
        style={pd.heartBtn}
        onPress={() => Alert.alert('❤️', 'You showed love to your pet!')}
      >
        <Ionicons name="heart-outline" size={20} color={Colors.danger} />
      </TouchableOpacity>
    </View>
  );
});

const pd = StyleSheet.create({
  wrap:        { height: 180, borderRadius: 16, overflow: 'hidden', marginVertical: 10, position: 'relative', justifyContent: 'flex-end', alignItems: 'center' },
  bg:          { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  petWrap:     { alignItems: 'center', marginBottom: 8, position: 'relative' },
  pet:         { width: 100, height: 100 },
  overlayBadge:{ position: 'absolute', top: -10, right: -10, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 14, padding: 4 },
  heartBtn:    { position: 'absolute', top: 10, right: 12, width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 4, elevation: 3 },
});

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function PetScreen() {
  const router   = useRouter();
  const petState = getPetState(mockUser.pet.happiness); // auto-derived, no manual switch
  const [points,     setPoints]     = useState(mockUser.points);
  const [drawResult, setDrawResult] = useState(null);
  const st = PET_STATES[petState];

  const draw = (count, cost) => {
    if (points < cost) { Alert.alert('Insufficient Points', `You need ${cost} pts to draw.`); return; }
    const items = Array.from({ length: count }, () => GACHA_ITEMS[Math.floor(Math.random() * GACHA_ITEMS.length)]);
    setPoints(p => p - cost);
    setDrawResult(items);
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Pet Garden</Text>
        <TouchableOpacity onPress={() => Alert.alert('Pet Garden', 'Reduce food waste to keep your pet happy and healthy!')}>
          <Ionicons name="help-circle-outline" size={22} color="#1A1A1A" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 14 }}>

        {/* Pet status card */}
        <View style={s.petCard}>
          <View style={s.petTopRow}>
            <View style={s.levelBadge}>
              <Text style={s.levelText}>LEVEL {mockUser.pet.level}</Text>
            </View>
            <Text style={s.petName}>{mockUser.pet.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MaterialCommunityIcons name="star" size={14} color="#FF9500" />
              <Text style={s.ptsText}>{points.toLocaleString()} pts</Text>
            </View>
          </View>

          <Text style={s.happLabel}>Happiness</Text>
          <View style={s.happBar}>
            <View style={[s.happFill, { width: `${mockUser.pet.happiness}%` }]} />
          </View>
          <Text style={s.happNum}>{mockUser.pet.happiness}/100</Text>

          <PetDisplay overlay={st.overlay} />

          <View style={[s.stateBadge, { backgroundColor: st.color + '20' }]}>
            <View style={[s.stateDot, { backgroundColor: st.color }]} />
            <Text style={[s.stateText, { color: st.color }]}>{st.label}</Text>
          </View>
        </View>

        {/* Backpack */}
        <BackpackPanel />

        {/* Gacha */}
        <View style={s.gachaCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={s.gachaTitle}>Pet Supplies Gacha</Text>
            <View style={s.dailyChip}>
              <Text style={s.dailyText}>Daily limit: 5/5</Text>
            </View>
          </View>

          <View style={s.gachaBanner}>
            <Text style={s.gachaBannerTitle}>Special Treats!</Text>
            <Text style={s.gachaBannerSub}>Unlock rare costumes & food</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -4 }}>
              {GACHA_ITEMS.map(item => (
                <View key={item.id} style={[s.gachaItem, { backgroundColor: item.color + 'CC' }]}>
                  <MaterialCommunityIcons name={item.icon} size={32} color={RARITY_COLOR[item.rarity]} />
                  <Text style={s.gItemLabel}>{item.label}</Text>
                  <Text style={[s.gItemRarity, { color: RARITY_COLOR[item.rarity] }]}>{item.rarity}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
            <TouchableOpacity style={s.singleBtn} onPress={() => draw(1, 100)}>
              <Text style={s.singleTitle}>Single Draw</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <MaterialCommunityIcons name="star" size={13} color={Colors.primary} />
                <Text style={s.singleCost}>100 pts</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={s.tenBtn} onPress={() => draw(10, 900)}>
              <Text style={s.tenTitle}>10× Draw</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <MaterialCommunityIcons name="star" size={13} color="#fff" />
                <Text style={s.tenCost}>900 pts</Text>
              </View>
            </TouchableOpacity>
          </View>
          <Text style={s.currentPts}>Balance: {points.toLocaleString()} pts</Text>
        </View>

        {/* Draw result */}
        {drawResult && (
          <View style={s.resultCard}>
            <Text style={s.resultTitle}>🎉 Draw Results</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {drawResult.map((item, i) => (
                <View key={i} style={[s.resultItem, { backgroundColor: item.color }]}>
                  <MaterialCommunityIcons name={item.icon} size={24} color={RARITY_COLOR[item.rarity]} />
                  <Text style={s.resultLabel}>{item.label}</Text>
                  <Text style={[s.resultRarity, { color: RARITY_COLOR[item.rarity] }]}>{item.rarity}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity style={s.closeResultBtn} onPress={() => setDrawResult(null)}>
              <Text style={{ color: Colors.primary, fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:        { flex: 1, backgroundColor: Colors.background },
  header:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:          { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle:      { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  petCard:          { backgroundColor: '#fff', borderRadius: 20, padding: 16, ...Shadow.md, gap: 6 },
  petTopRow:        { flexDirection: 'row', alignItems: 'center', gap: 8 },
  levelBadge:       { backgroundColor: Colors.primary, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  levelText:        { color: '#fff', fontSize: 11, fontWeight: '800' },
  petName:          { flex: 1, fontSize: 18, fontWeight: '800', color: '#1A1A1A' },
  ptsText:          { fontSize: 13, fontWeight: '700', color: '#1A1A1A' },
  happLabel:        { fontSize: 12, color: '#888', marginTop: 4 },
  happBar:          { height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden' },
  happFill:         { height: '100%', backgroundColor: Colors.success, borderRadius: 4 },
  happNum:          { fontSize: 11, color: '#888', textAlign: 'right' },
  stateBadge:       { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'center' },
  stateDot:         { width: 8, height: 8, borderRadius: 4 },
  stateText:        { fontSize: 13, fontWeight: '700' },
  gachaCard:        { backgroundColor: '#fff', borderRadius: 20, padding: 16, ...Shadow.md },
  gachaTitle:       { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  dailyChip:        { backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  dailyText:        { fontSize: 12, color: Colors.primary, fontWeight: '600' },
  gachaBanner:      { backgroundColor: Colors.primary, borderRadius: 16, padding: 16 },
  gachaBannerTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  gachaBannerSub:   { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  gachaItem:        { alignItems: 'center', marginRight: 10, gap: 4, borderRadius: 12, padding: 10, minWidth: 72 },
  gItemLabel:       { fontSize: 11, fontWeight: '600', color: '#333', textAlign: 'center' },
  gItemRarity:      { fontSize: 10, fontWeight: '700' },
  singleBtn:        { flex: 1, borderRadius: 16, paddingVertical: 16, alignItems: 'center', backgroundColor: '#fff', borderWidth: 2, borderColor: '#EEE', gap: 2 },
  singleTitle:      { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  singleCost:       { fontSize: 13, fontWeight: '600', color: Colors.primary },
  tenBtn:           { flex: 1, borderRadius: 16, paddingVertical: 16, alignItems: 'center', backgroundColor: Colors.primary, gap: 2, ...Shadow.md },
  tenTitle:         { fontSize: 16, fontWeight: '700', color: '#fff' },
  tenCost:          { fontSize: 13, fontWeight: '600', color: '#fff' },
  currentPts:       { textAlign: 'center', fontSize: 13, color: '#888', marginTop: 8 },
  resultCard:       { backgroundColor: '#fff', borderRadius: 20, padding: 16, ...Shadow.sm, gap: 12 },
  resultTitle:      { fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  resultItem:       { alignItems: 'center', padding: 10, borderRadius: 12, gap: 4, minWidth: 70 },
  resultLabel:      { fontSize: 11, fontWeight: '600', color: '#333', textAlign: 'center' },
  resultRarity:     { fontSize: 10, fontWeight: '700' },
  closeResultBtn:   { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 24, backgroundColor: Colors.primaryLight, borderRadius: 999 },
});
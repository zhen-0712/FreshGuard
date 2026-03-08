// ─── app/(tabs)/analytics.js ──────────────────────────────────────────────────
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Shadow } from '../../data/theme';
import { mockAnalytics } from '../../data/mockData';
import AIBot from '../../components/AIBot';
import NotificationBell from '../../components/NotificationBell';

const BAR_MAX_H = 90;

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ consumed, donated, wasted }) {
  const total = consumed + donated + wasted || 1;
  const pC = consumed / total;
  const size = 130, stroke = 16;
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: stroke, borderColor: '#DDD', position: 'absolute' }} />
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: stroke, borderTopColor: Colors.accent, borderRightColor: Colors.accent, borderBottomColor: 'transparent', borderLeftColor: 'transparent', position: 'absolute', transform: [{ rotate: '-45deg' }] }} />
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: stroke, borderTopColor: Colors.primary, borderRightColor: Colors.primary, borderBottomColor: 'transparent', borderLeftColor: 'transparent', position: 'absolute', transform: [{ rotate: `${-45 + 360 * pC}deg` }] }} />
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 22, fontWeight: '900', color: '#1A1A1A' }}>{(consumed + donated + wasted).toLocaleString()}</Text>
        <Text style={{ fontSize: 9, color: '#888', letterSpacing: 1, fontWeight: '600' }}>KG TOTAL</Text>
      </View>
    </View>
  );
}

// ─── Food Category Pie Chart ──────────────────────────────────────────────────
const FOOD_CATEGORIES = [
  { label: 'Dairy',     pct: 28, color: '#4FC3F7' },
  { label: 'Produce',   pct: 22, color: '#81C784' },
  { label: 'Protein',   pct: 20, color: '#FF8A65' },
  { label: 'Grains',    pct: 16, color: '#FFD54F' },
  { label: 'Beverages', pct: 14, color: '#CE93D8' },
];

function PieChart() {
  const size = 130;
  return (
    <View style={{ alignItems: 'center', gap: 12, marginTop: 10 }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', position: 'relative', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 40, borderColor: FOOD_CATEGORIES[0].color, position: 'absolute' }} />
        {FOOD_CATEGORIES.slice(1).map((cat, i) => {
          const prev = FOOD_CATEGORIES.slice(0, i + 1).reduce((a, c) => a + c.pct, 0);
          return (
            <View key={cat.label} style={{
              width: size, height: size, borderRadius: size / 2, borderWidth: 40,
              borderTopColor: cat.color, borderRightColor: cat.color,
              borderBottomColor: 'transparent', borderLeftColor: 'transparent',
              position: 'absolute',
              transform: [{ rotate: `${(prev / 100) * 360 - 45}deg` }],
            }} />
          );
        })}
        <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff', position: 'absolute' }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {FOOD_CATEGORIES.map(cat => (
          <View key={cat.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: cat.color }} />
            <Text style={{ fontSize: 12, color: '#555' }}>{cat.label} {cat.pct}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function AnalyticsScreen() {
  const { months, co2Saved, treesSaved, waterSaved } = mockAnalytics;
  const [monthIdx, setMonthIdx] = useState(months.length - 1);
  const cur  = months[monthIdx];
  const prev = months[monthIdx - 1] || cur;

  const WASTE_VALUE_PER_KG = 2.80;
  const wastedValue     = (cur.wasted * WASTE_VALUE_PER_KG).toFixed(2);
  const wasteDiff       = (((cur.wasted - prev.wasted) / (prev.wasted || 1)) * 100).toFixed(0);
  const barMax          = Math.max(...months.map(m => m.consumed + m.donated + m.wasted));

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>

        {/* Header — calendar button REMOVED, NotificationBell added */}
        <View style={s.header}>
          <Text style={s.headerTitle}>Analytics</Text>
          <NotificationBell />
        </View>

        {/* Month navigator */}
        <View style={s.monthNav}>
          <TouchableOpacity
            style={[s.navArrow, monthIdx === 0 && s.navDisabled]}
            onPress={() => monthIdx > 0 && setMonthIdx(monthIdx - 1)}
          >
            <Ionicons name="chevron-back" size={20} color={monthIdx === 0 ? '#CCC' : Colors.primary} />
          </TouchableOpacity>
          <View style={s.monthLabel}>
            <Text style={s.monthText}>{months[monthIdx].month} 2026</Text>
          </View>
          <TouchableOpacity
            style={[s.navArrow, monthIdx === months.length - 1 && s.navDisabled]}
            onPress={() => monthIdx < months.length - 1 && setMonthIdx(monthIdx + 1)}
          >
            <Ionicons name="chevron-forward" size={20} color={monthIdx === months.length - 1 ? '#CCC' : Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Donut + legend */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Monthly Food Usage</Text>
          <View style={s.donutRow}>
            <DonutChart consumed={cur.consumed} donated={cur.donated} wasted={cur.wasted} />
            <View style={s.legend}>
              {[
                { label: 'Consumed', val: `${cur.consumed} kg`, color: Colors.primary },
                { label: 'Donated',  val: `${cur.donated} kg`,  color: Colors.accent },
                { label: 'Wasted',   val: `${cur.wasted} kg`,   color: '#CCC' },
              ].map(l => (
                <View key={l.label} style={s.legendItem}>
                  <View style={[s.legendDot, { backgroundColor: l.color }]} />
                  <View>
                    <Text style={s.legendLabel}>{l.label}</Text>
                    <Text style={s.legendVal}>{l.val}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Food Waste Value card */}
        <View style={[s.card, { backgroundColor: '#FFF5EE' }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.finTag}>FOOD WASTE VALUE</Text>
              <Text style={s.finAmt}>${wastedValue}</Text>
              <Text style={{ fontSize: 13, color: '#666' }}>Estimated value of wasted food this month</Text>
              {Number(wasteDiff) !== 0 && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Ionicons
                    name={Number(wasteDiff) < 0 ? 'trending-down' : 'trending-up'}
                    size={14}
                    color={Number(wasteDiff) < 0 ? Colors.accent : Colors.danger}
                  />
                  <Text style={{ fontSize: 13, color: Number(wasteDiff) < 0 ? Colors.accent : Colors.danger, fontWeight: '600' }}>
                    {Math.abs(wasteDiff)}% {Number(wasteDiff) < 0 ? 'less' : 'more'} than last month
                  </Text>
                </View>
              )}
              <Text style={{ fontSize: 11, color: '#AAA', marginTop: 4 }}>Based on avg. market price of $2.80/kg</Text>
            </View>
            <View style={s.finIconBox}>
              <MaterialCommunityIcons name="delete-empty-outline" size={26} color={Colors.danger} />
            </View>
          </View>
        </View>

        {/* Food category pie chart */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Most Purchased Categories</Text>
          <Text style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>Based on your inventory this month</Text>
          <PieChart />
        </View>

        {/* Environmental */}
        <View style={s.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <View style={s.envIcon}><MaterialCommunityIcons name="leaf" size={20} color="#fff" /></View>
            <View>
              <Text style={s.cardTitle}>Environmental Impact</Text>
              <Text style={{ fontSize: 12, color: '#888' }}>Carbon Footprint Saved</Text>
            </View>
          </View>
          <View style={s.envStats}>
            {[
              { val: co2Saved,              label: 'TONS CO2'    },
              { val: treesSaved,            label: 'TREES SAVED' },
              { val: `${waterSaved / 1000}k`, label: 'GAL WATER'  },
            ].map((e, i) => (
              <React.Fragment key={e.label}>
                {i > 0 && <View style={s.envDiv} />}
                <View style={s.envStat}>
                  <Text style={s.envNum}>{e.val}</Text>
                  <Text style={s.envLabel}>{e.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
          <View style={s.achievement}>
            <Ionicons name="shield-checkmark-outline" size={15} color={Colors.accent} />
            <Text style={s.achieveText}>Top 5% Eco-Warrior Achievement Unlocked!</Text>
          </View>
        </View>

        {/* Bar chart – all months */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Monthly Comparison</Text>
          <View style={s.barChart}>
            {months.map((m, i) => {
              const hC = (m.consumed / barMax) * BAR_MAX_H;
              const hD = (m.donated  / barMax) * BAR_MAX_H;
              const hW = (m.wasted   / barMax) * BAR_MAX_H;
              const isActive = i === monthIdx;
              return (
                <TouchableOpacity key={m.month} style={s.barGroup} onPress={() => setMonthIdx(i)} activeOpacity={0.8}>
                  <View style={[s.barStack, { opacity: isActive ? 1 : 0.5 }]}>
                    <View style={[s.barSeg, { height: hW, backgroundColor: '#DDD' }]} />
                    <View style={[s.barSeg, { height: hD, backgroundColor: Colors.accent }]} />
                    <View style={[s.barSeg, { height: hC, backgroundColor: Colors.primary }]} />
                  </View>
                  <Text style={[s.barLabel, isActive && { color: Colors.primary, fontWeight: '700' }]}>{m.month}</Text>
                  {isActive && <View style={s.barDot} />}
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center', marginTop: 10 }}>
            {[['Consumed', Colors.primary], ['Donated', Colors.accent], ['Wasted', '#DDD']].map(([l, c]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} />
                <Text style={{ fontSize: 11, color: '#888' }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Waste log */}
        <View style={s.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={s.cardTitle}>Waste Log</Text>
            <View style={s.wasteBadge}><Text style={s.wasteBadgeText}>{cur.wasted} kg</Text></View>
          </View>
          <Text style={{ fontSize: 13, color: '#666', lineHeight: 20 }}>
            You wasted {cur.wasted} kg of food this month.{' '}
            <Text style={{ color: cur.wasted > prev.wasted ? Colors.danger : Colors.accent, fontWeight: '700' }}>
              {cur.wasted > prev.wasted
                ? `+${cur.wasted - prev.wasted} kg more`
                : `${prev.wasted - cur.wasted} kg less`}
            </Text>
            {cur.wasted < prev.wasted ? ' than last month — great work!' : " than last month — let's reduce waste!"}
          </Text>
        </View>

      </ScrollView>
      <AIBot />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: Colors.background },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  headerTitle:    { fontSize: 20, fontWeight: '800', color: '#1A1A1A' },
  monthNav:       { flexDirection: 'row', alignItems: 'center', margin: 16, marginBottom: 8, backgroundColor: '#fff', borderRadius: 16, ...Shadow.sm },
  navArrow:       { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  navDisabled:    { opacity: 0.3 },
  monthLabel:     { flex: 1, alignItems: 'center' },
  monthText:      { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  card:           { backgroundColor: '#fff', borderRadius: 16, margin: 16, marginTop: 12, padding: 16, ...Shadow.sm },
  cardTitle:      { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  donutRow:       { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
  legend:         { flex: 1, gap: 12 },
  legendItem:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot:      { width: 10, height: 10, borderRadius: 5 },
  legendLabel:    { fontSize: 12, color: '#888' },
  legendVal:      { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  finTag:         { fontSize: 10, color: Colors.danger, fontWeight: '700', letterSpacing: 1.2 },
  finAmt:         { fontSize: 32, fontWeight: '900', color: '#1A1A1A' },
  finIconBox:     { width: 50, height: 50, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', ...Shadow.sm },
  envIcon:        { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.accent, justifyContent: 'center', alignItems: 'center' },
  envStats:       { flexDirection: 'row', marginBottom: 12 },
  envStat:        { flex: 1, alignItems: 'center' },
  envNum:         { fontSize: 24, fontWeight: '900', color: '#1A1A1A' },
  envLabel:       { fontSize: 10, color: '#888', letterSpacing: 0.8, fontWeight: '600' },
  envDiv:         { width: 1, backgroundColor: '#EEE', marginVertical: 4 },
  achievement:    { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.accentLight, borderRadius: 12, padding: 10 },
  achieveText:    { fontSize: 13, color: Colors.accent, fontWeight: '600', flex: 1 },
  barChart:       { flexDirection: 'row', alignItems: 'flex-end', height: BAR_MAX_H + 30, gap: 4 },
  barGroup:       { flex: 1, alignItems: 'center', gap: 4 },
  barStack:       { width: '70%', alignItems: 'stretch', justifyContent: 'flex-end', minHeight: 10 },
  barSeg:         { width: '100%' },
  barLabel:       { fontSize: 11, color: '#888' },
  barDot:         { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary, marginTop: -2 },
  wasteBadge:     { backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  wasteBadgeText: { color: Colors.primary, fontWeight: '700', fontSize: 13 },
});
// ─── app/(tabs)/profile.js ────────────────────────────────────────────────────
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import { mockUser } from '../../data/mockData';
import AIBot from '../../components/AIBot';

const XP_CURRENT = 720;
const XP_MAX = 1000;

function MenuItem({ icon, label, sub, badge, danger, onPress }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.menuIcon, danger && { backgroundColor: '#FFF0EE' }]}>
        <Ionicons name={icon} size={20} color={danger ? Colors.danger : Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuLabel, danger && { color: Colors.danger }]}>{label}</Text>
        {sub ? <Text style={styles.menuSub}>{sub}</Text> : null}
      </View>
      {badge && (
        <View style={styles.badge}><Text style={styles.badgeTxt}>{badge}</Text></View>
      )}
      {!danger && <Ionicons name="chevron-forward" size={16} color="#999" />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity><Ionicons name="settings-outline" size={20} color="#1A1A1A" /></TouchableOpacity>
        </View>

        {/* Profile section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="account" size={60} color={Colors.primary} />
            </View>
            <TouchableOpacity style={styles.editAvatar}>
              <Ionicons name="pencil" size={12} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{mockUser.name}</Text>
          <View style={styles.badgeRow}>
            <MaterialCommunityIcons name="map-marker-outline" size={13} color={Colors.primary} />
            <Text style={styles.badgeText}>{mockUser.badge} · Level {mockUser.level}</Text>
          </View>

          {/* XP progress bar */}
          <View style={styles.xpWrap}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLevel}>Level {mockUser.level}</Text>
              <Text style={styles.xpCount}>{XP_CURRENT} / {XP_MAX} XP</Text>
              <Text style={styles.xpLevel}>Level {mockUser.level + 1}</Text>
            </View>
            <View style={styles.xpBar}>
              <View style={[styles.xpFill, { width: `${(XP_CURRENT / XP_MAX) * 100}%` }]} />
            </View>
          </View>

          <TouchableOpacity style={styles.editBtn}>
            <MaterialCommunityIcons name="account-edit-outline" size={16} color="#fff" />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { icon: 'piggy-bank-outline', label: 'SAVED',  value: `$${mockUser.totalSaved.toFixed(2)}`, change: '+12%' },
            { icon: 'leaf-circle-outline', label: 'CO2',   value: `${mockUser.co2Reduced} kg`,          change: '+8%' },
            { icon: 'star-circle-outline', label: 'POINTS', value: mockUser.points.toLocaleString(),     change: '' },
          ].map(st => (
            <View key={st.label} style={styles.statCard}>
              <MaterialCommunityIcons name={st.icon} size={18} color={Colors.primary} />
              <Text style={styles.statValue}>{st.value}</Text>
              <Text style={styles.statLabel}>{st.label}</Text>
              {st.change ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                  <Ionicons name="trending-up" size={11} color={Colors.accent} />
                  <Text style={{ fontSize: 11, color: Colors.accent, fontWeight: '600' }}>{st.change}</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>

        {/* Account options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          <View style={styles.menuCard}>
            <MenuItem icon="person-outline" label="Edit Info" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem
              icon="notifications-outline"
              label="Notification Settings"
              sub="Expiry alerts, community updates"
              onPress={() => router.push('/profile/notifications')}
            />
            <View style={styles.divider} />
            <MenuItem icon="time-outline" label="Activity History" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem
              icon="people-outline"
              label="Family Group"
              sub="Shared inventory & expiry reminders"
              badge="3"
              onPress={() => router.push('/profile/family')}
            />
            <View style={styles.divider} />
            <MenuItem icon="shield-outline" label="Privacy & Security" onPress={() => {}} />
          </View>
        </View>

        {/* App */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APP</Text>
          <View style={styles.menuCard}>
            <MenuItem icon="star-outline" label="Rate the App" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="help-circle-outline" label="Help & Support" onPress={() => {}} />
            <View style={styles.divider} />
            <MenuItem icon="log-out-outline" label="Sign Out" danger onPress={() => {}} />
          </View>
        </View>
      </ScrollView>
      <AIBot />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#F5F5F5' },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  headerTitle:    { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  profileSection: { backgroundColor: '#fff', alignItems: 'center', paddingBottom: 20, paddingTop: 24, marginBottom: 12 },
  avatarWrap:     { position: 'relative', marginBottom: 12 },
  avatar:         { width: 90, height: 90, borderRadius: 45, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: Colors.primary + '40' },
  editAvatar:     { position: 'absolute', bottom: 0, right: 0, width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  userName:       { fontSize: 22, fontWeight: '800', color: '#1A1A1A' },
  badgeRow:       { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  badgeText:      { fontSize: 13, color: '#666' },
  xpWrap:         { width: '80%', marginTop: 14 },
  xpRow:          { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  xpLevel:        { fontSize: 11, color: '#888', fontWeight: '600' },
  xpCount:        { fontSize: 11, color: Colors.primary, fontWeight: '700' },
  xpBar:          { height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden' },
  xpFill:         { height: '100%', backgroundColor: Colors.primary, borderRadius: 4 },
  editBtn:        { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, borderRadius: 999, paddingHorizontal: 24, paddingVertical: 12, marginTop: 16, ...Shadow.md },
  editBtnText:    { color: '#fff', fontWeight: '700', fontSize: 15 },
  statsRow:       { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, gap: 10 },
  statCard:       { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 12, ...Shadow.sm, gap: 3, alignItems: 'center' },
  statLabel:      { fontSize: 10, color: '#666', fontWeight: '700', letterSpacing: 0.8 },
  statValue:      { fontSize: 17, fontWeight: '800', color: '#1A1A1A' },
  section:        { marginHorizontal: 16, marginBottom: 12 },
  sectionTitle:   { fontSize: 11, color: '#666', fontWeight: '700', letterSpacing: 1.2, marginBottom: 8, marginLeft: 4 },
  menuCard:       { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.sm },
  menuItem:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  menuIcon:       { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  menuLabel:      { fontSize: 15, color: '#1A1A1A', fontWeight: '500' },
  menuSub:        { fontSize: 12, color: '#888', marginTop: 1 },
  badge:          { backgroundColor: Colors.primaryLight, borderRadius: 999, minWidth: 24, height: 24, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 7, marginRight: 4 },
  badgeTxt:       { fontSize: 12, fontWeight: '800', color: Colors.primary },
  divider:        { height: 1, backgroundColor: '#EEE', marginLeft: 64 },
});

// ─── app/profile/family.js ────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, Alert, Platform, Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';

const INVITE_CODE = 'FOOD-2026-XK9';

const MOCK_MEMBERS = [
  { id: 'm1', name: 'Alex Rivera',  role: 'Admin',  joined: 'Jan 2026', avatar: 'A' },
  { id: 'm2', name: 'Sam Rivera',   role: 'Member', joined: 'Feb 2026', avatar: 'S' },
  { id: 'm3', name: 'Jordan Chen',  role: 'Member', joined: 'Feb 2026', avatar: 'J' },
];

const MOCK_ACTIVITY = [
  { id: 'a1', member: 'Sam Rivera',   action: 'added',   item: 'Whole Milk',     time: '2h ago',   icon: 'plus-circle-outline', color: Colors.success },
  { id: 'a2', member: 'Jordan Chen',  action: 'consumed', item: 'Orange Juice',  time: '4h ago',   icon: 'check-circle-outline', color: Colors.primary },
  { id: 'a3', member: 'Alex Rivera',  action: 'donated',  item: 'Baby Spinach',  time: '1d ago',   icon: 'hand-heart-outline', color: Colors.accent },
  { id: 'a4', member: 'Sam Rivera',   action: 'scanned',  item: 'Organic Eggs',  time: '1d ago',   icon: 'barcode-scan', color: '#9C27B0' },
  { id: 'a5', member: 'Jordan Chen',  action: 'removed',  item: 'Greek Yogurt',  time: '2d ago',   icon: 'delete-outline', color: Colors.danger },
];

// ─── Add Member Modal ──────────────────────────────────────────────────────────
function AddMemberModal({ onClose, onAdd }) {
  const [tab, setTab] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');

  const handleAdd = () => {
    if (tab === 'email' && email.trim()) {
      onAdd('email', email.trim());
    } else if (tab === 'code' && code.trim()) {
      onAdd('code', code.trim());
    } else {
      Alert.alert('Please enter a value', tab === 'email' ? 'Enter an email address.' : 'Enter an invite code.');
    }
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
        <View style={mm.sheet}>
          <View style={mm.handle} />
          <Text style={mm.title}>Add Member</Text>
          <Text style={mm.sub}>Invite someone to join your family group</Text>

          {/* Tab toggle */}
          <View style={mm.toggle}>
            {['email', 'code'].map(t => (
              <TouchableOpacity key={t} style={[mm.toggleBtn, tab === t && mm.toggleActive]} onPress={() => setTab(t)}>
                <Text style={[mm.toggleTxt, tab === t && mm.toggleTxtActive]}>
                  {t === 'email' ? '✉️  By Email' : '🔑  By Code'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'email' ? (
            <View style={mm.inputGroup}>
              <Text style={mm.label}>Email Address</Text>
              <TextInput
                style={mm.input}
                placeholder="friend@example.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Text style={mm.hint}>An invitation link will be sent to this email.</Text>
            </View>
          ) : (
            <View style={mm.inputGroup}>
              <Text style={mm.label}>Invite Code</Text>
              <TextInput
                style={mm.input}
                placeholder="e.g. FOOD-2026-XK9"
                placeholderTextColor="#999"
                value={code}
                onChangeText={setCode}
                autoCapitalize="characters"
              />
              <Text style={mm.hint}>Ask your family member for their invite code.</Text>
            </View>
          )}

          {/* Your invite code section */}
          <View style={mm.codeBox}>
            <Text style={mm.codeLabel}>YOUR INVITE CODE</Text>
            <View style={mm.codeRow}>
              <Text style={mm.codeVal}>{INVITE_CODE}</Text>
              <TouchableOpacity style={mm.copyBtn} onPress={() => {
                Clipboard.setString(INVITE_CODE);
                Alert.alert('Copied!', 'Invite code copied to clipboard.');
              }}>
                <Ionicons name="copy-outline" size={16} color={Colors.primary} />
                <Text style={mm.copyTxt}>Copy</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={mm.btnRow}>
            <TouchableOpacity style={mm.cancelBtn} onPress={onClose}>
              <Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={mm.addBtn} onPress={handleAdd}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>
                {tab === 'email' ? 'Send Invite' : 'Join Group'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const mm = StyleSheet.create({
  sheet:       { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 24 },
  handle:      { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginBottom: 16 },
  title:       { fontSize: 20, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
  sub:         { fontSize: 13, color: '#888', marginBottom: 16 },
  toggle:      { flexDirection: 'row', backgroundColor: '#F5F5F5', borderRadius: 12, padding: 4, marginBottom: 18 },
  toggleBtn:   { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  toggleActive:{ backgroundColor: '#fff', ...Shadow.sm },
  toggleTxt:   { fontSize: 14, color: '#888', fontWeight: '500' },
  toggleTxtActive: { color: Colors.primary, fontWeight: '700' },
  inputGroup:  { marginBottom: 16 },
  label:       { fontSize: 13, fontWeight: '600', color: '#1A1A1A', marginBottom: 8 },
  input:       { borderWidth: 1.5, borderColor: '#EEE', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#1A1A1A', backgroundColor: '#FAFAFA' },
  hint:        { fontSize: 12, color: '#888', marginTop: 6 },
  codeBox:     { backgroundColor: Colors.primaryLight, borderRadius: 14, padding: 14, marginBottom: 18 },
  codeLabel:   { fontSize: 10, color: Colors.primary, fontWeight: '700', letterSpacing: 1, marginBottom: 8 },
  codeRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codeVal:     { fontSize: 20, fontWeight: '900', color: Colors.primary, letterSpacing: 2 },
  copyBtn:     { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  copyTxt:     { fontSize: 13, color: Colors.primary, fontWeight: '700' },
  btnRow:      { flexDirection: 'row', gap: 12 },
  cancelBtn:   { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: '#F5F5F5', alignItems: 'center' },
  addBtn:      { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.primary, alignItems: 'center' },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function FamilyScreen() {
  const router = useRouter();
  const [tab, setTab] = useState('members');
  const [members, setMembers] = useState(MOCK_MEMBERS);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAdd = (type, value) => {
    setShowAddModal(false);
    Alert.alert(
      type === 'email' ? 'Invite Sent!' : 'Code Submitted!',
      type === 'email'
        ? `An invitation has been sent to ${value}.`
        : `Code "${value}" has been submitted. Waiting for confirmation.`,
    );
  };

  const removeMember = (id) => {
    Alert.alert('Remove Member', 'Are you sure you want to remove this member?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => setMembers(p => p.filter(m => m.id !== id)) },
    ]);
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Family Group</Text>
        <TouchableOpacity style={s.mgrBtn} onPress={() => setShowAddModal(true)}>
          <Ionicons name="person-add-outline" size={16} color={Colors.primary} />
          <Text style={s.mgrTxt}>Manage</Text>
        </TouchableOpacity>
      </View>

      {/* Tab bar */}
      <View style={s.tabBar}>
        {[
          { key: 'members',  label: 'Members',  icon: 'people-outline' },
          { key: 'activity', label: 'Activity',  icon: 'time-outline' },
        ].map(t => (
          <TouchableOpacity key={t.key} style={[s.tab, tab === t.key && s.tabActive]} onPress={() => setTab(t.key)}>
            <Ionicons name={t.icon} size={16} color={tab === t.key ? Colors.primary : '#999'} />
            <Text style={[s.tabTxt, tab === t.key && s.tabTxtActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 12 }}>

        {/* ── Members tab ── */}
        {tab === 'members' && (
          <>
            {/* Info banner */}
            <View style={s.infoBanner}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.primary} />
              <Text style={s.infoBannerTxt}>All family members share the same inventory. Items added by any member are visible to everyone.</Text>
            </View>

            {members.map(m => (
              <View key={m.id} style={s.memberCard}>
                <View style={s.avatar}><Text style={s.avatarTxt}>{m.avatar}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={s.memberName}>{m.name}</Text>
                  <Text style={s.memberJoined}>Joined {m.joined}</Text>
                </View>
                <View style={[s.roleBadge, { backgroundColor: m.role === 'Admin' ? Colors.primaryLight : '#F5F5F5' }]}>
                  <Text style={[s.roleText, { color: m.role === 'Admin' ? Colors.primary : '#888' }]}>{m.role}</Text>
                </View>
                {m.role !== 'Admin' && (
                  <TouchableOpacity style={s.removeBtn} onPress={() => removeMember(m.id)}>
                    <Ionicons name="person-remove-outline" size={16} color={Colors.danger} />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            <TouchableOpacity style={s.addMemberBtn} onPress={() => setShowAddModal(true)}>
              <Ionicons name="person-add-outline" size={18} color={Colors.primary} />
              <Text style={s.addMemberTxt}>Add Member</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── Activity tab ── */}
        {tab === 'activity' && (
          <>
            <Text style={s.sectionTitle}>Recent Activity</Text>
            {MOCK_ACTIVITY.map((act, i) => (
              <View key={act.id} style={s.activityRow}>
                <View style={[s.actIcon, { backgroundColor: act.color + '20' }]}>
                  <MaterialCommunityIcons name={act.icon} size={18} color={act.color} />
                </View>
                {i < MOCK_ACTIVITY.length - 1 && <View style={s.actLine} />}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.actText}>
                    <Text style={{ fontWeight: '700' }}>{act.member}</Text>
                    {' '}{act.action}{' '}
                    <Text style={{ fontWeight: '700', color: Colors.primary }}>{act.item}</Text>
                  </Text>
                  <Text style={s.actTime}>{act.time}</Text>
                </View>
              </View>
            ))}
          </>
        )}

      </ScrollView>

      {showAddModal && (
        <AddMemberModal onClose={() => setShowAddModal(false)} onAdd={handleAdd} />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:      { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle:  { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  mgrBtn:       { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  mgrTxt:       { fontSize: 13, color: Colors.primary, fontWeight: '700' },
  tabBar:       { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  tab:          { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 13, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  tabActive:    { borderBottomColor: Colors.primary },
  tabTxt:       { fontSize: 14, color: '#999', fontWeight: '500' },
  tabTxtActive: { color: Colors.primary, fontWeight: '700' },
  infoBanner:   { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: Colors.primaryLight, borderRadius: 12, padding: 12, borderLeftWidth: 3, borderLeftColor: Colors.primary },
  infoBannerTxt:{ flex: 1, fontSize: 13, color: '#1A1A1A', lineHeight: 18 },
  memberCard:   { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 14, ...Shadow.sm },
  avatar:       { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarTxt:    { color: '#fff', fontSize: 18, fontWeight: '800' },
  memberName:   { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  memberJoined: { fontSize: 12, color: '#888', marginTop: 2 },
  roleBadge:    { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  roleText:     { fontSize: 12, fontWeight: '700' },
  removeBtn:    { width: 34, height: 34, borderRadius: 17, backgroundColor: '#FEF0EF', justifyContent: 'center', alignItems: 'center' },
  addMemberBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 16, borderWidth: 2, borderColor: Colors.primary + '40', borderStyle: 'dashed' },
  addMemberTxt: { fontSize: 15, color: Colors.primary, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  activityRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: '#fff', borderRadius: 14, padding: 14, ...Shadow.sm, position: 'relative' },
  actIcon:      { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  actLine:      { display: 'none' },
  actText:      { fontSize: 13, color: '#1A1A1A', lineHeight: 19 },
  actTime:      { fontSize: 11, color: '#AAA' },
});

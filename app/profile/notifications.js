// ─── app/profile/notifications.js ────────────────────────────────────────────
// expo-notifications SDK 53 compatible
// Trigger format: { type: 'daily', hour: 8, minute: 0 }  (not bare { hour, minute })
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow, getDaysLeft } from '../../data/theme';
import { mockInventory } from '../../data/mockData';

let Notifications = null;
try { Notifications = require('expo-notifications'); } catch (_) {}

async function requestPermissions() {
  if (!Notifications) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// SDK 53 compatible daily trigger
async function scheduleDailyExpiryNotifications(items) {
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();

  const expiring = items.filter(i => {
    const d = getDaysLeft(i.expiryDate);
    return d >= 0 && d <= 3 && !i.consumed && !i.donated;
  });
  if (expiring.length === 0) return;

  const body = expiring.length === 1
    ? `${expiring[0].name}: ${getDaysLeft(expiring[0].expiryDate) === 0 ? 'expires today' : getDaysLeft(expiring[0].expiryDate) + ' day(s) left'}`
    : `${expiring.length} items expiring soon: ${expiring.map(i => i.name).join(', ')}`;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🥗 Expiry Reminder',
      body,
      sound: true,
      data: { type: 'expiry_alert' },
    },
    // SDK 53: use type field inside trigger
    trigger: {
      type: 'daily',
      hour: 8,
      minute: 0,
    },
  });
}

async function sendTestNotification(items) {
  if (!Notifications) {
    Alert.alert(
      'Not Available',
      'expo-notifications is not installed.\n\nRun:\nnpm install expo-notifications --legacy-peer-deps\n\nThen add "expo-notifications" to app.json plugins.',
    );
    return;
  }
  const granted = await requestPermissions();
  if (!granted) {
    Alert.alert('Permission Denied', 'Please allow notifications in your device settings.');
    return;
  }

  const expiring = items.filter(i => {
    const d = getDaysLeft(i.expiryDate);
    return d >= 0 && d <= 3 && !i.consumed && !i.donated;
  });

  const body = expiring.length === 0
    ? 'No items expiring soon. Your kitchen is in great shape!'
    : expiring.map(i => `• ${i.name} (${getDaysLeft(i.expiryDate) === 0 ? 'today' : getDaysLeft(i.expiryDate) + 'd'})`).join('\n');

  // SDK 53: trigger: null → fires immediately
  await Notifications.scheduleNotificationAsync({
    content: {
      title: expiring.length === 0 ? '✅ All Good!' : `⚠️ ${expiring.length} item${expiring.length > 1 ? 's' : ''} expiring soon`,
      body,
      sound: true,
    },
    trigger: null,
  });

  if (expiring.length > 0) Alert.alert('Test Sent!', `Notification fired for ${expiring.length} item(s).`);
}

function ToggleRow({ icon, label, sub, value, onChange }) {
  return (
    <View style={s.row}>
      <View style={s.rowIcon}>
        <Ionicons name={icon} size={18} color={Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.rowLabel}>{label}</Text>
        {sub ? <Text style={s.rowSub}>{sub}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#DDD', true: Colors.primary + '66' }}
        thumbColor={value ? Colors.primary : '#fff'}
      />
    </View>
  );
}

export default function NotificationsScreen() {
  const router = useRouter();
  const [expiryAlerts, setExpiryAlerts] = useState(true);
  const [dailyDigest, setDailyDigest]   = useState(true);
  const [communityAlerts, setCommunity] = useState(false);
  const [familyAlerts, setFamily]       = useState(true);
  const [soundOn, setSoundOn]           = useState(true);

  useEffect(() => {
    if (expiryAlerts) {
      requestPermissions().then(granted => {
        if (granted) scheduleDailyExpiryNotifications(mockInventory);
      });
    } else if (Notifications) {
      Notifications.cancelAllScheduledNotificationsAsync();
    }
  }, [expiryAlerts]);

  const expiringCount = mockInventory.filter(i => {
    const d = getDaysLeft(i.expiryDate);
    return d >= 0 && d <= 3 && !i.consumed && !i.donated;
  }).length;

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Notification Settings</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 14 }}>
        {/* Status banner */}
        <View style={[s.banner, { backgroundColor: expiringCount > 0 ? '#FFF5EE' : Colors.accentLight }]}>
          <Ionicons name={expiringCount > 0 ? 'warning-outline' : 'checkmark-circle-outline'} size={20} color={expiringCount > 0 ? Colors.warning : Colors.success} />
          <View style={{ flex: 1 }}>
            <Text style={[s.bannerTitle, { color: expiringCount > 0 ? Colors.warning : Colors.success }]}>
              {expiringCount > 0 ? `${expiringCount} item${expiringCount > 1 ? 's' : ''} expiring soon` : 'Your kitchen is all good!'}
            </Text>
            <Text style={s.bannerSub}>{expiringCount > 0 ? 'Enable alerts below to get reminders.' : 'No items expiring within 3 days.'}</Text>
          </View>
        </View>

        {/* Expiry Alerts */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Expiry Alerts</Text>
          <ToggleRow icon="notifications-outline" label="Daily Expiry Reminder" sub="Every day at 8:00 AM — items expiring in ≤3 days" value={expiryAlerts} onChange={setExpiryAlerts} />
          <View style={s.divider} />
          <ToggleRow icon="newspaper-outline" label="Daily Digest" sub="Morning summary of your kitchen status" value={dailyDigest} onChange={setDailyDigest} />
        </View>

        {/* Social */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Social Alerts</Text>
          <ToggleRow icon="storefront-outline" label="Community Deals" sub="New near-expiry deals in your area" value={communityAlerts} onChange={setCommunity} />
          <View style={s.divider} />
          <ToggleRow icon="people-outline" label="Family Activity" sub="When family members add or use items" value={familyAlerts} onChange={setFamily} />
        </View>

        {/* Sound */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Preferences</Text>
          <ToggleRow icon="volume-high-outline" label="Notification Sound" sub="Play sound with notifications" value={soundOn} onChange={setSoundOn} />
        </View>

        {/* How it works */}
        <View style={s.infoCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Ionicons name="bulb-outline" size={16} color={Colors.primary} />
            <Text style={s.cardTitle}>How Push Notifications Work</Text>
          </View>
          {[
            'Notifications appear even when the app is closed.',
            'The daily expiry alert fires every morning at 8:00 AM.',
            'Only items expiring within 3 days are included.',
            `Currently tracking ${expiringCount} item${expiringCount !== 1 ? 's' : ''} expiring soon.`,
          ].map((t, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
              <Ionicons name="checkmark-circle-outline" size={14} color={Colors.success} style={{ marginTop: 2 }} />
              <Text style={{ flex: 1, fontSize: 13, color: '#555', lineHeight: 19 }}>{t}</Text>
            </View>
          ))}
        </View>

        {/* Test button */}
        <TouchableOpacity style={s.testBtn} onPress={() => sendTestNotification(mockInventory)}>
          <Ionicons name="send-outline" size={17} color="#fff" />
          <Text style={s.testBtnTxt}>Send Test Notification Now</Text>
        </TouchableOpacity>

        {/* Expo Go warning */}
        <View style={s.warningBox}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.warning} />
          <Text style={s.warningTxt}>
            Push notifications have limited support in Expo Go. For full push notification functionality, use a development build:{'\n'}
            <Text style={{ fontWeight: '700' }}>npx expo run:ios</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.background },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:     { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  banner:      { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 14, padding: 14 },
  bannerTitle: { fontSize: 14, fontWeight: '700' },
  bannerSub:   { fontSize: 12, color: '#888', marginTop: 2 },
  card:        { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.sm },
  cardTitle:   { fontSize: 14, fontWeight: '700', color: '#1A1A1A', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 },
  row:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  rowIcon:     { width: 34, height: 34, borderRadius: 9, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  rowLabel:    { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  rowSub:      { fontSize: 12, color: '#888', marginTop: 2, lineHeight: 16 },
  divider:     { height: 1, backgroundColor: '#F0F0F0', marginLeft: 62 },
  infoCard:    { backgroundColor: '#fff', borderRadius: 16, padding: 16, ...Shadow.sm },
  testBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 16, ...Shadow.md },
  testBtnTxt:  { color: '#fff', fontWeight: '700', fontSize: 15 },
  warningBox:  { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#FFF8E1', borderRadius: 12, padding: 12 },
  warningTxt:  { flex: 1, fontSize: 12, color: '#666', lineHeight: 18 },
});
// ─── components/NotificationBell.js ──────────────────────────────────────────
// Drop-in bell icon for any page header's top-right corner.
// Tapping shows a slide-down panel with this week's notifications.
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Animated, Platform,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Shadow } from '../data/theme';
import { mockInventory } from '../data/mockData';

const getDaysLeft = (d) => Math.ceil((new Date(d) - Date.now()) / 86400000);

// Build notifications from actual inventory
function buildNotifications() {
  const notes = [];
  mockInventory.forEach(item => {
    const d = getDaysLeft(item.expiryDate);
    if (item.consumed || item.donated) return;
    if (d < 0) {
      notes.push({ id: `exp-${item.id}`, icon: 'alert-circle', color: '#FF3B30', bg: '#FFF0EE', title: `${item.name} has expired`, body: 'Remove it from your inventory.', time: 'Today', read: false });
    } else if (d === 0) {
      notes.push({ id: `exp-${item.id}`, icon: 'time', color: '#FF3B30', bg: '#FFF0EE', title: `${item.name} expires today!`, body: 'Use it now to avoid waste.', time: 'Today', read: false });
    } else if (d <= 2) {
      notes.push({ id: `exp-${item.id}`, icon: 'warning', color: Colors.warning, bg: '#FFF8EC', title: `${item.name} expires in ${d} day${d > 1 ? 's' : ''}`, body: 'Consider cooking or donating it soon.', time: 'Today', read: false });
    } else if (d <= 5) {
      notes.push({ id: `exp-${item.id}`, icon: 'leaf-outline', color: Colors.primary, bg: Colors.primaryLight, title: `${item.name} expiring in ${d} days`, body: 'Plan to use it this week.', time: 'This week', read: true });
    }
  });

  // Add a couple of static weekly tips
  notes.push(
    { id: 'tip1', icon: 'star', color: '#FF9500', bg: '#FFF8E1', title: 'Weekly Challenge: Zero Waste', body: 'Use every item before it expires this week to earn 200 bonus points!', time: 'This week', read: true },
    { id: 'tip2', icon: 'storefront-outline', color: '#007AFF', bg: '#EEF5FF', title: 'New community deal nearby', body: 'Artisan Sourdough at The Golden Crust Bakery — only 3 hrs left!', time: 'This week', read: true },
  );
  return notes;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(buildNotifications);
  const unread = notes.filter(n => !n.read).length;

  const markAllRead = () => setNotes(p => p.map(n => ({ ...n, read: true })));

  return (
    <>
      {/* Bell button */}
      <TouchableOpacity style={nb.bell} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Ionicons name="notifications-outline" size={22} color="#1A1A1A" />
        {unread > 0 && (
          <View style={nb.badge}>
            <Text style={nb.badgeTxt}>{unread > 9 ? '9+' : unread}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Notification panel modal */}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={nb.overlay} activeOpacity={1} onPress={() => setOpen(false)} />
        <View style={nb.panel}>
          {/* Panel header */}
          <View style={nb.panelHeader}>
            <Text style={nb.panelTitle}>Notifications</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {unread > 0 && (
                <TouchableOpacity onPress={markAllRead}>
                  <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600' }}>Mark all read</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={20} color="#888" />
              </TouchableOpacity>
            </View>
          </View>

          {/* List */}
          <ScrollView contentContainerStyle={nb.list} showsVerticalScrollIndicator={false}>
            {notes.length === 0 ? (
              <View style={nb.empty}>
                <Ionicons name="checkmark-circle-outline" size={44} color={Colors.success} />
                <Text style={nb.emptyTxt}>You're all caught up!</Text>
              </View>
            ) : (
              notes.map(n => (
                <TouchableOpacity
                  key={n.id}
                  style={[nb.item, !n.read && nb.itemUnread]}
                  onPress={() => setNotes(p => p.map(x => x.id === n.id ? { ...x, read: true } : x))}
                  activeOpacity={0.8}
                >
                  <View style={[nb.iconBox, { backgroundColor: n.bg }]}>
                    <Ionicons name={n.icon} size={18} color={n.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[nb.itemTitle, !n.read && { fontWeight: '700' }]}>{n.title}</Text>
                    <Text style={nb.itemBody}>{n.body}</Text>
                    <Text style={nb.itemTime}>{n.time}</Text>
                  </View>
                  {!n.read && <View style={nb.unreadDot} />}
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const nb = StyleSheet.create({
  bell:        { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  badge:       { position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: '#FF3B30', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: '#fff' },
  badgeTxt:    { color: '#fff', fontSize: 9, fontWeight: '800' },
  overlay:     { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)' },
  panel:       {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 70,
    right: 16,
    width: 320,
    maxHeight: 460,
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    ...Shadow.md,
  },
  panelHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  panelTitle:  { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  list:        { paddingBottom: 12 },
  item:        { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8F8F8' },
  itemUnread:  { backgroundColor: '#FAFCFF' },
  iconBox:     { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  itemTitle:   { fontSize: 13, color: '#1A1A1A', lineHeight: 18, fontWeight: '500' },
  itemBody:    { fontSize: 12, color: '#888', lineHeight: 17, marginTop: 2 },
  itemTime:    { fontSize: 11, color: '#BBB', marginTop: 3 },
  unreadDot:   { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary, marginTop: 5, flexShrink: 0 },
  empty:       { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyTxt:    { fontSize: 14, color: '#888' },
});
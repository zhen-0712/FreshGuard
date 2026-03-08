// ─── components/AIBot.js ─────────────────────────────────────────────────────
import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, Modal, StyleSheet,
  TextInput, ScrollView, KeyboardAvoidingView, Platform,
  ActivityIndicator, Animated,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Shadow } from '../data/theme';

const QUICK_SECTIONS = [
  {
    label: 'Ingredient Help',
    items: [
      { icon: 'chef-hat',            text: "What can I cook with today's ingredients?" },
      { icon: 'help-circle-outline', text: 'Is this still safe to eat?' },
      { icon: 'cart-outline',        text: 'Generate my grocery list for this week' },
    ],
  },
  {
    label: 'Explore',
    items: [
      { icon: 'lightbulb-outline', text: 'How can I reduce food waste?' },
      { icon: 'food-variant',      text: 'Suggest a recipe for tonight' },
      { icon: 'recycle',           text: 'What to do with expired ingredients?' },
    ],
  },
];

const MOCK_RESPONSES = {
  "What can I cook with today's ingredients?":
    "Based on your fridge, here are some ideas:\n\n🍳 Spinach & Egg Stir-Fry (Spinach + Eggs)\nReady in 10 minutes — perfect for a quick meal!\n\n🥛 Quiche Lorraine (Milk + Eggs)\nUses both Whole Milk and Eggs at once!\n\n⚠️ Note: Baby Spinach expires in 3 days — use it first!",
  'Is this still safe to eat?':
    "Based on your current inventory:\n\n✅ Whole Milk — 1 day left, use it today\n✅ Baby Spinach — 3 days, check for yellowing\n✅ Organic Eggs — 12 days, safe\n\n❌ Greek Yogurt — expired 2 days ago, discard it\n\n📌 Egg freshness test: place in water — sinks = fresh, floats = discard",
  'Generate my grocery list for this week':
    "Based on your current stock, here's what to buy:\n\n🛒 Suggested Shopping List\n• Tomatoes\n• Onions\n• Garlic\n• Cheese slices\n• Olive oil\n\nEstimated cost: ~$15–20",
  'How can I reduce food waste?':
    "Here are some practical tips:\n\n1. First In, First Out (FIFO)\nMove items closest to expiry to the front of the fridge\n\n2. Weekly Inventory Check\nSpend 15 minutes each week reviewing your stock\n\n3. Plan Your Shopping\nAlways bring a list to avoid impulse buys\n\n4. Use Your Freezer\nFreeze meat and bread before they expire",
  'Suggest a recipe for tonight':
    "Based on your expiring ingredients:\n\n🌟 Creamy Spinach Milk Soup\nIngredients: Baby Spinach 250g + Whole Milk 500ml\nTime: 20 minutes\n\nSimple, delicious and perfect for tonight!",
  'What to do with expired ingredients?':
    "Here's what to do with expired food:\n\n🌱 Compost\nFruit and vegetable scraps make great compost\n\n🗑️ General Waste\nSeal liquid foods before discarding\n\n🏦 Food Bank\nDonate items still within their best-before date\n\n⚠️ Never force yourself to eat spoiled food",
  default:
    "I noticed your Whole Milk and Baby Spinach are expiring soon. I recommend using them today. Would you like me to suggest specific recipes?",
};

export default function AIBot() {
  const [visible,       setVisible]       = useState(false);
  const [messages,      setMessages]      = useState([
    { id: 'm0', role: 'assistant', text: "Hello! I've analyzed your fridge. You have Whole Milk and Baby Spinach expiring soon. How can I help?" },
  ]);
  const [inputText,     setInputText]     = useState('');
  const [loading,       setLoading]       = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(true);
  const scrollRef = useRef(null);
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  const open = () => {
    setVisible(true);
    Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  const close = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => setVisible(false));
  };

  const send = (text) => {
    if (!text.trim()) return;
    setMessages(p => [...p, { id: Date.now().toString(), role: 'user', text }]);
    setInputText('');
    setLoading(true);
    setShowQuickMenu(false);
    setTimeout(() => {
      const res = MOCK_RESPONSES[text] || MOCK_RESPONSES.default;
      setMessages(p => [...p, { id: (Date.now() + 1).toString(), role: 'assistant', text: res }]);
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }, 900);
  };

  return (
    <>
      {/* Floating button */}
      <TouchableOpacity style={btn.fab} onPress={open} activeOpacity={0.9}>
        <MaterialCommunityIcons name="robot-excited" size={26} color="#fff" />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="none" onRequestClose={close}>
        {/* Dim backdrop — sits behind the KAV so tapping it closes */}
        <Animated.View style={[sh.dimBg, { opacity: fadeAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={close} activeOpacity={1} />
        </Animated.View>

        {/*
          KeyboardAvoidingView wraps ONLY the sheet so the sheet slides up
          when the keyboard appears — the backdrop stays full-screen behind it.
          keyboardVerticalOffset: on iOS the system already handles most of it;
          on Android we add a small offset for the navigation bar.
        */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 28}
          style={sh.kavWrapper}
          pointerEvents="box-none"
        >
          <Animated.View style={[sh.sheet, { opacity: fadeAnim }]}>
            {/* Header */}
            <View style={sh.header}>
              <View style={sh.botInfo}>
                <View style={sh.botAvatarRing}>
                  <View style={sh.botAvatar}>
                    <MaterialCommunityIcons name="robot-excited" size={22} color="#fff" />
                  </View>
                </View>
                <View>
                  <Text style={sh.botName}>Kitchen Buddy</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <View style={sh.onlineDot} />
                    <Text style={sh.botStatus}>Online · Ready to help</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={sh.closeBtn} onPress={close}>
                <Ionicons name="close" size={18} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Messages — flex:1 so it shrinks when keyboard appears */}
            <ScrollView
              ref={scrollRef}
              style={sh.msgArea}
              contentContainerStyle={{ padding: 16, gap: 12 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {messages.map(msg => (
                <View key={msg.id} style={msg.role === 'user' ? sh.userRow : sh.aiRow}>
                  {msg.role === 'assistant' && (
                    <View style={sh.aiBubbleAvatar}>
                      <MaterialCommunityIcons name="robot-excited" size={14} color="#fff" />
                    </View>
                  )}
                  <View style={msg.role === 'user' ? sh.userBubble : sh.aiBubble}>
                    {msg.role === 'assistant' && <Text style={sh.roleLabel}>ASSISTANT</Text>}
                    <Text style={msg.role === 'user' ? sh.userText : sh.aiText}>{msg.text}</Text>
                  </View>
                </View>
              ))}
              {loading && (
                <View style={sh.aiRow}>
                  <View style={sh.aiBubbleAvatar}>
                    <MaterialCommunityIcons name="robot-excited" size={14} color="#fff" />
                  </View>
                  <View style={sh.aiBubble}>
                    <ActivityIndicator size="small" color="#fff" />
                  </View>
                </View>
              )}

              {showQuickMenu && (
                <View style={{ gap: 16, marginTop: 8 }}>
                  {QUICK_SECTIONS.map(section => (
                    <View key={section.label} style={{ gap: 6 }}>
                      <Text style={sh.sectionLabel}>{section.label}</Text>
                      {section.items.map(q => (
                        <TouchableOpacity key={q.text} style={sh.quickBtn} onPress={() => send(q.text)}>
                          <View style={sh.quickIconBox}>
                            <MaterialCommunityIcons name={q.icon} size={15} color="#888" />
                          </View>
                          <Text style={sh.quickText}>{q.text}</Text>
                          <Ionicons name="chevron-forward" size={14} color="#CCC" />
                        </TouchableOpacity>
                      ))}
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>

            {/* Input row — always above keyboard */}
            <View style={sh.inputRow}>
              <TouchableOpacity style={sh.inputIconBtn}>
                <Ionicons name="camera-outline" size={20} color="#888" />
              </TouchableOpacity>
              <TouchableOpacity style={sh.inputIconBtn}>
                <Ionicons name="image-outline" size={20} color="#888" />
              </TouchableOpacity>
              <View style={sh.inputWrap}>
                <TextInput
                  style={sh.input}
                  placeholder="Ask about your ingredients…"
                  placeholderTextColor="#999"
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={() => send(inputText)}
                  returnKeyType="send"
                  multiline
                />
              </View>
              <TouchableOpacity
                style={[sh.sendBtn, inputText.trim() && sh.sendBtnActive]}
                onPress={() => send(inputText)}
              >
                <Ionicons name="sparkles" size={16} color={inputText.trim() ? '#fff' : '#999'} />
              </TouchableOpacity>
            </View>

            <Text style={sh.poweredBy}>POWERED BY SMARTFOOD AI</Text>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const btn = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 90, right: 20, zIndex: 999,
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 10, elevation: 10,
  },
});

const sh = StyleSheet.create({
  // Full-screen dim layer behind the sheet
  dimBg:         { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.38)' },
  // KAV sits at the bottom of the screen, only as tall as the sheet
  kavWrapper:    { position: 'absolute', left: 0, right: 0, bottom: 0, justifyContent: 'flex-end' },
  // The actual bottom sheet
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    // Fixed height range — flex:1 inside KAV lets it shrink when keyboard shows
    maxHeight: '82%',
    minHeight: 420,
    overflow: 'hidden',
    // Stack children vertically; msgArea will flex-shrink
    flexDirection: 'column',
  },
  header:        { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 14, paddingTop: 18 },
  botInfo:       { flexDirection: 'row', alignItems: 'center', gap: 12 },
  botAvatarRing: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center' },
  botAvatar:     { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },
  botName:       { color: '#fff', fontSize: 16, fontWeight: '700' },
  onlineDot:     { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#7FFF7F' },
  botStatus:     { color: 'rgba(255,255,255,0.85)', fontSize: 11 },
  closeBtn:      { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  // flex: 1 so it absorbs all remaining vertical space and shrinks when KAV compresses
  msgArea:       { flex: 1 },
  aiRow:         { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  userRow:       { flexDirection: 'row-reverse' },
  aiBubbleAvatar:{ width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  aiBubble:      { maxWidth: '80%', backgroundColor: Colors.primary, borderRadius: 16, borderTopLeftRadius: 4, padding: 12 },
  userBubble:    { maxWidth: '80%', backgroundColor: Colors.primaryLight, borderRadius: 16, borderTopRightRadius: 4, padding: 12 },
  roleLabel:     { color: 'rgba(255,255,255,0.65)', fontSize: 9, fontWeight: '700', letterSpacing: 1, marginBottom: 4 },
  aiText:        { color: '#fff', fontSize: 14, lineHeight: 20 },
  userText:      { color: '#1A1A1A', fontSize: 14, lineHeight: 20 },
  sectionLabel:  { fontSize: 12, color: '#888', fontWeight: '600', paddingHorizontal: 4 },
  quickBtn:      { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F8F8F8', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#EDEDED' },
  quickIconBox:  { width: 30, height: 30, borderRadius: 8, backgroundColor: '#EEEEEE', justifyContent: 'center', alignItems: 'center' },
  quickText:     { flex: 1, fontSize: 14, color: '#1A1A1A' },
  inputRow:      { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#EEE', gap: 6 },
  inputIconBtn:  { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  inputWrap:     { flex: 1, backgroundColor: '#F5F5F5', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, minHeight: 38 },
  input:         { fontSize: 14, color: '#1A1A1A', maxHeight: 80, padding: 0 },
  sendBtn:       { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E5E5EA', justifyContent: 'center', alignItems: 'center' },
  sendBtnActive: { backgroundColor: Colors.primary },
  poweredBy:     { textAlign: 'center', fontSize: 10, color: '#CCC', paddingBottom: 8, letterSpacing: 1 },
});
// ─── app/(tabs)/index.js ──────────────────────────────────────────────────────
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, PanResponder, Modal, Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Shadow, getDaysLeft, formatDaysLeft, getExpiryStyle } from '../../data/theme';
import { mockInventory, mockRecipes } from '../../data/mockData';
import AIBot from '../../components/AIBot';
import NotificationBell from '../../components/NotificationBell';

const CATEGORIES = ['All', 'Fridge', 'Freezer', 'Pantry'];
const DEFAULT_TAGS = ['Fridge', 'Freezer', 'Pantry', 'Snack Shelf', 'Veggie Drawer', 'Spice Rack', 'Bread Box'];
const FOOD_ICONS = { milk: 'cup', spinach: 'leaf', eggs: 'egg', chicken: 'food-drumstick', yogurt: 'cup-water', bread: 'bread-slice-outline', juice: 'cup-outline', default: 'food-variant' };
const ACTION_W = 176; // width of swipe action area — wide enough for both buttons

// ─── Swipeable Row ─────────────────────────────────────────────────────────────
// Swipe left → snaps open and STAYS open showing both action buttons
// Swipe right (while open) → snaps closed
function SwipeableCard({ children, onConsume, onDonate, disabled }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const currentX = useRef(0);
  const isOpen = useRef(false);

  translateX.addListener(({ value }) => { currentX.current = value; });

  const snapTo = (val) => {
    isOpen.current = val < 0;
    Animated.spring(translateX, {
      toValue: val,
      useNativeDriver: true,
      bounciness: 0,
      speed: 24,
    }).start();
  };

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,

    onPanResponderGrant: () => {
      translateX.setOffset(currentX.current);
      translateX.setValue(0);
    },

    onPanResponderMove: (_, g) => {
      // Clamp: left max = -ACTION_W, right max = 0
      const clamped = Math.max(-ACTION_W, Math.min(0, g.dx));
      translateX.setValue(clamped);
    },

    onPanResponderRelease: (_, g) => {
      translateX.flattenOffset();
      const pos = currentX.current;
      if (!isOpen.current) {
        // Closed → open if pulled left > 40px
        snapTo(g.dx < -40 ? -ACTION_W : 0);
      } else {
        // Open → close if pushed right > 30px, otherwise stay open
        snapTo(g.dx > 30 ? 0 : -ACTION_W);
      }
    },

    onPanResponderTerminate: () => {
      translateX.flattenOffset();
      snapTo(isOpen.current ? -ACTION_W : 0);
    },
  })).current;

  const close = () => snapTo(0);

  if (disabled) return <View style={sw.wrap}>{children}</View>;

  return (
    <View style={sw.outer}>
      {/* Action buttons revealed behind */}
      <View style={sw.actions}>
        <TouchableOpacity
          style={[sw.actionBtn, { backgroundColor: Colors.success }]}
          onPress={() => { close(); setTimeout(onConsume, 200); }}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle-outline" size={22} color="#fff" />
          <Text style={sw.actionLabel}>Consumed</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[sw.actionBtn, { backgroundColor: Colors.primary }]}
          onPress={() => { close(); setTimeout(onDonate, 200); }}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="hand-heart-outline" size={22} color="#fff" />
          <Text style={sw.actionLabel}>Donated</Text>
        </TouchableOpacity>
      </View>

      {/* Card slides left, revealing actions */}
      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const sw = StyleSheet.create({
  outer:      { marginBottom: 10, borderRadius: 16 },
  wrap:       { marginBottom: 10 },
  actions:    { position: 'absolute', right: 0, top: 0, bottom: 0, width: ACTION_W, flexDirection: 'row', borderTopRightRadius: 16, borderBottomRightRadius: 16, overflow: 'hidden' },
  actionBtn:  { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  actionLabel:{ color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center' },
});

// ─── Recipe Modal ──────────────────────────────────────────────────────────────
function RecipeModal({ recipe, onClose }) {
  if (!recipe) return null;
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '82%' }}>
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginTop: 10 }} />
          <View style={{ padding: 20, borderBottomWidth: 1, borderBottomColor: '#EEE' }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#1A1A1A', marginBottom: 8 }}>{recipe.name}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[{ icon: 'time-outline', t: recipe.time }, { mc: 'chef-hat', t: recipe.difficulty }].map((c, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                  {c.icon ? <Ionicons name={c.icon} size={13} color={Colors.primary} /> : <MaterialCommunityIcons name={c.mc} size={13} color={Colors.primary} />}
                  <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600' }}>{c.t}</Text>
                </View>
              ))}
            </View>
          </View>
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 10 }}>Ingredients</Text>
            {recipe.ingredients.map((ing, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary }} />
                <Text style={{ fontSize: 14, color: '#444' }}>{ing}</Text>
              </View>
            ))}
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 10, marginTop: 18 }}>Steps</Text>
            {recipe.steps.map((step, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>{i + 1}</Text>
                </View>
                <Text style={{ flex: 1, fontSize: 14, color: '#444', lineHeight: 20 }}>{step}</Text>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity style={{ margin: 20, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 14, alignItems: 'center' }} onPress={onClose}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Label Modal ───────────────────────────────────────────────────────────────
function LabelModal({ title, subtitle, allTags, onClose, onSave, onAddTag }) {
  const [selected, setSelected] = useState('');
  const [custom, setCustom] = useState('');
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={lm.overlay}>
        <TouchableOpacity style={{ flex: 1 }} onPress={onClose} />
        <View style={lm.sheet}>
          <View style={lm.handle} />
          <Text style={lm.title}>{title}</Text>
          <Text style={lm.sub}>{subtitle}</Text>
          <ScrollView contentContainerStyle={lm.grid} style={{ maxHeight: 200 }}>
            {allTags.map(tag => (
              <TouchableOpacity key={tag} style={[lm.tag, selected === tag && lm.tagOn]} onPress={() => setSelected(tag)}>
                <MaterialCommunityIcons name={tag.toLowerCase().includes('freez') ? 'snowflake' : tag.toLowerCase().includes('fridge') ? 'fridge-outline' : 'archive-outline'} size={15} color={selected === tag ? '#fff' : Colors.primary} />
                <Text style={[lm.tagTxt, selected === tag && { color: '#fff' }]}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={lm.row}>
            <TextInput style={lm.input} placeholder="Custom label…" placeholderTextColor="#999" value={custom} onChangeText={setCustom} />
            <TouchableOpacity style={lm.addBtn} onPress={() => { if (custom.trim()) { onAddTag(custom.trim()); setSelected(custom.trim()); setCustom(''); } }}>
              <Text style={{ color: Colors.primary, fontWeight: '700' }}>Add</Text>
            </TouchableOpacity>
          </View>
          <View style={lm.btnRow}>
            <TouchableOpacity style={lm.cancelBtn} onPress={onClose}><Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={[lm.saveBtn, !selected && { opacity: 0.4 }]} onPress={() => selected && onSave(selected)} disabled={!selected}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const lm = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet:   { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 24 },
  handle:  { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginBottom: 16 },
  title:   { fontSize: 18, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
  sub:     { fontSize: 13, color: '#888', marginBottom: 14 },
  grid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tag:     { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: Colors.primaryLight, borderRadius: 999, borderWidth: 1.5, borderColor: Colors.primary + '40' },
  tagOn:   { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tagTxt:  { fontSize: 13, fontWeight: '600', color: Colors.primary },
  row:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginBottom: 14 },
  input:   { flex: 1, borderWidth: 1.5, borderColor: '#EEE', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#1A1A1A', backgroundColor: '#FAFAFA' },
  addBtn:  { backgroundColor: Colors.primaryLight, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 },
  btnRow:  { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: '#F5F5F5', alignItems: 'center' },
  saveBtn:   { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.primary, alignItems: 'center' },
});

// ─── Add Item Modal ────────────────────────────────────────────────────────────
const FOOD_CATEGORIES_LIST = ['Fridge', 'Freezer', 'Pantry', 'Snack Shelf', 'Veggie Drawer', 'Spice Rack', 'Bread Box'];

function AddItemModal({ onClose, onSave, allTags }) {
  const today = new Date().toISOString().slice(0, 10);
  const [name,      setName]      = useState('');
  const [quantity,  setQuantity]  = useState('');
  const [expiry,    setExpiry]    = useState('');
  const [purchase,  setPurchase]  = useState(today);
  const [price,     setPrice]     = useState('');
  const [tag,       setTag]       = useState('Fridge');
  const [step,      setStep]      = useState(1); // 1=basic info, 2=label

  const canNext = name.trim().length > 0 && expiry.length === 10;

  const handleSave = () => {
    const newItem = {
      id: String(Date.now()),
      name: name.trim(),
      quantity: quantity.trim() || '1 Unit',
      expiryDate: new Date(expiry),
      purchaseDate: purchase ? new Date(purchase) : new Date(),
      price: parseFloat(price) || 0,
      category: tag,
      storageTag: tag,
      consumed: false,
      donated: false,
      image: 'default',
      storageAdvice: '',
      cookingAdvice: '',
    };
    onSave(newItem);
    onClose();
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'flex-end' }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={onClose} />
        <View style={am.sheet}>
          <View style={am.handle} />

          {/* Step indicator */}
          <View style={am.stepRow}>
            {['Item Info', 'Storage Label'].map((s, i) => (
              <View key={i} style={am.stepItem}>
                <View style={[am.stepCircle, step > i && am.stepDone, step === i + 1 && am.stepActive]}>
                  {step > i + 1
                    ? <Ionicons name="checkmark" size={14} color="#fff" />
                    : <Text style={[am.stepNum, (step === i + 1 || step > i) && { color: '#fff' }]}>{i + 1}</Text>
                  }
                </View>
                <Text style={[am.stepLabel, step === i + 1 && { color: Colors.primary, fontWeight: '700' }]}>{s}</Text>
              </View>
            ))}
            <View style={am.stepLine} />
          </View>

          {step === 1 ? (
            <ScrollView contentContainerStyle={am.body} keyboardShouldPersistTaps="handled">
              {/* Name — required */}
              <Text style={am.label}>Item Name <Text style={{ color: Colors.danger }}>*</Text></Text>
              <TextInput style={am.input} placeholder="e.g. Milk, Eggs, Spinach" placeholderTextColor="#BBB"
                value={name} onChangeText={setName} />

              {/* Quantity */}
              <Text style={am.label}>Quantity / Weight</Text>
              <TextInput style={am.input} placeholder="e.g. 1L, 500g, 6 pcs (optional)" placeholderTextColor="#BBB"
                value={quantity} onChangeText={setQuantity} />

              {/* Expiry — required */}
              <Text style={am.label}>Expiry Date <Text style={{ color: Colors.danger }}>*</Text></Text>
              <TextInput style={[am.input, expiry.length > 0 && expiry.length < 10 && { borderColor: Colors.danger }]}
                placeholder="YYYY-MM-DD" placeholderTextColor="#BBB" keyboardType="numbers-and-punctuation"
                value={expiry} onChangeText={t => setExpiry(t)} maxLength={10} />
              {expiry.length > 0 && expiry.length < 10 && (
                <Text style={{ fontSize: 11, color: Colors.danger, marginTop: -8, marginBottom: 8 }}>Please enter full date, e.g. 2026-04-01</Text>
              )}

              {/* Purchase date */}
              <Text style={am.label}>Purchase Date <Text style={{ color: '#AAA', fontSize: 11 }}>(optional)</Text></Text>
              <TextInput style={am.input} placeholder="YYYY-MM-DD" placeholderTextColor="#BBB"
                keyboardType="numbers-and-punctuation" value={purchase} onChangeText={setPurchase} maxLength={10} />

              {/* Price */}
              <Text style={am.label}>Price <Text style={{ color: '#AAA', fontSize: 11 }}>(optional)</Text></Text>
              <View style={am.priceRow}>
                <Text style={{ fontSize: 16, color: '#555', marginRight: 4 }}>$</Text>
                <TextInput style={[am.input, { flex: 1, marginBottom: 0 }]} placeholder="0.00" placeholderTextColor="#BBB"
                  keyboardType="decimal-pad" value={price} onChangeText={setPrice} />
              </View>
            </ScrollView>
          ) : (
            <ScrollView contentContainerStyle={am.body} keyboardShouldPersistTaps="handled">
              <Text style={am.label}>Storage Location</Text>
              <View style={am.tagGrid}>
                {allTags.map(t => (
                  <TouchableOpacity key={t} style={[am.tagChip, tag === t && am.tagChipOn]} onPress={() => setTag(t)}>
                    <MaterialCommunityIcons
                      name={t.toLowerCase().includes('freez') ? 'snowflake' : t.toLowerCase().includes('fridge') ? 'fridge-outline' : 'archive-outline'}
                      size={16} color={tag === t ? '#fff' : Colors.primary} />
                    <Text style={[am.tagTxt, tag === t && { color: '#fff' }]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Summary preview */}
              <View style={am.preview}>
                <Text style={am.previewTitle}>Confirm Details</Text>
                {[
                  { l: 'Name', v: name },
                  { l: 'Qty', v: quantity || '1 Unit' },
                  { l: 'Expiry Date', v: expiry },
                  { l: 'Label', v: tag },
                  ...(price ? [{ l: 'Price', v: `$${price}` }] : []),
                ].map(r => (
                  <View key={r.l} style={am.previewRow}>
                    <Text style={am.previewL}>{r.l}</Text>
                    <Text style={am.previewV}>{r.v}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}

          {/* Footer buttons */}
          <View style={am.footer}>
            {step === 1 ? (
              <>
                <TouchableOpacity style={am.cancelBtn} onPress={onClose}>
                  <Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[am.nextBtn, !canNext && { opacity: 0.4 }]} disabled={!canNext} onPress={() => setStep(2)}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Next</Text>
                  <Ionicons name="chevron-forward" size={16} color="#fff" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={am.cancelBtn} onPress={() => setStep(1)}>
                  <Ionicons name="chevron-back" size={16} color="#666" />
                  <Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Back</Text>
                </TouchableOpacity>
                <TouchableOpacity style={am.nextBtn} onPress={handleSave}>
                  <Ionicons name="checkmark" size={16} color="#fff" />
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Add Item</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const am = StyleSheet.create({
  sheet:       { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' },
  handle:      { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginTop: 10, marginBottom: 4 },
  stepRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 0, paddingHorizontal: 40, paddingVertical: 14, position: 'relative' },
  stepLine:    { position: 'absolute', top: '50%', left: '30%', right: '30%', height: 2, backgroundColor: '#EEE', zIndex: 0 },
  stepItem:    { flex: 1, alignItems: 'center', gap: 4, zIndex: 1 },
  stepCircle:  { width: 28, height: 28, borderRadius: 14, backgroundColor: '#EEE', justifyContent: 'center', alignItems: 'center' },
  stepActive:  { backgroundColor: Colors.primary },
  stepDone:    { backgroundColor: Colors.success },
  stepNum:     { fontSize: 13, fontWeight: '700', color: '#999' },
  stepLabel:   { fontSize: 12, color: '#999' },
  body:        { paddingHorizontal: 20, paddingBottom: 16 },
  label:       { fontSize: 13, fontWeight: '700', color: '#555', marginBottom: 6, marginTop: 12 },
  input:       { borderWidth: 1.5, borderColor: '#EEE', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#1A1A1A', backgroundColor: '#FAFAFA', marginBottom: 4 },
  priceRow:    { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#EEE', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 2, backgroundColor: '#FAFAFA', marginBottom: 4 },
  tagGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  tagChip:     { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: Colors.primaryLight, borderRadius: 999, borderWidth: 1.5, borderColor: Colors.primary + '40' },
  tagChipOn:   { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tagTxt:      { fontSize: 13, fontWeight: '600', color: Colors.primary },
  preview:     { backgroundColor: '#FAFAFA', borderRadius: 14, padding: 14, gap: 8 },
  previewTitle:{ fontSize: 13, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
  previewRow:  { flexDirection: 'row', justifyContent: 'space-between' },
  previewL:    { fontSize: 13, color: '#888' },
  previewV:    { fontSize: 13, fontWeight: '600', color: '#1A1A1A' },
  footer:      { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 14, paddingBottom: Platform.OS === 'ios' ? 28 : 14, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  cancelBtn:   { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 14, borderRadius: 999, backgroundColor: '#F5F5F5' },
  nextBtn:     { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.primary },
});

// ─── Food Card ─────────────────────────────────────────────────────────────────
function FoodCard({ item, onConsume, onDonate, onLabelEdit, selectMode, selected, onToggleSelect }) {
  const [expanded, setExpanded] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [activeRecipe, setActiveRecipe] = useState(null);
  const days = getDaysLeft(item.expiryDate);
  const st = getExpiryStyle(days);
  const isDone = item.consumed || item.donated;
  const recipes = mockRecipes[item.image] || [];
  const showHint = days <= 3 && days >= 0 && !isDone && recipes.length > 0;
  const iconName = FOOD_ICONS[item.image] || FOOD_ICONS.default;

  return (
    <SwipeableCard onConsume={() => onConsume(item.id)} onDonate={() => onDonate(item.id)} disabled={isDone || selectMode}>
      <View style={[
        styles.card,
        { backgroundColor: isDone ? '#F5F5F5' : st.cardBg, opacity: isDone ? 0.7 : 1 },
        !isDone && st.border !== 'transparent' && { borderWidth: 1.5, borderColor: st.border },
        selected && { borderWidth: 2, borderColor: Colors.primary },
      ]}>
        <TouchableOpacity
          style={styles.cardRow}
          onPress={() => { if (selectMode) { onToggleSelect(item.id); return; } if (!isDone) setExpanded(!expanded); }}
          activeOpacity={0.8}
        >
          {selectMode && (
            <View style={[styles.checkbox, selected && styles.checkboxOn]}>
              {selected && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
          )}
          <View style={[styles.iconBox, { backgroundColor: isDone ? '#E5E5EA' : st.badgeBg }]}>
            <MaterialCommunityIcons name={iconName} size={26} color={isDone ? '#999' : Colors.primary} />
          </View>
          <View style={styles.info}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={[styles.name, isDone && { color: '#999', textDecorationLine: 'line-through' }]}>{item.name}</Text>
              {isDone && (
                // Fixed: use auto width with paddingHorizontal instead of fixed width
                <View style={styles.doneBadge}>
                  <Text style={styles.doneTxt}>{item.donated ? 'Donated' : 'Consumed'}</Text>
                </View>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {!isDone && (
                <TouchableOpacity style={styles.locTag} onPress={() => !selectMode && onLabelEdit(item)}>
                  <MaterialCommunityIcons name="tag-outline" size={10} color={Colors.primary} />
                  <Text style={styles.locTxt}>{item.storageTag || item.category}</Text>
                </TouchableOpacity>
              )}
              <Text style={{ fontSize: 12, color: '#888' }}>{item.quantity}</Text>
            </View>
            <View style={[styles.expBadge, { backgroundColor: st.badgeBg }]}>
              {st.showIcon && <Ionicons name={st.icon} size={11} color={st.badgeText} />}
              <Text style={[styles.expTxt, { color: st.badgeText }]}>{formatDaysLeft(days)}</Text>
            </View>
          </View>
          {!isDone && !selectMode && <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color="#CCC" />}
        </TouchableOpacity>

        {expanded && !isDone && !selectMode && (
          <View style={styles.expanded}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {[
                { label: 'Purchased', val: new Date(item.purchaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) },
                { label: 'Expires',   val: new Date(item.expiryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) },
                { label: 'Cost',      val: `$${item.price.toFixed(2)}` },
              ].map(d => (
                <View key={d.label} style={{ alignItems: 'center', gap: 3, flex: 1 }}>
                  <Text style={{ fontSize: 10, color: '#888' }}>{d.label}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#1A1A1A' }}>{d.val}</Text>
                </View>
              ))}
            </View>
            <View style={styles.adviceBox}>
              <Text style={styles.adviceLabel}>📦 Storage</Text>
              <Text style={styles.adviceTxt}>{item.storageAdvice}</Text>
              <Text style={[styles.adviceLabel, { marginTop: 6 }]}>🍳 Cooking</Text>
              <Text style={styles.adviceTxt}>{item.cookingAdvice}</Text>
            </View>
            <Text style={{ fontSize: 11, color: '#BBB', textAlign: 'center' }}>← Swipe left for actions · Swipe right to close</Text>
          </View>
        )}

        {showHint && !selectMode && (
          <>
            <TouchableOpacity style={styles.recipeBtn} onPress={() => setShowRecipes(!showRecipes)}>
              <MaterialCommunityIcons name="chef-hat" size={14} color={Colors.primary} />
              <Text style={styles.recipeBtnTxt}>{showRecipes ? 'Hide Recipes' : `Recipe Suggestions (${recipes.length})`}</Text>
              <Ionicons name={showRecipes ? 'chevron-up' : 'chevron-down'} size={12} color={Colors.primary} />
            </TouchableOpacity>
            {showRecipes && (
              <View style={styles.recipeList}>
                {recipes.map(r => (
                  <TouchableOpacity key={r.id} style={styles.recipeRow} onPress={() => setActiveRecipe(r)}>
                    <View style={styles.recipeIcon}><MaterialCommunityIcons name="silverware-fork-knife" size={14} color={Colors.primary} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: '#1A1A1A' }}>{r.name}</Text>
                      <Text style={{ fontSize: 11, color: '#888', marginTop: 1 }}>{r.time} · {r.difficulty}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={14} color="#CCC" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
        <RecipeModal recipe={activeRecipe} onClose={() => setActiveRecipe(null)} />
      </View>
    </SwipeableCard>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function InventoryScreen() {
  const [inventory, setInventory] = useState(mockInventory.map(i => ({ ...i, storageTag: i.category })));
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState('expiry');
  const [showDone, setShowDone] = useState(false);
  const [labelItem, setLabelItem] = useState(null);
  const [tags, setTags] = useState(DEFAULT_TAGS);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  const filtered = inventory
    .filter(i => {
      const catMatch = activeCategory === 'All' || i.storageTag === activeCategory || i.category === activeCategory;
      const search = !searchText || i.name.toLowerCase().includes(searchText.toLowerCase());
      const done = showDone || (!i.consumed && !i.donated);
      return catMatch && search && done;
    })
    .sort((a, b) => {
      if ((a.consumed || a.donated) && !(b.consumed || b.donated)) return 1;
      if (!(a.consumed || a.donated) && (b.consumed || b.donated)) return -1;
      return sortBy === 'expiry' ? new Date(a.expiryDate) - new Date(b.expiryDate) : a.name.localeCompare(b.name);
    });

  const doneCount = inventory.filter(i => i.consumed || i.donated).length;
  const activeItems = filtered.filter(i => !i.consumed && !i.donated);
  const addTag = t => setTags(p => p.includes(t) ? p : [...p, t]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <MaterialCommunityIcons name="silverware-fork-knife" size={24} color={Colors.primary} />
          <Text style={styles.headerTitle}>My Kitchen</Text>
        </View>
        <NotificationBell />
      </View>

      {/* Summary strip */}
      <View style={styles.strip}>
        {[
          { label: 'Expiring Soon', val: inventory.filter(i => { const d = getDaysLeft(i.expiryDate); return d >= 0 && d <= 3 && !i.consumed && !i.donated; }).length, color: Colors.warning },
          { label: 'Expired',   val: inventory.filter(i => getDaysLeft(i.expiryDate) < 0 && !i.consumed && !i.donated).length, color: Colors.danger },
          { label: 'In Fridge', val: inventory.filter(i => (i.storageTag === 'Fridge' || i.category === 'Fridge') && !i.consumed && !i.donated).length, color: Colors.primary },
        ].map(s => (
          <View key={s.label} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[styles.stripNum, { color: s.color }]}>{s.val}</Text>
            <Text style={styles.stripLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={16} color="#999" />
        <TextInput style={{ flex: 1, fontSize: 14, color: '#1A1A1A', padding: 0 }} placeholder="Search items…" placeholderTextColor="#999" value={searchText} onChangeText={setSearchText} />
        {searchText.length > 0 && <TouchableOpacity onPress={() => setSearchText('')}><Ionicons name="close-circle" size={16} color="#999" /></TouchableOpacity>}
      </View>

      {/* Tabs */}
      <View style={{ backgroundColor: '#fff', paddingBottom: 4 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 4 }}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity key={cat} style={[styles.tab, activeCategory === cat && styles.tabOn]} onPress={() => setActiveCategory(cat)}>
              <Text style={[styles.tabTxt, activeCategory === cat && styles.tabTxtOn]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Sort row */}
      <View style={styles.sortRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 13, color: '#888' }}>{activeItems.length} items</Text>
          {doneCount > 0 && (
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} onPress={() => setShowDone(!showDone)}>
              <Ionicons name={showDone ? 'eye-off-outline' : 'eye-outline'} size={13} color="#666" />
              <Text style={{ fontSize: 12, color: '#888' }}>{showDone ? 'Hide done' : `Done (${doneCount})`}</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={[styles.chip, selectMode && { backgroundColor: Colors.primary }]} onPress={() => { setSelectMode(!selectMode); setSelectedIds([]); }}>
            <MaterialCommunityIcons name="checkbox-multiple-outline" size={13} color={selectMode ? '#fff' : '#666'} />
            <Text style={[{ fontSize: 12, color: '#666', fontWeight: '600' }, selectMode && { color: '#fff' }]}>Select</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip} onPress={() => setSortBy(sortBy === 'expiry' ? 'name' : 'expiry')}>
            <Ionicons name="swap-vertical-outline" size={13} color="#666" />
            <Text style={{ fontSize: 12, color: '#666', fontWeight: '600' }}>{sortBy === 'expiry' ? 'By Expiry' : 'By Name'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bulk bar */}
      {selectMode && (
        <View style={styles.bulkBar}>
          <TouchableOpacity style={styles.bulkOutline} onPress={() => setSelectedIds(selectedIds.length === activeItems.length ? [] : activeItems.map(i => i.id))}>
            <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600' }}>{selectedIds.length === activeItems.length ? 'Deselect All' : 'Select All'}</Text>
          </TouchableOpacity>
          {selectedIds.length > 0 && (
            <TouchableOpacity style={styles.bulkSolid} onPress={() => setBulkOpen(true)}>
              <MaterialCommunityIcons name="tag-outline" size={13} color="#fff" />
              <Text style={{ fontSize: 12, color: '#fff', fontWeight: '700' }}>Label ({selectedIds.length})</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => { setSelectMode(false); setSelectedIds([]); }}>
            <Text style={{ color: Colors.danger, fontWeight: '600', fontSize: 13 }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Legend */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingBottom: 6 }}>
        {[{ c: Colors.danger, l: 'Today/Tomorrow' }, { c: Colors.warning, l: '≤3 days' }, { c: '#BBB', l: 'Expired' }].map(x => (
          <View key={x.l} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: x.c }} />
            <Text style={{ fontSize: 11, color: '#888' }}>{x.l}</Text>
          </View>
        ))}
      </View>

      {/* List */}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110 }}>
        {filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60, gap: 12 }}>
            <MaterialCommunityIcons name="check-circle-outline" size={56} color={Colors.success} />
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#1A1A1A' }}>All clear!</Text>
            <Text style={{ fontSize: 14, color: '#888' }}>Scan a barcode to add items</Text>
          </View>
        ) : (
          filtered.map(item => (
            <FoodCard
              key={item.id} item={item}
              selectMode={selectMode}
              selected={selectedIds.includes(item.id)}
              onToggleSelect={id => setSelectedIds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])}
              onConsume={id => setInventory(p => p.map(i => i.id === id ? { ...i, consumed: true } : i))}
              onDonate={id => setInventory(p => p.map(i => i.id === id ? { ...i, donated: true } : i))}
              onLabelEdit={setLabelItem}
            />
          ))
        )}
      </ScrollView>

      {labelItem && (
        <LabelModal title="Storage Location" subtitle={labelItem.name} allTags={tags} onClose={() => setLabelItem(null)} onAddTag={addTag}
          onSave={tag => { setInventory(p => p.map(i => i.id === labelItem.id ? { ...i, storageTag: tag, category: tag } : i)); setLabelItem(null); }}
        />
      )}
      {bulkOpen && (
        <LabelModal title="Assign Storage Location" subtitle={`${selectedIds.length} items selected`} allTags={tags} onClose={() => setBulkOpen(false)} onAddTag={addTag}
          onSave={tag => {
            setInventory(p => p.map(i => selectedIds.includes(i.id) ? { ...i, storageTag: tag, category: tag } : i));
            setBulkOpen(false); setSelectMode(false); setSelectedIds([]);
          }}
        />
      )}
      {showAddModal && (
        <AddItemModal
          allTags={tags}
          onClose={() => setShowAddModal(false)}
          onSave={newItem => setInventory(p => [newItem, ...p])}
        />
      )}
        <TouchableOpacity
          style={{ position: 'absolute', bottom: 30, right: 20, width: 52, height: 52, borderRadius: 26,
            backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center',
            shadowColor: Colors.primary, shadowOpacity: 0.4, shadowRadius: 10, elevation: 10 }}
          onPress={() => setShowAddModal(true)}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      <AIBot />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.background },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#1A1A1A' },
  strip:       { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  stripNum:    { fontSize: 22, fontWeight: '900' },
  stripLabel:  { fontSize: 11, color: '#888', marginTop: 2, textAlign: 'center' },
  searchBar:   { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 10, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 12, gap: 8, ...Shadow.sm },
  tab:         { paddingHorizontal: 18, paddingVertical: 9, borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  tabOn:       { borderBottomColor: Colors.primary },
  tabTxt:      { fontSize: 14, color: '#888', fontWeight: '500' },
  tabTxtOn:    { color: Colors.primary, fontWeight: '700' },
  sortRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  chip:        { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, ...Shadow.sm },
  bulkBar:     { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: Colors.primaryLight },
  bulkOutline: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: Colors.primary },
  bulkSolid:   { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.primary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  card:        { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.sm },
  cardRow:     { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  checkbox:    { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.primary, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  checkboxOn:  { backgroundColor: Colors.primary },
  iconBox:     { width: 54, height: 54, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  info:        { flex: 1, gap: 5 },
  name:        { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  // Fixed: paddingHorizontal auto-expands badge instead of fixed width
  doneBadge:   { backgroundColor: '#E5E5EA', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  doneTxt:     { fontSize: 11, color: '#888', fontWeight: '600' },
  locTag:      { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: Colors.primary + '30' },
  locTxt:      { fontSize: 11, color: Colors.primary, fontWeight: '600' },
  expBadge:    { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  expTxt:      { fontSize: 11, fontWeight: '700' },
  expanded:    { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 12, gap: 10 },
  adviceBox:   { backgroundColor: '#FAFAFA', borderRadius: 12, padding: 12 },
  adviceLabel: { fontSize: 11, fontWeight: '700', color: Colors.primary, marginBottom: 3 },
  adviceTxt:   { fontSize: 12, color: '#666', lineHeight: 18 },
  recipeBtn:   { flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: 14, marginBottom: 10, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingVertical: 9, paddingHorizontal: 14, alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.primary + '30' },
  recipeBtnTxt:{ color: Colors.primary, fontSize: 12, fontWeight: '700' },
  recipeList:  { marginHorizontal: 14, marginBottom: 12, backgroundColor: '#FFFAF5', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: '#FFE8D0' },
  recipeRow:   { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderBottomWidth: 1, borderBottomColor: '#FFE8D0' },
  recipeIcon:  { width: 30, height: 30, borderRadius: 8, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
});
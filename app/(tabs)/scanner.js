// ─── app/(tabs)/scanner.js ────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, Platform, Modal, TextInput, KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Shadow } from '../../data/theme';
import { mockLastImported } from '../../data/mockData';
import AIBot from '../../components/AIBot';

// ── expo-camera (optional) ────────────────────────────────────────────────────
let CameraView, useCameraPermissions;
try {
  const cam = require('expo-camera');
  CameraView           = cam.CameraView;
  useCameraPermissions = cam.useCameraPermissions;
} catch (_) {}

// ── Scanner overlay ───────────────────────────────────────────────────────────
function ScanFrame() {
  const corners = [
    { top: 0,    left: 0,   borderTopWidth: 3,    borderLeftWidth: 3 },
    { top: 0,    right: 0,  borderTopWidth: 3,    borderRightWidth: 3 },
    { bottom: 0, left: 0,   borderBottomWidth: 3, borderLeftWidth: 3 },
    { bottom: 0, right: 0,  borderBottomWidth: 3, borderRightWidth: 3 },
  ];
  return (
    <View style={sf.frame}>
      {corners.map((c, i) => <View key={i} style={[sf.corner, c]} />)}
      <View style={sf.line} />
    </View>
  );
}
const sf = StyleSheet.create({
  frame:  { width: 240, height: 160, position: 'relative', justifyContent: 'center', alignItems: 'center' },
  corner: { position: 'absolute', width: 24, height: 24, borderColor: '#fff' },
  line:   { width: 200, height: 2, backgroundColor: Colors.primary + 'CC' },
});

// ── Mock product DB ───────────────────────────────────────────────────────────
const MOCK_PRODUCTS = {
  '4902506234728': { name: 'Whole Milk 1.5L',       expiresIn: 5  },
  '4714730000047': { name: 'Organic Eggs x6',        expiresIn: 14 },
  '0012000161155': { name: 'Tropicana Orange Juice', expiresIn: 7  },
  '5000168202946': { name: 'Greek Yogurt 500g',      expiresIn: 10 },
  default:          { name: 'Unknown Product',        expiresIn: 7  },
};

const STORAGE_TAGS = ['Fridge', 'Freezer', 'Pantry', 'Snack Shelf', 'Veggie Drawer', 'Spice Rack'];

// ── Manual Entry Modal ────────────────────────────────────────────────────────
function AddItemModal({ visible, onClose, onAdd }) {
  const [name,         setName]         = useState('');
  const [expiryDate,   setExpiryDate]   = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [price,        setPrice]        = useState('');
  const [quantity,     setQuantity]     = useState('1');
  const [storageTag,   setStorageTag]   = useState('Fridge');
  const [errors,       setErrors]       = useState({});

  const reset = () => {
    setName(''); setExpiryDate(''); setPurchaseDate('');
    setPrice(''); setQuantity('1'); setStorageTag('Fridge'); setErrors({});
  };

  const handleClose = () => { reset(); onClose(); };

  const validate = () => {
    const e = {};
    if (!name.trim())       e.name   = 'Item name is required';
    if (!expiryDate.trim()) e.expiry = 'Expiry date is required';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) e.expiry = 'Use format YYYY-MM-DD';
    return e;
  };

  const handleAdd = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const item = {
      id:           `m${Date.now()}`,
      name:         name.trim(),
      sku:          `M${Date.now().toString().slice(-6)}`,
      units:        parseInt(quantity) || 1,
      timeAgo:      'Just now',
      expiryDate:   new Date(expiryDate),
      purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
      price:        parseFloat(price) || 0,
      storageTag,
      quantity:     `${quantity} unit${parseInt(quantity) !== 1 ? 's' : ''}`,
    };
    onAdd(item);
    reset();
    onClose();
    Alert.alert(
      '✅ Item Added!',
      `${item.name} has been added to your inventory.\nExpiry: ${new Date(expiryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
      [
        { text: 'View Inventory', onPress: () => {} },
        { text: 'Continue', style: 'cancel' },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'flex-end' }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }} onPress={handleClose} />
          <View style={am.sheet}>
            <View style={am.handle} />
            <View style={am.titleRow}>
              <Text style={am.title}>Add Item Manually</Text>
              <TouchableOpacity onPress={handleClose} style={am.closeBtn}>
                <Ionicons name="close" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={am.body} keyboardShouldPersistTaps="handled">
              {/* Name */}
              <Text style={am.label}>Item Name <Text style={am.req}>*</Text></Text>
              <TextInput
                style={[am.input, errors.name && am.inputErr]}
                placeholder="e.g. Whole Milk, Baby Spinach…"
                placeholderTextColor="#999"
                value={name}
                onChangeText={t => { setName(t); setErrors(p => ({ ...p, name: '' })); }}
              />
              {!!errors.name && <Text style={am.errTxt}>{errors.name}</Text>}

              {/* Expiry */}
              <Text style={am.label}>Expiry Date <Text style={am.req}>*</Text></Text>
              <TextInput
                style={[am.input, errors.expiry && am.inputErr]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#999"
                value={expiryDate}
                onChangeText={t => { setExpiryDate(t); setErrors(p => ({ ...p, expiry: '' })); }}
                keyboardType="numbers-and-punctuation"
              />
              {!!errors.expiry && <Text style={am.errTxt}>{errors.expiry}</Text>}

              {/* Purchase Date */}
              <Text style={am.label}>Purchase Date <Text style={am.opt}>(optional)</Text></Text>
              <TextInput
                style={am.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#999"
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                keyboardType="numbers-and-punctuation"
              />

              {/* Price + Qty */}
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={am.label}>Price <Text style={am.opt}>(optional)</Text></Text>
                  <TextInput
                    style={am.input}
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={am.label}>Quantity</Text>
                  <TextInput
                    style={am.input}
                    placeholder="1"
                    placeholderTextColor="#999"
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              {/* Storage Tag chips */}
              <Text style={am.label}>Storage Location</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={am.tagRow}>
                {STORAGE_TAGS.map(tag => (
                  <TouchableOpacity
                    key={tag}
                    style={[am.tag, storageTag === tag && am.tagActive]}
                    onPress={() => setStorageTag(tag)}
                  >
                    <MaterialCommunityIcons
                      name={tag === 'Freezer' ? 'snowflake' : tag === 'Fridge' ? 'fridge-outline' : 'archive-outline'}
                      size={13}
                      color={storageTag === tag ? '#fff' : Colors.primary}
                    />
                    <Text style={[am.tagTxt, storageTag === tag && am.tagTxtActive]}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </ScrollView>

            <View style={am.footer}>
              <TouchableOpacity style={am.cancelBtn} onPress={handleClose}>
                <Text style={{ color: '#666', fontWeight: '600', fontSize: 15 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={am.addBtn} onPress={handleAdd}>
                <Ionicons name="add-circle-outline" size={18} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Add Item</Text>
              </TouchableOpacity>
            </View>
          </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const am = StyleSheet.create({
  sheet:        { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  handle:       { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginTop: 10 },
  titleRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10 },
  title:        { fontSize: 18, fontWeight: '800', color: '#1A1A1A' },
  closeBtn:     { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },
  body:         { paddingHorizontal: 20, paddingBottom: 8, gap: 4 },
  label:        { fontSize: 13, fontWeight: '600', color: '#444', marginTop: 12, marginBottom: 4 },
  req:          { color: Colors.danger },
  opt:          { color: '#AAA', fontWeight: '400', fontSize: 12 },
  input:        { borderWidth: 1.5, borderColor: '#EEE', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#1A1A1A', backgroundColor: '#FAFAFA' },
  inputErr:     { borderColor: Colors.danger },
  errTxt:       { fontSize: 12, color: Colors.danger, marginTop: 3 },
  tagRow:       { gap: 8, paddingVertical: 4 },
  tag:          { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: Colors.primaryLight, borderWidth: 1.5, borderColor: Colors.primary + '40' },
  tagActive:    { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tagTxt:       { fontSize: 12, fontWeight: '600', color: Colors.primary },
  tagTxtActive: { color: '#fff' },
  footer:       { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: Platform.OS === 'ios' ? 28 : 16, borderTopWidth: 1, borderTopColor: '#EEE' },
  cancelBtn:    { flex: 1, paddingVertical: 14, borderRadius: 999, backgroundColor: '#F5F5F5', alignItems: 'center' },
  addBtn:       { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 999, backgroundColor: Colors.primary },
});

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function ScannerScreen() {
  const router = useRouter();
  const [mode,          setMode]          = useState('home');
  const [scannedData,   setScannedData]   = useState(null);
  const [importedItems, setImportedItems] = useState(mockLastImported);
  const [torchOn,       setTorchOn]       = useState(false);
  const [showAddModal,  setShowAddModal]  = useState(false);

  const [permission, requestPermission] = useCameraPermissions
    ? useCameraPermissions()
    : [null, async () => {}];

  const hasCamera = !!CameraView;

  const handleOpenCamera = async () => {
    if (!hasCamera) {
      Alert.alert('Camera Not Available', 'Install expo-camera first:\nnpx expo install expo-camera\n\nFor now, try Simulate Scan.', [
        { text: 'Simulate Scan', onPress: simulateScan },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res?.granted) { Alert.alert('Camera Permission Required', 'Please allow camera access in Settings.'); return; }
    }
    setMode('camera');
  };

  const handleBarCodeScanned = ({ type, data }) => {
    const product = MOCK_PRODUCTS[data] || { ...MOCK_PRODUCTS.default, name: `Product ${data.slice(-6)}` };
    setScannedData({ barcode: data, type, product, expiry: new Date(Date.now() + product.expiresIn * 86400000) });
    setMode('result');
  };

  const simulateScan = () => {
    const keys = Object.keys(MOCK_PRODUCTS).filter(k => k !== 'default');
    handleBarCodeScanned({ type: 'EAN13', data: keys[Math.floor(Math.random() * keys.length)] });
  };

  const confirmImport = () => {
    const newItem = { id: `i${Date.now()}`, name: scannedData.product.name, sku: scannedData.barcode.slice(-8), units: 1, timeAgo: 'Just now' };
    setImportedItems(p => [newItem, ...p.slice(0, 4)]);
    setScannedData(null);
    setMode('home');
    Alert.alert('✅ Import Successful!', `${scannedData.product.name}\nExpiry: ${scannedData.expiry.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}\n\nAdded to your inventory.`, [
      { text: 'View Inventory', onPress: () => router.push('/') },
      { text: 'Scan More', style: 'cancel' },
    ]);
  };

  // ── Camera ───────────────────────────────────────────────────────────────────
  if (mode === 'camera' && hasCamera && CameraView) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <CameraView
          style={StyleSheet.absoluteFill} facing="back" enableTorch={torchOn}
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'code128', 'qr', 'upc_a'] }}
          onBarcodeScanned={handleBarCodeScanned}
        />
        <SafeAreaView style={cam.overlay} edges={['top']}>
          <View style={cam.topBar}>
            <TouchableOpacity style={cam.iconBtn} onPress={() => setMode('home')}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={cam.title}>Scan Barcode</Text>
            <TouchableOpacity style={cam.iconBtn} onPress={() => setTorchOn(!torchOn)}>
              <Ionicons name={torchOn ? 'flashlight' : 'flashlight-outline'} size={22} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={cam.middle}>
            <ScanFrame />
            <Text style={cam.hint}>Align barcode within the frame</Text>
          </View>
          <View style={cam.bottomBar}>
            <TouchableOpacity style={cam.manualBtn} onPress={simulateScan}>
              <MaterialCommunityIcons name="barcode-scan" size={16} color={Colors.primary} />
              <Text style={cam.manualText}>Simulate Scan (Demo)</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Scan result ──────────────────────────────────────────────────────────────
  if (mode === 'result' && scannedData) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => setMode('home')} style={s.backBtn}>
            <Ionicons name="arrow-back" size={20} color="#1A1A1A" />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Scan Result</Text>
          <View style={{ width: 36 }} />
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <View style={s.resultCard}>
            <View style={s.resultIconWrap}>
              <MaterialCommunityIcons name="barcode-scan" size={36} color={Colors.primary} />
            </View>
            <Text style={s.resultProduct}>{scannedData.product.name}</Text>
            <View style={s.resultRows}>
              {[
                { label: 'Barcode', val: scannedData.barcode },
                { label: 'Type',    val: scannedData.type || 'EAN' },
                { label: 'Expiry',  val: scannedData.expiry.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), highlight: true },
              ].map(r => (
                <View key={r.label} style={s.resultRow}>
                  <Text style={s.resultLabel}>{r.label}</Text>
                  <Text style={[s.resultVal, r.highlight && { color: Colors.primary, fontWeight: '800' }]}>{r.val}</Text>
                </View>
              ))}
            </View>
          </View>
          <TouchableOpacity style={s.confirmBtn} onPress={confirmImport}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
            <Text style={s.confirmText}>Add to Inventory</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.rescanBtn} onPress={() => setMode('camera')}>
            <MaterialCommunityIcons name="barcode-scan" size={18} color={Colors.primary} />
            <Text style={s.rescanText}>Scan Again</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Home ─────────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Scanner</Text>
        </View>

        {/* QR code */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>My QR Code</Text>
          <View style={s.card}>
            <View style={s.qrContainer}>
              <View style={s.qrBox}>
                <MaterialCommunityIcons name="qrcode" size={110} color={Colors.primary} />
              </View>
              <Text style={s.qrTitle}>Show to cashier for scanning</Text>
              <Text style={s.qrSub}>Cashier scans this to identify you,{'\n'}then scans products to auto-log expiry dates.</Text>
              <TouchableOpacity style={s.refreshBtn}>
                <Ionicons name="refresh-outline" size={14} color={Colors.primary} />
                <Text style={s.refreshText}>Refresh QR Code</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={s.scanSection}>
          <TouchableOpacity style={s.scanBtn} onPress={handleOpenCamera} activeOpacity={0.9}>
            <MaterialCommunityIcons name="camera-outline" size={22} color="#fff" />
            <Text style={s.scanBtnText}>Open Camera to Scan</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
            <TouchableOpacity style={[s.secondaryBtn, { flex: 1 }]} onPress={simulateScan}>
              <MaterialCommunityIcons name="barcode-scan" size={16} color={Colors.primary} />
              <Text style={s.secondaryText}>Simulate Scan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.secondaryBtn, { flex: 1 }]} onPress={() => setShowAddModal(true)}>
              <Ionicons name="create-outline" size={16} color={Colors.primary} />
              <Text style={s.secondaryText}>Manual Entry</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent imports */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recently Imported</Text>
            <TouchableOpacity onPress={() => router.push('/')}>
              <Text style={s.seeAll}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={s.importedList}>
            {importedItems.map(item => (
              <View key={item.id} style={s.importedItem}>
                <View style={s.importedIcon}>
                  <MaterialCommunityIcons name="package-variant" size={20} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.importedName}>{item.name}</Text>
                  <Text style={s.importedSku}>SKU: {item.sku}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.importedUnits}>{item.units} unit</Text>
                  <Text style={s.importedTime}>{item.timeAgo}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <AddItemModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={item => {
          setImportedItems(p => [
            { id: item.id, name: item.name, sku: item.sku, units: item.units, timeAgo: item.timeAgo },
            ...p.slice(0, 4),
          ]);
        }}
      />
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

const cam = StyleSheet.create({
  overlay:    { flex: 1, backgroundColor: 'transparent' },
  topBar:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  title:      { color: '#fff', fontSize: 16, fontWeight: '700' },
  iconBtn:    { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  middle:     { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 },
  hint:       { color: '#fff', fontSize: 14, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999 },
  bottomBar:  { paddingBottom: 40, alignItems: 'center' },
  manualBtn:  { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 999, paddingHorizontal: 20, paddingVertical: 12 },
  manualText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});

const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#F5F5F5' },
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  backBtn:       { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle:   { fontSize: 20, fontWeight: '800', color: '#1A1A1A' },
  section:       { paddingHorizontal: 16, marginTop: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle:  { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 10 },
  seeAll:        { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  card:          { backgroundColor: '#fff', borderRadius: 16, ...Shadow.small },
  qrContainer:   { alignItems: 'center', padding: 24, gap: 10 },
  qrBox:         { width: 170, height: 170, backgroundColor: '#F5F5F5', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#EEE' },
  qrTitle:       { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  qrSub:         { fontSize: 13, color: '#666', textAlign: 'center', lineHeight: 20 },
  refreshBtn:    { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primaryLight, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: Colors.primary + '30' },
  refreshText:   { color: Colors.primary, fontSize: 13, fontWeight: '600' },
  scanSection:   { paddingHorizontal: 16, marginTop: 20, alignItems: 'center', gap: 12 },
  scanBtn:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 16, width: '100%', ...Shadow.medium },
  scanBtnText:   { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 999, paddingVertical: 12, backgroundColor: Colors.primaryLight, borderWidth: 1.5, borderColor: Colors.primary + '30' },
  secondaryText: { color: Colors.primary, fontSize: 14, fontWeight: '600' },
  importedList:  { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', ...Shadow.small },
  importedItem:  { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#EEE', gap: 12 },
  importedIcon:  { width: 40, height: 40, borderRadius: 8, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  importedName:  { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  importedSku:   { fontSize: 12, color: '#666', marginTop: 2 },
  importedUnits: { fontSize: 13, fontWeight: '600', color: '#1A1A1A' },
  importedTime:  { fontSize: 11, color: '#666', marginTop: 2 },
  resultCard:    { backgroundColor: '#fff', borderRadius: 20, padding: 20, alignItems: 'center', gap: 12, ...Shadow.md },
  resultIconWrap:{ width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  resultProduct: { fontSize: 20, fontWeight: '800', color: '#1A1A1A', textAlign: 'center' },
  resultRows:    { width: '100%', gap: 10, marginTop: 4 },
  resultRow:     { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  resultLabel:   { fontSize: 13, color: '#888' },
  resultVal:     { fontSize: 14, fontWeight: '600', color: '#1A1A1A' },
  confirmBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 16, ...Shadow.md },
  confirmText:   { color: '#fff', fontSize: 16, fontWeight: '700' },
  rescanBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  rescanText:    { color: Colors.primary, fontSize: 14, fontWeight: '600' },
});
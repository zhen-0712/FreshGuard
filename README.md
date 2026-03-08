# 🥦 FreshGuard — Zerowaste Food OS

> A mobile app designed to reduce household food waste through smart expiry tracking,
> inventory management, and community food sharing.

Built with **React Native + Expo (SDK 54)**

---

## 📱 Features

- **Scanner** — Import products via barcode scan at checkout or manual entry
- **Inventory** — Expiry-sorted list with color-coded urgency and swipe actions
- **Redeem & Rewards** — Points system with Food Bank, Coupons, Pet Zone, and Community Deals
- **Analytics** — Monthly food waste breakdown and carbon footprint tracking
- **AI Assistant (Kitchen Buddy)** — Floating chatbot for ingredient-related questions
- **Family Group** — Shared inventory with real-time activity feed
- **Smart Notifications** — Proactive alerts for items nearing expiry

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed before you begin:

| Tool | Version | Download |
|---|---|---|
| Node.js | v18 or above | https://nodejs.org/ |
| Git | latest | https://git-scm.com/ |
| Expo Go (mobile) | latest | App Store / Google Play |

---

### 1. Clone the Repository
```bash
git clone https://github.com/zhen-0712/FreshGuard.git
cd FreshGuard
```

---

### 2. Install Dependencies
```bash
npm install
```

If you encounter dependency conflicts, run:
```bash
npm install --legacy-peer-deps
```

---

### 3. Start the Development Server

**General (same network):**
```bash
npx expo start
```

**On restricted networks (e.g. university WiFi):**
```bash
npx expo start --tunnel
```

> If port 8081 is already in use, Expo will automatically suggest another port — press `y` to confirm.

---

### 4. Open on Your Device

1. Install **Expo Go** on your iOS or Android device
2. Make sure your phone and computer are on the **same WiFi network**
   *(or use `--tunnel` if they are not)*
3. **iOS** — Open the Camera app and scan the QR code shown in the terminal
4. **Android** — Open Expo Go and tap "Scan QR Code"

---

## 📁 Project Structure

```
FreshGuard/
├── app/
│   ├── _layout.js              # Root layout with SafeAreaProvider
│   ├── (tabs)/
│   │   ├── _layout.js          # Tab navigator (Scanner is default tab)
│   │   ├── scanner.js          # Scanner screen
│   │   ├── index.js            # Inventory screen
│   │   ├── redeem.js           # Redeem hub
│   │   ├── analytics.js        # Analytics screen
│   │   └── profile.js          # Profile screen
│   ├── profile/
│   │   ├── family.js           # Family group screen
│   │   └── notifications.js    # Notifications settings screen
│   └── redeem/
│       ├── coupons.js          # Coupons page
│       ├── foodbank.js         # Food Bank page
│       ├── community.js        # Community Deals page
│       └── pet.js              # Pet Zone page
├── components/
│   ├── AIBot.js                # Floating AI assistant
│   └── NotificationBell.js     # Notification bell with badge
├── data/
│   ├── mockData.js             # All mock data
│   └── theme.js                # Colors, shadows, utility functions
├── images/                     # Local images (see below)
├── assets/                     # App icons and splash screen
├── app.json                    # Expo config
└── package.json
```

---

## 🖼️ Required Local Images

Place the following image files inside the `/images` folder.
The app will not display correctly without them.

| Filename | Used In |
|---|---|
| `petbg.png` | Pet Zone background |
| `capybara.png` | Pet character |
| `sourdough.jpg` | Community Deals card |
| `salmon_bowl.jpg` | Community Deals card |
| `donuts.jpg` | Community Deals card |
| `berry_mix.jpg` | Community Deals card |

---

## 📦 Key Dependencies

| Package | Version |
|---|---|
| expo | ~54.0.0 |
| expo-router | ~6.0.0 |
| react | 19.1.0 |
| react-native | 0.81.5 |
| react-native-reanimated | ~4.1.1 |
| react-native-gesture-handler | ~2.28.0 |
| react-native-safe-area-context | ~5.6.0 |
| @expo/vector-icons | ^15.0.3 |

---

## ⚠️ Notes

- This is a **frontend-only demo** — no backend or real database
- All data is sourced from `data/mockData.js`
- Tested on **iOS with Expo Go SDK 54**
- Images folder contents are **not included** in the repository —
  add your own image files following the table above

---

## 👥 Team — Wasteless Collective

| Name |
|---|
| Yi-Hsuan Chen |
| Pei-Yun Lee |
| Zong-Yao Tsai |
| Jun-Jia Chen |
| Yun-Chen Chang |

---

## 📄 License

This project is for academic and competition purposes only.
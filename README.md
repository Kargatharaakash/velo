# Velo • Void & Neon

> A Minimalist Fintech Experience for Android & iOS.

Velo is a high-performance, local-first expense tracker built with **Expo SDK 54** and **TypeScript**. It rejects "funky garbage" in favor of an extreme minimalist aesthetic—**Void & Neon**—prioritizing pure black depths, electric accents, and tactile haptic feedback.

## 💎 The "Void & Neon" Philosophy
- **Pure Depths**: Pure black (`#000000`) background for maximum OLED contrast and visual focus.
- **Electric Accents**: Vibrant Cyan (`#00E5FF`) and Neon tokens for critical actions and success states.
- **Typography First**: Leveraging `Manrope` with careful tracking and weight distribution for a premium feel.
- **Tactile Logic**: Every interaction is anchored by haptic feedback, making the "minimal" feel "alive."

## ✨ Key Features
- **Smart CRUD**: Add/Edit/Delete transactions and categories with instant SQLite persistence.
- **Dynamic Hierarchy**: A "Hero" balance card with linear gradients and animated stats.
- **Local-First**: Powered by `expo-sqlite` for sub-millisecond data access and 100% offline reliability.
- **Interactive Analytics**: Monthly summaries with animated bar charts and category breakdowns.
- **Theme Versatility**: Fully synchronized System, Dark, and Light modes.

## 🛠️ Tech Stack
- **Framework**: Expo SDK 54 + Expo Router
- **Type Safety**: Full-stack TypeScript with Zod validation
- **Storage**: SQLite (Local-first persistence)
- **Styling**: Vanilla React Native StyleSheet with a custom Neon-First palette
- **Physics**: React Native Reanimated for micro-interactions
- **Feedback**: Expo Haptics (Impact/Notification)

## 🚀 Local Setup
1. **Install**: `npm install`
2. **Start**: `npm start`
3. **Android**: `npm run android`
4. **Reseed**: Head to **Settings > Reset to Demo Data** for a pre-populated experience.

## 🏗️ Architecture
- `app/`: Modern file-based routing graph.
- `src/features/`: Domain-driven feature modules (Dashboard, Transactions, Categories).
- `src/components/ui/`: A robust, reusable design system.
- `src/storage/`: Atomic repository pattern for SQLite data access.
- `src/theme/`: Centralized palette and typography tokens.

## 📦 Build Delivery
- **Android APK**: `eas build --platform android --profile preview`
- **Internal Testing**: Available via the provided build link.
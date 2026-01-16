# Smartpath - AI-Powered Indoor Navigation

Smartpath is an accessibility-first indoor navigation mobile app built with Expo SDK 54, specifically designed for complex environments like the IIT Delhi campus. It bridges the gap between outdoor GPS and indoor "micro-navigation" to help students—especially those with disabilities—navigate buildings, find specific rooms, and locate accessible routes.

## 🌟 Core Features

### 🧭 Micro-Navigation & Floor System
- High-resolution floor plans with Ground Overlays
- iOS-style vertical floor selector (G, 1, 2, 3)
- Seamless floor switching with visual feedback

### ♿ Accessibility-First Routing
- Toggleable pathfinding engine using Dijkstra's Algorithm
- Excludes stairs and heavy doors when "Accessible Mode" is active
- Elevator-preferred routing for wheelchair users
- Voice guidance for visually impaired users

### 🎤 Gemini AI Voice Assistant
- Natural language interface: "Hey Campus Compass, find me Room 402 in Admin Block that avoids stairs"
- Voice-to-action commands with high accuracy
- Real-time voice feedback and navigation instructions

### 📍 Crowdsourced Real-Time Reports
- Students can report live obstacles (broken elevators, construction)
- Real-time map updates via Firebase integration
- Community-driven accessibility information

### 🎨 iOS-Consistent UI
- Premium "Apple Maps-like" aesthetic
- Glassmorphism effects using Expo Blur
- Minimalist custom map styling
- Smooth transitions identical on iOS and Android
- No elevation shadows (iOS-first design)

## 🛠 Tech Stack

### Frontend
- **Expo SDK 54** - Cross-platform development
- **React Native** - Mobile app framework
- **TypeScript** - Type-safe development
- **Expo Router** - File-based navigation
- **Expo Maps** - Native map integration

### UI/UX
- **Expo Blur** - Glassmorphism effects
- **React Native Paper** - Material Design components
- **Expo Haptics** - Tactile feedback
- **Custom iOS-first design system**

### Services & APIs
- **Expo Location** - GPS and positioning
- **Expo Speech** - Text-to-speech functionality
- **Google Maps Platform** - Base maps and styling
- **Gemini API** - AI voice processing (planned)
- **Firebase** - Real-time data and authentication (planned)

## 📱 App Structure

```
smartpath/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Main navigation screen
│   │   ├── explore.tsx    # Search and explore
│   │   └── _layout.tsx    # Tab layout
│   ├── _layout.tsx        # Root layout with onboarding
│   └── modal.tsx          # Modal screens
├── components/            # Reusable UI components
│   ├── ui/               # Core UI components
│   │   ├── Button.tsx    # iOS-style buttons
│   │   ├── Card.tsx      # Glassmorphism cards
│   │   ├── SearchBar.tsx # Voice-enabled search
│   │   └── FloorSelector.tsx # Vertical floor picker
│   └── OnboardingScreen.tsx # User onboarding
├── constants/            # Design system
│   ├── Colors.ts         # iOS color palette
│   └── Theme.ts          # Typography and spacing
├── services/             # Business logic
│   ├── NavigationService.ts # Dijkstra pathfinding
│   ├── VoiceService.ts   # Speech recognition/TTS
│   └── CampusDataService.ts # Mock data layer
├── types/                # TypeScript definitions
│   └── index.ts          # Core type definitions
└── hooks/                # Custom React hooks
    └── use-color-scheme.ts # Theme detection
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- Expo CLI
- iOS Simulator or Android Emulator
- Physical device for testing location features

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smartpath
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app for physical device

### Required Permissions
- **Location Services** - For indoor positioning
- **Microphone** - For voice commands
- **Camera** (optional) - For QR code scanning

## 🎯 Key Features Implementation

### Voice Navigation
```typescript
// Example voice command processing
const command = await voiceService.processVoiceCommand(
  "Navigate to Room 402 avoiding stairs"
);

if (command.intent === 'navigate') {
  const route = navigationService.findRoute(
    currentLocation,
    destination,
    { accessibilityMode: true }
  );
}
```

### Accessibility Routing
```typescript
// Dijkstra's algorithm with accessibility constraints
const route = navigationService.findRoute(fromNode, toNode, {
  accessibilityMode: true,
  avoidStairs: true,
  preferElevators: true
});
```

### Real-time Obstacles
```typescript
// Report and update obstacles
await campusDataService.reportObstacle({
  type: 'broken_elevator',
  description: 'Elevator in LHC is out of service',
  severity: 'high'
});
```

## 🎨 Design System

### Colors
- **Primary**: #007AFF (iOS Blue)
- **Accent**: #34C759 (iOS Green)
- **Background**: Dynamic (Light/Dark mode)
- **Text**: iOS system colors

### Typography
- **San Francisco** font family (iOS)
- **Roboto** fallback (Android)
- iOS text styles (largeTitle, title1, body, etc.)

### Components
- **No elevation shadows** (iOS-first approach)
- **Glassmorphism** effects with Expo Blur
- **Haptic feedback** for all interactions
- **Smooth animations** with Reanimated

## 🔮 Planned Features

### Phase 2
- [ ] Firebase integration for real-time data
- [ ] Gemini AI API integration
- [ ] QR code room identification
- [ ] Offline map caching
- [ ] Multi-language support

### Phase 3
- [ ] AR navigation overlay
- [ ] Bluetooth beacon integration
- [ ] Social features (friend finding)
- [ ] Analytics dashboard

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **IIT Delhi** - Campus inspiration and requirements
- **Expo Team** - Amazing development platform
- **Google Maps** - Mapping infrastructure
- **iOS Design Guidelines** - UI/UX inspiration

---

**Built with ❤️ for accessibility and inclusion**
# 🌿 LeafScan Mobile App

A comprehensive plant health monitoring and disease diagnosis mobile application built with React Native and Expo. LeafScan empowers farmers and plant enthusiasts with AI-powered disease detection, weather forecasting, community forums, and expert consultation features.

## 📱 Features

### Core Modules

- **🔍 Plant Diagnosis** - Upload or scan plant leaves for instant AI-powered disease detection
- **👥 Community Forum** - Connect with agricultural experts and fellow farmers
- **📚 Disease Information** - Access a comprehensive database of plant diseases
- **🌤️ Weather Forecast** - Get 7-day weather predictions for better crop planning
- **📜 History** - Track your past diagnoses and treatments
- **🤖 AI Chatbot** - Get instant answers to plant health questions

### Additional Features

- User authentication (Login/Register/Forgot Password)
- Real-time weather data with location services
- Interactive disease prediction interface
- Post creation, editing, and commenting
- Vote system for forum posts
- User profile management

## 🛠️ Tech Stack

- **Framework**: React Native with Expo (~53.0.23)
- **Navigation**: Expo Router (^5.1.6)
- **Language**: TypeScript (~5.8.3)
- **Styling**: NativeWind (^4.1.23) with Tailwind CSS
- **Animations**: Reanimated (~3.17.4) & Moti (^0.30.0)
- **Backend**: Supabase (^2.56.1)
- **HTTP Client**: Axios (^1.12.2)
- **Testing**: Jest (^29.7.0) with React Native Testing Library

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development) or Xcode (for iOS development)
- Physical device or emulator

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/LeafScan-G21/Mobile-app.git
cd Mobile-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
BACKEND_URL=http://your-backend-url:8000
SUPABASE_URL=https://your-supabase-url.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Start the Development Server

```bash
npm start
# or
npx expo start
```

For LAN access (recommended for physical devices):

```bash
npm start
```

### 5. Run on Device/Emulator

Choose from the following options:

- Press `a` - Open on Android emulator
- Press `i` - Open on iOS simulator
- Scan QR code with Expo Go app (on physical device)

## 📁 Project Structure

```
Mobile-app/
├── app/                      # Main application screens (file-based routing)
│   ├── (auth)/              # Authentication screens
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/              # Tab-based navigation
│   │   ├── index.tsx        # Home screen
│   │   ├── community.tsx
│   │   └── account.tsx
│   ├── (diagnosis)/         # Plant diagnosis module
│   ├── (disease)/           # Disease information
│   ├── (forum)/             # Community forum
│   ├── (weather)/           # Weather forecasts
│   ├── (history)/           # Diagnosis history
│   └── (chat)/              # AI chatbot
├── components/              # Reusable components
│   ├── dashboard/
│   ├── forum/
│   └── weather/
├── services/               # API service layer
│   ├── forum/
│   ├── history/
│   └── weather/
├── hooks/                  # Custom React hooks
├── utils/                  # Utility functions
├── types/                  # TypeScript type definitions
├── constants/              # App constants (colors, spacing)
├── assets/                 # Images, fonts, animations
└── test/                   # Test files
```

## 🧪 Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate coverage report:

```bash
npm run test:coverage
```

### Test Coverage

The project includes comprehensive tests for:

- UI Components (ModuleCard, PostCard, ManualInput)
- Service Layer (forum posts, comments, votes, weather)
- Screen Navigation (disease detail, disease index)
- Utility Functions (time formatting)

## 📦 Build for Production

### Android

```bash
npm run android
```

### iOS

```bash
npm run ios
```

### Web

```bash
npm run web
```

## 🔑 Key Dependencies

| Package                 | Version  | Purpose             |
| ----------------------- | -------- | ------------------- |
| expo                    | ~53.0.23 | App framework       |
| react-native            | 0.79.6   | Mobile framework    |
| expo-router             | ^5.1.6   | File-based routing  |
| @supabase/supabase-js   | ^2.56.1  | Backend services    |
| nativewind              | ^4.1.23  | Tailwind CSS for RN |
| react-native-reanimated | ~3.17.4  | Animations          |
| axios                   | ^1.12.2  | HTTP requests       |
| expo-image-picker       | ~16.1.4  | Image selection     |
| expo-location           | ~18.1.6  | GPS & location      |
| lottie-react-native     | 7.2.2    | Vector animations   |

## 🗂️ App Routes

- `/` - Home screen with dashboard
- `/(auth)/login` - User login
- `/(auth)/register` - User registration
- `/(diagnosis)` - Plant diagnosis scanner
- `/(forum)` - Community forum
- `/(disease)` - Disease information database
- `/(weather)/forecast` - 7-day weather forecast
- `/(history)` - Diagnosis history
- `/(chat)` - AI chatbot assistant

## 🎨 Styling

The app uses NativeWind (Tailwind CSS for React Native) for styling:

```tsx
<View className="flex-1 bg-white p-4">
  <Text className="text-xl font-bold text-gray-800">Hello World</Text>
</View>
```

Global styles are defined in `app/global.css`.

## 🔐 Authentication

Authentication is handled through Supabase with the following flows:

- Email/Password login
- New user registration
- Password recovery
- Session management with AsyncStorage

## 🌐 API Integration

The app connects to a backend service for:

- Plant disease prediction (ML model)
- User data management
- Forum posts and comments
- Weather data aggregation

Configure the `BACKEND_URL` in your `.env` file.

## 📱 Features by Screen

### Home Dashboard

- Weather widget with current conditions
- Quick stats (diagnoses, posts, weather updates)
- Module cards for navigation
- Animated UI elements

### Plant Diagnosis

- Image upload from gallery or camera
- Real-time disease detection
- Treatment recommendations
- Save to history

### Community Forum

- Browse posts by category
- Create new posts
- Comment and vote system
- Edit/delete your content

### Weather Forecast

- Current weather conditions
- 7-day forecast
- Manual location input
- Interactive weather animations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Use meaningful commit messages
- Keep components small and reusable
- Document complex logic

## 🔧 Troubleshooting

### Metro Bundler Issues

```bash
npx expo start -c
```

### Dependency Conflicts

```bash
rm -rf node_modules package-lock.json
npm install
```

### Android Build Issues

```bash
cd android
./gradlew clean
cd ..
npm run android
```

## 📄 License

This project is part of the LeafScan initiative by Group G21.

## 👥 Team

LeafScan G21 Development Team

## 📞 Support

For issues and questions, please open an issue on the [GitHub repository](https://github.com/LeafScan-G21/Mobile-app/issues).

---

Built with ❤️ using React Native & Expo

#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Smartpath...\n');

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
  console.error('❌ Please run this script from the project root directory');
  process.exit(1);
}

try {
  // Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });

  // Check Expo CLI
  console.log('\n🔧 Checking Expo CLI...');
  try {
    execSync('npx expo --version', { stdio: 'pipe' });
    console.log('✅ Expo CLI is available');
  } catch (error) {
    console.log('📥 Installing Expo CLI...');
    execSync('npm install -g @expo/cli', { stdio: 'inherit' });
  }

  // Create .env file if it doesn't exist
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    console.log('\n📝 Creating .env file...');
    const envContent = `# Smartpath Environment Variables
# Add your API keys here when ready

# Google Maps API Key (for production)
# EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here

# Gemini AI API Key (for voice processing)
# EXPO_PUBLIC_GEMINI_API_KEY=your_api_key_here

# Firebase Config (for real-time features)
# EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
# EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
# EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
`;
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file');
  }

  console.log('\n🎉 Setup complete! You can now run:');
  console.log('   npx expo start');
  console.log('\n📱 Then press:');
  console.log('   • i for iOS Simulator');
  console.log('   • a for Android Emulator');
  console.log('   • Scan QR code for physical device');
  console.log('\n📚 Check README.md for more information');

} catch (error) {
  console.error('\n❌ Setup failed:', error.message);
  console.log('\n🔧 Try running manually:');
  console.log('   npm install');
  console.log('   npx expo start');
  process.exit(1);
}
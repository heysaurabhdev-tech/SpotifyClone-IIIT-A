
# SpotifyClone-IIIT-A

A Spotify-inspired music streaming application built using **React Native and Expo**, featuring music discovery, playback, authentication, and personalized listening features.

## 🌐 Live Web App

**[Open SpotifyClone-IIIT-A](https://spotifyclone-iiit-a.vercel.app/)**

Experience the application directly in your browser without installing the APK.

## Features

- User authentication with Supabase
- Google sign-in and guest access
- Email and password login and signup
- Music discovery and search
- Trending music powered by Audius
- YouTube music video integration
- Music player with playback controls
- Liked songs and playlist management
- Listening history
- Music DNA dashboard
- Mini player for easy playback access

## Tech Stack

- React Native
- Expo
- TypeScript
- Expo Router
- Supabase
- Audius API
- YouTube Data API v3
- AsyncStorage
- EAS Build

## Download APK

**[Download SpotifyClone APK](https://drive.google.com/file/d/1d8LxBpJDr5q-WH-b4zp0CUaAj3Oorkm0/view?usp=drivesdk)**

Download and install the APK on your Android device to try the application.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/heysaurabhdev-tech/SpotifyClone-IIIT-A.git
```

### 2. Open the project

```bash
cd SpotifyClone-IIIT-A
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and configure the following variables:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
EXPO_PUBLIC_YOUTUBE_API_KEY=your_youtube_api_key
```

Never upload your `.env` file or private API secrets to GitHub.

### 5. Start the application

```bash
npx expo start
```

You can open the application using Expo Go on a compatible Android or iOS device.

## Project Structure

```text
src/
├── app/          # Application screens and navigation
├── components/   # Reusable UI components
├── constants/    # App constants and theme
├── context/      # Authentication and playback state
├── hooks/        # Custom React hooks
├── lib/          # Supabase configuration
└── services/     # API and music services
```

## Author

**Saurabh Kumar**

GitHub: [heysaurabhdev-tech](https://github.com/heysaurabhdev-tech)

## License

See the LICENSE file.

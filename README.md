# SpotifyClone-IIIT-A

A Spotify-inspired music streaming application built using React Native and Expo.

## Features

- User authentication with Supabase
- Google sign-in and guest access
- Email and password login and signup
- Music discovery and search
- Trending music powered by Audius
- YouTube music video integration
- Music player with playback controls
- Liked songs and playlists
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

Download the Android application and try it on your device:

**[Download SpotifyClone APK](PASTE_YOUR_GOOGLE_DRIVE_LINK_HERE)**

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
├── app/
├── components/
├── constants/
├── context/
├── hooks/
├── lib/
└── services/
```

## Author

**Saurabh Kumar**

GitHub: https://github.com/heysaurabhdev-tech

## License

See the LICENSE file.
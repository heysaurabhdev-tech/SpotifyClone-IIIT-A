
export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  image: string;
  duration: string;
};

export type Playlist = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
};

export const songs: Song[] = [
  {
    id: '1',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600',
    duration: '3:20',
  },
  {
    id: '2',
    title: 'Starboy',
    artist: 'The Weeknd, Daft Punk',
    album: 'Starboy',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600',
    duration: '3:50',
  },
  {
    id: '3',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    album: '÷',
    image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=600',
    duration: '3:53',
  },
  {
    id: '4',
    title: 'Perfect',
    artist: 'Ed Sheeran',
    album: '÷',
    image: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600',
    duration: '4:23',
  },
  {
    id: '5',
    title: 'Starboy',
    artist: 'The Weeknd',
    album: 'Starboy',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600',
    duration: '3:50',
  },
  {
    id: '6',
    title: 'Night Changes',
    artist: 'One Direction',
    album: 'FOUR',
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600',
    duration: '3:46',
  },
];

export const playlists: Playlist[] = [
  {
    id: 'p1',
    title: 'Liked Songs',
    subtitle: 'Your favourite tracks',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600',
  },
  {
    id: 'p2',
    title: 'Daily Mix 1',
    subtitle: 'Made for you',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600',
  },
  {
    id: 'p3',
    title: 'Discover Weekly',
    subtitle: 'Your weekly mixtape',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=600',
  },
  {
    id: 'p4',
    title: 'Chill Mix',
    subtitle: 'Relax and unwind',
    image: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600',
  },
  {
    id: 'p5',
    title: 'Top Hits',
    subtitle: 'Popular music',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600',
  },
];


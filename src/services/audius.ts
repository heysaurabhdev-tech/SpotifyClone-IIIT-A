
import { Song } from '../constants/music';

const API_HOSTS = [
  'https://discoveryprovider.audius.co/v1',
  'https://api.audius.co/v1',
];

type AudiusTrack = {
  id: string | number;
  title?: string;
  artist?: string;
  artist_name?: string;
  album?: string;
  duration?: number;
  artwork?: {
    '150x150'?: string;
    '480x480'?: string;
    '1000x1000'?: string;
  };
  user?: {
    name?: string;
  };
};

type AudiusResponse = {
  data?: AudiusTrack[] | AudiusTrack;
  error?: string;
};

function convertTrack(track: AudiusTrack): Song {
  return {
    id: String(track.id),
    title: track.title || 'Unknown Track',
    artist:
      track.artist ||
      track.artist_name ||
      track.user?.name ||
      'Unknown Artist',
    album: track.album || 'Audius Track',
    image:
      track.artwork?.['480x480'] ||
      track.artwork?.['1000x1000'] ||
      track.artwork?.['150x150'] ||
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600',
    duration: formatDuration(track.duration),
  };
}

function formatDuration(seconds?: number) {
  if (!seconds || !Number.isFinite(seconds)) {
    return '0:00';
  }

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

async function request<T>(endpoint: string): Promise<T> {
  let lastError = 'Unable to connect to Audius.';

  for (const host of API_HOSTS) {
    try {
      const response = await fetch(`${host}${endpoint}`);

      if (!response.ok) {
        lastError = `Audius returned HTTP ${response.status}`;
        continue;
      }

      const json = await response.json();

      if (json.error) {
        lastError = json.error;
        continue;
      }

      return json as T;
    } catch (error) {
      lastError =
        error instanceof Error
          ? error.message
          : 'Network connection failed.';
    }
  }

  throw new Error(lastError);
}

export async function searchTracks(query: string): Promise<Song[]> {
  const cleanQuery = query.trim();

  if (!cleanQuery) {
    return [];
  }

  const params = new URLSearchParams({
    query: cleanQuery,
    limit: '25',
    sort_method: 'relevant',
  });

  const response = await request<AudiusResponse>(
    `/tracks/search?${params.toString()}`
  );

  if (!Array.isArray(response.data)) {
    return [];
  }

  return response.data.map(convertTrack);
}

export async function getTrendingTracks(): Promise<Song[]> {
  const response = await request<AudiusResponse>(
    '/tracks/trending?limit=20'
  );

  if (!Array.isArray(response.data)) {
    return [];
  }

  return response.data.map(convertTrack);
}

export async function getTrackById(id: string): Promise<Song> {
  const response = await request<AudiusResponse>(
    `/tracks/${encodeURIComponent(id)}`
  );

  const track = Array.isArray(response.data)
    ? response.data[0]
    : response.data;

  if (!track) {
    throw new Error('Track not found.');
  }

  return convertTrack(track);
}

export function getStreamUrl(id: string) {
  return (
    `${API_HOSTS[0]}/tracks/${encodeURIComponent(id)}/stream`
  );
}

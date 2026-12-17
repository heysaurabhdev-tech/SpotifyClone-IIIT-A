
export type YouTubeMusicResult = {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  publishedAt: string;
  videoUrl: string;
  provider: 'youtube';
};

const API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;

export async function searchYouTubeMusic(
  query: string,
  limit: number = 15
): Promise<YouTubeMusicResult[]> {
  if (!API_KEY) {
    throw new Error('YouTube API key is missing. Check your .env file.');
  }

  const params = new URLSearchParams({
    part: 'snippet',
    q: `${query} music`,
    type: 'video',
    maxResults: String(Math.min(limit, 25)),
    regionCode: 'IN',
    relevanceLanguage: 'hi',
    safeSearch: 'strict',
    key: API_KEY,
  });

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params.toString()}`
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData?.error?.message || 'YouTube search failed.'
    );
  }

  const data = await response.json();

  return (data.items || [])
    .filter((item: any) => item.id?.videoId)
    .map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet?.title || 'Unknown song',
      artist: item.snippet?.channelTitle || 'Unknown artist',
      thumbnail:
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.medium?.url ||
        item.snippet?.thumbnails?.default?.url ||
        '',
      publishedAt: item.snippet?.publishedAt || '',
      videoUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      provider: 'youtube' as const,
    }));
}

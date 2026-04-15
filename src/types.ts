export type Category = 'Moçambique' | 'Desporto' | 'Entretenimento' | 'Notícias';

export interface SubtitleTrack {
  kind: 'subtitles';
  src: string;
  srcLang: string;
  label: string;
  default?: boolean;
}

export type StreamQuality = 'Auto' | '1080p' | '720p' | '480p' | '360p';

export interface Episode {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  duration: string;
  subtitles?: SubtitleTrack[];
  qualities?: StreamQuality[];
  downloadUrl?: string;
}

export interface Channel {
  id: string;
  name: string;
  category: Category;
  url: string;
  thumbnail: string;
  description: string;
  isLive?: boolean;
  episodes?: Episode[];
  languages?: string[];
  subtitles?: SubtitleTrack[];
  qualities?: StreamQuality[];
  downloadUrl?: string;
}

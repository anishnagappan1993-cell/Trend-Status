export type CategoryType = 
  | 'for_you'
  | 'trending'
  | 'video'
  | 'photo'
  | 'songs'
  | 'following'
  | 'night'
  | 'birthday'
  | 'love'
  | 'motivation'
  | 'god'
  | 'festival'
  | 'friends'
  | 'attitude'
  | 'sad';

export interface Comment {
  id: string;
  userName: string;
  userAvatar: string;
  text: string;
  timeAgo: string;
  likes: number;
}

export interface StatusItem {
  id: string;
  type: 'photo' | 'video' | 'song' | 'quote';
  category: CategoryType;
  quickCategory?: string;
  imageUrl: string;
  videoUrl?: string;
  duration?: string;
  quoteTamil: string;
  quoteEnglish?: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  isVerified: boolean;
  postedTime: string;
  likesCount: number;
  downloadsCount: number;
  sharesCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  songTitle?: string;
  artist?: string;
  audioUrl?: string;
  comments?: Comment[];
  aspectRatio?: '9:16' | '1:1' | '16:9';
  textColor?: string;
  fontFamily?: string;
}

export interface QuickCategory {
  id: string;
  labelTamil: string;
  labelEnglish: string;
  icon: string; // Emoji or Lucide name
  bgGradient: string;
}

export type ActiveTab = 'home' | 'trending' | 'upload' | 'profile';

import React, { useState } from 'react';
import { Heart, Download, Share2, CheckCircle2, Music, Play, Pause, Sparkles, Volume2, VolumeX, Film, Pencil, MessageCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { StatusItem } from '../types';
import { speakTamilQuote, stopSpeech } from '../lib/speech';
import { CommentsDrawer } from './CommentsDrawer';

interface StatusCardProps {
  status: StatusItem;
  currentIndex: number;
  totalCount: number;
  onOpenDetail: (status: StatusItem) => void;
  onLike: (statusId: string) => void;
  onDownload: (status: StatusItem) => void;
  onShare: (status: StatusItem) => void;
  onOpenMakerWithStatus?: (status: StatusItem) => void;
  onSelectUser?: (username: string) => void;
}

export const StatusCard: React.FC<StatusCardProps> = ({
  status,
  currentIndex,
  totalCount,
  onOpenDetail,
  onLike,
  onDownload,
  onShare,
  onOpenMakerWithStatus,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);
  const [likeAnim, setLikeAnim] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isSpeakingVoice, setIsSpeakingVoice] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const isVideo = status.type === 'video' || !!status.videoUrl;

  const handleSpeakVoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeakingVoice) {
      stopSpeech();
      setIsSpeakingVoice(false);
    } else {
      setIsSpeakingVoice(true);
      speakTamilQuote(status.quoteTamil, {
        onStart: () => setIsSpeakingVoice(true),
        onEnd: () => setIsSpeakingVoice(false),
        onError: () => setIsSpeakingVoice(false),
      });
    }
  };

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 700);
    onLike(status.id);
  };

  const handleDownloadClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#10b981', '#a3e635', '#14b8a6', '#059669'],
      });
    } catch {
      // fallback
    }
    onDownload(status);
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare(status);
  };

  const toggleSongPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!status.audioUrl) return;

    if (isPlayingAudio && audioRef) {
      audioRef.pause();
      setIsPlayingAudio(false);
    } else {
      if (audioRef) {
        audioRef.play().catch(() => {});
        setIsPlayingAudio(true);
      } else {
        const audio = new Audio(status.audioUrl);
        audio.play().then(() => {
          setIsPlayingAudio(true);
          setAudioRef(audio);
        }).catch(() => {});
        audio.onended = () => setIsPlayingAudio(false);
      }
    }
  };

  const formatCount = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div className="relative my-3 mx-2 sm:mx-4">
      {/* Main Status Container Card */}
      <div
        onClick={() => {
          if (isVideo) {
            setIsMuted(!isMuted);
          }
        }}
        id={`status-card-${status.id}`}
        className="relative w-full aspect-[9/14] sm:aspect-[9/14] rounded-[28px] overflow-hidden shadow-2xl border border-emerald-500/30 bg-[#07130e] group hover:border-lime-400/60 transition-all duration-300 shadow-[0_4px_25px_rgba(16,185,129,0.15)]"
      >
        {/* Background Video or Image */}
        {isVideo ? (
          <div className="relative w-full h-full">
            <video
              src={status.videoUrl || status.imageUrl}
              poster={status.imageUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {/* Mute/Unmute toggle button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted(!isMuted);
              }}
              id={`btn-video-mute-${status.id}`}
              className="absolute top-12 right-3 z-20 p-2 rounded-full bg-black/60 backdrop-blur-md text-white border border-emerald-500/30 hover:bg-black/80 transition-all active:scale-95"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-emerald-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-lime-300" />
              )}
            </button>
          </div>
        ) : (
          <img
            src={status.imageUrl}
            alt={status.quoteTamil}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />
        )}

        {/* Gradient Overlay Mask for readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/85" />

        {/* Top Header Tag inside Status */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-emerald-500/30 text-[10px] text-emerald-200 font-medium">
              {isVideo ? (
                <Film className="w-3 h-3 text-lime-400 animate-pulse" />
              ) : (
                <Sparkles className="w-3 h-3 text-lime-400" />
              )}
              <span className="capitalize">{status.quickCategory || status.category} {isVideo ? 'Video' : 'Status'}</span>
            </div>

            {/* Tamil Voice Readout Speaker Button */}
            <button
              onClick={handleSpeakVoice}
              id={`btn-speech-voice-${status.id}`}
              title="Read Tamil quote aloud"
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md transition-all active:scale-95 border ${
                isSpeakingVoice
                  ? 'bg-emerald-600 text-white border-lime-400 shadow-[0_0_12px_rgba(163,230,53,0.8)] animate-pulse'
                  : 'bg-black/60 text-emerald-200 border-emerald-700/50 hover:bg-black/80'
              }`}
            >
              <Volume2 className={`w-3 h-3 ${isSpeakingVoice ? 'animate-bounce text-lime-300' : 'text-emerald-400'}`} />
              <span>{isSpeakingVoice ? 'பேசுகிறது...' : 'குரல்'}</span>
            </button>
          </div>

          {/* Top Right Actions: Owner Edit Button & Song Badge */}
          <div className="flex items-center gap-1.5 z-20">
            {(status.userName === 'You' || status.userHandle === 'you' || status.id.startsWith('custom-')) && onOpenMakerWithStatus && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenMakerWithStatus(status);
                }}
                id={`btn-owner-edit-${status.id}`}
                title="Edit status in studio"
                aria-label="Edit status"
                className="p-1.5 rounded-full bg-black/75 hover:bg-emerald-600 text-lime-300 hover:text-white border border-emerald-500/50 backdrop-blur-md transition-all active:scale-90 shadow-md flex items-center justify-center"
              >
                <Pencil className="w-3.5 h-3.5 text-lime-300" />
              </button>
            )}

            {/* Song Badge if available */}
            {status.songTitle && (
              <button
                onClick={toggleSongPlay}
                id={`btn-song-play-${status.id}`}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md transition-all active:scale-95 border ${
                  isPlayingAudio
                    ? 'bg-emerald-600 text-white border-lime-400 shadow-[0_0_12px_rgba(163,230,53,0.8)]'
                    : 'bg-black/50 text-emerald-200 border-emerald-700/50 hover:bg-black/70'
                }`}
              >
                <Music className={`w-3 h-3 ${isPlayingAudio ? 'animate-spin text-lime-300' : ''}`} />
                <span className="truncate max-w-[80px]">{status.songTitle}</span>
                {isPlayingAudio ? (
                  <Pause className="w-2.5 h-2.5 text-white fill-white" />
                ) : (
                  <Play className="w-2.5 h-2.5 text-white fill-white" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Center Quote Text Overlay */}
        <div className="absolute inset-x-6 top-1/3 -translate-y-12 flex flex-col items-center justify-center text-center z-10 space-y-2">
          <p className="text-xl sm:text-2xl font-black text-white leading-relaxed drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] tracking-wide font-sans whitespace-pre-line px-2">
            {status.quoteTamil}
          </p>
          {status.quoteEnglish && (
            <p className="text-xs sm:text-sm font-semibold text-emerald-200/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] tracking-wider">
              {status.quoteEnglish}
            </p>
          )}
        </div>

        {/* Floating Heart Animation Burst on Like */}
        {likeAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <Heart className="w-24 h-24 text-red-500 fill-red-500 animate-ping opacity-90 drop-shadow-[0_0_20px_rgba(239,68,68,1)]" />
          </div>
        )}

        {/* Bottom Left User Info */}
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2.5 max-w-[70%]">
          <div className="relative">
            <img
              src={status.userAvatar}
              alt={status.userName}
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400 shadow-md"
            />
            {status.isVerified && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-400 absolute -bottom-0.5 -right-0.5 bg-black rounded-full" />
            )}
          </div>
          <div className="flex flex-col text-left truncate">
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold text-white truncate drop-shadow">
                @{status.userName}
              </span>
            </div>
            <span className="text-[10px] text-emerald-200/80 font-medium drop-shadow">
              {status.postedTime}
            </span>
          </div>
        </div>

        {/* Right Side Action Column */}
        <div className="absolute bottom-5 right-3 z-20 flex flex-col items-center space-y-4">
          {/* Like Button */}
          <button
            onClick={handleLikeClick}
            id={`btn-like-${status.id}`}
            aria-label="Like status"
            className="flex flex-col items-center group/btn"
          >
            <div className={`p-3 rounded-full backdrop-blur-md transition-all active:scale-75 shadow-lg border ${
              status.isLiked
                ? 'bg-red-500/20 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]'
                : 'bg-black/60 border-white/20 text-white hover:bg-red-500/20 hover:text-red-400'
            }`}>
              <Heart className={`w-5 h-5 ${status.isLiked ? 'fill-red-500 text-red-500' : ''}`} />
            </div>
            <span className="text-[11px] font-bold text-white drop-shadow mt-1">
              {formatCount(status.likesCount)}
            </span>
          </button>

          {/* Comment Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowComments(true);
            }}
            id={`btn-comment-${status.id}`}
            aria-label="View comments"
            className="flex flex-col items-center group/btn"
          >
            <div className="p-3 rounded-full bg-black/60 backdrop-blur-md border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-black transition-all active:scale-75 shadow-lg">
              <MessageCircle className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-cyan-200 drop-shadow mt-1">
              {formatCount(status.comments?.length || 18)}
            </span>
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownloadClick}
            id={`btn-download-${status.id}`}
            aria-label="Download HD status"
            className="flex flex-col items-center group/btn"
          >
            <div className="p-3 rounded-full bg-black/60 backdrop-blur-md border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-black transition-all active:scale-75 shadow-lg">
              <Download className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-emerald-200 drop-shadow mt-1">
              {formatCount(status.downloadsCount)}
            </span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleShareClick}
            id={`btn-share-${status.id}`}
            aria-label="Share status"
            className="flex flex-col items-center group/btn"
          >
            <div className="p-3 rounded-full bg-black/60 backdrop-blur-md border border-lime-500/40 text-lime-300 hover:bg-lime-400 hover:text-black transition-all active:scale-75 shadow-lg">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-lime-200 drop-shadow mt-1">
              {formatCount(status.sharesCount)}
            </span>
          </button>
        </div>

        {/* Comments Drawer Overlay */}
        {showComments && (
          <CommentsDrawer
            comments={status.comments || []}
            onClose={() => setShowComments(false)}
            onAddComment={(text) => {
              if (!status.comments) status.comments = [];
              status.comments.push({
                id: 'c-' + Date.now(),
                userName: 'You',
                userAvatar: '/src/assets/images/app_logo_1786481423155.jpg',
                text,
                timeAgo: 'Just now',
                likes: 1,
              });
            }}
          />
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  X,
  MoreVertical,
  Download,
  Share2,
  Pencil,
  MessageCircle,
  Scaling,
  Trash2,
  Heart,
  CheckCircle2,
  Sparkles,
  Music,
  Copy,
  Bookmark,
  Check,
  Volume2,
  VolumeX,
  Film,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StatusItem } from '../types';
import { CommentsDrawer } from './CommentsDrawer';
import { useTamilTTS, stopSpeech } from '../lib/speech';

interface StatusDetailModalProps {
  status: StatusItem | null;
  onClose: () => void;
  onOpenMakerWithStatus: (status: StatusItem) => void;
  onLike: (statusId: string) => void;
  onDownload: (status: StatusItem) => void;
  onShare: (status: StatusItem) => void;
  onDelete: (statusId: string) => void;
}

export const StatusDetailModal: React.FC<StatusDetailModalProps> = ({
  status,
  onClose,
  onOpenMakerWithStatus,
  onLike,
  onDownload,
  onShare,
  onDelete,
}) => {
  const [showComments, setShowComments] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [isSaved, setIsSaved] = useState(status?.isSaved || false);

  const { speak: speakTTS, stop: stopTTS, isGenerating: isGeneratingVoice, isPlaying: isSpeakingVoice, errorMessage: ttsError } = useTamilTTS();

  if (!status) return null;

  const handleSpeakVoice = () => {
    if (isSpeakingVoice || isGeneratingVoice) {
      stopTTS();
    } else {
      speakTTS(status.quoteTamil, {
        voiceName: 'ta-IN-Wavenet-A',
        speakingRate: 1.0,
      });
    }
  };

  const handleDownload = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ec4899', '#8b5cf6', '#a855f7'],
      });
    } catch {
      // ignore
    }
    onDownload(status);
  };

  const handleCopyQuote = () => {
    const fullText = `${status.quoteTamil}\n${status.quoteEnglish || ''}\n- Via Trending Status App`;
    navigator.clipboard.writeText(fullText);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2000);
  };

  const handleToggleSave = () => {
    setIsSaved(!isSaved);
  };

  const handleCycleResize = () => {
    if (aspectRatio === '9:16') setAspectRatio('1:1');
    else if (aspectRatio === '1:1') setAspectRatio('16:9');
    else setAspectRatio('9:16');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-2 sm:p-4 overflow-y-auto animate-fadeIn">
      {/* Container Phone Box */}
      <div className="relative w-full max-w-md h-[92vh] max-h-[850px] bg-[#06100b] rounded-[32px] overflow-hidden border border-emerald-500/40 flex flex-col justify-between shadow-2xl">
        
        {/* Top Header Bar */}
        <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between p-3.5 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          {/* Close Button X */}
          <button
            onClick={onClose}
            id="btn-detail-close"
            aria-label="Close status detail"
            className="p-2 rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 transition-all active:scale-90"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {/* User Info Header */}
          <div className="flex items-center gap-2">
            <img
              src={status.userAvatar}
              alt={status.userName}
              className="w-8 h-8 rounded-full border border-lime-400 object-cover"
            />
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-white flex items-center gap-1">
                @{status.userName}
                {status.isVerified && <CheckCircle2 className="w-3 h-3 text-emerald-400 fill-emerald-400" />}
              </span>
              <span className="text-[10px] text-gray-300">{status.postedTime}</span>
            </div>
          </div>

          {/* Top Actions: Top Download + More (3-dot) */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              id="btn-top-download"
              title="Download HD Status"
              aria-label="Download HD Status"
              className="p-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold shadow-lg shadow-emerald-500/50 transition-all active:scale-90"
            >
              <Download className="w-5 h-5 text-black" />
            </button>

            <button
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              id="btn-detail-more"
              aria-label="More options"
              className="p-2 rounded-full bg-black/50 hover:bg-black/70 text-white border border-white/20 transition-all active:scale-90"
            >
              <MoreVertical className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* More Options Dropdown Menu */}
        {showMoreMenu && (
          <div className="absolute top-16 right-4 z-40 w-48 bg-[#081510] border border-emerald-500/50 rounded-2xl p-2 shadow-2xl animate-scaleIn text-xs text-emerald-100">
            <button
              onClick={handleCopyQuote}
              id="opt-copy-quote"
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-emerald-900/50 text-left transition-colors"
            >
              {copiedQuote ? <Check className="w-4 h-4 text-lime-300" /> : <Copy className="w-4 h-4 text-emerald-300" />}
              <span>{copiedQuote ? 'Copied Quote!' : 'Copy Tamil Quote'}</span>
            </button>
            <button
              onClick={handleToggleSave}
              id="opt-save-bookmark"
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-emerald-900/50 text-left transition-colors"
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'text-amber-400 fill-amber-400' : 'text-emerald-300'}`} />
              <span>{isSaved ? 'Saved in Collection' : 'Save Status'}</span>
            </button>
            {(status.userName === 'You' || status.userHandle === 'you' || status.id.startsWith('custom-')) && (
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  onOpenMakerWithStatus(status);
                  onClose();
                }}
                id="opt-edit-status-studio"
                className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-emerald-900/50 text-left transition-colors border-t border-emerald-800/40"
              >
                <Pencil className="w-4 h-4 text-lime-300" />
                <span>Edit in Status Studio</span>
              </button>
            )}
            <button
              onClick={() => {
                setShowMoreMenu(false);
                onDelete(status.id);
                onClose();
              }}
              id="opt-delete-status"
              className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-rose-950/60 text-rose-300 text-left transition-colors mt-1 border-t border-emerald-800/40"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Remove / Delete</span>
            </button>
          </div>
        )}

        {/* Middle Main Content Canvas Preview */}
        <div className="relative flex-1 flex items-center justify-center p-3 my-12 overflow-hidden">
          <div
            className={`relative rounded-2xl overflow-hidden border border-emerald-500/40 shadow-2xl transition-all duration-300 flex items-center justify-center ${
              aspectRatio === '9:16'
                ? 'w-full aspect-[9/16]'
                : aspectRatio === '1:1'
                ? 'w-full aspect-square'
                : 'w-full aspect-[16/9]'
            }`}
          >
            {/* Background Video or Image */}
            {status.type === 'video' || status.videoUrl ? (
              <div className="relative w-full h-full">
                <video
                  src={status.videoUrl || status.imageUrl}
                  poster={status.imageUrl}
                  autoPlay
                  loop
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <img
                src={status.imageUrl}
                alt={status.quoteTamil}
                className="w-full h-full object-cover"
              />
            )}
            {/* Dark Mask */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/80 pointer-events-none" />

            {/* Voice Speech Button Overlay */}
            <button
              onClick={handleSpeakVoice}
              id="btn-detail-speech-voice"
              title="Read Tamil quote aloud with Google Cloud Voice"
              disabled={isGeneratingVoice}
              className={`absolute top-3 left-3 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold backdrop-blur-md border transition-all active:scale-95 ${
                isGeneratingVoice
                  ? 'bg-emerald-900/90 text-amber-300 border-amber-400/50 animate-pulse'
                  : isSpeakingVoice
                  ? 'bg-emerald-500 text-black border-lime-300 shadow-[0_0_12px_rgba(163,230,53,0.8)] animate-pulse'
                  : 'bg-black/60 text-emerald-200 border-white/20 hover:bg-black/80'
              }`}
            >
              {isGeneratingVoice ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
              ) : (
                <Volume2 className={`w-3.5 h-3.5 ${isSpeakingVoice ? 'animate-bounce text-amber-300' : 'text-lime-300'}`} />
              )}
              <span>
                {isGeneratingVoice
                  ? 'குரல் உருவாகிறது...'
                  : isSpeakingVoice
                  ? 'பேசுகிறது...'
                  : 'குரல் கேட்க (Play Voice)'}
              </span>
            </button>

            {/* Overlaid Quote Text */}
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 text-center p-3 space-y-2">
              <p className="text-xl sm:text-2xl font-black text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] whitespace-pre-line leading-relaxed">
                {status.quoteTamil}
              </p>
              {status.quoteEnglish && (
                <p className="text-xs sm:text-sm font-semibold text-emerald-200 drop-shadow">
                  {status.quoteEnglish}
                </p>
              )}
            </div>

            {/* Watermark Branding Badge */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-[9px] text-lime-300 font-bold">
              <Sparkles className="w-3 h-3 text-amber-300" />
              KALAI STATUS
            </div>

            {/* Like Button on Preview */}
            <button
              onClick={() => onLike(status.id)}
              id="btn-preview-like"
              className="absolute bottom-3 right-3 p-2.5 rounded-full bg-black/50 hover:bg-emerald-600/80 text-white backdrop-blur-md transition-all active:scale-90 flex items-center gap-1.5 border border-white/10"
            >
              <Heart className={`w-4 h-4 ${status.isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
              <span className="text-xs font-bold">{status.likesCount}</span>
            </button>
          </div>
        </div>

        {/* Bottom Action Toolbar (Edit, Comment, Resize, Remove/Delete, Share) */}
        <div className="bg-[#081510]/95 backdrop-blur-lg border-t border-emerald-500/30 p-3 flex flex-col space-y-3 z-30">
          <div className="grid grid-cols-4 gap-2 text-center">
            {/* 1. Tamil Voice Playback Button */}
            <button
              onClick={handleSpeakVoice}
              id="toolbar-btn-voice"
              className="flex flex-col items-center justify-center p-2 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-800/40 text-emerald-200 transition-all active:scale-95 group"
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-1 shadow-md group-hover:scale-105 transition-transform ${
                isSpeakingVoice ? 'bg-lime-400 text-black animate-pulse' : 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-black'
              }`}>
                {isGeneratingVoice ? (
                  <Loader2 className="w-4 h-4 text-black animate-spin" />
                ) : (
                  <Volume2 className="w-4 h-4 text-black" />
                )}
              </div>
              <span className="text-[11px] font-bold text-white">
                {isSpeakingVoice ? 'நிறுத்து' : 'தமிழ் குரல்'}
              </span>
              <span className="text-[9px] text-emerald-300/70 truncate scale-90">
                {isSpeakingVoice ? 'Speaking...' : 'AI Voice'}
              </span>
            </button>

            {/* 2. Comment Button */}
            <button
              onClick={() => setShowComments(true)}
              id="toolbar-btn-comment"
              className="flex flex-col items-center justify-center p-2 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-800/40 text-emerald-200 transition-all active:scale-95 group"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-600 flex items-center justify-center text-white mb-1 shadow-md group-hover:scale-105 transition-transform">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <span className="text-[11px] font-bold text-white">Comment</span>
              <span className="text-[9px] text-emerald-300/70 truncate scale-90">({status.comments?.length || 0})</span>
            </button>

            {/* 3. Resize Ratio Button */}
            <button
              onClick={handleCycleResize}
              id="toolbar-btn-resize"
              className="flex flex-col items-center justify-center p-2 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-800/40 text-emerald-200 transition-all active:scale-95 group"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white mb-1 shadow-md group-hover:scale-105 transition-transform">
                <Scaling className="w-4 h-4 text-white" />
              </div>
              <span className="text-[11px] font-bold text-white">Resize</span>
              <span className="text-[9px] text-emerald-300/70 truncate scale-90">{aspectRatio} Ratio</span>
            </button>

            {/* 4. Remove / Delete Button */}
            <button
              onClick={() => {
                onDelete(status.id);
                onClose();
              }}
              id="toolbar-btn-delete"
              className="flex flex-col items-center justify-center p-2 rounded-2xl bg-emerald-950/60 hover:bg-rose-900/40 border border-rose-800/30 text-rose-200 transition-all active:scale-95 group"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-500 to-red-600 flex items-center justify-center text-white mb-1 shadow-md group-hover:scale-105 transition-transform">
                <Trash2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-[11px] font-bold text-white">Remove</span>
              <span className="text-[9px] text-rose-300/70 truncate scale-90">Delete Card</span>
            </button>
          </div>

          {/* Large Action Buttons Row: Download HD & Share */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleDownload}
              id="btn-detail-main-download"
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 hover:opacity-90 text-black font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all active:scale-95"
            >
              <Download className="w-4 h-4 text-black" />
              <span>Download Status Image</span>
            </button>

            <button
              onClick={() => onShare(status)}
              id="btn-detail-main-share"
              className="py-2.5 px-4 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/50 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4 text-emerald-200" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Comments Drawer Modal */}
        {showComments && (
          <CommentsDrawer
            comments={status.comments || []}
            onClose={() => setShowComments(false)}
            onAddComment={(text) => {
              if (!status.comments) status.comments = [];
              status.comments.push({
                id: 'c-' + Date.now(),
                userName: 'You',
                userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
                text,
                timeAgo: 'Just now',
                likes: 0
              });
            }}
          />
        )}
      </div>
    </div>
  );
};

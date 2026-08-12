import React, { useState } from 'react';
import { X, MessageSquare, Copy, Check, Share2, Send } from 'lucide-react';
import { StatusItem } from '../types';

interface ShareModalProps {
  status: StatusItem | null;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ status, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!status) return null;

  const shareText = `${status.quoteTamil}\n${status.quoteEnglish || ''}\n\n📲 Shared via Trending Status App!`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Trending Tamil Status',
        text: shareText,
        url: window.location.href,
      }).catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-xs bg-[#130d2f] border border-purple-700/60 rounded-3xl p-4 shadow-2xl space-y-4 animate-scaleIn text-center">
        {/* Header */}
        <div className="flex justify-between items-center pb-2 border-b border-purple-800/40">
          <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-pink-400" /> Share Status
          </h3>
          <button
            onClick={onClose}
            id="btn-close-share"
            aria-label="Close share modal"
            className="p-1 rounded-full text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Preview Miniature */}
        <div className="bg-purple-950/60 p-2.5 rounded-2xl border border-purple-800/30 text-left">
          <p className="text-xs font-bold text-white line-clamp-2">
            "{status.quoteTamil}"
          </p>
          <span className="text-[10px] text-pink-300 font-medium block mt-1">
            @{status.userName}
          </span>
        </div>

        {/* Share Buttons Grid */}
        <div className="grid grid-cols-3 gap-2">
          {/* WhatsApp */}
          <button
            onClick={handleWhatsAppShare}
            id="btn-share-whatsapp"
            className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-700/50 text-emerald-300 transition-all active:scale-95"
          >
            <MessageSquare className="w-6 h-6 text-emerald-400 mb-1" />
            <span className="text-[10px] font-bold text-white">WhatsApp</span>
          </button>

          {/* Telegram */}
          <button
            onClick={() => {
              window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(shareText)}`, '_blank');
            }}
            id="btn-share-telegram"
            className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-sky-950/60 hover:bg-sky-900/80 border border-sky-700/50 text-sky-300 transition-all active:scale-95"
          >
            <Send className="w-6 h-6 text-sky-400 mb-1" />
            <span className="text-[10px] font-bold text-white">Telegram</span>
          </button>

          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            id="btn-share-copy"
            className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-700/50 text-purple-300 transition-all active:scale-95"
          >
            {copied ? (
              <Check className="w-6 h-6 text-emerald-400 mb-1" />
            ) : (
              <Copy className="w-6 h-6 text-purple-300 mb-1" />
            )}
            <span className="text-[10px] font-bold text-white">
              {copied ? 'Copied!' : 'Copy Quote'}
            </span>
          </button>
        </div>

        {/* Native System Share */}
        <button
          onClick={handleNativeShare}
          id="btn-share-system"
          className="w-full py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs transition-colors shadow-md shadow-pink-600/30"
        >
          More Apps Share ↗
        </button>
      </div>
    </div>
  );
};

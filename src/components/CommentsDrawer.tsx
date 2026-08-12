import React, { useState } from 'react';
import { X, Send, Heart, Sparkles, MessageCircle, CheckCircle2 } from 'lucide-react';
import { Comment } from '../types';

interface CommentsDrawerProps {
  comments: Comment[];
  onClose: () => void;
  onAddComment: (text: string) => void;
}

const DEFAULT_TAMIL_COMMENTS: Comment[] = [
  {
    id: 'dc-1',
    userName: 'கார்த்திக் (Karthik)',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
    text: 'அருமையான வரிகள் மச்சி! வாட்ஸ்அப் ஸ்டேட்டஸ் வச்சிட்டேன் 🔥❤️',
    timeAgo: '10m ago',
    likes: 24,
  },
  {
    id: 'dc-2',
    userName: 'ப்ரியா (Priya)',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
    text: 'ரொம்ப அழகான ஸ்டேட்டஸ்! BGM வேற லெவல் 🎵✨',
    timeAgo: '25m ago',
    likes: 18,
  },
  {
    id: 'dc-3',
    userName: 'விஜய் பிரகாஷ் (Vijay)',
    userAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100',
    text: 'உண்மை தான் நண்பா! அருமையான தத்துவம் 💪🔥',
    timeAgo: '1h ago',
    likes: 42,
  },
  {
    id: 'dc-4',
    userName: 'திவ்யா (Divya)',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    text: 'இந்த வீடியோ Vibe செம்ம! Saved into my favorites ❤️',
    timeAgo: '2h ago',
    likes: 15,
  }
];

const QUICK_TAMIL_REACTIONS = [
  'அருமை! ❤️',
  'சூப்பர் மாஸ்! 🔥',
  'வேற லெவல்! 👏',
  'செம்ம Vibe! 🎵',
  'காதல் வரிகள்! 💖',
  'வாட்ஸ்அப் ஸ்டேட்டஸ்! 📲',
  'வாழ்த்துக்கள்! 🎉',
  'நன்றி நண்பா! 🙏'
];

export const CommentsDrawer: React.FC<CommentsDrawerProps> = ({
  comments,
  onClose,
  onAddComment,
}) => {
  const [newComment, setNewComment] = useState('');
  const [commentsList, setCommentsList] = useState<Comment[]>(
    comments && comments.length > 0 ? comments : DEFAULT_TAMIL_COMMENTS
  );
  const [likedCommentIds, setLikedCommentIds] = useState<Record<string, boolean>>({});

  const handlePostComment = (textToPost: string) => {
    if (!textToPost.trim()) return;
    const text = textToPost.trim();
    onAddComment(text);
    const createdComment: Comment = {
      id: 'c-' + Date.now(),
      userName: 'Anish Nagappan (You)',
      userAvatar: '/src/assets/images/app_logo_1786481423155.jpg',
      text,
      timeAgo: 'Just now',
      likes: 1,
    };
    setCommentsList([createdComment, ...commentsList]);
    setNewComment('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handlePostComment(newComment);
  };

  const handleLikeComment = (id: string) => {
    const isLiked = likedCommentIds[id];
    setLikedCommentIds({ ...likedCommentIds, [id]: !isLiked });
    setCommentsList(
      commentsList.map((c) =>
        c.id === id ? { ...c, likes: isLiked ? c.likes - 1 : c.likes + 1 } : c
      )
    );
  };

  return (
    <div
      className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col justify-end animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full bg-[#07130e] rounded-t-[32px] border-t-2 border-emerald-500/50 p-4 max-h-[80vh] flex flex-col justify-between shadow-[0_-10px_40px_rgba(16,185,129,0.3)] animate-slideUp text-left">
        {/* Top Handle bar */}
        <div className="w-12 h-1.5 bg-emerald-700/60 rounded-full mx-auto mb-3" />

        {/* Header */}
        <div className="flex justify-between items-center pb-3 border-b border-emerald-800/40">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/20 text-lime-300 border border-emerald-500/30">
              <MessageCircle className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              கருத்துகள் (Comments)
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-lime-300 border border-emerald-700/50 text-[11px]">
                {commentsList.length}
              </span>
            </h3>
          </div>
          <button
            onClick={onClose}
            id="btn-close-comments-drawer"
            aria-label="Close comments"
            className="p-1.5 rounded-full bg-emerald-950 hover:bg-emerald-900 border border-emerald-700/50 text-emerald-200 hover:text-white transition-all active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Tamil Reaction Chips */}
        <div className="py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-emerald-900/40">
          <span className="text-[10px] font-extrabold text-emerald-400/90 whitespace-nowrap flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Quick:
          </span>
          {QUICK_TAMIL_REACTIONS.map((reaction, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePostComment(reaction)}
              className="px-2.5 py-1 rounded-full bg-emerald-950/80 hover:bg-emerald-500 hover:text-black border border-emerald-700/50 text-emerald-200 text-[11px] font-bold whitespace-nowrap transition-all active:scale-95 shadow-sm"
            >
              {reaction}
            </button>
          ))}
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto my-3 space-y-3 pr-1 min-h-[200px] max-h-[360px]">
          {commentsList.map((comment) => {
            const isLiked = likedCommentIds[comment.id];
            return (
              <div
                key={comment.id}
                className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-[#091a13] border border-emerald-500/20 hover:border-emerald-500/40 transition-all shadow-md group"
              >
                <img
                  src={comment.userAvatar}
                  alt={comment.userName}
                  className="w-9 h-9 rounded-full object-cover border border-emerald-400/60 shadow-sm flex-shrink-0"
                />
                <div className="flex-1 text-left space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-1">
                      {comment.userName}
                      {comment.userName.includes('You') && (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                      )}
                    </span>
                    <span className="text-[10px] text-emerald-400/70 font-medium">
                      {comment.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-100/90 leading-relaxed">
                    {comment.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleLikeComment(comment.id)}
                  id={`btn-like-comment-${comment.id}`}
                  aria-label="Like comment"
                  className="flex flex-col items-center justify-center p-1.5 text-emerald-300 hover:text-rose-400 transition-colors active:scale-75"
                >
                  <Heart
                    className={`w-4 h-4 transition-transform ${
                      isLiked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-emerald-400/70'
                    }`}
                  />
                  <span className={`text-[10px] font-bold mt-0.5 ${isLiked ? 'text-rose-400' : 'text-emerald-400/70'}`}>
                    {comment.likes}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="flex gap-2 pt-2 border-t border-emerald-800/40 items-center">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="தமிழில் கருத்து எழுதவும் (Write a comment)..."
            id="input-comment-text"
            className="flex-1 bg-emerald-950/90 border border-emerald-700/60 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-emerald-400/60 focus:outline-none focus:border-lime-400 font-medium shadow-inner"
          />
          <button
            type="submit"
            id="btn-send-comment"
            disabled={!newComment.trim()}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 disabled:opacity-40 text-black font-extrabold text-xs flex items-center justify-center gap-1 shadow-lg shadow-emerald-500/30 transition-all active:scale-95 flex-shrink-0"
          >
            <span>அனுப்பு</span>
            <Send className="w-3.5 h-3.5 text-black" />
          </button>
        </form>
      </div>
    </div>
  );
};

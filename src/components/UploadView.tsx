import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Video,
  Image as ImageIcon,
  Type,
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Download,
  Send,
  Wand2,
  Sparkles,
  Check,
  RefreshCw,
  Mic,
  Loader2,
  Film,
  Palette,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sliders,
  Flame,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StatusItem } from '../types';
import { TAMIL_QUOTE_PRESETS, BACKGROUND_TEMPLATES } from '../data/tamilQuotes';
import { useTamilTTS, TAMIL_TTS_VOICES, stopSpeech } from '../lib/speech';

interface UploadViewProps {
  onPublish: (newStatus: StatusItem) => void;
  onOpenMaker: () => void;
}

type ModeTab = 'upload' | 'video' | 'photo' | 'text';

const MAIN_CATEGORIES = [
  { id: 'trending', label: 'Trending', labelTamil: 'ட்ரெண்டிங்', icon: '🔥' },
  { id: 'video', label: 'Video Status', labelTamil: 'வீடியோ ஸ்டேட்டஸ்', icon: '🎬' },
  { id: 'photo', label: 'Photo Status', labelTamil: 'போட்டோ ஸ்டேட்டஸ்', icon: '🖼️' },
  { id: 'love', label: 'Love', labelTamil: 'காதல்', icon: '❤️' },
  { id: 'motivation', label: 'Motivation', labelTamil: 'தத்துவம்', icon: '💪' },
  { id: 'god', label: 'God', labelTamil: 'பக்தி', icon: '🙏' },
  { id: 'festival', label: 'Festival', labelTamil: 'விழாக்கள்', icon: '🎉' },
  { id: 'friends', label: 'Friends', labelTamil: 'நண்பர்கள்', icon: '👥' },
];

const PRESET_BGM_TRACKS = [
  { id: 'none', title: 'No Music / Original Audio', artist: 'Default', url: '' },
  { id: 'bgm-1', title: 'Anbae En Anbae (Romantic BGM)', artist: 'Harris Jayaraj', url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3' },
  { id: 'bgm-2', title: 'Shiva Chants Devotional BGM', artist: 'Traditional Chant', url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c2f827a514.mp3' },
  { id: 'bgm-3', title: 'Peaceful Guitar Sunset Theme', artist: 'Acoustic Vibe', url: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_908fef6e0d.mp3' },
  { id: 'bgm-4', title: 'Victory Anthem (Mass Motivation)', artist: 'Anirudh Style', url: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c88219d2.mp3' },
];

const GRADIENT_BACKGROUNDS = [
  { id: 'grad-emerald', name: 'Emerald Night', css: 'from-emerald-950 via-teal-900 to-[#040e0a]' },
  { id: 'grad-sunset', name: 'Sunset Romance', css: 'from-rose-950 via-purple-900 to-[#0c040d]' },
  { id: 'grad-neon', name: 'Neon Cyber', css: 'from-blue-950 via-indigo-900 to-[#050614]' },
  { id: 'grad-gold', name: 'Golden Devotional', css: 'from-amber-950 via-yellow-900 to-[#120e03]' },
];

const FONTS = [
  { id: 'sans-serif', name: 'Clean Tamil', class: 'font-sans font-bold' },
  { id: 'serif', name: 'Traditional Serif', class: 'font-serif font-black' },
  { id: 'mono', name: 'Minimal Mono', class: 'font-mono font-bold' },
];

const TEXT_COLORS = [
  '#FFFFFF',
  '#FDE047', // Yellow
  '#4ADE80', // Emerald Green
  '#38BDF8', // Sky Blue
  '#F43F5E', // Rose
  '#E9D5FF', // Purple
];

export const UploadView: React.FC<UploadViewProps> = ({ onPublish, onOpenMaker }) => {
  // Mode Tab Selection
  const [activeMode, setActiveMode] = useState<ModeTab>('upload');

  // Selected Category
  const [selectedCategory, setSelectedCategory] = useState<string>('trending');

  // Media States
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
  const [selectedBgCss, setSelectedBgCss] = useState<string>(GRADIENT_BACKGROUNDS[0].css);
  const [isMediaLoading, setIsMediaLoading] = useState<boolean>(false);

  // Caption & Text Input States
  const [captionTamil, setCaptionTamil] = useState<string>('வாழ்க்கையில் உன்னால் முடியும் என்ற நம்பிக்கை எப்போதும் இருக்கட்டும்! 💪🔥');
  const [captionEnglish, setCaptionEnglish] = useState<string>('Never Lose Faith in Yourself ✨');
  const [authorName, setAuthorName] = useState<string>('You');

  // Audio / Music Selection
  const [selectedBgmUrl, setSelectedBgmUrl] = useState<string>('');
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [isPlayingMusicPreview, setIsPlayingMusicPreview] = useState<boolean>(false);

  // Styling States
  const [selectedFont, setSelectedFont] = useState<string>('sans-serif');
  const [textColor, setTextColor] = useState<string>('#FFFFFF');
  const [textSize, setTextSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [overlayStyle, setOverlayStyle] = useState<'mask' | 'neon' | 'badge' | 'none'>('mask');

  // Video playback states
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);

  // Export & Action
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Google Cloud Tamil Text To Speech (TTS)
  const { speak: speakTTS, stop: stopTTS, isGenerating: isGeneratingVoice, isPlaying: isSpeakingVoice, errorMessage: ttsError } = useTamilTTS();
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(0);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('ta-IN-Wavenet-A');

  // Refs
  const galleryFileInputRef = useRef<HTMLInputElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Handle Media Select from Phone Gallery
  const triggerGallerySelect = () => {
    if (galleryFileInputRef.current) {
      galleryFileInputRef.current.value = '';
      galleryFileInputRef.current.click();
    }
  };

  const triggerAudioSelect = () => {
    if (audioFileInputRef.current) {
      audioFileInputRef.current.value = '';
      audioFileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsMediaLoading(true);

    try {
      const fileType = file.type.toLowerCase();
      const fileName = file.name.toLowerCase();

      const allowedExtensions = ['.jpg', '.jpeg', '.png', '.mp4', '.mov', '.webm', '.mkv', '.3gp'];
      const hasAllowedExt = allowedExtensions.some((ext) => fileName.endsWith(ext));
      const isAllowedMime = fileType.startsWith('image/') || fileType.startsWith('video/');

      if (!hasAllowedExt && !isAllowedMime) {
        setUploadError('Unsupported file format! Please select a JPG, JPEG, PNG, MP4, or MOV file.');
        setIsMediaLoading(false);
        return;
      }

      const objectUrl = URL.createObjectURL(file);

      const isVid =
        fileType.startsWith('video') ||
        /\.(mp4|mov|webm|3gp|mkv|avi)$/i.test(fileName);

      if (isVid) {
        setSelectedVideoUrl(objectUrl);
        setSelectedPhotoUrl(null);
        if (activeMode === 'upload' || activeMode === 'text') {
          setActiveMode('video');
        }
      } else {
        setSelectedPhotoUrl(objectUrl);
        setSelectedVideoUrl(null);
        if (activeMode === 'upload' || activeMode === 'text') {
          setActiveMode('photo');
        }
      }
    } catch (err) {
      console.error('[UploadView] Error processing uploaded file:', err);
      setUploadError('Failed to read file from gallery. Please try again.');
    } finally {
      setIsMediaLoading(false);
    }
  };

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const objectUrl = URL.createObjectURL(file);
      setCustomAudioUrl(objectUrl);
      setSelectedBgmUrl(objectUrl);
    } catch (err) {
      console.error('[UploadView] Error processing audio file:', err);
    }
  };

  // TTS Speech Toggle
  const handleToggleSpeech = () => {
    if (isSpeakingVoice || isGeneratingVoice) {
      stopTTS();
    } else {
      speakTTS(captionTamil, {
        voiceName: selectedVoiceName,
        speakingRate: speechRate,
        pitch: speechPitch,
      });
    }
  };

  // Toggle BGM Music Preview
  const handleToggleBgmPreview = () => {
    if (!bgmAudioRef.current) return;
    if (isPlayingMusicPreview) {
      bgmAudioRef.current.pause();
      setIsPlayingMusicPreview(false);
    } else {
      bgmAudioRef.current.play().then(() => {
        setIsPlayingMusicPreview(true);
      }).catch(() => setIsPlayingMusicPreview(false));
    }
  };

  // Draw rendered status to HTML5 Canvas for HD Export
  const drawCanvasForExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1080;
    canvas.height = 1920;

    const renderTextAndWatermark = () => {
      // Draw Gradient or Dark Mask
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(0,0,0,0.3)');
      gradient.addColorStop(0.5, 'rgba(0,0,0,0.1)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Quote Text Styling
      ctx.fillStyle = textColor;
      ctx.textAlign = textAlign;
      ctx.textBaseline = 'middle';

      let fontPixel = 64;
      if (textSize === 'sm') fontPixel = 48;
      if (textSize === 'lg') fontPixel = 76;
      if (textSize === 'xl') fontPixel = 88;

      ctx.font = selectedFont === 'serif' ? `bold ${fontPixel}px Georgia, serif` : selectedFont === 'mono' ? `bold ${fontPixel}px monospace` : `bold ${fontPixel}px system-ui, sans-serif`;

      const lines = captionTamil.split('\n');
      const startY = canvas.height / 2 - (lines.length * (fontPixel * 0.6));
      
      const xPos = textAlign === 'center' ? canvas.width / 2 : textAlign === 'left' ? 120 : canvas.width - 120;

      lines.forEach((line, idx) => {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
        ctx.fillText(line, xPos, startY + (idx * (fontPixel * 1.3)));
      });

      if (captionEnglish) {
        ctx.font = 'bold 42px system-ui, sans-serif';
        ctx.fillStyle = '#a3e635';
        ctx.fillText(captionEnglish, xPos, startY + (lines.length * (fontPixel * 1.3)) + 40);
      }

      // Watermark
      ctx.font = 'bold 38px system-ui, sans-serif';
      ctx.fillStyle = '#10b981';
      ctx.shadowBlur = 12;
      ctx.textAlign = 'center';
      ctx.fillText('✨ TREND STATUS', canvas.width / 2, canvas.height - 120);
    };

    if (selectedPhotoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = selectedPhotoUrl;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        renderTextAndWatermark();
      };
      img.onerror = () => {
        ctx.fillStyle = '#06100b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        renderTextAndWatermark();
      };
    } else {
      // Default Background Gradient Fill
      const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      bgGrad.addColorStop(0, '#061a12');
      bgGrad.addColorStop(0.5, '#02110c');
      bgGrad.addColorStop(1, '#000000');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      renderTextAndWatermark();
    }
  };

  const handleDownloadHDImage = () => {
    setIsExporting(true);
    drawCanvasForExport();

    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `TREND-STATUS-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();

          confetti({
            particleCount: 60,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#10b981', '#a3e635', '#34d399'],
          });
        } catch {
          alert('Status saved to downloads gallery!');
        }
      }
      setIsExporting(false);
    }, 400);
  };

  // Publish / Post to Feed Handler
  const handlePostToFeed = () => {
    stopSpeech();
    setUploadError(null);

    if (!selectedVideoUrl && !selectedPhotoUrl && !captionTamil.trim()) {
      setUploadError('தயவுசெய்து ஒரு போட்டோ, வீடியோ அல்லது தமிழ் வரிகளை தேர்வு செய்யவும்! (Please select media or enter text)');
      return;
    }

    const isVid = !!selectedVideoUrl;
    const isPhoto = !!selectedPhotoUrl;

    let catType: any = 'for_you';
    if (selectedCategory === 'trending') catType = 'trending';
    else if (selectedCategory === 'video' || isVid) catType = 'video';
    else if (selectedCategory === 'photo' || isPhoto) catType = 'photo';
    else catType = selectedCategory;

    const newStatusItem: StatusItem = {
      id: 'post-' + Date.now(),
      type: isVid ? 'video' : isPhoto ? 'photo' : 'quote',
      category: catType,
      quickCategory: selectedCategory,
      imageUrl: selectedPhotoUrl || BACKGROUND_TEMPLATES[0].url,
      videoUrl: selectedVideoUrl || undefined,
      quoteTamil: captionTamil.trim() || 'TREND STATUS - தமிழ் வாட்ஸ்அப் ஸ்டேட்டஸ் ❤️🔥',
      quoteEnglish: captionEnglish.trim() || 'TREND STATUS Tamil WhatsApp Status',
      userName: authorName.trim() || 'You',
      userHandle: (authorName.trim() || 'you').toLowerCase().replace(/\s+/g, '_'),
      userAvatar: '/src/assets/images/app_logo_1786481423155.jpg',
      isVerified: true,
      postedTime: 'Just now',
      likesCount: 0,
      downloadsCount: 0,
      sharesCount: 0,
      songTitle: selectedBgmUrl ? 'Selected Background BGM' : undefined,
      audioUrl: selectedBgmUrl || undefined,
    };

    try {
      confetti({
        particleCount: 90,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#a3e635', '#facc15'],
      });
    } catch {}

    onPublish(newStatusItem);
  };

  return (
    <div className="p-3 sm:p-5 space-y-5 pb-28 animate-fadeIn text-white text-left max-w-2xl mx-auto">
      {/* Hidden Render Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Hidden Gallery Media File Input (.jpg, .jpeg, .png, .mp4, .mov) */}
      <input
        ref={galleryFileInputRef}
        type="file"
        accept="video/mp4,video/mov,video/*,image/jpeg,image/png,image/jpg,image/*"
        onChange={handleFileChange}
        id="input-gallery-file-picker"
        className="hidden"
        style={{ display: 'none' }}
      />

      {/* Hidden Audio File Input */}
      <input
        ref={audioFileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleAudioFileChange}
        id="input-audio-file-picker"
        className="hidden"
        style={{ display: 'none' }}
      />

      {/* Hidden Audio Element for BGM Preview */}
      {selectedBgmUrl && (
        <audio
          ref={bgmAudioRef}
          src={selectedBgmUrl}
          loop
          onEnded={() => setIsPlayingMusicPreview(false)}
        />
      )}

      {/* App Branding Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-[#07130e] p-4 rounded-3xl border border-emerald-500/40 shadow-xl flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 text-black font-extrabold shadow-md">
              <Upload className="w-5 h-5 stroke-[2.5]" />
            </span>
            <h2 className="text-base sm:text-lg font-black text-white tracking-wide uppercase">
              TREND STATUS - அப்லோடு மையம்
            </h2>
          </div>
          <p className="text-xs text-emerald-200/90 leading-relaxed font-medium">
            உங்கள் போன் கேலரி வீடியோக்கள், போட்டோக்கள் மற்றும் தமிழ் வரிகளை ஸ்டேட்டஸாக பதிவிடுங்கள்!
          </p>
        </div>

        <button
          onClick={onOpenMaker}
          id="btn-open-studio-header"
          className="p-2.5 rounded-2xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/50 text-lime-300 font-bold text-xs flex flex-col items-center gap-1 active:scale-95 transition-all shadow-md shrink-0"
        >
          <Wand2 className="w-5 h-5 text-lime-300" />
          <span className="text-[10px] uppercase font-extrabold text-white">Studio</span>
        </button>
      </div>

      {/* Validation Error Banner */}
      {uploadError && (
        <div className="bg-rose-950/90 border border-rose-500/80 text-rose-200 p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xl animate-fadeIn">
          <div className="flex items-center gap-2 pr-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button
            onClick={() => setUploadError(null)}
            className="p-1 rounded-lg text-rose-300 hover:text-white hover:bg-rose-900/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Mode Selector Navigation Bar */}
      <div className="grid grid-cols-4 gap-1.5 bg-[#06100b] p-1.5 rounded-2xl border border-emerald-500/30 text-xs">
        {[
          { id: 'upload', label: '📤 Upload', desc: 'Gallery' },
          { id: 'video', label: '🎬 Video', desc: 'Status' },
          { id: 'photo', label: '🖼️ Photo', desc: 'Status' },
          { id: 'text', label: '✍️ Text', desc: 'Status' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveMode(tab.id as ModeTab)}
            id={`tab-mode-${tab.id}`}
            className={`py-2 px-1 rounded-xl font-extrabold text-[11px] sm:text-xs transition-all flex flex-col items-center justify-center gap-0.5 ${
              activeMode === tab.id
                ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 text-black shadow-lg shadow-emerald-500/20 scale-[1.02]'
                : 'text-emerald-200 hover:text-white hover:bg-emerald-950/60'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Category Picker Selector */}
      <div className="space-y-1.5">
        <label className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-amber-300" />
          ஸ்டேட்டஸ் வகை தேர்வு செய்யவும் (Select Category):
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {MAIN_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              id={`cat-select-${cat.id}`}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 border transition-all ${
                selectedCategory === cat.id
                  ? 'bg-emerald-500 text-black border-lime-300 shadow-md font-extrabold'
                  : 'bg-emerald-950/80 text-emerald-200 border-emerald-800/40 hover:border-emerald-500'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.labelTamil}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Stage & Preview Box */}
      <div className="bg-[#07130e] p-4 rounded-3xl border border-emerald-500/40 space-y-4 shadow-2xl relative overflow-hidden">
        
        {/* Upload Trigger Area for Upload Mode */}
        {activeMode === 'upload' && (
          <div
            onClick={triggerGallerySelect}
            className="p-6 rounded-2xl bg-[#050e09] hover:bg-emerald-950/70 border-2 border-dashed border-emerald-500/50 cursor-pointer transition-all active:scale-98 text-center space-y-3 group shadow-inner"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-lime-300 group-hover:scale-110 transition-transform">
              <Upload className="w-7 h-7 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">போன் கேலரி ஃபைல் தேர்வு செய்</h3>
              <p className="text-xs text-emerald-300/80 mt-1">
                Select Photo or Video (.jpg, .jpeg, .png, .mp4, .mov) from your phone
              </p>
            </div>
            <span className="inline-block px-4 py-2 bg-gradient-to-r from-emerald-500 to-lime-300 text-black font-extrabold text-xs rounded-xl shadow-md">
              + Gallery Open செய்
            </span>
          </div>
        )}

        {/* Live Status Canvas / Preview Display */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
          
          {/* 9:16 Aspect Mobile Preview Screen */}
          <div className="relative w-full max-w-[260px] aspect-[9/15] rounded-3xl overflow-hidden border-2 border-emerald-500/50 shadow-2xl flex items-center justify-center bg-black shrink-0">
            
            {/* Loading Indicator */}
            {isMediaLoading && (
              <div className="absolute inset-0 bg-black/80 z-30 flex flex-col items-center justify-center text-lime-300 gap-2">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-xs font-bold text-white">கேலரி மீடியா லோடு ஆகிறது...</span>
              </div>
            )}

            {/* Video or Image or Gradient Backdrop */}
            {selectedVideoUrl ? (
              <video
                ref={previewVideoRef}
                src={selectedVideoUrl}
                autoPlay
                loop
                muted={isVideoMuted}
                playsInline
                className="w-full h-full object-cover"
              />
            ) : selectedPhotoUrl ? (
              <img
                src={selectedPhotoUrl}
                alt="Selected status preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${selectedBgCss} flex items-center justify-center p-4`} />
            )}

            {/* Dark Mask Filter for Overlay Readability */}
            <div className={`absolute inset-0 pointer-events-none ${
              overlayStyle === 'mask'
                ? 'bg-gradient-to-b from-black/50 via-black/30 to-black/85'
                : overlayStyle === 'neon'
                ? 'bg-black/40 backdrop-blur-[1px]'
                : overlayStyle === 'badge'
                ? 'bg-black/60 backdrop-blur-sm'
                : 'bg-gradient-to-b from-black/20 to-black/70'
            }`} />

            {/* Play/Pause & Mute Button Controls for Video */}
            {selectedVideoUrl && (
              <div className="absolute top-2 right-2 z-20 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (previewVideoRef.current) {
                      if (isVideoPlaying) {
                        previewVideoRef.current.pause();
                        setIsVideoPlaying(false);
                      } else {
                        previewVideoRef.current.play();
                        setIsVideoPlaying(true);
                      }
                    }
                  }}
                  className="p-1.5 rounded-full bg-black/60 text-white border border-white/20 hover:bg-black/80 transition-all"
                >
                  {isVideoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-lime-300" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsVideoMuted(!isVideoMuted)}
                  className="p-1.5 rounded-full bg-black/60 text-white border border-white/20 hover:bg-black/80 transition-all"
                >
                  {isVideoMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              </div>
            )}

            {/* Play Voice Button Overlay */}
            <button
              type="button"
              onClick={handleToggleSpeech}
              disabled={isGeneratingVoice}
              className={`absolute top-2 left-2 z-20 flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-extrabold backdrop-blur-md border transition-all ${
                isGeneratingVoice
                  ? 'bg-emerald-900/90 text-amber-300 border-amber-400/50 animate-pulse'
                  : isSpeakingVoice
                  ? 'bg-emerald-500 text-black border-lime-300 animate-pulse'
                  : 'bg-black/60 text-emerald-200 border-white/20'
              }`}
            >
              {isGeneratingVoice ? (
                <Loader2 className="w-3 h-3 animate-spin text-amber-300" />
              ) : (
                <Volume2 className={`w-3 h-3 ${isSpeakingVoice ? 'animate-bounce text-amber-300' : 'text-lime-300'}`} />
              )}
              <span>{isSpeakingVoice ? 'பேசுகிறது...' : 'Play Voice'}</span>
            </button>

            {/* Quote Overlay Text */}
            <div className={`absolute inset-x-3 z-10 space-y-2 pointer-events-none text-${textAlign}`}>
              <p
                style={{ color: textColor }}
                className={`whitespace-pre-line drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${
                  selectedFont === 'serif' ? 'font-serif font-black' : selectedFont === 'mono' ? 'font-mono font-bold' : 'font-sans font-bold'
                } ${
                  textSize === 'sm' ? 'text-sm' : textSize === 'lg' ? 'text-xl' : textSize === 'xl' ? 'text-2xl' : 'text-base sm:text-lg'
                }`}
              >
                {captionTamil}
              </p>
              {captionEnglish && (
                <p className="text-xs font-semibold text-lime-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  {captionEnglish}
                </p>
              )}
            </div>

            {/* Watermark Tag */}
            <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] text-emerald-300 font-extrabold border border-emerald-500/30 z-10">
              <Sparkles className="w-2.5 h-2.5 text-lime-300" />
              <span>TREND STATUS</span>
            </div>
          </div>

          {/* Right Inputs & Customizers */}
          <div className="flex-1 space-y-3 text-left w-full">
            
            {/* Caption Tamil Input */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-emerald-200">
                  தமிழ் வரிகள் / கேப்ஷன் (Tamil Caption):
                </label>
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  disabled={isGeneratingVoice}
                  className="text-[10px] font-extrabold text-lime-300 hover:underline flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>{isSpeakingVoice ? 'Stop Voice' : 'குரல் பேசு (Play Voice)'}</span>
                </button>
              </div>
              <textarea
                value={captionTamil}
                onChange={(e) => setCaptionTamil(e.target.value)}
                rows={2}
                id="input-upload-tamil-caption"
                placeholder="தமிழ் வரிகள் டைப் செய்யவும்..."
                className="w-full bg-emerald-950/80 border border-emerald-700/60 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-lime-400 font-medium"
              />
            </div>

            {/* Subtitle / Author Inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-emerald-300 block mb-0.5">
                  English Line:
                </label>
                <input
                  type="text"
                  value={captionEnglish}
                  onChange={(e) => setCaptionEnglish(e.target.value)}
                  id="input-upload-english-caption"
                  className="w-full bg-emerald-950/80 border border-emerald-700/60 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-lime-400 font-medium"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-emerald-300 block mb-0.5">
                  உரிமையாளர் பெயர் (Name):
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  id="input-upload-author-name"
                  className="w-full bg-emerald-950/80 border border-emerald-700/60 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-lime-400 font-medium"
                />
              </div>
            </div>

            {/* Background Audio / Music Track Selection */}
            <div className="p-2.5 bg-emerald-950/50 rounded-2xl border border-emerald-800/40 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-extrabold text-emerald-200 flex items-center gap-1">
                  <Music className="w-3.5 h-3.5 text-lime-300" /> பின்னணி இசை (Background Music):
                </span>
                <button
                  type="button"
                  onClick={triggerAudioSelect}
                  className="text-[10px] text-lime-300 hover:underline font-bold flex items-center gap-1"
                >
                  <Upload className="w-3 h-3" /> + MP3 Audio Upload
                </button>
              </div>

              <select
                value={selectedBgmUrl}
                onChange={(e) => {
                  setSelectedBgmUrl(e.target.value);
                  setIsPlayingMusicPreview(false);
                }}
                id="select-bgm-track"
                className="w-full p-2 rounded-xl bg-emerald-900/80 border border-emerald-700/60 text-white font-bold text-xs focus:outline-none focus:border-lime-400"
              >
                {PRESET_BGM_TRACKS.map((track) => (
                  <option key={track.id} value={track.url}>
                    {track.title} ({track.artist})
                  </option>
                ))}
                {customAudioUrl && <option value={customAudioUrl}>Custom Uploaded Audio Track 🎵</option>}
              </select>

              {selectedBgmUrl && (
                <button
                  type="button"
                  onClick={handleToggleBgmPreview}
                  className="w-full py-1 bg-emerald-900 hover:bg-emerald-800 text-lime-300 font-bold text-[10px] rounded-lg border border-emerald-600/40 flex items-center justify-center gap-1"
                >
                  <Music className="w-3 h-3" />
                  <span>{isPlayingMusicPreview ? 'Pause Audio Preview ⏸️' : 'Play Audio Preview ▶️'}</span>
                </button>
              )}
            </div>

            {/* Tamil Voice Speed Options */}
            <div className="p-2.5 bg-emerald-950/50 rounded-2xl border border-emerald-800/40 space-y-1.5">
              <span className="text-xs font-extrabold text-emerald-200 flex items-center gap-1">
                <Mic className="w-3.5 h-3.5 text-lime-300" /> தமிழ் குரல் வேகம் (Tamil Voice Speed):
              </span>
              <div className="flex gap-1 justify-between">
                {[
                  { label: '0.75x Slow', val: 0.75 },
                  { label: '1.0x Normal', val: 1.0 },
                  { label: '1.25x Fast', val: 1.25 },
                  { label: '1.5x Fast', val: 1.5 },
                ].map((s) => (
                  <button
                    key={s.val}
                    type="button"
                    onClick={() => setSpeechRate(s.val)}
                    id={`btn-speech-rate-${s.val}`}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                      speechRate === s.val
                        ? 'bg-emerald-500 text-black shadow-md'
                        : 'bg-emerald-900/60 text-emerald-300 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Styling Options: Fonts & Text Colors */}
            <div className="p-2.5 bg-emerald-950/50 rounded-2xl border border-emerald-800/40 space-y-2">
              <span className="text-xs font-extrabold text-emerald-200 flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 text-lime-300" /> Font & Colors:
              </span>
              
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {FONTS.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => setSelectedFont(font.id)}
                    className={`p-1.5 rounded-lg text-[10px] font-bold border transition-all ${
                      selectedFont === font.id
                        ? 'bg-emerald-500 border-lime-300 text-black'
                        : 'bg-emerald-900/60 border-emerald-700/40 text-emerald-200'
                    }`}
                  >
                    {font.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-bold text-emerald-300">Color Palette:</span>
                <div className="flex space-x-2">
                  {TEXT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setTextColor(color)}
                      style={{ backgroundColor: color }}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        textColor === color ? 'border-lime-400 scale-125' : 'border-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Post Flow & Download Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-emerald-500/30">
          <button
            type="button"
            onClick={triggerGallerySelect}
            className="py-3 px-4 bg-emerald-950 hover:bg-emerald-900 border border-emerald-600/50 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <Upload className="w-4 h-4 text-lime-300" />
            <span>+ Change Media</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHDImage}
            disabled={isExporting}
            id="btn-upload-view-download-hd"
            className="flex-1 py-3 px-4 bg-emerald-900 hover:bg-emerald-800 border border-emerald-600/60 text-white font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-md"
          >
            <Download className="w-4 h-4 text-lime-300" />
            <span>{isExporting ? 'Exporting HD...' : 'Download HD Image'}</span>
          </button>

          <button
            type="button"
            onClick={handlePostToFeed}
            id="btn-upload-view-post-trending"
            className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 text-black font-black text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/30 active:scale-95 transition-all"
          >
            <Send className="w-4 h-4 text-black" />
            <span>Post to Trending Feed 🔥</span>
          </button>
        </div>
      </div>

      {/* Popular Tamil Quotes Presets Grid */}
      <div className="space-y-3 pt-2">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-black text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-300" />
            தமிழ் வரிகள் லைப்ரரி (Select Tamil Quotes Presets):
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {TAMIL_QUOTE_PRESETS.map((preset, idx) => (
            <div
              key={idx}
              onClick={() => {
                setCaptionTamil(preset.tamil);
                setCaptionEnglish(preset.english);
              }}
              className="p-3.5 rounded-2xl bg-[#07130e] border border-emerald-500/30 hover:border-lime-400 cursor-pointer transition-all text-left flex flex-col justify-between space-y-2 shadow-md group active:scale-98"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] bg-emerald-900/80 text-lime-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-extrabold">
                    {preset.category}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold group-hover:text-lime-300 transition-colors">
                    Tap to insert ➔
                  </span>
                </div>
                <p className="text-xs font-bold text-white leading-snug">
                  {preset.tamil}
                </p>
                <p className="text-[10px] text-emerald-300/80 mt-1 truncate">
                  {preset.english}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

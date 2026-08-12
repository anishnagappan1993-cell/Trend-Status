import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Download,
  Sparkles,
  Type,
  Palette,
  Image as ImageIcon,
  Send,
  Wand2,
  Check,
  Upload,
  Video,
  Film,
  Volume2,
  VolumeX,
  Mic,
  Play,
  Square,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TAMIL_QUOTE_PRESETS, BACKGROUND_TEMPLATES } from '../data/tamilQuotes';
import { StatusItem } from '../types';
import { useTamilTTS, TAMIL_TTS_VOICES, stopSpeech } from '../lib/speech';

interface StatusMakerModalProps {
  initialStatus?: StatusItem | null;
  onClose: () => void;
  onPublish: (newStatus: StatusItem) => void;
}

const FONTS = [
  { id: 'sans-serif', name: 'Clean Tamil', class: 'font-sans font-bold' },
  { id: 'serif', name: 'Traditional Serif', class: 'font-serif font-black' },
  { id: 'mono', name: 'Minimal Mono', class: 'font-mono font-bold' },
];

const TEXT_COLORS = [
  '#FFFFFF',
  '#FDE047', // Yellow
  '#F43F5E', // Rose/Pink
  '#38BDF8', // Sky Blue
  '#4ADE80', // Emerald Green
  '#E9D5FF', // Purple
];

export const StatusMakerModal: React.FC<StatusMakerModalProps> = ({
  initialStatus,
  onClose,
  onPublish,
}) => {
  const [quoteTamil, setQuoteTamil] = useState(
    initialStatus?.quoteTamil || 'இன்று கடினமாக இருந்தாலும்\nநாளை உன் நாள் தான்!'
  );
  const [quoteEnglish, setQuoteEnglish] = useState(
    initialStatus?.quoteEnglish || 'Keep Going... 💪'
  );
  const [selectedBgUrl, setSelectedBgUrl] = useState(
    initialStatus?.imageUrl || BACKGROUND_TEMPLATES[0].url
  );
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(
    initialStatus?.videoUrl || null
  );
  const [category, setCategory] = useState<string>(
    (initialStatus?.quickCategory as any) || 'trending'
  );
  const [selectedFont, setSelectedFont] = useState('sans-serif');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [activeTab, setActiveTab] = useState<'text' | 'presets' | 'bg' | 'style'>('text');
  const [customAuthor, setCustomAuthor] = useState('You');
  const [isExporting, setIsExporting] = useState(false);
  const [isMediaLoading, setIsMediaLoading] = useState(false);

  // Google Cloud Text-to-Speech Hook & States
  const { speak: speakTTS, stop: stopTTS, isGenerating: isGeneratingVoice, isPlaying: isSpeakingVoice, errorMessage: ttsError } = useTamilTTS();
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechPitch, setSpeechPitch] = useState<number>(0);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('ta-IN-Wavenet-A');

  // Video Preview States
  const [isVideoMuted, setIsVideoMuted] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const triggerMediaUpload = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    console.log('[MediaUpload] triggerMediaUpload invoked -> clicking mediaInputRef');
    if (mediaInputRef.current) {
      mediaInputRef.current.value = ''; // Reset input value so re-selecting same file triggers onChange
      mediaInputRef.current.click();
    } else {
      console.error('[MediaUpload] mediaInputRef.current is null');
    }
  };

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleToggleSpeech = () => {
    if (isSpeakingVoice || isGeneratingVoice) {
      stopTTS();
    } else {
      speakTTS(quoteTamil, {
        voiceName: selectedVoiceName,
        speakingRate: speechRate,
        pitch: speechPitch,
      });
    }
  };

  // Draw rendered status to HTML5 Canvas for HD Export
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = selectedBgUrl;

    img.onload = () => {
      canvas.width = 1080;
      canvas.height = 1920;

      // Draw background
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw dark gradient mask
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(0,0,0,0.4)');
      gradient.addColorStop(0.5, 'rgba(0,0,0,0.2)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Quote Tamil
      ctx.fillStyle = textColor;
      ctx.font = selectedFont === 'serif' ? 'bold 64px Georgia, serif' : 'bold 64px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Multi-line support
      const lines = quoteTamil.split('\n');
      const startY = canvas.height / 2 - (lines.length * 40);
      lines.forEach((line, idx) => {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 3;
        ctx.shadowOffsetY = 3;
        ctx.fillText(line, canvas.width / 2, startY + (idx * 85));
      });

      // Draw Quote English
      if (quoteEnglish) {
        ctx.font = 'bold 42px system-ui, sans-serif';
        ctx.fillStyle = '#fbcfe8';
        ctx.fillText(quoteEnglish, canvas.width / 2, startY + (lines.length * 85) + 30);
      }

      // Draw Watermark
      ctx.font = 'bold 36px system-ui, sans-serif';
      ctx.fillStyle = '#ec4899';
      ctx.shadowBlur = 10;
      ctx.fillText('✨ TREND STATUS', canvas.width / 2, canvas.height - 120);
    };
  };

  useEffect(() => {
    drawCanvas();
  }, [quoteTamil, quoteEnglish, selectedBgUrl, textColor, selectedFont]);

  const handleDownloadHDImage = () => {
    setIsExporting(true);
    drawCanvas();

    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `Tamil-Status-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();

          confetti({
            particleCount: 60,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#ec4899', '#8b5cf6', '#a855f7'],
          });
        } catch {
          alert('HD Image saved! Check your downloads gallery.');
        }
      }
      setIsExporting(false);
    }, 400);
  };

  const handlePublish = () => {
    stopSpeech();
    const isVid = !!selectedVideoUrl;
    const newStatus: StatusItem = {
      id: 'custom-' + Date.now(),
      type: isVid ? 'video' : 'quote',
      category: isVid ? 'video' : 'for_you',
      quickCategory: category,
      imageUrl: selectedBgUrl,
      videoUrl: selectedVideoUrl || undefined,
      quoteTamil: quoteTamil,
      quoteEnglish: quoteEnglish,
      userName: customAuthor || 'You',
      userHandle: (customAuthor || 'you').toLowerCase().replace(/\s+/g, '_'),
      userAvatar: '/src/assets/images/app_logo_1786481423155.jpg',
      isVerified: true,
      postedTime: 'Just now',
      likesCount: 1,
      downloadsCount: 0,
      sharesCount: 0,
    };
    onPublish(newStatus);
    onClose();
  };

  const handleSelectPreset = (preset: { tamil: string; english: string; category: string }) => {
    setQuoteTamil(preset.tamil);
    setQuoteEnglish(preset.english);
  };

  const handleCustomMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log('[MediaUpload] handleCustomMediaUpload event fired. Selected file:', file?.name, 'type:', file?.type, 'size:', file?.size);

    if (!file) {
      console.warn('[MediaUpload] No file selected');
      return;
    }

    setIsMediaLoading(true);

    try {
      const mediaObjectUrl = URL.createObjectURL(file);
      console.log('[MediaUpload] Successfully created Object URL:', mediaObjectUrl);

      const isVideo =
        file.type.startsWith('video') ||
        file.type.includes('video') ||
        /\.(mp4|mov|webm|3gp|mkv|avi|m4v|ts|ogv)$/i.test(file.name) ||
        (file.type === '' && file.size > 0 && !/\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(file.name));

      if (isVideo) {
        console.log('[MediaUpload] Selected file is VIDEO -> updating selectedVideoUrl state:', mediaObjectUrl);
        setSelectedVideoUrl(mediaObjectUrl);
      } else {
        console.log('[MediaUpload] Selected file is IMAGE -> updating selectedBgUrl state and clearing video');
        setSelectedBgUrl(mediaObjectUrl);
        setSelectedVideoUrl(null);
      }
    } catch (err) {
      console.error('[MediaUpload] Error generating object URL for file:', err);
    } finally {
      setIsMediaLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-2 sm:p-4 overflow-y-auto animate-fadeIn">
      {/* Hidden Render Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Hidden File Input for Native Media Picker */}
      <input
        ref={mediaInputRef}
        type="file"
        accept="video/*,image/*"
        onChange={handleCustomMediaUpload}
        id="input-picker-gallery-media-hidden"
        className="hidden"
        style={{ display: 'none' }}
      />

      {/* Main Studio Card Box */}
      <div className="relative w-full max-w-md h-[92vh] max-h-[850px] bg-[#06100b] rounded-[32px] overflow-hidden border border-emerald-500/40 flex flex-col justify-between shadow-2xl">
        
        {/* Top Header */}
        <div className="flex justify-between items-center px-4 py-3 bg-[#081510] border-b border-emerald-500/30 z-20">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-400 to-lime-300 flex items-center justify-center text-black">
              <Wand2 className="w-4 h-4 text-black" />
            </div>
            <h2 className="text-sm font-extrabold text-white">Status Maker Studio</h2>
          </div>

          <button
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            id="btn-maker-close"
            aria-label="Close status maker"
            className="p-1.5 rounded-full bg-emerald-950/80 text-emerald-200 hover:text-white transition-colors border border-emerald-500/30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gallery Pick Direct Action Banner */}
        <div className="px-3 pt-2 bg-[#07130e] border-b border-emerald-500/20 z-10 flex justify-between items-center gap-2">
          <button
            type="button"
            onClick={triggerMediaUpload}
            id="btn-picker-gallery-media"
            className="flex-1 py-2 px-3 bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 hover:opacity-95 rounded-xl text-black font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all active:scale-95 border border-lime-300/40"
          >
            <Video className="w-4 h-4 text-black animate-pulse" />
            <span>கேலரியில் இருந்து வீடியோ / போட்டோ தேர்வு செய்</span>
          </button>
        </div>

        {/* Live Status Card Preview Box */}
        <div className="flex-1 flex items-center justify-center p-3 overflow-hidden relative">
          <div className="relative w-full max-w-[280px] aspect-[9/15] rounded-2xl overflow-hidden shadow-2xl border border-emerald-500/40 flex items-center justify-center">
            
            {/* Loading Spinner Overlay */}
            {isMediaLoading && (
              <div className="absolute inset-0 bg-black/80 z-30 flex flex-col items-center justify-center text-lime-300 gap-2">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="text-xs font-bold text-white">மீடியா லோடு ஆகிறது...</span>
              </div>
            )}

            {selectedVideoUrl ? (
              <video
                src={selectedVideoUrl}
                autoPlay
                loop
                muted={isVideoMuted}
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={selectedBgUrl}
                alt="Status preview background"
                className="w-full h-full object-cover"
              />
            )}
            
            {/* Subtle Gradient Mask for Text Readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/80 pointer-events-none" />

            {/* Video Sound Mute/Unmute Button */}
            {selectedVideoUrl && (
              <button
                onClick={() => setIsVideoMuted(!isVideoMuted)}
                id="btn-maker-video-mute"
                className="absolute top-2 right-2 z-20 p-1.5 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 hover:bg-black/80 transition-all active:scale-95"
              >
                {isVideoMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </button>
            )}

            {/* Speaker Button on Preview Card with Loading Spinner */}
            <button
              onClick={handleToggleSpeech}
              id="btn-maker-preview-voice"
              title="Read Tamil quote aloud"
              disabled={isGeneratingVoice}
              className={`absolute top-2 left-2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold backdrop-blur-md border transition-all active:scale-95 ${
                isGeneratingVoice
                  ? 'bg-emerald-900/90 text-amber-300 border-amber-400/50 animate-pulse'
                  : isSpeakingVoice
                  ? 'bg-emerald-500 text-black border-lime-300 shadow-[0_0_12px_rgba(163,230,53,0.8)] animate-pulse'
                  : 'bg-black/60 text-emerald-200 border-white/20 hover:bg-black/80'
              }`}
            >
              {isGeneratingVoice ? (
                <Loader2 className="w-3 h-3 animate-spin text-amber-300" />
              ) : (
                <Volume2 className={`w-3 h-3 ${isSpeakingVoice ? 'animate-bounce text-amber-300' : 'text-lime-300'}`} />
              )}
              <span>
                {isGeneratingVoice
                  ? 'குரல் உருவாகிறது...'
                  : isSpeakingVoice
                  ? 'பேசுகிறது...'
                  : 'குரல் கேட்க (Play Voice)'}
              </span>
            </button>

            {/* Clean Center Quote Overlay (No unnecessary icons underneath) */}
            <div className="absolute inset-x-3 text-center space-y-2 p-2 z-10 pointer-events-none">
              <p
                style={{ color: textColor }}
                className={`text-lg sm:text-xl font-bold whitespace-pre-line drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] ${
                  selectedFont === 'serif' ? 'font-serif' : selectedFont === 'mono' ? 'font-mono' : 'font-sans'
                }`}
              >
                {quoteTamil}
              </p>
              {quoteEnglish && (
                <p className="text-xs font-semibold text-emerald-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                  {quoteEnglish}
                </p>
              )}
            </div>

            {/* Bottom Tag Bar */}
            <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] text-lime-300 font-bold border border-white/10 z-10">
              {selectedVideoUrl ? (
                <Film className="w-2.5 h-2.5 text-emerald-300" />
              ) : (
                <Sparkles className="w-2.5 h-2.5 text-amber-300" />
              )}
              {selectedVideoUrl ? 'Video Status' : 'Trending Status'}
            </div>
          </div>
        </div>

        {/* Editor Controls Drawer Tabs */}
        <div className="bg-[#081510] border-t border-emerald-500/30 p-3 z-20 flex flex-col space-y-3">
          {/* Sub Navigation Tabs */}
          <div className="flex justify-around border-b border-emerald-500/20 pb-2 text-xs">
            <button
              onClick={() => setActiveTab('text')}
              id="maker-tab-text"
              className={`flex items-center gap-1 pb-1 font-bold transition-all ${
                activeTab === 'text' ? 'text-lime-300 border-b-2 border-lime-400' : 'text-emerald-400/60'
              }`}
            >
              <Type className="w-3.5 h-3.5" /> Text & Voice
            </button>
            <button
              onClick={() => setActiveTab('presets')}
              id="maker-tab-presets"
              className={`flex items-center gap-1 pb-1 font-bold transition-all ${
                activeTab === 'presets' ? 'text-lime-300 border-b-2 border-lime-400' : 'text-emerald-400/60'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Presets
            </button>
            <button
              onClick={() => setActiveTab('bg')}
              id="maker-tab-bg"
              className={`flex items-center gap-1 pb-1 font-bold transition-all ${
                activeTab === 'bg' ? 'text-lime-300 border-b-2 border-lime-400' : 'text-emerald-400/60'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" /> Background
            </button>
            <button
              onClick={() => setActiveTab('style')}
              id="maker-tab-style"
              className={`flex items-center gap-1 pb-1 font-bold transition-all ${
                activeTab === 'style' ? 'text-lime-300 border-b-2 border-lime-400' : 'text-emerald-400/60'
              }`}
            >
              <Palette className="w-3.5 h-3.5" /> Styling
            </button>
          </div>

          {/* Tab 1: Text Editor + Speech Voice Controls */}
          {activeTab === 'text' && (
            <div className="space-y-2 text-left animate-fadeIn">
              <div>
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-emerald-200">Tamil Quote Text:</label>
                  
                  {/* Text To Speech Play Voice Button */}
                  <button
                    onClick={handleToggleSpeech}
                    id="btn-maker-play-voice"
                    type="button"
                    disabled={isGeneratingVoice}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95 ${
                      isGeneratingVoice
                        ? 'bg-emerald-900 text-amber-300 border border-amber-400/50 animate-pulse'
                        : isSpeakingVoice
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-gradient-to-r from-emerald-500 to-lime-400 text-black hover:opacity-90'
                    }`}
                  >
                    {isGeneratingVoice ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                    ) : (
                      <Volume2 className={`w-3.5 h-3.5 ${isSpeakingVoice ? 'animate-bounce' : ''}`} />
                    )}
                    <span>
                      {isGeneratingVoice
                        ? 'உருவாகிறது...'
                        : isSpeakingVoice
                        ? 'நிறுத்து (Stop)'
                        : 'குரல் பேசு (Play Voice)'}
                    </span>
                  </button>
                </div>

                <textarea
                  value={quoteTamil}
                  onChange={(e) => setQuoteTamil(e.target.value)}
                  rows={2}
                  id="input-maker-tamil-quote"
                  className="w-full mt-1 p-2 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs text-white focus:outline-none focus:border-lime-400"
                />
              </div>

              {/* Error Message Alert */}
              {ttsError && (
                <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs font-semibold flex items-center gap-2">
                  <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{ttsError}</span>
                </div>
              )}

              {/* High-Quality Google Cloud Tamil Voice Selector */}
              <div className="flex flex-col gap-1 text-[11px] bg-emerald-950/60 p-2.5 rounded-xl border border-emerald-800/40">
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5 text-lime-300" /> Google Cloud Tamil Voice:
                </span>
                <select
                  value={selectedVoiceName}
                  onChange={(e) => setSelectedVoiceName(e.target.value)}
                  id="select-maker-tts-voice"
                  className="w-full p-2 rounded-lg bg-emerald-900/90 border border-emerald-700/60 text-white font-bold text-xs focus:outline-none focus:border-lime-400"
                >
                  {TAMIL_TTS_VOICES.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Speed and Pitch Controls Grid */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {/* Voice Speed */}
                <div className="p-2 bg-emerald-950/60 rounded-xl border border-emerald-800/40 space-y-1">
                  <span className="text-emerald-300 font-semibold block text-[10px]">Speech Speed:</span>
                  <div className="flex gap-1 justify-between">
                    {[
                      { label: '0.8x Slow', val: 0.8 },
                      { label: '1.0x Normal', val: 1.0 },
                      { label: '1.25x Fast', val: 1.25 },
                    ].map((s) => (
                      <button
                        key={s.val}
                        type="button"
                        onClick={() => setSpeechRate(s.val)}
                        className={`flex-1 py-1 rounded-md text-[9px] font-bold transition-colors ${
                          speechRate === s.val
                            ? 'bg-emerald-500 text-black'
                            : 'bg-emerald-900/60 text-emerald-300 hover:text-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Pitch */}
                <div className="p-2 bg-emerald-950/60 rounded-xl border border-emerald-800/40 space-y-1">
                  <span className="text-emerald-300 font-semibold block text-[10px]">Voice Pitch:</span>
                  <div className="flex gap-1 justify-between">
                    {[
                      { label: '-2 Deep', val: -2 },
                      { label: '0 Normal', val: 0 },
                      { label: '+2 High', val: 2 },
                    ].map((p) => (
                      <button
                        key={p.val}
                        type="button"
                        onClick={() => setSpeechPitch(p.val)}
                        className={`flex-1 py-1 rounded-md text-[9px] font-bold transition-colors ${
                          speechPitch === p.val
                            ? 'bg-emerald-500 text-black'
                            : 'bg-emerald-900/60 text-emerald-300 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-emerald-200">English Subtitle / Caption:</label>
                <input
                  type="text"
                  value={quoteEnglish}
                  onChange={(e) => setQuoteEnglish(e.target.value)}
                  id="input-maker-english-quote"
                  className="w-full mt-1 p-2 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs text-white focus:outline-none focus:border-lime-400"
                />
              </div>
            </div>
          )}

          {/* Tab 2: Quote Presets Library */}
          {activeTab === 'presets' && (
            <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1 animate-fadeIn">
              <p className="text-[10px] text-emerald-300 font-semibold text-left mb-1">
                Tap any pre-written Tamil quote to instantly insert:
              </p>
              {TAMIL_QUOTE_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectPreset(p)}
                  id={`preset-quote-${idx}`}
                  className="w-full text-left p-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-800/40 transition-colors text-xs text-emerald-100 flex justify-between items-center"
                >
                  <div className="truncate">
                    <span className="font-bold text-white block truncate">{p.tamil}</span>
                    <span className="text-[10px] text-lime-300/80 truncate block">{p.english}</span>
                  </div>
                  <span className="text-[9px] bg-emerald-900/80 text-lime-300 px-1.5 py-0.5 rounded ml-1 flex-shrink-0">
                    {p.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Tab 3: Background Images Gallery */}
          {activeTab === 'bg' && (
            <div className="space-y-2 animate-fadeIn text-left">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-emerald-200">Choose Aesthetic Background:</span>
                <button
                  type="button"
                  onClick={triggerMediaUpload}
                  id="btn-upload-custom-media-tab"
                  className="cursor-pointer text-[10px] bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded-lg flex items-center gap-1 font-bold active:scale-95 transition-all"
                >
                  <Upload className="w-3 h-3" /> Upload Media
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 max-h-28 overflow-y-auto pr-1">
                {BACKGROUND_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => {
                      setSelectedBgUrl(tmpl.url);
                      setSelectedVideoUrl(null);
                    }}
                    id={`tmpl-bg-${tmpl.id}`}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      selectedBgUrl === tmpl.url && !selectedVideoUrl ? 'border-lime-400 scale-105 shadow-md' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={tmpl.url} alt={tmpl.name} className="w-full h-full object-cover" />
                    {selectedBgUrl === tmpl.url && !selectedVideoUrl && (
                      <div className="absolute inset-0 bg-emerald-500/40 flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Typography & Color Styling */}
          {activeTab === 'style' && (
            <div className="space-y-2 text-left animate-fadeIn">
              <div>
                <label className="text-[11px] font-bold text-emerald-200">Select Tamil Font Style:</label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {FONTS.map((font) => (
                    <button
                      key={font.id}
                      onClick={() => setSelectedFont(font.id)}
                      id={`font-opt-${font.id}`}
                      className={`p-1.5 rounded-xl border text-xs text-center transition-all ${
                        selectedFont === font.id
                          ? 'bg-emerald-500 border-lime-300 text-black font-bold'
                          : 'bg-emerald-950/60 border-emerald-800/40 text-emerald-200'
                      }`}
                    >
                      {font.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-emerald-200">Text Color Palette:</label>
                <div className="flex space-x-2 mt-1">
                  {TEXT_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setTextColor(color)}
                      id={`color-opt-${color}`}
                      style={{ backgroundColor: color }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        textColor === color ? 'border-lime-400 scale-125 shadow-md' : 'border-white/30 hover:scale-110'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons: Export HD Canvas & Publish to Feed */}
          <div className="flex gap-2 pt-2 border-t border-emerald-500/20">
            <button
              onClick={handleDownloadHDImage}
              disabled={isExporting}
              id="btn-maker-download-hd"
              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <Download className="w-4 h-4 text-lime-300" />
              <span>{isExporting ? 'Exporting HD...' : 'Download HD Image'}</span>
            </button>

            <button
              onClick={handlePublish}
              id="btn-maker-publish"
              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-300 hover:opacity-90 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/30 transition-all active:scale-95"
            >
              <Send className="w-4 h-4 text-black" />
              <span>Post to Feed</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

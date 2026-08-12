import { useState, useCallback, useRef } from 'react';

export interface TamilVoiceInfo {
  name: string;
  label: string;
  gender: 'Female' | 'Male';
  quality: 'Wavenet' | 'Standard' | 'Neural2';
}

export const TAMIL_TTS_VOICES: TamilVoiceInfo[] = [
  { name: 'ta-IN-Wavenet-A', label: 'தமிழ் பெண் குரல் (High Quality Female)', gender: 'Female', quality: 'Wavenet' },
  { name: 'ta-IN-Wavenet-B', label: 'தமிழ் ஆண் குரல் (High Quality Male)', gender: 'Male', quality: 'Wavenet' },
  { name: 'ta-IN-Neural2-A', label: 'தமிழ் பெண் குரல் (Neural2 Female)', gender: 'Female', quality: 'Neural2' },
  { name: 'ta-IN-Standard-B', label: 'தமிழ் ஆண் குரல் (Standard Male)', gender: 'Male', quality: 'Standard' },
  { name: 'ta-IN-Standard-A', label: 'தமிழ் பெண் குரல் (Standard Female)', gender: 'Female', quality: 'Standard' },
];

export interface TTSOptions {
  voiceName?: string; // e.g. 'ta-IN-Wavenet-A' or 'ta-IN-Wavenet-B'
  speakingRate?: number; // 0.8 (Slow), 1.0 (Normal), 1.25 (Fast)
  pitch?: number; // -5 to +5 or 0
  onLoadingStart?: () => void;
  onLoadingEnd?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (errorMessage: string) => void;
}

// In-Memory Audio Cache to avoid regenerating identical audio
const audioCache = new Map<string, { dataUrl: string; isMale: boolean }>();

let activeAudioCtx: AudioContext | null = null;
let activeAudioSource: AudioBufferSourceNode | null = null;
let activeAudioElement: HTMLAudioElement | null = null;

/**
 * Stop any currently playing TTS audio or speech synthesis
 */
export const stopSpeech = () => {
  if (activeAudioSource) {
    try {
      activeAudioSource.stop();
    } catch (e) {
      // ignore
    }
    activeAudioSource = null;
  }

  if (activeAudioCtx) {
    try {
      activeAudioCtx.close();
    } catch (e) {
      // ignore
    }
    activeAudioCtx = null;
  }

  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch (e) {
      console.warn('Error pausing audio element:', e);
    }
    activeAudioElement = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      console.warn('Error cancelling speechSynthesis:', e);
    }
  }
};

export const stopTamilSpeech = stopSpeech;

/**
 * Clean text for speech synthesis (strips heavy emojis while preserving Tamil characters)
 */
export const cleanTextForSpeech = (rawText: string): string => {
  return rawText
    .replace(
      /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
      ''
    )
    .replace(/[#*_{}[\]]/g, '')
    .trim();
};

/**
 * Synthesize and play Tamil Speech using Google TTS API or Web Speech Fallback
 */
export const speakTamilQuote = async (
  text: string,
  options: TTSOptions = {}
): Promise<boolean> => {
  stopSpeech();

  const cleanText = cleanTextForSpeech(text);
  if (!cleanText) {
    options.onError?.('Please enter Tamil text to synthesize.');
    return false;
  }

  const voiceName = options.voiceName || 'ta-IN-Wavenet-A';
  const isMaleRequested =
    voiceName.toLowerCase().endsWith('-b') ||
    voiceName.toLowerCase().includes('male');

  const speakingRate = options.speakingRate ?? 1.0;
  const pitch = options.pitch ?? 0;

  const cacheKey = `${cleanText}_${voiceName}_${speakingRate}_${pitch}`;

  options.onLoadingStart?.();

  try {
    let dataUrl: string | undefined;
    let isMaleVoice = isMaleRequested;

    // 1. Check in-memory audio cache
    if (audioCache.has(cacheKey)) {
      console.log('[TTS] Audio cache hit for key:', cacheKey);
      const cached = audioCache.get(cacheKey)!;
      dataUrl = cached.dataUrl;
      isMaleVoice = cached.isMale;
    } else {
      console.log(`[TTS] Fetching speech from /api/tts endpoint for text ("${cleanText.slice(0, 20)}..."), Voice: ${voiceName}, IsMale: ${isMaleRequested}`);

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: cleanText,
          voice: {
            languageCode: 'ta-IN',
            name: voiceName,
            gender: isMaleRequested ? 'Male' : 'Female',
          },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: speakingRate,
            pitch: pitch,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.audioContent) {
        throw new Error(data.error || 'Voice generation failed, try again.');
      }

      const mimeType = data.mimeType || 'audio/mp3';
      dataUrl = data.audioContent.startsWith('data:')
        ? data.audioContent
        : `data:${mimeType};base64,${data.audioContent}`;

      if (data.isMale !== undefined) {
        isMaleVoice = data.isMale;
      }

      audioCache.set(cacheKey, { dataUrl, isMale: isMaleVoice });
    }

    options.onLoadingEnd?.();

    if (!dataUrl) {
      throw new Error('Voice generation failed, try again.');
    }

    // 2. Play Audio via Web Audio API for advanced pitch processing
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const audioRes = await fetch(dataUrl);
        const arrayBuf = await audioRes.arrayBuffer();

        const audioCtx = new AudioContextClass();
        activeAudioCtx = audioCtx;

        const audioBuffer = await audioCtx.decodeAudioData(arrayBuf);
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;

        if (isMaleVoice) {
          console.log('[TTS] Applying Deep Masculine Male Voice Audio Filter...');
          // Pitch lowering for distinct deep male voice (lower playback rate by ~22%)
          source.playbackRate.value = speakingRate * 0.78;

          // Male vocal chest resonance filter (Low shelf bass boost around 200Hz)
          const bassBoost = audioCtx.createBiquadFilter();
          bassBoost.type = 'lowshelf';
          bassBoost.frequency.value = 250;
          bassBoost.gain.value = 10.0; // +10dB masculine bass

          // Lowpass filter to dampen high female vocal formants
          const lowpass = audioCtx.createBiquadFilter();
          lowpass.type = 'lowpass';
          lowpass.frequency.value = 3000;

          source.connect(bassBoost);
          bassBoost.connect(lowpass);
          lowpass.connect(audioCtx.destination);
        } else {
          console.log('[TTS] Playing Clear Female Voice...');
          // Female voice: Normal pitch with optional rate adjustment
          source.playbackRate.value = speakingRate;

          // Gentle clarity boost around 3kHz for crisp female speech
          const clarityBoost = audioCtx.createBiquadFilter();
          clarityBoost.type = 'peaking';
          clarityBoost.frequency.value = 3200;
          clarityBoost.gain.value = 3.0;

          source.connect(clarityBoost);
          clarityBoost.connect(audioCtx.destination);
        }

        source.onended = () => {
          console.log('[TTS] Audio playback ended');
          activeAudioSource = null;
          if (activeAudioCtx) {
            try { activeAudioCtx.close(); } catch (e) { /* ignore */ }
            activeAudioCtx = null;
          }
          options.onEnd?.();
        };

        activeAudioSource = source;
        options.onStart?.();
        source.start(0);
        return true;
      }
    } catch (webAudioErr) {
      console.warn('[TTS] Web Audio API playback failed, using HTMLAudioElement fallback:', webAudioErr);
    }

    // Standard HTMLAudioElement Fallback
    const audio = new Audio(dataUrl);
    activeAudioElement = audio;

    if (isMaleVoice) {
      (audio as any).preservesPitch = false;
      (audio as any).webkitPreservesPitch = false;
      (audio as any).mozPreservesPitch = false;
      audio.playbackRate = speakingRate * 0.78;
    } else if (speakingRate !== 1.0) {
      audio.playbackRate = speakingRate;
    }

    audio.onplay = () => {
      console.log('[TTS] Audio playback started');
      options.onStart?.();
    };

    audio.onended = () => {
      console.log('[TTS] Audio playback ended');
      activeAudioElement = null;
      options.onEnd?.();
    };

    audio.onerror = (e) => {
      console.error('[TTS] Audio element error:', e);
      activeAudioElement = null;
      options.onError?.('Voice generation failed, try again.');
      options.onEnd?.();
    };

    await audio.play();
    return true;
  } catch (err: any) {
    console.error('[TTS] Error generating/playing Tamil TTS:', err);
    options.onLoadingEnd?.();

    // Fallback: Browser Web Speech Synthesis if backend fails
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      console.warn('[TTS] Falling back to Web SpeechSynthesis for Tamil');
      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'ta-IN';
        utterance.rate = speakingRate;

        // Set pitch lower for male voice to ensure masculine tone
        if (isMaleRequested) {
          utterance.pitch = 0.55; // Deep male pitch
        } else {
          utterance.pitch = 1.0; // Normal female pitch
        }

        const voices = window.speechSynthesis.getVoices();
        let matchedVoice = null;
        if (isMaleRequested) {
          matchedVoice = voices.find(
            (v) =>
              (v.lang.toLowerCase().includes('ta') || v.name.toLowerCase().includes('tamil')) &&
              (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('b'))
          );
        }
        if (!matchedVoice) {
          matchedVoice = voices.find(
            (v) => v.lang.toLowerCase().includes('ta') || v.name.toLowerCase().includes('tamil')
          );
        }

        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onstart = () => options.onStart?.();
        utterance.onend = () => options.onEnd?.();
        utterance.onerror = () => options.onEnd?.();

        window.speechSynthesis.speak(utterance);
        return true;
      } catch (fallbackErr) {
        console.error('Fallback speech synthesis failed:', fallbackErr);
      }
    }

    const errorMsg = err?.message || 'Voice generation failed, try again.';
    options.onError?.(errorMsg);
    options.onEnd?.();
    return false;
  }
};

/**
 * Custom React Hook for Text-to-Speech
 */
export const useTamilTTS = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeTextRef = useRef<string | null>(null);

  const speak = useCallback(
    async (text: string, options: Omit<TTSOptions, 'onLoadingStart' | 'onLoadingEnd' | 'onStart' | 'onEnd' | 'onError'> = {}) => {
      if (isPlaying && activeTextRef.current === text) {
        stopSpeech();
        setIsPlaying(false);
        setIsGenerating(false);
        activeTextRef.current = null;
        return;
      }

      setErrorMessage(null);
      activeTextRef.current = text;

      await speakTamilQuote(text, {
        ...options,
        onLoadingStart: () => {
          setIsGenerating(true);
        },
        onLoadingEnd: () => {
          setIsGenerating(false);
        },
        onStart: () => {
          setIsGenerating(false);
          setIsPlaying(true);
        },
        onEnd: () => {
          setIsGenerating(false);
          setIsPlaying(false);
          activeTextRef.current = null;
        },
        onError: (msg) => {
          setIsGenerating(false);
          setIsPlaying(false);
          setErrorMessage(msg);
          activeTextRef.current = null;
        },
      });
    },
    [isPlaying]
  );

  const stop = useCallback(() => {
    stopSpeech();
    setIsGenerating(false);
    setIsPlaying(false);
    activeTextRef.current = null;
  }, []);

  return {
    speak,
    stop,
    isGenerating,
    isPlaying,
    errorMessage,
    setErrorMessage,
  };
};

export const getAvailableTamilVoices = () => TAMIL_TTS_VOICES;

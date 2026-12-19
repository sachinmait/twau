import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * Browser-local SpeechSynthesis helper (zero external/cloud speech APIs).
 * Prefers local Indian or British English voices when installed in the OS/browser.
 */
export function isLocalSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopLocalSpeech(): void {
  if (isLocalSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speech errors gracefully
    }
  }
}

export function speakLocalText(text: string, onEnd?: () => void): boolean {
  if (!isLocalSpeechSupported() || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.localService && /^en-IN/i.test(v.lang)) ??
      voices.find((v) => v.localService && /^en-GB/i.test(v.lang)) ??
      voices.find((v) => v.localService && /^en/i.test(v.lang));
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
    } else {
      utterance.lang = 'en-IN';
    }
    utterance.rate = 0.94;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

interface ReadAloudButtonProps {
  text: string;
  label?: string;
}

export function ReadAloudButton({ text, label = 'Listen' }: ReadAloudButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isLocalSpeechSupported();

  useEffect(() => {
    return () => {
      if (speaking) stopLocalSpeech();
    };
  }, [speaking]);

  if (!supported) return null;

  const handleToggle = () => {
    if (speaking) {
      stopLocalSpeech();
      setSpeaking(false);
      return;
    }
    const started = speakLocalText(text, () => setSpeaking(false));
    setSpeaking(started);
  };

  return (
    <button
      type="button"
      className="btn btn-secondary no-print"
      aria-pressed={speaking}
      onClick={handleToggle}
      style={{ minHeight: 44 }}
    >
      {speaking ? (
        <>
          <VolumeX size={16} aria-hidden="true" />
          <span>Stop audio</span>
        </>
      ) : (
        <>
          <Volume2 size={16} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

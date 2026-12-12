import { useCallback, useEffect, useRef, useState } from "react";

function checkSpeechSynthesisSupport(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function pickFrenchVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const exact = voices.find((voice) => voice.lang.toLowerCase() === "fr-fr");
  if (exact) return exact;
  return voices.find((voice) => voice.lang.toLowerCase().startsWith("fr")) ?? null;
}

export interface UseSpeechSynthesisReturn {
  isSpeaking: boolean;
  isSupported: boolean;
  speak: (text: string) => void;
  stop: () => void;
}

/**
 * Wraps the native Web Speech API (`window.speechSynthesis`) for French audio readout.
 */
export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const isSupported = checkSpeechSynthesisSupport();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    const synth = window.speechSynthesis;
    const updateVoice = () => {
      voiceRef.current = pickFrenchVoice(synth.getVoices());
    };

    updateVoice();
    synth.addEventListener?.("voiceschanged", updateVoice);

    return () => {
      synth.removeEventListener?.("voiceschanged", updateVoice);
      utteranceRef.current = null;
      synth.cancel();
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    utteranceRef.current = null;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string) => {
      if (!isSupported || !text.trim()) return;

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "fr-FR";
      if (voiceRef.current) {
        utterance.voice = voiceRef.current;
      }

      utterance.onstart = () => {
        if (utteranceRef.current !== utterance) return;
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null;
        setIsSpeaking(false);
      };
      utterance.onerror = () => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null;
        setIsSpeaking(false);
      };

      utteranceRef.current = utterance;
      setIsSpeaking(true);
      synth.speak(utterance);
    },
    [isSupported],
  );

  return { isSpeaking, isSupported, speak, stop };
}

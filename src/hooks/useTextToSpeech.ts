import { useState, useCallback, useRef, useEffect } from "react";

export const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const lastSpokenRef = useRef<string>("");
  const utteranceQueueRef = useRef<string[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      // Prefer English voices
      const englishVoice = availableVoices.find(
        (v) => v.lang.startsWith("en") && v.name.includes("Google")
      ) || availableVoices.find((v) => v.lang.startsWith("en")) || availableVoices[0];
      
      setSelectedVoice(englishVoice);
    };

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback((text: string) => {
    if (!isEnabled || !text || text === lastSpokenRef.current) return;
    
    // Get only the new part of the text
    const newText = text.slice(lastSpokenRef.current.length).trim();
    if (!newText) return;

    lastSpokenRef.current = text;

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(newText);
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speechSynthesis.speak(utterance);
  }, [isEnabled, selectedVoice]);

  const speakImmediate = useCallback((text: string) => {
    if (!text) return;
    
    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speechSynthesis.speak(utterance);
  }, [selectedVoice]);

  const stop = useCallback(() => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const toggle = useCallback(() => {
    if (isEnabled) {
      stop();
      lastSpokenRef.current = "";
    }
    setIsEnabled((prev) => !prev);
  }, [isEnabled, stop]);

  const reset = useCallback(() => {
    lastSpokenRef.current = "";
  }, []);

  return {
    isSpeaking,
    isEnabled,
    voices,
    selectedVoice,
    setSelectedVoice,
    speak,
    speakImmediate,
    stop,
    toggle,
    reset,
  };
};


import { useState, useRef, useCallback, useEffect } from 'react';
import type { TranscriptEntry } from '../types';

// Note: Using the browser's native SpeechRecognition API instead of Whisper
// for easier integration and to avoid needing a separate API key for STT.
// FIX: Cast window to `any` to access non-standard browser APIs `SpeechRecognition` and `webkitSpeechRecognition`.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const useSpeechRecognition = (onNewEntry: (entry: TranscriptEntry) => void) => {
  const [isRecording, setIsRecording] = useState(false);
  // FIX: The `SpeechRecognition` constant is now a value of type `any`. It cannot be used as a type.
  // Using `any` for the ref's type resolves the "refers to a value" error.
  const recognitionRef = useRef<any | null>(null);
  const entryIdCounterRef = useRef(0);

  useEffect(() => {
    if (!SpeechRecognition) {
      console.error("Speech Recognition API is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'zh-TW'; // Default to Traditional Chinese as requested by user's prompt language

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
           const newEntry: TranscriptEntry = {
            id: entryIdCounterRef.current++,
            text: transcriptPart.trim(),
            timestamp: new Date().toLocaleTimeString(),
            isFinal: true,
          };
          onNewEntry(newEntry);
        } else {
          interimTranscript += transcriptPart;
        }
      }
      if (interimTranscript) {
         const interimEntry: TranscriptEntry = {
            id: entryIdCounterRef.current,
            text: interimTranscript,
            timestamp: new Date().toLocaleTimeString(),
            isFinal: false,
          };
          onNewEntry(interimEntry);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [onNewEntry]);

  const startRecording = useCallback(() => {
    if (recognitionRef.current && !isRecording) {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (error) {
        console.error("Could not start speech recognition:", error);
      }
    }
  }, [isRecording]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  return { isRecording, startRecording, stopRecording };
};

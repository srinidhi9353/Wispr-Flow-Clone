import { useState, useCallback, useRef, useEffect } from 'react';
import { AudioRecorder } from '@/lib/audio/AudioRecorder';
import { DeepgramService } from '@/lib/services/DeepgramService';

export type RecordingState = 'idle' | 'connecting' | 'recording' | 'error';

interface UsePushToTalkOptions {
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: Error) => void;
}

interface UsePushToTalkReturn {
  state: RecordingState;
  interimTranscript: string;
  finalTranscript: string;
  error: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  clearTranscript: () => void;
}

export const usePushToTalk = (options: UsePushToTalkOptions = {}): UsePushToTalkReturn => {
  const [state, setState] = useState<RecordingState>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const deepgramServiceRef = useRef<DeepgramService | null>(null);
  const isStoppingRef = useRef(false);

  const handleTranscript = useCallback((transcript: string, isFinal: boolean) => {
    if (isFinal) {
      setFinalTranscript((prev) => {
        const newTranscript = prev ? `${prev} ${transcript}` : transcript;
        return newTranscript;
      });
      setInterimTranscript('');
    } else {
      setInterimTranscript(transcript);
    }
    
    options.onTranscript?.(transcript, isFinal);
  }, [options]);

  const handleError = useCallback((err: Error) => {
    console.error('[usePushToTalk] Error:', err);
    setError(err.message);
    setState('error');
    options.onError?.(err);
  }, [options]);

  const handleConnected = useCallback(() => {
    console.log('[usePushToTalk] Connected, starting recording');
    setState('recording');
  }, []);

  const handleDisconnected = useCallback(() => {
    console.log('[usePushToTalk] Disconnected');
    if (!isStoppingRef.current) {
      setState('idle');
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setState('connecting');
      isStoppingRef.current = false;

      console.log('[usePushToTalk] Starting recording...');

      // Create Deepgram service
      deepgramServiceRef.current = new DeepgramService(
        handleTranscript,
        handleError,
        handleConnected,
        handleDisconnected
      );

      // Connect to Deepgram
      await deepgramServiceRef.current.connect();

      // Create audio recorder
      audioRecorderRef.current = new AudioRecorder(async (audioData) => {
        // Send audio to Deepgram service
        try {
          await deepgramServiceRef.current?.sendAudio(audioData);
        } catch (error) {
          console.error('[usePushToTalk] Error sending audio:', error);
        }
      });

      // Start recording
      await audioRecorderRef.current.start();

    } catch (err) {
      console.error('[usePushToTalk] Start error:', err);
      handleError(err instanceof Error ? err : new Error('Failed to start recording'));
      
      // Cleanup on error
      audioRecorderRef.current?.stop();
      deepgramServiceRef.current?.disconnect();
    }
  }, [handleTranscript, handleError, handleConnected, handleDisconnected]);

  const stopRecording = useCallback(() => {
    console.log('[usePushToTalk] Stopping recording...');
    isStoppingRef.current = true;

    // Stop audio recorder first
    if (audioRecorderRef.current) {
      audioRecorderRef.current.stop();
      audioRecorderRef.current = null;
    }

    // Then disconnect Deepgram
    if (deepgramServiceRef.current) {
      deepgramServiceRef.current.disconnect();
      deepgramServiceRef.current = null;
    }

    setState('idle');
    setInterimTranscript('');
  }, []);

  const clearTranscript = useCallback(() => {
    setFinalTranscript('');
    setInterimTranscript('');
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioRecorderRef.current?.stop();
      deepgramServiceRef.current?.disconnect();
    };
  }, []);

  return {
    state,
    interimTranscript,
    finalTranscript,
    error,
    startRecording,
    stopRecording,
    clearTranscript,
  };
};

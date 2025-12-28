import { encodeAudioToPCM16Base64 } from '../audio/AudioRecorder';

// Removed Supabase import since we're using Python backend

export type TranscriptCallback = (transcript: string, isFinal: boolean) => void;
export type ErrorCallback = (error: Error) => void;
export type ConnectionCallback = () => void;

export class DeepgramService {
  private sessionId: string | null = null;
  private onTranscript: TranscriptCallback;
  private onError: ErrorCallback;
  private onConnected: ConnectionCallback;
  private onDisconnected: ConnectionCallback;
  private resultsPolling: number | null = null;
  private isSessionActive = false;

  constructor(
    onTranscript: TranscriptCallback,
    onError: ErrorCallback,
    onConnected: ConnectionCallback,
    onDisconnected: ConnectionCallback
  ) {
    this.onTranscript = onTranscript;
    this.onError = onError;
    this.onConnected = onConnected;
    this.onDisconnected = onDisconnected;
  }

  async connect(): Promise<void> {
    try {
      console.log('[DeepgramService] Starting transcription session via backend...');
      
      const response = await fetch('http://localhost:5001/api/transcribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Backend connection failed with status ${response.status}`);
      }
      
      const data = await response.json();
      this.sessionId = data.session_id;
      this.isSessionActive = true;
      
      console.log('[DeepgramService] Session started with ID:', this.sessionId);
      
      // Start polling for results
      this.startResultsPolling();
      
      // Notify that we're connected
      this.onConnected();
      
    } catch (error) {
      console.error('[DeepgramService] Connection error:', error);
      this.onError(error instanceof Error ? error : new Error('Failed to start transcription session'));
      throw error;
    }
  }

  async sendAudio(audioData: Float32Array): Promise<void> {
    if (!this.sessionId || !this.isSessionActive) {
      console.warn('[DeepgramService] No active session, cannot send audio');
      return;
    }
    
    try {
      // Convert Float32 to PCM16 bytes
      const int16Array = new Int16Array(audioData.length);
      for (let i = 0; i < audioData.length; i++) {
        const s = Math.max(-1, Math.min(1, audioData[i]));
        int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      
      const response = await fetch(`http://localhost:5001/api/transcribe/${this.sessionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
        },
        body: int16Array.buffer
      });
      
      if (!response.ok) {
        console.error('[DeepgramService] Failed to send audio to backend');
      }
    } catch (error) {
      console.error('[DeepgramService] Error sending audio:', error);
    }
  }

  async disconnect(): Promise<void> {
    console.log('[DeepgramService] Disconnecting...');
    this.stopResultsPolling();
    
    if (this.sessionId && this.isSessionActive) {
      try {
        await fetch(`http://localhost:5001/api/transcribe/${this.sessionId}/stop`, {
          method: 'POST',
        });
      } catch (error) {
        console.error('[DeepgramService] Error stopping session:', error);
      }
      
      this.sessionId = null;
      this.isSessionActive = false;
    }
  }

  isConnected(): boolean {
    return this.isSessionActive && !!this.sessionId;
  }

  private startResultsPolling(): void {
    if (this.resultsPolling) {
      clearInterval(this.resultsPolling);
    }
    
    this.resultsPolling = window.setInterval(async () => {
      if (!this.sessionId || !this.isSessionActive) {
        return;
      }
      
      try {
        const response = await fetch(`http://localhost:5001/api/transcribe/${this.sessionId}/results`);
        
        if (response.ok) {
          const data = await response.json();
          
          if (data.results && Array.isArray(data.results)) {
            data.results.forEach((result: any) => {
              if (result.transcript) {
                this.onTranscript(result.transcript, result.is_final || false);
              }
            });
          }
        }
      } catch (error) {
        console.error('[DeepgramService] Error polling results:', error);
      }
    }, 500); // Poll every 500ms
  }
  
  private stopResultsPolling(): void {
    if (this.resultsPolling) {
      clearInterval(this.resultsPolling);
      this.resultsPolling = null;
    }
  }
}

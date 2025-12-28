import React from 'react';
import { usePushToTalk } from '@/hooks/usePushToTalk';
import { VoiceButton } from '@/components/VoiceButton';
import { TranscriptDisplay } from '@/components/TranscriptDisplay';
import { ActionBar } from '@/components/ActionBar';
import { StatusIndicator } from '@/components/StatusIndicator';
import { useToast } from '@/hooks/use-toast';

const Index: React.FC = () => {
  const { toast } = useToast();

  const {
    state,
    interimTranscript,
    finalTranscript,
    error,
    startRecording,
    stopRecording,
    clearTranscript,
  } = usePushToTalk({
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description: err.message,
      });
    },
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="py-6 px-4 text-center">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">
          Wispr Flow Clone
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Hold to speak, release to stop
        </p>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-8">
        {/* Voice button */}
        <div className="mb-8">
          <VoiceButton
            state={state}
            onPressStart={startRecording}
            onPressEnd={stopRecording}
          />
        </div>

        {/* Status indicator */}
        <StatusIndicator
          state={state}
          error={error}
          className="mb-8"
        />

        {/* Transcript area */}
        <div className="w-full max-w-2xl mb-8 min-h-[120px]">
          <TranscriptDisplay
            finalTranscript={finalTranscript}
            interimTranscript={interimTranscript}
            className="w-full"
          />
        </div>

        {/* Action buttons */}
        <ActionBar
          transcript={finalTranscript}
          onClear={clearTranscript}
        />
      </main>

      {/* Footer hint */}
      <footer className="py-4 px-4 text-center">
        <p className="text-xs text-muted-foreground/60 mb-1">
          Press and hold the button or use Space bar • Powered by Deepgram
        </p>
        <p className="text-xs text-muted-foreground/60">
          © {new Date().getFullYear()} Srinidhi. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Index;
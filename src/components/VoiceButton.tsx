import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RecordingState } from '@/hooks/usePushToTalk';

interface VoiceButtonProps {
  state: RecordingState;
  onPressStart: () => void;
  onPressEnd: () => void;
  className?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  state,
  onPressStart,
  onPressEnd,
  className,
}) => {
  const isPressed = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  
  // Function to simulate audio level for visualization
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    if (state === 'recording') {
      // When recording, simulate audio level changes
      intervalId = setInterval(() => {
        // Generate a random audio level between 0.2 and 1.0
        const newLevel = 0.2 + Math.random() * 0.8;
        setAudioLevel(newLevel);
      }, 100); // Update every 100ms for animation
    } else {
      // When not recording, reset audio level
      setAudioLevel(0);
      if (intervalId) {
        clearInterval(intervalId);
      }
    }
    
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [state]);

  const handlePressStart = useCallback(() => {
    if (!isPressed.current && state !== 'connecting') {
      isPressed.current = true;
      onPressStart();
    }
  }, [state, onPressStart]);

  const handlePressEnd = useCallback(() => {
    if (isPressed.current) {
      isPressed.current = false;
      onPressEnd();
    }
  }, [onPressEnd]);

  // Handle keyboard events (Space bar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat && document.activeElement === buttonRef.current) {
        e.preventDefault();
        handlePressStart();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handlePressEnd();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handlePressStart, handlePressEnd]);

  // Cleanup on unmount or when focus leaves
  useEffect(() => {
    const handleBlur = () => {
      if (isPressed.current) {
        handlePressEnd();
      }
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [handlePressEnd]);

  const isRecording = state === 'recording';
  const isConnecting = state === 'connecting';
  const isError = state === 'error';

  return (
    <button
      ref={buttonRef}
      onMouseDown={handlePressStart}
      onMouseUp={handlePressEnd}
      onMouseLeave={handlePressEnd}
      onTouchStart={handlePressStart}
      onTouchEnd={handlePressEnd}
      onTouchCancel={handlePressEnd}
      disabled={isConnecting}
      className={cn(
        'relative flex items-center justify-center',
        'w-32 h-32 rounded-full',
        'transition-all duration-300 ease-out',
        'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background',
        'select-none touch-none',
        // Base state (idle)
        !isRecording && !isConnecting && !isError && [
          'bg-secondary hover:bg-secondary/80',
          'hover:scale-105',
        ],
        // Recording state
        isRecording && [
          'bg-glow-recording scale-110',
          'animate-pulse-glow',
        ],
        // Connecting state
        isConnecting && [
          'bg-secondary opacity-70',
          'cursor-wait',
        ],
        // Error state
        isError && [
          'bg-destructive/20 border-2 border-destructive',
        ],
        className
      )}
      aria-label={
        isRecording ? 'Recording... Release to stop' :
        isConnecting ? 'Connecting...' :
        isError ? 'Error - Click to retry' :
        'Hold to record'
      }
    >
      {/* Outer ring animation for recording */}
      {isRecording && (
        <>
          <span className="absolute inset-0 rounded-full bg-glow-recording/30 animate-ping" />
          <span className="absolute inset-[-8px] rounded-full border-2 border-glow-recording/40 animate-pulse" />
        </>
      )}

      {/* Audio level visualization spikes when recording */}
      {isRecording && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-full h-full flex items-center justify-center">
            {[...Array(12)].map((_, i) => {
              // Calculate the angle for each spike
              const angle = (i * 30) * (Math.PI / 180); // 30 degrees between each spike
              const spikeHeight = 8 + (audioLevel * 15 * (0.7 + Math.random() * 0.6));
              
              return (
                <div
                  key={i}
                  className="absolute w-1 bg-glow-recording rounded-full transition-all duration-150 origin-bottom"
                  style={{
                    height: `${spikeHeight}px`,
                    opacity: 0.4 + (audioLevel * 0.6),
                    transform: `rotate(${i * 30}deg) translateY(-50%)`,
                    transformOrigin: 'bottom center',
                    left: '50%',
                    bottom: '50%',
                  }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Icon */}
      <span className="relative z-10">
        {isConnecting ? (
          <Loader2 className="w-12 h-12 text-muted-foreground animate-spin" />
        ) : isError ? (
          <MicOff className="w-12 h-12 text-destructive" />
        ) : (
          <Mic 
            className={cn(
              'w-12 h-12 transition-colors duration-200',
              isRecording ? 'text-background' : 'text-foreground'
            )} 
          />
        )}
      </span>
    </button>
  );
};
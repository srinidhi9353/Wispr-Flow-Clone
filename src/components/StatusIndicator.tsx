import React from 'react';
import { cn } from '@/lib/utils';
import type { RecordingState } from '@/hooks/usePushToTalk';

interface StatusIndicatorProps {
  state: RecordingState;
  error: string | null;
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  state,
  error,
  className,
}) => {
  const getStatusText = () => {
    switch (state) {
      case 'connecting':
        return 'Connecting...';
      case 'recording':
        return 'Listening...';
      case 'error':
        return error || 'An error occurred';
      default:
        return 'Ready';
    }
  };

  const getStatusColor = () => {
    switch (state) {
      case 'connecting':
        return 'text-muted-foreground';
      case 'recording':
        return 'text-primary';
      case 'error':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      {/* Status dot */}
      <span
        className={cn(
          'w-2 h-2 rounded-full transition-colors duration-200',
          state === 'recording' && 'bg-primary animate-pulse',
          state === 'connecting' && 'bg-muted-foreground animate-pulse',
          state === 'error' && 'bg-destructive',
          state === 'idle' && 'bg-muted-foreground/50'
        )}
      />
      
      {/* Status text */}
      <span className={cn('text-sm font-medium transition-colors duration-200', getStatusColor())}>
        {getStatusText()}
      </span>
    </div>
  );
};

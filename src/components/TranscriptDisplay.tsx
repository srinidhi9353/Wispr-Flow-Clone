import React from 'react';
import { cn } from '@/lib/utils';

interface TranscriptDisplayProps {
  finalTranscript: string;
  interimTranscript: string;
  className?: string;
}

export const TranscriptDisplay: React.FC<TranscriptDisplayProps> = ({
  finalTranscript,
  interimTranscript,
  className,
}) => {
  const hasContent = finalTranscript || interimTranscript;
  const fullTranscript = finalTranscript + (interimTranscript ? ' ' + interimTranscript : '');

  return (
    <div className={cn('w-full max-w-2xl', className)}>
      <div className="relative">
        <textarea
          value={fullTranscript || 'Hold the button and speak...'}
          readOnly
          className={cn(
            'w-full h-40 p-4 text-lg text-foreground bg-background border border-input rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none',
            !hasContent && 'text-muted-foreground italic opacity-60'
          )}
        />
      </div>
    </div>
  );
};
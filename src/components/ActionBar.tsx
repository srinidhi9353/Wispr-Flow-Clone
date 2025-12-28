import React from 'react';
import { Copy, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ActionBarProps {
  transcript: string;
  onClear: () => void;
  className?: string;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  transcript,
  onClear,
  className,
}) => {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!transcript) return;

    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      toast({
        description: 'Copied to clipboard! Paste anywhere with Ctrl/Cmd + V',
      });
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        variant: 'destructive',
        description: 'Failed to copy to clipboard',
      });
    }
  };

  const handleClear = () => {
    onClear();
    toast({
      description: 'Transcript cleared',
    });
  };

  const hasTranscript = Boolean(transcript);

  return (
    <div className={cn('flex items-center justify-center gap-3', className)}>
      <Button
        variant="secondary"
        size="lg"
        onClick={handleCopy}
        disabled={!hasTranscript}
        className={cn(
          'min-w-[120px] transition-all duration-200',
          copied && 'bg-primary text-primary-foreground'
        )}
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 mr-2" />
            Copied
          </>
        ) : (
          <>
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </>
        )}
      </Button>

      <Button
        variant="ghost"
        size="lg"
        onClick={handleClear}
        disabled={!hasTranscript}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="w-4 h-4 mr-2" />
        Clear
      </Button>
    </div>
  );
};

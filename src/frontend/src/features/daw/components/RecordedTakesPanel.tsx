import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, Pause, Trash2 } from 'lucide-react';
import type { AudioTake } from '../audio/types';

interface RecordedTakesPanelProps {
  takes: AudioTake[];
  onDeleteTake: (takeId: string) => void;
}

export default function RecordedTakesPanel({ takes, onDeleteTake }: RecordedTakesPanelProps) {
  const [playingTakeId, setPlayingTakeId] = useState<string | null>(null);
  const [audioElements] = useState<Map<string, HTMLAudioElement>>(new Map());

  const handlePlayPause = (take: AudioTake) => {
    const audio = audioElements.get(take.id) || new Audio(take.blobUrl);
    
    if (!audioElements.has(take.id)) {
      audioElements.set(take.id, audio);
      audio.addEventListener('ended', () => {
        setPlayingTakeId(null);
      });
    }

    if (playingTakeId === take.id) {
      audio.pause();
      setPlayingTakeId(null);
    } else {
      // Stop any currently playing audio
      audioElements.forEach((el, id) => {
        if (id !== take.id) {
          el.pause();
          el.currentTime = 0;
        }
      });
      
      audio.play();
      setPlayingTakeId(take.id);
    }
  };

  const handleDelete = (takeId: string) => {
    // Stop and clean up audio if playing
    const audio = audioElements.get(takeId);
    if (audio) {
      audio.pause();
      audio.src = '';
      audioElements.delete(takeId);
    }
    
    if (playingTakeId === takeId) {
      setPlayingTakeId(null);
    }
    
    onDeleteTake(takeId);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Recorded Takes</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full px-4">
          {takes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center text-muted-foreground">
              <p className="text-sm">No recordings yet</p>
              <p className="text-xs mt-1">Press Record to capture audio</p>
            </div>
          ) : (
            <div className="space-y-2 pb-4">
              {takes.map((take) => (
                <div
                  key={take.id}
                  className="border border-border rounded-lg p-3 space-y-2"
                  data-control-id={`take-${take.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{take.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDuration(take.duration)} • {formatTime(take.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handlePlayPause(take)}
                        data-control-id={`take-${take.id}-play`}
                      >
                        {playingTakeId === take.id ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(take.id)}
                        data-control-id={`take-${take.id}-delete`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX } from 'lucide-react';
import { useDawSession } from '../session/DawSessionContext';

export default function MixerPanel() {
  const { tracks, updateTrackVolume } = useDawSession();

  if (tracks.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
        No tracks to mix
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="flex gap-4">
        {tracks.map(track => (
          <div key={track.id} className="w-24 flex flex-col items-center gap-3 p-3 border border-border rounded-lg bg-card/50">
            <div className="text-xs font-medium text-center truncate w-full">
              {track.name}
            </div>
            
            <div className="flex-1 flex items-center justify-center">
              <Slider
                orientation="vertical"
                value={[track.volume]}
                onValueChange={([v]) => updateTrackVolume(track.id, v)}
                max={100}
                min={0}
                step={1}
                className="h-32"
              />
            </div>
            
            <div className="text-xs text-muted-foreground">
              {track.volume}%
            </div>
            
            <Button size="sm" variant="outline" className="w-full h-7">
              {track.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

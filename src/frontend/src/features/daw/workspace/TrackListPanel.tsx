import { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, ChevronUp, ChevronDown, Trash2, Circle } from 'lucide-react';
import { useDawSession } from '../session/DawSessionContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TrackType } from '../session/types';

interface TrackListPanelProps {
  scrollRef: RefObject<HTMLDivElement>;
}

export default function TrackListPanel({ scrollRef }: TrackListPanelProps) {
  const {
    tracks,
    selectedTrackId,
    selectTrack,
    addTrack,
    removeTrack,
    renameTrack,
    moveTrackUp,
    moveTrackDown,
    toggleTrackArm,
  } = useDawSession();

  const handleAddTrack = (type: TrackType) => {
    addTrack(type);
  };

  return (
    <div className="h-full flex flex-col bg-card/30">
      {/* Header */}
      <div className="p-3 border-b border-border bg-card/50">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold">Tracks</h3>
          <Select onValueChange={(value) => handleAddTrack(value as TrackType)}>
            <SelectTrigger asChild>
              <Button size="sm" variant="outline" className="h-7 text-xs">
                <Plus className="w-3 h-3 mr-1" />
                Add
              </Button>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="audio">Audio Track</SelectItem>
              <SelectItem value="midi">MIDI Track</SelectItem>
              <SelectItem value="instrument">Instrument Track</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Track List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">
        {tracks.length === 0 ? (
          <div className="p-4 text-center text-xs text-muted-foreground">
            No tracks yet. Click "Add" to create one.
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {tracks.map((track) => (
              <div
                key={track.id}
                className={`
                  p-2 rounded border cursor-pointer transition-colors
                  ${selectedTrackId === track.id 
                    ? 'bg-accent border-accent-foreground/20' 
                    : 'bg-card/50 border-border hover:bg-accent/50'
                  }
                `}
                onClick={() => selectTrack(track.id)}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Input
                    value={track.name}
                    onChange={(e) => {
                      e.stopPropagation();
                      renameTrack(track.id, e.target.value);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="h-6 text-xs flex-1"
                  />
                  {(track.audioRouting.mode === 'override' || track.midiRouting.mode === 'override') && (
                    <Badge variant="secondary" className="text-[10px] px-1 py-0">
                      I/O
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    {(track.type === 'midi' || track.type === 'instrument') && (
                      <Button
                        size="sm"
                        variant={track.armed ? 'destructive' : 'outline'}
                        className="h-6 w-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTrackArm(track.id);
                        }}
                      >
                        <Circle className={`w-3 h-3 ${track.armed ? 'fill-current' : ''}`} />
                      </Button>
                    )}
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      {track.type}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveTrackUp(track.id);
                      }}
                    >
                      <ChevronUp className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveTrackDown(track.id);
                      }}
                    >
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0 text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTrack(track.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

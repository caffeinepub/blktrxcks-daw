import { RefObject, useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useDawSession } from '../session/DawSessionContext';
import { useTransportContext } from '../transport/TransportContext';
import type { MidiClip } from '../session/types';

interface ArrangementPanelProps {
  scrollRef: RefObject<HTMLDivElement>;
}

const PIXELS_PER_BEAT = 40;
const TRACK_HEIGHT = 80;

export default function ArrangementPanel({ scrollRef }: ArrangementPanelProps) {
  const {
    tracks,
    clips,
    selectedClipId,
    addMidiClip,
    selectClip,
    moveClip,
    resizeClip,
    deleteClip,
  } = useDawSession();
  
  const { playheadPosition } = useTransportContext();
  const [dragState, setDragState] = useState<{
    clipId: string;
    mode: 'move' | 'resize';
    startX: number;
    startValue: number;
  } | null>(null);

  const handleTrackClick = (trackId: string, e: React.MouseEvent<HTMLDivElement>) => {
    const track = tracks.find(t => t.id === trackId);
    if (!track || (track.type !== 'midi' && track.type !== 'instrument')) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickBeat = Math.floor(clickX / PIXELS_PER_BEAT);
    
    addMidiClip(trackId, clickBeat, 4); // Default 4 beats
  };

  const handleClipMouseDown = (clipId: string, mode: 'move' | 'resize', e: React.MouseEvent) => {
    e.stopPropagation();
    const clip = clips.find(c => c.id === clipId);
    if (!clip) return;
    
    setDragState({
      clipId,
      mode,
      startX: e.clientX,
      startValue: mode === 'move' ? clip.start : clip.length,
    });
    selectClip(clipId);
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragState.startX;
      const deltaBeats = deltaX / PIXELS_PER_BEAT;
      
      if (dragState.mode === 'move') {
        moveClip(dragState.clipId, dragState.startValue + deltaBeats);
      } else {
        resizeClip(dragState.clipId, dragState.startValue + deltaBeats);
      }
    };

    const handleMouseUp = () => {
      setDragState(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, moveClip, resizeClip]);

  return (
    <div className="h-full flex flex-col bg-background/50">
      {/* Timeline ruler */}
      <div className="h-8 border-b border-border bg-card/50 flex items-center px-2 relative overflow-hidden">
        <div className="flex">
          {Array.from({ length: 64 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-center text-[10px] text-muted-foreground"
              style={{ width: `${PIXELS_PER_BEAT * 4}px` }}
            >
              {i * 4 + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Arrangement lanes */}
      <div ref={scrollRef} className="flex-1 overflow-auto relative">
        <div className="relative" style={{ minWidth: `${64 * 4 * PIXELS_PER_BEAT}px` }}>
          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-primary z-10 pointer-events-none"
            style={{ left: `${playheadPosition * PIXELS_PER_BEAT}px` }}
          />
          
          {/* Track lanes */}
          {tracks.map((track, idx) => (
            <div
              key={track.id}
              className="border-b border-border relative"
              style={{ height: `${TRACK_HEIGHT}px` }}
              onClick={(e) => handleTrackClick(track.id, e)}
            >
              {/* Grid lines */}
              <div className="absolute inset-0 flex pointer-events-none">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div
                    key={i}
                    className="border-r border-border/30"
                    style={{ width: `${PIXELS_PER_BEAT * 4}px` }}
                  />
                ))}
              </div>
              
              {/* Clips for this track */}
              {clips
                .filter(c => c.trackId === track.id)
                .map(clip => {
                  const isMidiClip = 'notes' in clip;
                  return (
                    <div
                      key={clip.id}
                      className={`
                        absolute top-1 bottom-1 rounded border-2 cursor-move
                        ${selectedClipId === clip.id 
                          ? 'border-primary bg-primary/20' 
                          : 'border-accent bg-accent/40 hover:bg-accent/60'
                        }
                      `}
                      style={{
                        left: `${clip.start * PIXELS_PER_BEAT}px`,
                        width: `${clip.length * PIXELS_PER_BEAT}px`,
                      }}
                      onMouseDown={(e) => handleClipMouseDown(clip.id, 'move', e)}
                    >
                      <div className="p-1 text-[10px] font-medium truncate">
                        {clip.name}
                      </div>
                      
                      {/* Resize handle */}
                      <div
                        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-primary/50"
                        onMouseDown={(e) => handleClipMouseDown(clip.id, 'resize', e)}
                      />
                      
                      {/* Delete button */}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-0 right-0 h-4 w-4 p-0 opacity-0 hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteClip(clip.id);
                        }}
                      >
                        ×
                      </Button>
                    </div>
                  );
                })}
            </div>
          ))}
          
          {tracks.length === 0 && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Add tracks to start arranging
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

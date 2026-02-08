import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useDawSession } from '../session/DawSessionContext';
import { useTransportContext } from '../transport/TransportContext';

const PIXELS_PER_BEAT = 60;
const NOTE_HEIGHT = 12;
const PIANO_KEY_WIDTH = 48;
const MIDI_NOTES = 128;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function getNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const noteName = NOTE_NAMES[pitch % 12];
  return `${noteName}${octave}`;
}

export default function PianoRollPanel() {
  const {
    selectedClipId,
    getActiveClip,
    addNote,
    selectNotes,
    moveNotes,
    deleteNotes,
    setNoteVelocity,
    quantizeNotes,
    gridDivision,
    setGridDivision,
  } = useDawSession();
  
  const { tempo } = useTransportContext();
  const activeClip = getActiveClip();
  
  const [tool, setTool] = useState<'draw' | 'select'>('draw');
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);
  const [dragState, setDragState] = useState<any>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeClip) {
      const selected = activeClip.notes.filter(n => n.selected).map(n => n.id);
      setSelectedNoteIds(selected);
    }
  }, [activeClip]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeClip || tool !== 'draw') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - PIANO_KEY_WIDTH;
    const y = e.clientY - rect.top;
    
    const beat = Math.max(0, x / PIXELS_PER_BEAT);
    const pitch = Math.max(0, Math.min(127, MIDI_NOTES - 1 - Math.floor(y / NOTE_HEIGHT)));
    
    // Snap to grid
    const gridSize = 1 / gridDivision;
    const snappedBeat = Math.round(beat / gridSize) * gridSize;
    
    addNote(pitch, snappedBeat, gridSize, 80);
  };

  const handleNoteClick = (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (tool === 'select') {
      if (e.shiftKey) {
        const newSelection = selectedNoteIds.includes(noteId)
          ? selectedNoteIds.filter(id => id !== noteId)
          : [...selectedNoteIds, noteId];
        setSelectedNoteIds(newSelection);
        selectNotes(newSelection);
      } else {
        setSelectedNoteIds([noteId]);
        selectNotes([noteId]);
      }
    }
  };

  const handleDeleteSelected = () => {
    if (selectedNoteIds.length > 0) {
      deleteNotes(selectedNoteIds);
      setSelectedNoteIds([]);
    }
  };

  const handleQuantize = () => {
    if (selectedNoteIds.length > 0) {
      quantizeNotes(selectedNoteIds);
    }
  };

  if (!activeClip) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
        Select a MIDI clip to edit notes
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="p-2 border-b border-border bg-card/50 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={tool === 'draw' ? 'default' : 'outline'}
            onClick={() => setTool('draw')}
            className="h-7 text-xs"
          >
            Draw
          </Button>
          <Button
            size="sm"
            variant={tool === 'select' ? 'default' : 'outline'}
            onClick={() => setTool('select')}
            className="h-7 text-xs"
          >
            Select
          </Button>
        </div>
        
        <div className="h-4 w-px bg-border" />
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Grid:</span>
          <Select value={String(gridDivision)} onValueChange={(v) => setGridDivision(Number(v))}>
            <SelectTrigger className="h-7 w-20 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">1/8</SelectItem>
              <SelectItem value="4">1/16</SelectItem>
              <SelectItem value="8">1/32</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handleQuantize}
          disabled={selectedNoteIds.length === 0}
          className="h-7 text-xs"
        >
          Quantize
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handleDeleteSelected}
          disabled={selectedNoteIds.length === 0}
          className="h-7 text-xs"
        >
          Delete
        </Button>
        
        <div className="ml-auto text-xs text-muted-foreground">
          {activeClip.name} • {activeClip.notes.length} notes
        </div>
      </div>

      {/* Piano Roll Canvas */}
      <div className="flex-1 flex overflow-hidden">
        {/* Piano keys */}
        <div className="flex-shrink-0 bg-card/50 border-r border-border overflow-hidden">
          <div style={{ width: `${PIANO_KEY_WIDTH}px` }}>
            {Array.from({ length: MIDI_NOTES }).reverse().map((_, i) => {
              const pitch = MIDI_NOTES - 1 - i;
              const isBlackKey = [1, 3, 6, 8, 10].includes(pitch % 12);
              return (
                <div
                  key={pitch}
                  className={`
                    border-b border-border flex items-center justify-end px-2 text-[10px]
                    ${isBlackKey ? 'bg-muted/50' : 'bg-card'}
                  `}
                  style={{ height: `${NOTE_HEIGHT}px` }}
                >
                  {pitch % 12 === 0 && <span className="text-muted-foreground">{getNoteName(pitch)}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Note grid */}
        <div className="flex-1 overflow-auto relative" ref={canvasRef} onClick={handleCanvasClick}>
          <div
            className="relative"
            style={{
              width: `${activeClip.length * PIXELS_PER_BEAT}px`,
              height: `${MIDI_NOTES * NOTE_HEIGHT}px`,
            }}
          >
            {/* Grid lines */}
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: Math.ceil(activeClip.length) }).map((_, i) => (
                <div
                  key={`v-${i}`}
                  className="absolute top-0 bottom-0 border-r border-border/30"
                  style={{ left: `${i * PIXELS_PER_BEAT}px` }}
                />
              ))}
              {Array.from({ length: MIDI_NOTES }).map((_, i) => {
                const isBlackKey = [1, 3, 6, 8, 10].includes((MIDI_NOTES - 1 - i) % 12);
                return (
                  <div
                    key={`h-${i}`}
                    className={`absolute left-0 right-0 border-b border-border/30 ${isBlackKey ? 'bg-muted/10' : ''}`}
                    style={{ top: `${i * NOTE_HEIGHT}px`, height: `${NOTE_HEIGHT}px` }}
                  />
                );
              })}
            </div>

            {/* Notes */}
            {activeClip.notes.map(note => {
              const y = (MIDI_NOTES - 1 - note.pitch) * NOTE_HEIGHT;
              const x = note.start * PIXELS_PER_BEAT;
              const width = note.duration * PIXELS_PER_BEAT;
              const isSelected = selectedNoteIds.includes(note.id);
              
              return (
                <div
                  key={note.id}
                  className={`
                    absolute rounded cursor-pointer transition-colors
                    ${isSelected ? 'bg-primary border-2 border-primary' : 'bg-accent border border-accent-foreground/20'}
                  `}
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    width: `${width}px`,
                    height: `${NOTE_HEIGHT - 2}px`,
                    opacity: note.velocity / 127,
                  }}
                  onClick={(e) => handleNoteClick(note.id, e)}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Velocity editor */}
      {selectedNoteIds.length > 0 && (
        <div className="h-16 border-t border-border bg-card/50 p-2">
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Velocity:</span>
            <Slider
              value={[activeClip.notes.find(n => n.id === selectedNoteIds[0])?.velocity || 80]}
              onValueChange={([v]) => setNoteVelocity(selectedNoteIds, v)}
              max={127}
              min={1}
              step={1}
              className="flex-1"
            />
            <span className="text-xs font-mono w-8">
              {activeClip.notes.find(n => n.id === selectedNoteIds[0])?.velocity || 80}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

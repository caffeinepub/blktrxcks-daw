import { useRef, useEffect } from 'react';
import TrackListPanel from './TrackListPanel';
import ArrangementPanel from './ArrangementPanel';
import BottomEditorPanel from './BottomEditorPanel';

export default function WorkspaceLayout() {
  const trackListScrollRef = useRef<HTMLDivElement>(null);
  const arrangementScrollRef = useRef<HTMLDivElement>(null);

  // Sync vertical scroll between track list and arrangement
  useEffect(() => {
    const trackListEl = trackListScrollRef.current;
    const arrangementEl = arrangementScrollRef.current;
    
    if (!trackListEl || !arrangementEl) return;

    const syncScroll = (source: HTMLDivElement, target: HTMLDivElement) => {
      target.scrollTop = source.scrollTop;
    };

    const handleTrackListScroll = () => syncScroll(trackListEl, arrangementEl);
    const handleArrangementScroll = () => syncScroll(arrangementEl, trackListEl);

    trackListEl.addEventListener('scroll', handleTrackListScroll);
    arrangementEl.addEventListener('scroll', handleArrangementScroll);

    return () => {
      trackListEl.removeEventListener('scroll', handleTrackListScroll);
      arrangementEl.removeEventListener('scroll', handleArrangementScroll);
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Top: Track List + Arrangement */}
      <div className="flex-1 flex overflow-hidden border-b border-border">
        {/* Left: Track List */}
        <div className="w-64 border-r border-border flex-shrink-0">
          <TrackListPanel scrollRef={trackListScrollRef as React.RefObject<HTMLDivElement>} />
        </div>
        
        {/* Right: Arrangement */}
        <div className="flex-1 overflow-hidden">
          <ArrangementPanel scrollRef={arrangementScrollRef as React.RefObject<HTMLDivElement>} />
        </div>
      </div>
      
      {/* Bottom: Editor Panel */}
      <div className="h-80 border-t border-border">
        <BottomEditorPanel />
      </div>
    </div>
  );
}

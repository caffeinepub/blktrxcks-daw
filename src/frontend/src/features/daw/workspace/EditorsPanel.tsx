import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useDawSession } from '../session/DawSessionContext';
import { useAudioRouting } from '../session/AudioRoutingContext';
import { useMidiRouting } from '../session/MidiRoutingContext';

export default function EditorsPanel() {
  const { selectedTrackId, getTrack, updateTrackRouting } = useDawSession();
  const {
    globalInputDeviceId,
    globalOutputDeviceId,
    inputDevices,
    outputDevices,
    supportsOutputSelection,
  } = useAudioRouting();
  
  const { globalMidiInputDeviceId, midiDevices, isSupported: midiSupported } = useMidiRouting();
  
  const track = selectedTrackId ? getTrack(selectedTrackId) : null;

  if (!track) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
        Select a track to edit routing
      </div>
    );
  }

  const isMidiTrack = track.type === 'midi' || track.type === 'instrument';

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold mb-2">Track Inspector: {track.name}</h3>
        <Badge variant="outline" className="text-xs">{track.type}</Badge>
      </div>

      <Separator />

      {/* Audio Routing */}
      <div className="space-y-3">
        <h4 className="text-xs font-medium">Audio Routing</h4>
        
        <div className="space-y-2">
          <Label className="text-xs">Input Mode</Label>
          <Select
            value={track.audioRouting.mode}
            onValueChange={(mode: 'global' | 'override') => {
              updateTrackRouting(track.id, { ...track.audioRouting, mode });
            }}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">Use Global</SelectItem>
              <SelectItem value="override">Override</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {track.audioRouting.mode === 'override' && (
          <>
            <div className="space-y-2">
              <Label className="text-xs">Input Device</Label>
              <Select
                value={track.audioRouting.inputDeviceId || ''}
                onValueChange={(deviceId) => {
                  updateTrackRouting(track.id, {
                    ...track.audioRouting,
                    inputDeviceId: deviceId || undefined,
                  });
                }}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select input" />
                </SelectTrigger>
                <SelectContent>
                  {inputDevices.map(device => (
                    <SelectItem key={device.deviceId} value={device.deviceId}>
                      {device.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Output Device</Label>
              {supportsOutputSelection ? (
                <Select
                  value={track.audioRouting.outputDeviceId || ''}
                  onValueChange={(deviceId) => {
                    updateTrackRouting(track.id, {
                      ...track.audioRouting,
                      outputDeviceId: deviceId || undefined,
                    });
                  }}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select output" />
                  </SelectTrigger>
                  <SelectContent>
                    {outputDevices.map(device => (
                      <SelectItem key={device.deviceId} value={device.deviceId}>
                        {device.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="text-xs text-muted-foreground p-2 border border-dashed border-border rounded">
                  Per-track output routing is not supported in this browser. Audio will use the system default output.
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* MIDI Routing */}
      {isMidiTrack && (
        <>
          <Separator />
          
          <div className="space-y-3">
            <h4 className="text-xs font-medium">MIDI Routing</h4>
            
            {!midiSupported ? (
              <div className="text-xs text-muted-foreground p-2 border border-dashed border-border rounded">
                Web MIDI is not supported in this browser. Try Chrome, Edge, or Opera.
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label className="text-xs">MIDI Input Mode</Label>
                  <Select
                    value={track.midiRouting.mode}
                    onValueChange={(mode: 'global' | 'override') => {
                      updateTrackRouting(track.id, undefined, { ...track.midiRouting, mode });
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="global">Use Global</SelectItem>
                      <SelectItem value="override">Override</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {track.midiRouting.mode === 'override' && (
                  <div className="space-y-2">
                    <Label className="text-xs">MIDI Input Device</Label>
                    <Select
                      value={track.midiRouting.inputDeviceId || ''}
                      onValueChange={(deviceId) => {
                        updateTrackRouting(track.id, undefined, {
                          ...track.midiRouting,
                          inputDeviceId: deviceId || undefined,
                        });
                      }}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Select MIDI input" />
                      </SelectTrigger>
                      <SelectContent>
                        {midiDevices.map(device => (
                          <SelectItem key={device.id} value={device.id}>
                            {device.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

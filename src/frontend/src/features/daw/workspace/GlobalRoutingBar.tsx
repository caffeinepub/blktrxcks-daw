import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAudioRouting } from '../session/AudioRoutingContext';
import { useMidiRouting } from '../session/MidiRoutingContext';

export default function GlobalRoutingBar() {
  const {
    globalInputDeviceId,
    globalOutputDeviceId,
    setGlobalInputDevice,
    setGlobalOutputDevice,
    inputDevices,
    outputDevices,
    supportsOutputSelection,
    isLoading: audioLoading,
  } = useAudioRouting();
  
  const {
    globalMidiInputDeviceId,
    setGlobalMidiInputDevice,
    midiDevices,
    isSupported: midiSupported,
    isLoading: midiLoading,
  } = useMidiRouting();

  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-card/30 border-b border-border">
      <span className="text-xs font-medium text-muted-foreground">Global I/O:</span>
      
      {/* Audio Input */}
      <div className="flex items-center gap-2">
        <Label className="text-xs whitespace-nowrap">Audio In:</Label>
        <Select
          value={globalInputDeviceId || ''}
          onValueChange={setGlobalInputDevice}
          disabled={audioLoading}
        >
          <SelectTrigger className="h-7 w-40 text-xs">
            <SelectValue placeholder="Default" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Default</SelectItem>
            {inputDevices.map(device => (
              <SelectItem key={device.deviceId} value={device.deviceId}>
                {device.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Audio Output */}
      <div className="flex items-center gap-2">
        <Label className="text-xs whitespace-nowrap">Audio Out:</Label>
        {supportsOutputSelection ? (
          <Select
            value={globalOutputDeviceId || ''}
            onValueChange={setGlobalOutputDevice}
            disabled={audioLoading}
          >
            <SelectTrigger className="h-7 w-40 text-xs">
              <SelectValue placeholder="Default" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Default</SelectItem>
              {outputDevices.map(device => (
                <SelectItem key={device.deviceId} value={device.deviceId}>
                  {device.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div className="text-xs text-muted-foreground italic">System default</div>
        )}
      </div>

      {/* MIDI Input */}
      {midiSupported && (
        <div className="flex items-center gap-2">
          <Label className="text-xs whitespace-nowrap">MIDI In:</Label>
          <Select
            value={globalMidiInputDeviceId || ''}
            onValueChange={setGlobalMidiInputDevice}
            disabled={midiLoading}
          >
            <SelectTrigger className="h-7 w-40 text-xs">
              <SelectValue placeholder="None" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">None</SelectItem>
              {midiDevices.map(device => (
                <SelectItem key={device.id} value={device.id}>
                  {device.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

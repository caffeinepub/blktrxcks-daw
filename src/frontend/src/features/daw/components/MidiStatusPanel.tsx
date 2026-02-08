import { useMidiDevices } from '../midi/useMidiDevices';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, AlertCircle, Music } from 'lucide-react';

export default function MidiStatusPanel() {
  const { devices, isSupported, isLoading, error, refresh } = useMidiDevices();

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm">MIDI Devices</CardTitle>
            <CardDescription className="text-xs">Connected MIDI input devices</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={isLoading || !isSupported}
            data-control-id="midi-refresh"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {!isSupported && error && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">{error}</AlertDescription>
          </Alert>
        )}

        {isSupported && devices.length === 0 && !isLoading && (
          <div className="text-center py-4 text-xs text-muted-foreground">
            <Music className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No MIDI devices detected</p>
            <p className="mt-1">Connect a MIDI controller and click refresh</p>
          </div>
        )}

        {isSupported && devices.length > 0 && (
          <div className="space-y-2">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex items-center justify-between p-2 border border-border rounded-md"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{device.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{device.manufacturer}</p>
                </div>
                <Badge variant={device.state === 'connected' ? 'default' : 'secondary'} className="text-xs">
                  {device.state}
                </Badge>
              </div>
            ))}
          </div>
        )}

        {isLoading && (
          <div className="text-center py-4 text-xs text-muted-foreground">
            <RefreshCw className="w-6 h-6 mx-auto mb-2 animate-spin" />
            <p>Detecting MIDI devices...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

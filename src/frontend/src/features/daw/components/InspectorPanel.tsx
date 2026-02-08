import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

export default function InspectorPanel() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Inspector</CardTitle>
        <CardDescription className="text-xs">Track details and properties</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto space-y-4">
        {/* Track Info */}
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="track-name" className="text-xs">Track Name</Label>
            <Input
              id="track-name"
              placeholder="Track 1"
              className="h-8 text-xs"
              data-control-id="inspector-track-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="track-type" className="text-xs">Track Type</Label>
            <Select defaultValue="audio">
              <SelectTrigger id="track-type" className="h-8 text-xs" data-control-id="inspector-track-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="audio">Audio</SelectItem>
                <SelectItem value="midi">MIDI</SelectItem>
                <SelectItem value="instrument">Instrument</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        {/* Input/Output */}
        <div className="space-y-3">
          <h4 className="text-xs font-medium">Input / Output</h4>
          
          <div className="space-y-2">
            <Label htmlFor="input-source" className="text-xs">Input Source</Label>
            <Select defaultValue="none">
              <SelectTrigger id="input-source" className="h-8 text-xs" data-control-id="inspector-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Input</SelectItem>
                <SelectItem value="mic">Microphone</SelectItem>
                <SelectItem value="line">Line In</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="output-dest" className="text-xs">Output Destination</Label>
            <Select defaultValue="master">
              <SelectTrigger id="output-dest" className="h-8 text-xs" data-control-id="inspector-output">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="master">Master</SelectItem>
                <SelectItem value="bus1">Bus 1</SelectItem>
                <SelectItem value="bus2">Bus 2</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        {/* Effects Placeholder */}
        <div className="space-y-3">
          <h4 className="text-xs font-medium">Effects</h4>
          <div className="text-xs text-muted-foreground text-center py-4 border border-dashed border-border rounded">
            No effects loaded
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

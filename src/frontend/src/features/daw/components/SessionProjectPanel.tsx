import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileAudio, Bookmark } from 'lucide-react';

export default function SessionProjectPanel() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Session / Project</CardTitle>
        <CardDescription className="text-xs">Project information and files</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full pr-4">
          <div className="space-y-4">
            {/* Project Info */}
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="project-name" className="text-xs">Project Name</Label>
                <Input
                  id="project-name"
                  placeholder="Untitled Project"
                  className="h-8 text-xs"
                  data-control-id="session-project-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-notes" className="text-xs">Notes</Label>
                <Textarea
                  id="project-notes"
                  placeholder="Add project notes..."
                  className="text-xs min-h-[80px]"
                  data-control-id="session-project-notes"
                />
              </div>
            </div>

            <Separator />

            {/* Files Placeholder */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium flex items-center gap-2">
                <FileAudio className="w-3 h-3" />
                Project Files
              </h4>
              <div className="text-xs text-muted-foreground text-center py-6 border border-dashed border-border rounded">
                No files in project
              </div>
            </div>

            <Separator />

            {/* Markers Placeholder */}
            <div className="space-y-2">
              <h4 className="text-xs font-medium flex items-center gap-2">
                <Bookmark className="w-3 h-3" />
                Markers
              </h4>
              <div className="text-xs text-muted-foreground text-center py-6 border border-dashed border-border rounded">
                No markers added
              </div>
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

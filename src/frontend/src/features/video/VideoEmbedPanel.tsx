import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

export default function VideoEmbedPanel() {
  const [videoUrl, setVideoUrl] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');

  const handleLoadVideo = () => {
    if (!videoUrl.trim()) return;

    // Convert YouTube URLs to embed format
    let url = videoUrl.trim();
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      url = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      url = `https://www.youtube.com/embed/${videoId}`;
    }

    setEmbedUrl(url);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-sm">Video Embed</CardTitle>
        <CardDescription className="text-xs">
          Embed tutorial videos or reference material while you work
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <div className="space-y-2">
          <Label htmlFor="video-url">Video URL</Label>
          <div className="flex gap-2">
            <Input
              id="video-url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Paste YouTube or video URL..."
              onKeyDown={(e) => e.key === 'Enter' && handleLoadVideo()}
            />
            <Button onClick={handleLoadVideo}>Load</Button>
          </div>
        </div>

        {embedUrl ? (
          <div className="flex-1 rounded-lg overflow-hidden bg-black">
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex-1 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No video loaded</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Play, Pause, Square, Circle, SkipBack, SkipForward, User } from 'lucide-react';
import { toast } from 'sonner';
import VideoEmbedPanel from '../video/VideoEmbedPanel';
import AccountPanel from '../account/AccountPanel';
import WorkspaceLayout from './workspace/WorkspaceLayout';
import GlobalRoutingBar from './workspace/GlobalRoutingBar';
import { useTransport } from './transport/useTransport';
import { useDawUI } from './DawUIContext';
import { commandRouter } from '../dawpal/commandRouter';
import { DawSessionProvider } from './session/DawSessionContext';
import { AudioRoutingProvider } from './session/AudioRoutingContext';
import { MidiRoutingProvider } from './session/MidiRoutingContext';
import { useMidiPlayback } from './midi/useMidiPlayback';
import { useMidiRecording } from './midi/useMidiRecording';

function DawShellContent() {
  const {
    isPlaying,
    isRecording,
    tempo,
    metronomeEnabled,
    play,
    stop,
    startRecord,
    stopRecord,
    setTempo,
    toggleMetronome,
  } = useTransport();

  const { currentView, setView, openAccount } = useDawUI();

  // Initialize MIDI playback and recording
  useMidiPlayback();
  useMidiRecording();

  // Register command handlers
  useEffect(() => {
    commandRouter.register('transport-play', () => {
      if (!isPlaying) play();
    });

    commandRouter.register('transport-stop', () => {
      stop();
    });

    commandRouter.register('transport-record', () => {
      if (isRecording) {
        stopRecord();
      } else {
        startRecord();
      }
    });

    commandRouter.register('transport-metronome', () => {
      toggleMetronome();
    });

    commandRouter.register('transport-tempo', (bpm: number) => {
      if (bpm) {
        setTempo(bpm);
      }
    });

    commandRouter.register('open-account', () => {
      openAccount();
    });

    return () => {
      commandRouter.clear();
    };
  }, [isPlaying, isRecording, play, stop, startRecord, stopRecord, toggleMetronome, setTempo, openAccount]);

  const handlePlayPause = () => {
    if (isPlaying) {
      stop();
    } else {
      play();
    }
  };

  const handleRecordToggle = () => {
    if (isRecording) {
      stopRecord();
    } else {
      startRecord();
    }
  };

  return (
    <div className="h-full flex flex-col bg-background/50">
      {/* DAW Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">BLKTRXCKS DAW</h2>
            <p className="text-xs text-muted-foreground">AI-Native Music Production Platform</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={openAccount}
              data-control-id="account-nav"
            >
              <User className="w-4 h-4 mr-1" />
              Account
            </Button>
            <Button variant="outline" size="sm">
              New Project
            </Button>
            <Button variant="outline" size="sm">
              Save
            </Button>
            <Button variant="outline" size="sm">
              Export
            </Button>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="px-4 pb-3">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center justify-center gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" data-control-id="transport-skip-back">
                    <SkipBack className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant={isPlaying ? 'secondary' : 'default'} 
                    size="icon"
                    className="h-8 w-8"
                    onClick={handlePlayPause}
                    data-control-id="transport-play"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon"
                    className="h-8 w-8"
                    onClick={stop}
                    data-control-id="transport-stop"
                  >
                    <Square className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant={isRecording ? 'destructive' : 'outline'} 
                    size="icon"
                    className="h-8 w-8"
                    onClick={handleRecordToggle}
                    data-control-id="transport-record"
                  >
                    <Circle className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
                  </Button>
                  <Button variant="outline" size="icon" className="h-8 w-8" data-control-id="transport-skip-forward">
                    <SkipForward className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="metronome"
                      checked={metronomeEnabled}
                      onCheckedChange={toggleMetronome}
                      data-control-id="transport-metronome-toggle"
                    />
                    <Label htmlFor="metronome" className="text-xs cursor-pointer">
                      Metronome
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="tempo" className="text-xs">
                      BPM:
                    </Label>
                    <Input
                      id="tempo"
                      type="number"
                      min="20"
                      max="300"
                      value={tempo}
                      onChange={(e) => setTempo(Number(e.target.value))}
                      className="w-16 h-7 text-xs"
                      data-control-id="transport-tempo"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Global Routing Bar */}
        <GlobalRoutingBar />
      </div>

      {/* Main DAW Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Tabs value={currentView} onValueChange={(v) => setView(v as any)} className="flex-1 flex flex-col">
          <TabsList className="mx-4 mt-4 w-fit">
            <TabsTrigger value="workspace">Workspace</TabsTrigger>
            <TabsTrigger value="video">Video</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>

          <TabsContent value="workspace" className="flex-1 mt-4 overflow-hidden">
            <WorkspaceLayout />
          </TabsContent>

          <TabsContent value="video" className="flex-1 mt-0 p-4 overflow-hidden">
            <VideoEmbedPanel />
          </TabsContent>

          <TabsContent value="account" className="flex-1 mt-0 overflow-hidden">
            <AccountPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function DawShell() {
  return (
    <DawSessionProvider>
      <AudioRoutingProvider>
        <MidiRoutingProvider>
          <DawShellContent />
        </MidiRoutingProvider>
      </AudioRoutingProvider>
    </DawSessionProvider>
  );
}

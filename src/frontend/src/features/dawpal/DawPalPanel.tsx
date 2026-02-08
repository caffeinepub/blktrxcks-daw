import { useState, useRef, useEffect } from 'react';
import { useDawPal } from './useDawPal';
import { useSpeechRecognition } from './useSpeechRecognition';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Mic, MicOff, Send, Settings } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { useHasFullMuteAccess } from '../../hooks/useQueries';
import MembershipPanel from '../membership/MembershipPanel';
import StripeCheckoutSettingsPanel from '../membership/StripeCheckoutSettingsPanel';
import MembershipStatusPanel from '../membership/MembershipStatusPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function DawPalPanel() {
  const {
    mode,
    state,
    messages,
    voiceSettings,
    fullMute,
    handleWakeDetected,
    processCommand,
    toggleVoiceListening,
    changeMode,
    updateVoiceSettings,
    toggleFullMute,
  } = useDawPal();

  const [inputText, setInputText] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: hasFullMuteAccess } = useHasFullMuteAccess();

  // Speech recognition
  const { isListening, awaitingCommand } = useSpeechRecognition({
    onWakeDetected: handleWakeDetected,
    onCommandReceived: processCommand,
    enabled: voiceEnabled && state !== 'deactivated',
  });

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (inputText.trim()) {
      processCommand(inputText);
      setInputText('');
    }
  };

  const handleToggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    toggleVoiceListening();
  };

  const getStateDisplay = () => {
    if (state === 'deactivated') return 'Deactivated';
    if (awaitingCommand) return 'Awaiting Command';
    if (isListening) return 'Listening for Wake Word';
    if (state === 'speaking') return 'Speaking';
    return 'Idle';
  };

  const getStateBadgeVariant = () => {
    if (state === 'deactivated') return 'secondary';
    if (awaitingCommand) return 'default';
    return 'outline';
  };

  return (
    <div className="h-full flex flex-col bg-background/50">
      {/* Daw Pal Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src={voiceSettings.voiceGender === 'female' 
                ? '/assets/generated/daw-pal-avatar-female.dim_512x512.png'
                : '/assets/generated/daw-pal-avatar-male.dim_512x512.png'
              }
              alt="Daw Pal"
              className="w-10 h-10 rounded-full border-2 border-primary"
            />
            <div>
              <h2 className="text-lg font-bold">Daw Pal</h2>
              <div className="flex items-center gap-2">
                <Badge variant={mode === 'standard' ? 'default' : 'destructive'} className="text-xs">
                  {mode === 'standard' ? 'Standard' : 'X Mode'}
                </Badge>
                <Badge variant={getStateBadgeVariant()} className="text-xs">
                  {getStateDisplay()}
                </Badge>
              </div>
            </div>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Settings className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-md overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Daw Pal Settings</SheetTitle>
              </SheetHeader>
              <Tabs defaultValue="voice" className="mt-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="voice">Voice</TabsTrigger>
                  <TabsTrigger value="membership">Membership</TabsTrigger>
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="voice" className="space-y-4 mt-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Voice Gender</Label>
                      <Select
                        value={voiceSettings.voiceGender}
                        onValueChange={(value: 'male' | 'female') =>
                          updateVoiceSettings({ voiceGender: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Mode</Label>
                      <Select
                        value={mode}
                        onValueChange={(value: 'standard' | 'x') => changeMode(value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard Mode</SelectItem>
                          <SelectItem value="x">X Mode (Advanced)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Full Mute</Label>
                        <p className="text-xs text-muted-foreground">
                          {hasFullMuteAccess
                            ? 'Silence Daw Pal responses'
                            : 'Requires paid membership'}
                        </p>
                      </div>
                      <Switch
                        checked={fullMute}
                        onCheckedChange={toggleFullMute}
                        disabled={!hasFullMuteAccess}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="membership" className="mt-4">
                  <div className="space-y-4">
                    <MembershipStatusPanel />
                    <MembershipPanel />
                  </div>
                </TabsContent>

                <TabsContent value="settings" className="mt-4">
                  <StripeCheckoutSettingsPanel />
                </TabsContent>
              </Tabs>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <ScrollArea className="flex-1 p-4">
          <div ref={scrollRef} className="space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-border bg-card/50 backdrop-blur-sm p-4">
          <div className="flex items-center gap-2">
            <Button
              variant={voiceEnabled ? 'default' : 'outline'}
              size="icon"
              onClick={handleToggleVoice}
              disabled={state === 'deactivated'}
            >
              {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </Button>
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={
                state === 'deactivated'
                  ? 'Say "Hey Daw Pal" to activate...'
                  : 'Type a command or use voice...'
              }
              disabled={state === 'deactivated'}
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputText.trim() || state === 'deactivated'}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            {voiceEnabled && state !== 'deactivated'
              ? awaitingCommand
                ? 'Listening for your command...'
                : 'Say "Hey Daw Pal" to activate'
              : 'Enable microphone for voice commands'}
          </p>
        </div>
      </div>
    </div>
  );
}

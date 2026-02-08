import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PianoRollPanel from './PianoRollPanel';
import MixerPanel from './MixerPanel';
import EditorsPanel from './EditorsPanel';

export default function BottomEditorPanel() {
  const [activeTab, setActiveTab] = useState('piano-roll');

  return (
    <div className="h-full flex flex-col bg-card/30">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="mx-2 mt-2 w-fit">
          <TabsTrigger value="piano-roll" className="text-xs">Piano Roll</TabsTrigger>
          <TabsTrigger value="mixer" className="text-xs">Mixer</TabsTrigger>
          <TabsTrigger value="editors" className="text-xs">Editors</TabsTrigger>
        </TabsList>

        <TabsContent value="piano-roll" className="flex-1 mt-0 overflow-hidden">
          <PianoRollPanel />
        </TabsContent>

        <TabsContent value="mixer" className="flex-1 mt-0 overflow-hidden">
          <MixerPanel />
        </TabsContent>

        <TabsContent value="editors" className="flex-1 mt-0 overflow-hidden">
          <EditorsPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}

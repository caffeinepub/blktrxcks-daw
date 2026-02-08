import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../../hooks/useQueries';
import MembershipStatusPanel from '../membership/MembershipStatusPanel';
import MembershipPanel from '../membership/MembershipPanel';
import SavedProjectsPanel from './SavedProjectsPanel';
import { Loader2 } from 'lucide-react';

export default function AccountPanel() {
  const { data: userProfile, isLoading } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();

  const [name, setName] = useState(userProfile?.name || '');
  const [avatar, setAvatar] = useState(userProfile?.avatar || '');
  const [bio, setBio] = useState(userProfile?.bio || '');
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>(
    userProfile?.voiceSettings === 'female' ? 'female' : 'male'
  );

  // Update local state when profile loads
  useState(() => {
    if (userProfile) {
      setName(userProfile.name);
      setAvatar(userProfile.avatar);
      setBio(userProfile.bio);
      setVoiceGender(userProfile.voiceSettings === 'female' ? 'female' : 'male');
    }
  });

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }

    if (!userProfile) {
      toast.error('Profile not loaded');
      return;
    }

    try {
      await saveProfile.mutateAsync({
        name: name.trim(),
        selectedTier: userProfile.selectedTier,
        avatar: avatar.trim(),
        bio: bio.trim(),
        voiceSettings: voiceGender,
        savedProjects: userProfile.savedProjects,
      });
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Failed to load profile</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div>
          <h2 className="text-2xl font-bold">Account Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your profile and preferences
          </p>
        </div>

        <Separator />

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="avatar">Avatar URL</Label>
              <Input
                id="avatar"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
              />
              <p className="text-xs text-muted-foreground">
                Enter a URL to your avatar image
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="voice-gender">Preferred Voice Gender</Label>
              <Select value={voiceGender} onValueChange={(v: 'male' | 'female') => setVoiceGender(v)}>
                <SelectTrigger id="voice-gender">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleSave}
              disabled={saveProfile.isPending}
            >
              {saveProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Membership */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Membership</h3>
          <MembershipStatusPanel />
          <MembershipPanel />
        </div>

        <Separator />

        {/* Saved Projects */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Saved Projects</h3>
          <SavedProjectsPanel projects={userProfile.savedProjects} />
        </div>
      </div>
    </ScrollArea>
  );
}

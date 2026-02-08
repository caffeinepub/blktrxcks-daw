import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, Music, Zap, Sparkles, Check } from 'lucide-react';
import LoginButton from '@/components/LoginButton';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <img 
              src="/assets/generated/blktrxcks-daw-logo.dim_1024x256.png" 
              alt="BLKTRXCKS DAW" 
              className="h-16 md:h-24 w-auto mx-auto"
            />
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              AI-Native Music Production
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Meet <span className="text-primary font-semibold">Daw Pal</span>, your AI assistant inside BLKTRXCKS DAW. 
              Create, mix, and master music with voice commands and intelligent automation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <LoginButton />
            <Button variant="outline" size="lg" asChild>
              <a href="#features">Learn More</a>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8">
            <div className="flex flex-col items-center gap-2 p-4">
              <Mic className="w-8 h-8 text-primary" />
              <p className="text-sm font-medium">Voice Control</p>
            </div>
            <div className="flex flex-col items-center gap-2 p-4">
              <Music className="w-8 h-8 text-primary" />
              <p className="text-sm font-medium">Professional DAW</p>
            </div>
            <div className="flex flex-col items-center gap-2 p-4">
              <Zap className="w-8 h-8 text-primary" />
              <p className="text-sm font-medium">Real-time Processing</p>
            </div>
            <div className="flex flex-col items-center gap-2 p-4">
              <Sparkles className="w-8 h-8 text-primary" />
              <p className="text-sm font-medium">AI-Powered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-4 py-16 bg-card/30 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">
              Powered by Daw Pal AI Assistant
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Daw Pal is your intelligent music production companion, built directly into BLKTRXCKS DAW. 
              Control your entire workflow with natural voice commands or text input.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Mic className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Voice-First Workflow</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Say "Hey Daw Pal" to activate your AI assistant. Control playback, recording, 
                  mixing, and more without touching your keyboard or mouse.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Music className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Professional Tools</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Full-featured DAW with multi-track recording, mixing console, effects processing, 
                  and video integration for complete music production.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Intelligent Assistance</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Daw Pal understands context and provides smart suggestions. Get help with 
                  production techniques, troubleshooting, and creative decisions.
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Hands-Free Production</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Keep your hands on your instrument while Daw Pal handles recording, 
                  playback, and session management through voice commands.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Membership Tiers Preview */}
      <section className="px-4 py-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">
              Choose Your Tier
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start free and upgrade when you're ready for advanced features
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Free</CardTitle>
                <CardDescription className="text-2xl font-bold">$0<span className="text-sm font-normal">/month</span></CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Basic DAW controls</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Voice commands</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Standard support</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-primary">
              <CardHeader>
                <CardTitle>K-Silver</CardTitle>
                <CardDescription className="text-2xl font-bold">$4.99<span className="text-sm font-normal">/month</span></CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>All Free features</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Full mute capability</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Priority support</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>K-Gold</CardTitle>
                <CardDescription className="text-2xl font-bold">$9.99<span className="text-sm font-normal">/month</span></CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>All Silver features</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Enhanced controls</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Advanced commands</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>K-Diamond</CardTitle>
                <CardDescription className="text-2xl font-bold">$15.99<span className="text-sm font-normal">/month</span></CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>All Gold features</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Exclusive content</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>Premium support</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <LoginButton />
            <p className="text-sm text-muted-foreground mt-4">
              Sign in to get started with your free tier
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

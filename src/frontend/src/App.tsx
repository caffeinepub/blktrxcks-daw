import { useEffect, useState } from 'react';
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import DawShell from './features/daw/DawShell';
import DawPalPanel from './features/dawpal/DawPalPanel';
import LandingPage from './features/marketing/LandingPage';
import { useOneTimeGreeting } from './features/dawpal/useOneTimeGreeting';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { TransportProvider } from './features/daw/transport/TransportContext';
import { DawUIProvider } from './features/daw/DawUIContext';
import LoginButton from './components/LoginButton';
import ProfileSetupModal from './components/ProfileSetupModal';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';

const queryClient = new QueryClient();

function AppContent() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Trigger one-time greeting
  useOneTimeGreeting();

  // Determine if we should show profile setup
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Show landing page for unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src="/assets/generated/blktrxcks-daw-logo.dim_1024x256.png" 
                alt="BLKTRXCKS DAW" 
                className="h-8 w-auto"
              />
              <div className="hidden md:block text-xs text-muted-foreground">
                AI-Native Music Production Platform
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LoginButton />
            </div>
          </div>
        </header>

        {/* Landing Page */}
        <main className="flex-1">
          <LandingPage />
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-card/30 backdrop-blur-sm py-4">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            © 2026. Built with{' '}
            <span className="text-red-500 inline-block animate-pulse">♥</span>{' '}
            using{' '}
            <a 
              href="https://caffeine.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors underline"
            >
              caffeine.ai
            </a>
          </div>
        </footer>

        <Toaster />
      </div>
    );
  }

  // Show authenticated DAW workspace
  return (
    <TransportProvider>
      <DawUIProvider>
        <div className="min-h-screen bg-background text-foreground flex flex-col">
          {/* Header */}
          <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img 
                  src="/assets/generated/blktrxcks-daw-logo.dim_1024x256.png" 
                  alt="BLKTRXCKS DAW" 
                  className="h-8 w-auto"
                />
                <div className="hidden md:block text-xs text-muted-foreground">
                  AI-Native Music Production Platform
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="md:hidden p-2 hover:bg-accent rounded-md"
                  aria-label="Toggle menu"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <LoginButton />
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 flex flex-col overflow-hidden">
            <ResizablePanelGroup direction="horizontal" className="flex-1">
              {/* DAW Shell */}
              <ResizablePanel defaultSize={70} minSize={30}>
                <DawShell />
              </ResizablePanel>

              <ResizableHandle withHandle />

              {/* Daw Pal Panel */}
              <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
                <DawPalPanel />
              </ResizablePanel>
            </ResizablePanelGroup>
          </main>

          {/* Footer */}
          <footer className="border-t border-border bg-card/30 backdrop-blur-sm py-4">
            <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
              © 2026. Built with{' '}
              <span className="text-red-500 inline-block animate-pulse">♥</span>{' '}
              using{' '}
              <a 
                href="https://caffeine.ai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors underline"
              >
                caffeine.ai
              </a>
            </div>
          </footer>

          {/* Profile Setup Modal */}
          {showProfileSetup && <ProfileSetupModal />}

          {/* Toast Notifications */}
          <Toaster />
        </div>
      </DawUIProvider>
    </TransportProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <AppContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

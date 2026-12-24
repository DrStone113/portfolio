import { useCallback, useState } from 'react';
import type { Project } from './data/portfolio';
import { MotionProvider } from './lib/motion';
import { LiquidGlassFilters } from './components/LiquidGlassFilters';
import { AmbientBackground } from './components/AmbientBackground';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutManifesto } from './components/AboutManifesto';
import { SelectedWork } from './components/SelectedWork';
import { StackBento } from './components/StackBento';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { ContactFooter } from './components/ContactFooter';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setActiveProject(null);
  }, []);

  return (
    <MotionProvider isPreloaderDone={preloaderDone}>
      <LiquidGlassFilters />
      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}
      <Navbar />

      <main className="relative z-10 overflow-x-clip bg-[var(--bg)] lg:rounded-b-[36px] lg:shadow-[var(--main-lift-shadow)]">
        {/* Opaque living mesh backdrop scoped inside <main> so sticky footer never bleeds through */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden lg:rounded-b-[36px]">
          <div className="sticky top-0 h-[100svh]">
            <AmbientBackground scoped />
          </div>
        </div>

        <div className="relative z-10">
          <Hero />
          <AboutManifesto />
          <SelectedWork onSelectProject={setActiveProject} />
          <StackBento />
          <ExperienceTimeline />
          <div className="h-8 w-full" aria-hidden="true" />
        </div>
      </main>

      <ContactFooter />
      <CaseStudyDrawer project={activeProject} onClose={handleCloseDrawer} />
    </MotionProvider>
  );
}

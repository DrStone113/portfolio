import { lazy, Suspense, useCallback, useState } from 'react';
import type { Project } from './data/portfolio';
import { MotionProvider } from './lib/motion';
import { LiquidGlassFilters } from './components/LiquidGlassFilters';
import { AmbientBackground } from './components/AmbientBackground';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SelectedWork } from './components/SelectedWork';
import { StackBento } from './components/StackBento';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { ContactFooter } from './components/ContactFooter';

const CaseStudyDrawer = lazy(() =>
  import('./components/CaseStudyDrawer').then((m) => ({ default: m.CaseStudyDrawer }))
);

export default function App() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const handleCloseDrawer = useCallback(() => {
    setActiveProject(null);
  }, []);

  return (
    <MotionProvider isPreloaderDone={true}>
      <LiquidGlassFilters />
      <Navbar onSelectProject={setActiveProject} />

      <main className="relative z-10 overflow-x-clip bg-[var(--bg)] lg:rounded-b-[36px] lg:shadow-[var(--main-lift-shadow)]">
        {/* Opaque architectural studio backdrop scoped inside <main> so sticky footer never bleeds through */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden lg:rounded-b-[36px]">
          <div className="sticky top-0 h-[100svh]">
            <AmbientBackground scoped />
          </div>
        </div>

        <div className="relative z-10">
          <Hero onSelectProject={setActiveProject} />
          <SelectedWork onSelectProject={setActiveProject} />
          <StackBento onSelectProject={setActiveProject} />
          <ExperienceTimeline />
          <div className="h-8 w-full" aria-hidden="true" />
        </div>
      </main>

      <ContactFooter />
      {activeProject && (
        <Suspense fallback={null}>
          <CaseStudyDrawer project={activeProject} onClose={handleCloseDrawer} />
        </Suspense>
      )}
    </MotionProvider>
  );
}

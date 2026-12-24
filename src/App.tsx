import { useCallback, useState } from 'react';
import type { Project } from './data/portfolio';
import { MotionProvider } from './lib/motion';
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
      <div className="noise-overlay" aria-hidden="true" />
      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}
      <Navbar />

      <main className="relative z-10 bg-[#09090B]">
        <Hero />
        <AboutManifesto />
        <SelectedWork onSelectProject={setActiveProject} />
        <StackBento />
        <ExperienceTimeline />
      </main>

      <ContactFooter />
      <CaseStudyDrawer project={activeProject} onClose={handleCloseDrawer} />
    </MotionProvider>
  );
}

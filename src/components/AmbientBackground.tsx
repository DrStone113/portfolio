import { useMotion } from '../lib/motion';

export interface AmbientBackgroundProps {
  scoped?: boolean;
}

export function AmbientBackground({ scoped = false }: AmbientBackgroundProps) {
  const { theme } = useMotion();
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${scoped ? 'absolute' : 'fixed'} inset-0 z-0 overflow-hidden transition-colors duration-500`}
      style={{
        background: isLight
          ? 'linear-gradient(180deg, #F3F7FC 0%, #EBF1F8 52%, #E4ECF6 100%)'
          : 'linear-gradient(180deg, #050811 0%, #070B18 52%, #050812 100%)'
      }}
    >
      {/* Primary Ocean / Sky Orb */}
      <div
        className="ambient-orb-a absolute -top-[18%] -left-[12%] h-[68vw] max-h-[820px] w-[68vw] max-w-[820px] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(56, 152, 255, 0.30) 0%, rgba(125, 211, 252, 0.16) 44%, transparent 72%)'
            : 'radial-gradient(circle, rgba(10, 132, 255, 0.30) 0%, rgba(14, 72, 168, 0.14) 48%, transparent 74%)',
          filter: 'blur(72px)'
        }}
      />

      {/* Secondary Cyan / Glacier Orb */}
      <div
        className="ambient-orb-b absolute top-[14%] -right-[14%] h-[60vw] max-h-[760px] w-[60vw] max-w-[760px] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(14, 165, 233, 0.22) 0%, rgba(167, 243, 208, 0.16) 46%, transparent 72%)'
            : 'radial-gradient(circle, rgba(100, 210, 255, 0.20) 0%, rgba(30, 64, 124, 0.16) 46%, transparent 74%)',
          filter: 'blur(80px)'
        }}
      />

      {/* Lower Slate / Pearl Orb */}
      <div
        className="ambient-orb-c absolute bottom-[-16%] left-[20%] h-[62vw] max-h-[720px] w-[62vw] max-w-[720px] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(255, 255, 255, 0.88) 0%, rgba(147, 197, 253, 0.24) 48%, transparent 74%)'
            : 'radial-gradient(circle, rgba(56, 98, 178, 0.22) 0%, rgba(15, 23, 42, 0.18) 52%, transparent 74%)',
          filter: 'blur(86px)'
        }}
      />

      {/* Ultra-soft Pearl Highlight */}
      <div
        className="absolute top-[42%] left-[44%] h-[42vw] max-h-[520px] w-[42vw] max-w-[520px] rounded-full"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(255, 255, 255, 0.68) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(148, 197, 255, 0.08) 0%, transparent 70%)',
          filter: 'blur(70px)'
        }}
      />
    </div>
  );
}

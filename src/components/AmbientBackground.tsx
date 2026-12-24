import { useMotion } from '../lib/motion';

export interface AmbientBackgroundProps {
  scoped?: boolean;
}

/**
 * Sculpted macOS Tahoe / iOS 26 caustic aurora ribbon wallpaper.
 * Renders rich luminous sapphire, cyan, iris, and pearl crests behind the
 * navbar and hero live dock at scrollY = 0 so edge refraction reads vividly.
 */
export function AmbientBackground({ scoped = false }: AmbientBackgroundProps) {
  const { theme } = useMotion();
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${scoped ? 'absolute' : 'fixed'} inset-0 z-0 overflow-hidden transition-colors duration-500`}
      style={{
        background: isLight
          ? 'linear-gradient(155deg, #F3F8FF 0%, #E7F0FC 44%, #EDF3FA 76%, #E4EEFA 100%)'
          : 'linear-gradient(160deg, #040711 0%, #060B1A 45%, #050914 78%, #03060E 100%)'
      }}
    >
      {/* Top Sapphire Aurora Band (sweeps directly under the floating pill navbar) */}
      <div
        className="aurora-ribbon-a absolute -top-[14%] -left-[12%] h-[42vh] w-[96vw] rounded-[100%] will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(110deg, rgba(10, 132, 255, 0.34) 0%, rgba(56, 189, 248, 0.40) 42%, rgba(99, 102, 241, 0.24) 76%, rgba(255, 255, 255, 0) 100%)'
            : 'linear-gradient(110deg, rgba(10, 132, 255, 0.56) 0%, rgba(90, 200, 250, 0.42) 38%, rgba(99, 102, 241, 0.34) 74%, rgba(4, 7, 17, 0) 100%)',
          filter: 'blur(42px)'
        }}
      />

      {/* Right Glacier Cyan Caustic Ribbon (sweeps behind Hero Live Workbench Dock) */}
      <div
        className="aurora-ribbon-b absolute top-[6%] -right-[16%] h-[58vh] w-[72vw] rounded-[100%] will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.42) 0%, rgba(14, 165, 233, 0.30) 46%, rgba(129, 140, 248, 0.26) 80%, transparent 100%)'
            : 'linear-gradient(135deg, rgba(90, 200, 250, 0.48) 0%, rgba(10, 132, 255, 0.46) 44%, rgba(99, 102, 241, 0.36) 78%, transparent 100%)',
          filter: 'blur(38px)'
        }}
      />

      {/* Deep Iris & Pearl Mid-Page Swell */}
      <div
        className="aurora-ribbon-c absolute top-[34%] -left-[18%] h-[54vh] w-[88vw] rounded-[100%] will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(95deg, rgba(99, 102, 241, 0.22) 0%, rgba(56, 189, 248, 0.28) 45%, rgba(255, 255, 255, 0.85) 85%, transparent 100%)'
            : 'linear-gradient(95deg, rgba(99, 102, 241, 0.32) 0%, rgba(10, 132, 255, 0.30) 46%, rgba(90, 200, 250, 0.16) 82%, transparent 100%)',
          filter: 'blur(46px)'
        }}
      />

      {/* Diagonal Caustic Light Crest 1 (sharper optical highlight for refraction bends) */}
      <div
        className="caustic-crest-a absolute -top-[4%] left-[12%] h-[18vh] w-[78vw] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.92) 32%, rgba(125, 211, 252, 0.72) 56%, rgba(99, 102, 241, 0.38) 78%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.28) 28%, rgba(90, 200, 250, 0.56) 54%, rgba(10, 132, 255, 0.42) 76%, transparent 100%)',
          filter: 'blur(18px)'
        }}
      />

      {/* Diagonal Caustic Light Crest 2 (frames right hero dock edge & lower sections) */}
      <div
        className="caustic-crest-b absolute top-[48%] right-[-8%] h-[16vh] w-[66vw] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(90deg, transparent 0%, rgba(14, 165, 233, 0.48) 38%, rgba(255, 255, 255, 0.90) 64%, rgba(129, 140, 248, 0.30) 86%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.38) 32%, rgba(90, 200, 250, 0.48) 58%, rgba(226, 242, 255, 0.26) 80%, transparent 100%)',
          filter: 'blur(20px)'
        }}
      />

      {/* Lower Ocean Horizon Glow */}
      <div
        className="absolute -bottom-[16%] left-[14%] h-[44vh] w-[76vw] rounded-[100%]"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.30) 0%, rgba(191, 219, 254, 0.24) 48%, transparent 74%)'
            : 'radial-gradient(ellipse at center, rgba(10, 132, 255, 0.28) 0%, rgba(30, 58, 138, 0.20) 50%, transparent 74%)',
          filter: 'blur(48px)'
        }}
      />
    </div>
  );
}

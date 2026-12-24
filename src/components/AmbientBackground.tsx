import { useMotion } from '../lib/motion';

export interface AmbientBackgroundProps {
  scoped?: boolean;
}

/**
 * Colorless architectural optical studio backdrop.
 * Fine calibration grid hairlines, subtle concentric lens arcs, and soft
 * warm-ivory / cool-platinum studio softbox light bands give floating glass
 * crisp monochrome geometry to refract without blue wash.
 */
export function AmbientBackground({ scoped = false }: AmbientBackgroundProps) {
  const { theme } = useMotion();
  const isLight = theme === 'light';

  const lineColor = isLight ? 'rgba(14, 16, 21, 0.042)' : 'rgba(255, 255, 255, 0.042)';
  const arcColor = isLight ? 'rgba(14, 16, 21, 0.065)' : 'rgba(255, 255, 255, 0.065)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${scoped ? 'absolute' : 'fixed'} inset-0 z-0 overflow-hidden transition-colors duration-300`}
      style={{
        backgroundColor: isLight ? '#F3F4F7' : '#08090C'
      }}
    >
      {/* Precision Architectural Calibration Hairline Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
          backgroundSize: '88px 88px'
        }}
      />

      {/* Concentric Optical Lens Arcs */}
      <svg
        className="absolute -right-[14%] top-[10%] h-[92vh] w-[92vh] opacity-90"
        viewBox="0 0 800 800"
        fill="none"
      >
        <circle cx="400" cy="400" r="220" stroke={arcColor} strokeWidth="1" />
        <circle cx="400" cy="400" r="330" stroke={arcColor} strokeWidth="1" strokeDasharray="3 7" />
        <circle cx="400" cy="400" r="395" stroke={arcColor} strokeWidth="0.75" />
      </svg>

      {/* Angled Warm-Ivory Studio Softbox Band */}
      <div
        className="studio-band-drift absolute -top-[10%] left-[8%] h-[34vh] w-[86vw] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(95deg, transparent 0%, rgba(255, 250, 240, 0.85) 36%, rgba(255, 255, 255, 0.92) 64%, transparent 100%)'
            : 'linear-gradient(95deg, transparent 0%, rgba(255, 243, 226, 0.085) 34%, rgba(230, 238, 248, 0.075) 66%, transparent 100%)',
          filter: 'blur(48px)'
        }}
      />

      {/* Angled Cool-Platinum Studio Softbox Band */}
      <div
        className="studio-band-drift absolute bottom-[4%] -right-[8%] h-[30vh] w-[72vw] rounded-full will-change-transform"
        style={{
          background: isLight
            ? 'linear-gradient(95deg, transparent 0%, rgba(214, 224, 240, 0.52) 42%, rgba(255, 255, 255, 0.85) 72%, transparent 100%)'
            : 'linear-gradient(95deg, transparent 0%, rgba(220, 232, 248, 0.07) 40%, rgba(184, 225, 255, 0.055) 70%, transparent 100%)',
          filter: 'blur(52px)',
          animationDirection: 'reverse'
        }}
      />
    </div>
  );
}

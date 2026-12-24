import type { BackdropTone } from '../data/portfolio';
import { useMotion } from '../lib/motion';

export interface MacWindowFrameProps {
  src: string;
  alt: string;
  title: string;
  tone?: BackdropTone;
  eager?: boolean;
  isParallax?: boolean;
  className?: string;
  imgClassName?: string;
}

const DARK_TONE_BACKDROPS: Record<BackdropTone, string> = {
  ocean:
    'radial-gradient(90% 85% at 15% 15%, rgba(10, 132, 255, 0.34) 0%, rgba(30, 58, 110, 0.26) 48%, rgba(10, 18, 36, 0.72) 100%)',
  teal:
    'radial-gradient(90% 85% at 20% 10%, rgba(45, 212, 191, 0.28) 0%, rgba(14, 116, 144, 0.24) 50%, rgba(10, 22, 34, 0.62) 100%)',
  emerald:
    'radial-gradient(90% 85% at 85% 15%, rgba(16, 185, 129, 0.26) 0%, rgba(6, 95, 70, 0.22) 48%, rgba(10, 20, 28, 0.64) 100%)',
  amber:
    'radial-gradient(90% 85% at 18% 12%, rgba(251, 146, 60, 0.28) 0%, rgba(120, 53, 15, 0.20) 48%, rgba(18, 20, 30, 0.62) 100%)',
  indigo:
    'radial-gradient(90% 85% at 50% 10%, rgba(56, 189, 248, 0.28) 0%, rgba(30, 58, 138, 0.26) 50%, rgba(10, 14, 28, 0.70) 100%)',
  rose:
    'radial-gradient(90% 85% at 80% 15%, rgba(244, 114, 182, 0.22) 0%, rgba(225, 29, 72, 0.16) 48%, rgba(16, 18, 30, 0.62) 100%)',
  slate:
    'radial-gradient(90% 85% at 25% 15%, rgba(148, 163, 184, 0.28) 0%, rgba(51, 65, 85, 0.26) 50%, rgba(15, 23, 42, 0.68) 100%)',
  titanium:
    'radial-gradient(90% 85% at 50% 0%, rgba(226, 232, 240, 0.26) 0%, rgba(100, 116, 139, 0.22) 50%, rgba(15, 23, 42, 0.66) 100%)'
};

const LIGHT_TONE_BACKDROPS: Record<BackdropTone, string> = {
  ocean:
    'radial-gradient(95% 85% at 15% 10%, rgba(186, 224, 255, 0.92) 0%, rgba(219, 237, 254, 0.86) 48%, rgba(232, 241, 251, 0.92) 100%)',
  teal:
    'radial-gradient(95% 85% at 20% 10%, rgba(190, 242, 238, 0.90) 0%, rgba(217, 245, 249, 0.86) 50%, rgba(232, 243, 248, 0.92) 100%)',
  emerald:
    'radial-gradient(95% 85% at 85% 12%, rgba(198, 244, 222, 0.90) 0%, rgba(221, 245, 236, 0.86) 50%, rgba(232, 243, 241, 0.92) 100%)',
  amber:
    'radial-gradient(95% 85% at 18% 12%, rgba(254, 232, 206, 0.92) 0%, rgba(249, 239, 226, 0.86) 50%, rgba(238, 240, 244, 0.92) 100%)',
  indigo:
    'radial-gradient(95% 85% at 50% 8%, rgba(204, 226, 255, 0.92) 0%, rgba(224, 236, 253, 0.88) 52%, rgba(234, 241, 250, 0.94) 100%)',
  rose:
    'radial-gradient(95% 85% at 80% 14%, rgba(253, 224, 233, 0.90) 0%, rgba(248, 233, 239, 0.86) 50%, rgba(237, 240, 246, 0.92) 100%)',
  slate:
    'radial-gradient(95% 85% at 25% 14%, rgba(218, 227, 239, 0.92) 0%, rgba(231, 237, 245, 0.88) 50%, rgba(238, 242, 248, 0.94) 100%)',
  titanium:
    'radial-gradient(95% 85% at 50% 0%, rgba(241, 245, 249, 0.96) 0%, rgba(226, 234, 244, 0.88) 52%, rgba(235, 241, 248, 0.94) 100%)'
};

export function MacWindowFrame({
  src,
  alt,
  title,
  tone = 'titanium',
  eager = false,
  isParallax = false,
  className = '',
  imgClassName = ''
}: MacWindowFrameProps) {
  const { theme } = useMotion();
  const isLight = theme === 'light';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[20px] border px-5 py-4 transition-colors duration-300 sm:px-6 sm:py-5 ${
        isLight ? 'border-white/90' : 'border-white/[0.12]'
      } ${className}`}
      style={{ background: isLight ? LIGHT_TONE_BACKDROPS[tone] : DARK_TONE_BACKDROPS[tone] }}
    >
      {/* Soft top glass bounce */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
          isLight ? 'via-white/95' : 'via-white/35'
        } to-transparent`}
      />

      <div
        data-parallax-window={isParallax ? 'true' : undefined}
        className={`flex w-full max-w-[97%] flex-col overflow-hidden rounded-[14px] border bg-white will-change-transform ${
          isLight
            ? 'border-slate-900/[0.08] shadow-[0_14px_34px_-12px_rgba(15,23,42,0.18)]'
            : 'border-white/[0.22] shadow-[0_18px_44px_-10px_rgba(0,0,0,0.38)]'
        }`}
      >
        {/* Translucent macOS Tahoe Titlebar */}
        <div className="relative flex h-7 shrink-0 items-center bg-[#F1F5F9]/92 px-3 backdrop-blur-md border-b border-slate-900/[0.08]">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
          </div>
          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 truncate max-w-[60%] text-[11px] font-medium tracking-[-0.01em] text-slate-600">
            {title}
          </span>
        </div>

        {/* Uncropped real screenshot viewport */}
        <div className="relative flex w-full items-center justify-center bg-white">
          <img
            src={src}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className={`block h-auto max-h-full w-full object-contain ${imgClassName}`}
          />
        </div>
      </div>
    </div>
  );
}

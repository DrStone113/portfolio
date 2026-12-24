import type { BackdropTone } from '../data/portfolio';
import { useMotion } from '../lib/motion';

export interface MacWindowFrameProps {
  src: string;
  alt: string;
  title: string;
  tone?: BackdropTone;
  eager?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
  width?: number;
  height?: number;
  isParallax?: boolean;
  className?: string;
  imgClassName?: string;
}

const DARK_STAGE_BACKDROPS: Record<BackdropTone, string> = {
  ocean: 'linear-gradient(155deg, #12151C 0%, #0D1017 100%)',
  teal: 'linear-gradient(155deg, #111618 0%, #0C1013 100%)',
  emerald: 'linear-gradient(155deg, #111715 0%, #0C100F 100%)',
  amber: 'linear-gradient(155deg, #171411 0%, #100E0C 100%)',
  indigo: 'linear-gradient(155deg, #12141C 0%, #0C0E15 100%)',
  rose: 'linear-gradient(155deg, #171215 0%, #100C0E 100%)',
  slate: 'linear-gradient(155deg, #13151B 0%, #0E1015 100%)',
  titanium: 'linear-gradient(155deg, #15171E 0%, #0E1015 100%)'
};

const LIGHT_STAGE_BACKDROPS: Record<BackdropTone, string> = {
  ocean: 'linear-gradient(155deg, #EAEEF4 0%, #E1E6EE 100%)',
  teal: 'linear-gradient(155deg, #E8F0F0 0%, #DFE8E9 100%)',
  emerald: 'linear-gradient(155deg, #E8F0EC 0%, #DFE8E4 100%)',
  amber: 'linear-gradient(155deg, #F1ECE6 0%, #E8E2DC 100%)',
  indigo: 'linear-gradient(155deg, #EBEDF4 0%, #E1E5EE 100%)',
  rose: 'linear-gradient(155deg, #F1EBEE 0%, #E9E2E6 100%)',
  slate: 'linear-gradient(155deg, #EBEEF3 0%, #E2E6ED 100%)',
  titanium: 'linear-gradient(155deg, #EEF0F4 0%, #E4E7ED 100%)'
};

export function MacWindowFrame({
  src,
  alt,
  title,
  tone = 'titanium',
  eager = false,
  fetchPriority,
  width,
  height,
  isParallax = false,
  className = '',
  imgClassName = ''
}: MacWindowFrameProps) {
  const { theme } = useMotion();
  const isLight = theme === 'light';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-[16px] border p-2.5 transition-colors duration-300 sm:p-3.5 ${
        isLight ? 'border-black/[0.07]' : 'border-white/[0.10]'
      } ${className}`}
      style={{ background: isLight ? LIGHT_STAGE_BACKDROPS[tone] : DARK_STAGE_BACKDROPS[tone] }}
    >
      {/* Top physical edge highlight */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
          isLight ? 'via-white/95' : 'via-white/30'
        } to-transparent`}
      />

      <div
        data-parallax-window={isParallax ? 'true' : undefined}
        className={`relative flex w-full max-w-[98%] flex-col overflow-hidden rounded-[11px] border will-change-transform ${
          isLight
            ? 'border-black/[0.09] bg-white shadow-[0_14px_34px_-14px_rgba(14,16,21,0.20)]'
            : 'border-white/[0.16] bg-[#101218] shadow-[0_18px_46px_-14px_rgba(0,0,0,0.62)]'
        }`}
      >
        {/* Adaptive macOS Display Titlebar */}
        <div
          className={`relative flex h-7 shrink-0 items-center border-b px-3 ${
            isLight
              ? 'border-black/[0.07] bg-[#F2F3F6] text-[#454B57]'
              : 'border-white/[0.08] bg-[#15171E] text-[#B0B6C3]'
          }`}
        >
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.16)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.16)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.16)]" />
          </div>
          <span className="pointer-events-none absolute left-1/2 max-w-[60%] -translate-x-1/2 truncate text-[11px] font-medium tracking-[-0.01em]">
            {title}
          </span>
        </div>

        {/* Display Screenshot Surface + Physical Screen Glass Glaze */}
        <div className={`relative flex w-full items-center justify-center overflow-hidden ${isLight ? 'bg-white' : 'bg-[#0E1015]'}`}>
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={fetchPriority}
            decoding="async"
            className={`block h-auto max-h-full w-full ${
              isLight ? 'object-contain' : 'object-contain brightness-[0.96] contrast-[1.02]'
            } ${imgClassName}`}
          />
          {/* Subtle diagonal softbox screen glass glaze */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: isLight
                ? 'linear-gradient(128deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 36%, transparent 56%)'
                : 'linear-gradient(128deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.02) 34%, transparent 54%)'
            }}
          />
          {/* Inner 1px glass lip */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${
              isLight
                ? 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)]'
                : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

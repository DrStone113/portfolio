import { useEffect, useRef, useState } from 'react';
import { useMotion } from '../lib/motion';

export interface OpticalGlassSceneProps {
  focalIndex?: number;
}

const VERT_SRC = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;
uniform float uTheme; // 0.0 = Obsidian Dark, 1.0 = Quartz Light
uniform float uFocal; // Interpolated active Hero system index (0..4)

// Smooth studio calibration backdrop with crisp architectural hairlines,
// concentric optical rings, and warm champagne / platinum / prism-sky softbox bands.
vec3 sampleBackdrop(vec2 uv) {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float focalAngle = uFocal * 0.24;

  vec3 darkBase = vec3(0.031, 0.035, 0.047);
  vec3 lightBase = vec3(0.953, 0.957, 0.969);
  vec3 col = mix(darkBase, lightBase, uTheme);

  // Architectural optical grid hairlines (bend visibly through glass)
  vec2 grid = abs(fract(p * 7.5 - 0.5) - 0.5) / fwidth(p * 7.5);
  float line = 1.0 - min(min(grid.x, grid.y), 1.0);
  float darkGrid = line * 0.068;
  float lightGrid = line * 0.078;
  col = mix(col + vec3(darkGrid), col - vec3(lightGrid * 0.85), uTheme);

  // Two concentric optical calibration rings behind the glass sculpture
  vec2 ringCenter = vec2(aspect * 0.14 + sin(focalAngle) * 0.04, 0.06 + cos(focalAngle) * 0.03);
  float dRing = length(p - ringCenter);
  float r1 = smoothstep(0.0045, 0.0, abs(dRing - 0.34));
  float r2 = smoothstep(0.0045, 0.0, abs(dRing - 0.54));
  float ringAlpha = (r1 + r2 * 0.70);
  col = mix(col + vec3(ringAlpha * 0.095), col - vec3(ringAlpha * 0.082), uTheme);

  // Angled warm champagne ivory, pure silver, and prism sky softbox ribbons rotating subtly with uFocal
  float cA = cos(focalAngle * 0.7);
  float sA = sin(focalAngle * 0.7);
  vec2 rp = vec2(p.x * cA - p.y * sA, p.x * sA + p.y * cA);

  float diag1 = rp.x * 0.62 + rp.y * 0.78 + sin(uTime * 0.22 + p.x * 1.4) * 0.04;
  float bandWarm = exp(-pow((diag1 - 0.18) * 3.6, 2.0));
  float diag2 = rp.x * 0.72 - rp.y * 0.69 + cos(uTime * 0.18 + p.y * 1.2) * 0.04;
  float bandSilver = exp(-pow((diag2 - 0.06) * 4.2, 2.0));
  float diag3 = rp.x * 0.45 + rp.y * 0.89 - 0.16;
  float bandSky = exp(-pow((diag3 + 0.16) * 4.8, 2.0));

  vec3 warmLight = vec3(1.00, 0.945, 0.870);
  vec3 silverLight = vec3(0.902, 0.933, 0.973);
  vec3 skyLight = vec3(0.700, 0.880, 1.00);

  vec3 darkRibbons = warmLight * bandWarm * 0.125 + silverLight * bandSilver * 0.115 + skyLight * bandSky * 0.105;
  vec3 lightRibbons =
    (vec3(1.0, 0.93, 0.84) - lightBase) * bandWarm * 0.88 +
    (vec3(0.84, 0.88, 0.94) - lightBase) * bandSilver * 0.74 +
    (vec3(0.76, 0.90, 1.00) - lightBase) * bandSky * 0.60;

  col = mix(col + darkRibbons, col + lightRibbons, uTheme);

  // Subtle caustic light pool under the right monolith
  vec2 causticPos = vec2(aspect * 0.24 + sin(focalAngle) * 0.05, -0.34);
  float caustic = exp(-pow(length((p - causticPos) * vec2(1.1, 2.6)), 2.0) * 6.2);
  col += mix(vec3(1.0, 0.955, 0.89) * caustic * 0.13, vec3(1.0) * caustic * 0.28, uTheme);

  return col;
}

// Signed distance to a rounded ring (torus silhouette) for 3D borosilicate monolith
float sdRing(vec2 p, float majorR, float halfThick) {
  return abs(length(p) - majorR) - halfThick;
}

// Signed distance to a tilted optical lens capsule
float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

// Signed distance to a sculpted biconvex lens formed by the intersection of two disks
float sdBiconvex(vec2 p, float radius, float sep) {
  float dA = length(p - vec2(0.0, sep)) - radius;
  float dB = length(p + vec2(0.0, sep)) - radius;
  return max(dA, dB);
}

vec3 shadeGlass(
  vec2 uv,
  vec2 p,
  float sd,
  float halfThick,
  vec2 grad,
  vec3 baseCol
) {
  float aa = max(fwidth(sd), 0.002);
  float mask = 1.0 - smoothstep(-aa, aa, sd);
  if (mask <= 0.001) return baseCol;

  float t = clamp(-sd / halfThick, 0.0, 1.0);
  float zCurve = sqrt(max(0.02, 1.0 - pow(1.0 - t, 2.0)));
  vec3 N = normalize(vec3(grad * (1.0 - t) * 1.48, zCurve));
  vec3 V = vec3(0.0, 0.0, 1.0);

  // Wider Cauchy chromatic dispersion across R, G, and B channels
  float invR = 1.0 / 1.476;
  float invG = 1.0 / 1.520;
  float invB = 1.0 / 1.576;

  vec2 refrR = refract(-V, N, invR).xy * 0.105;
  vec2 refrG = refract(-V, N, invG).xy * 0.105;
  vec2 refrB = refract(-V, N, invB).xy * 0.105;

  float scAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 scaleUv = vec2(1.0 / scAspect, 1.0);

  float r = sampleBackdrop(uv + refrR * scaleUv).r;
  float g = sampleBackdrop(uv + refrG * scaleUv).g;
  float b = sampleBackdrop(uv + refrB * scaleUv).b;
  vec3 refracted = vec3(r, g, b);

  // Subtle internal optical thickness absorption (ultra-pure borosilicate)
  float absorb = 0.03 + (1.0 - t) * 0.055;
  vec3 glassTint = mix(vec3(0.95, 0.978, 1.0), vec3(0.982, 0.992, 1.0), uTheme);
  refracted = mix(refracted, refracted * glassTint, absorb);

  // Schlick Fresnel reflectance (F0 = 0.042)
  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.042 + (1.0 - 0.042) * pow(1.0 - ndotv, 5.0);

  // Moving studio softbox specular arcs driven by smoothed pointer and focal angle
  vec2 ptrShift = (uPointer - 0.5) * 0.65;
  float fShift = sin(uFocal * 0.8) * 0.14;
  vec3 L1 = normalize(vec3(-0.55 + ptrShift.x + fShift, 0.68 + ptrShift.y, 0.52));
  vec3 L2 = normalize(vec3(0.62 - ptrShift.x * 0.5, -0.58 - ptrShift.y * 0.4, 0.50));
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);

  float spec1 = pow(max(dot(N, H1), 0.0), 44.0);
  float spec2 = pow(max(dot(N, H2), 0.0), 34.0);
  float softRim = pow(1.0 - ndotv, 3.0);

  // Attenuate on portrait mobile screens AND softly dim behind the upper headline/bio/navbar band
  // so every piece of hero/nav typography stays >= 7:1 razor-sharp in both Dark and Light modes.
  float portraitAtten = mix(1.0, 0.44, smoothstep(1.05, 0.55, scAspect));
  float upperQuiet = mix(1.0, mix(0.20, 0.42, uTheme), smoothstep(0.42, 0.78, uv.y));
  float quietAtten = portraitAtten * upperQuiet;

  // Delicate grazing spectral caustic tint along the outer Fresnel edge
  float angle = atan(N.y, N.x) + uFocal * 0.42;
  vec3 spectralWarm = vec3(1.00, 0.85, 0.66);
  vec3 spectralCyan = vec3(0.49, 0.88, 1.00);
  vec3 spectralIris = vec3(0.72, 0.64, 1.00);
  vec3 spectralCaustic =
    spectralWarm * pow(max(cos(angle - 0.6), 0.0), 4.0) +
    spectralCyan * pow(max(cos(angle + 1.8), 0.0), 4.0) +
    spectralIris * pow(max(cos(angle + 3.6), 0.0), 5.0);

  vec3 envRefl = mix(
    vec3(0.86, 0.92, 1.0) * 0.62 + vec3(1.0, 0.96, 0.90) * 0.18,
    vec3(1.0, 1.0, 1.0) * 0.92,
    uTheme
  );

  vec3 glassCol = mix(refracted, envRefl, clamp(fresnel * 1.05 * quietAtten, 0.0, 0.72));
  glassCol += mix(vec3(1.0, 0.98, 0.95), vec3(1.0), uTheme) * (spec1 * 0.72 + spec2 * 0.40) * quietAtten;
  glassCol += mix(vec3(0.84, 0.92, 1.0), vec3(1.0), uTheme) * softRim * mix(0.22, 0.34, uTheme) * quietAtten;
  glassCol += spectralCaustic * softRim * mix(0.24, 0.16, uTheme) * quietAtten;

  // Crisp inner bevel contour line
  float edgeLine = smoothstep(0.012, 0.0, abs(sd));
  glassCol += mix(vec3(1.0) * edgeLine * 0.22, vec3(1.0) * edgeLine * 0.38, uTheme) * quietAtten;

  return mix(baseCol, glassCol, mask);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  vec3 col = sampleBackdrop(uv);

  float driftX = sin(uTime * 0.26) * 0.016;
  float driftY = cos(uTime * 0.22) * 0.012;
  vec2 ptr = (uPointer - 0.5) * 0.028;
  float fPhase = uFocal * 0.95;

  // Preserve mobile portrait lower offset so hero text and links stay unobstructed
  float portraitShift = smoothstep(1.05, 0.55, aspect);

  // Element 1: Primary sculpted 3D borosilicate torus ring framing right/lower edge of stage
  vec2 c1 = vec2(
    mix(aspect * 0.40, 0.06, portraitShift) + driftX + ptr.x + sin(fPhase) * 0.030,
    mix(-0.18, -0.34, portraitShift) + driftY + ptr.y + cos(fPhase * 0.7) * 0.020
  );
  vec2 p1 = p - c1;
  float majorR = mix(0.29, 0.22, portraitShift);
  float ringHalf = mix(0.068, 0.052, portraitShift);
  float d1 = sdRing(p1, majorR, ringHalf);
  float len1 = max(length(p1), 0.0001);
  vec2 g1 = (p1 / len1) * sign(len1 - majorR);
  col = shadeGlass(uv, p1, d1, ringHalf, g1, col);

  // Element 2: Secondary floating optical lens capsule tucked cleanly in lower-left framing space
  vec2 c2 = vec2(
    mix(-aspect * 0.42, 0.24, portraitShift) - driftX * 0.6 - ptr.x * 0.45 + cos(fPhase) * 0.022,
    mix(-0.28, -0.44, portraitShift) - driftY * 0.7
  );
  vec2 p2 = p - c2;
  float capAng = -0.30 + sin(fPhase) * 0.26;
  vec2 dir2 = vec2(cos(capAng), sin(capAng)) * 0.088;
  vec2 a = -dir2;
  vec2 b = dir2;
  float capR = mix(0.052, 0.038, portraitShift);
  float d2 = sdCapsule(p2, a, b, capR);
  vec2 ba = b - a;
  float h = clamp(dot(p2 - a, ba) / dot(ba, ba), 0.0, 1.0);
  vec2 g2 = normalize(p2 - (a + ba * h) + vec2(0.0001));
  col = shadeGlass(uv, p2, d2, capR, g2, col);

  // Element 3: Sculpted biconvex crown lens flanking far lower-right corner
  vec2 c3 = vec2(
    mix(aspect * 0.16, -0.26, portraitShift) + driftX * 0.45 + ptr.x * 0.35 + sin(fPhase + 1.4) * 0.020,
    mix(-0.46, -0.38, portraitShift) - driftY * 0.45 + cos(fPhase) * 0.016
  );
  vec2 p3 = p - c3;
  float lensAng = -0.38 + cos(fPhase * 0.8) * 0.24;
  float lc = cos(lensAng);
  float ls = sin(lensAng);
  vec2 rp3 = vec2(p3.x * lc - p3.y * ls, p3.x * ls + p3.y * lc);
  float bR = mix(0.22, 0.14, portraitShift);
  float bSep = mix(0.145, 0.092, portraitShift);
  float d3 = sdBiconvex(rp3, bR, bSep);
  float dA = length(rp3 - vec2(0.0, bSep)) - bR;
  float dB = length(rp3 + vec2(0.0, bSep)) - bR;
  vec2 gLocal3 = dA > dB ? normalize(rp3 - vec2(0.0, bSep) + vec2(0.0001)) : normalize(rp3 + vec2(0.0, bSep) + vec2(0.0001));
  vec2 g3 = vec2(gLocal3.x * lc + gLocal3.y * ls, -gLocal3.x * ls + gLocal3.y * lc);
  float lensHalf = bR - bSep;
  col = shadeGlass(uv, p3, d3, lensHalf, g3, col);

  fragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Zero-dependency WebGL2 ray-traced borosilicate glass sculpture backdrop for Hero.
 * Smoothly shifts secondary optical elements and caustic angle as focalIndex changes
 * without rebuilding the shader program. Pauses off-screen via IntersectionObserver.
 */
export function OpticalGlassScene({ focalIndex = 0 }: OpticalGlassSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, reducedMotion, paused } = useMotion();
  const [supported, setSupported] = useState(true);
  const themeRef = useRef(theme === 'light' ? 1 : 0);
  const focalRef = useRef(focalIndex);
  const staticRedrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    focalRef.current = focalIndex;
    if (reducedMotion || paused) {
      staticRedrawRef.current?.();
    }
  }, [focalIndex, reducedMotion, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
    if (!gl) {
      setSupported(false);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setSupported(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setSupported(false);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setSupported(false);
      return;
    }

    const posLoc = gl.getAttribLocation(program, 'aPos');
    const uRes = gl.getUniformLocation(program, 'uResolution');
    const uPtr = gl.getUniformLocation(program, 'uPointer');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uTheme = gl.getUniformLocation(program, 'uTheme');
    const uFocal = gl.getUniformLocation(program, 'uFocal');

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    let raf = 0;
    let visible = true;
    let currentTheme = themeRef.current;
    let currentFocal = focalRef.current;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const startTs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = (timeSec: number, snap = false) => {
      if (snap) {
        currentTheme = themeRef.current;
        currentFocal = focalRef.current;
      } else {
        currentTheme += (themeRef.current - currentTheme) * 0.14;
        currentFocal += (focalRef.current - currentFocal) * 0.08;
        pointer.x += (pointer.tx - pointer.x) * 0.08;
        pointer.y += (pointer.ty - pointer.y) * 0.08;
      }

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uPtr, pointer.x, pointer.y);
      gl.uniform1f(uTime, timeSec);
      gl.uniform1f(uTheme, currentTheme);
      gl.uniform1f(uFocal, currentFocal);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    staticRedrawRef.current = () => drawFrame(0, true);

    const loop = (ts: number) => {
      if (!visible || reducedMotion || paused) {
        raf = 0;
        return;
      }
      drawFrame((ts - startTs) * 0.001);
      raf = window.requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    };

    const onResize = () => {
      resize();
      if (reducedMotion || paused) {
        drawFrame(0, true);
      }
    };

    resize();
    drawFrame(0, true);

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !reducedMotion && !paused && !raf) {
          raf = window.requestAnimationFrame(loop);
        }
      },
      { threshold: 0.02 }
    );
    obs.observe(canvas);

    if (!reducedMotion && !paused) {
      raf = window.requestAnimationFrame(loop);
    }

    return () => {
      staticRedrawRef.current = null;
      if (raf) window.cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [reducedMotion, paused, theme]);

  if (!supported) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

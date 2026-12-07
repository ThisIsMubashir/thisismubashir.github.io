'use client';

import { useEffect, useRef } from 'react';
import { MOTION_OK, gsap } from '@/components/motion/gsap';
import { book, chip, network, ring } from './role-shapes';

/**
 * The thread through the home page: one particle cloud that changes shape as the
 * stage (components/story/stage.tsx) moves through the roles:
 *
 *   0 open book (educator) → 1 network (researcher) → 2 chip (engineer) → 3 ring (let's talk)
 *
 * The stage writes `morph.stage` and `morph.fade`; this component only draws them.
 * three.js is imported only after the page is idle, and only when motion is allowed,
 * WebGL2 exists and Save-Data is off; otherwise nothing renders and the page is
 * unchanged. The canvas is decorative (aria-hidden).
 */
export const morph = { stage: 0, fade: 0 }; // the stage fades it in while it is on screen

const VERT = /* glsl */ `
  attribute vec3 aS0; attribute vec3 aS1; attribute vec3 aS2; attribute vec3 aS3;
  attribute float aSeed;
  uniform float uStage; uniform float uTime; uniform float uSize; uniform vec2 uPointer;
  varying float vAlpha;
  vec3 at(float s) {
    if (s < 1.0) return mix(aS0, aS1, s);
    if (s < 2.0) return mix(aS1, aS2, s - 1.0);
    return mix(aS2, aS3, s - 2.0);
  }
  void main() {
    // each point travels on its own schedule, so the morph flows instead of snapping
    float s = clamp(uStage + (aSeed - 0.5) * 0.35 * sin(3.14159 * fract(uStage)), 0.0, 3.0);
    vec3 p = at(s);
    float t = fract(s);
    p += normalize(p + 0.001) * sin(t * 3.14159) * 0.35 * aSeed; // bloom outwards mid-morph
    p += 0.015 * vec3(sin(uTime + aSeed * 40.0), cos(uTime * 0.8 + aSeed * 30.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    // the cloud parts a little around the pointer, then closes again as it moves on
    vec2 d = clip.xy / clip.w - uPointer;
    clip.xy += normalize(d + 0.0001) * exp(-dot(d, d) * 60.0) * 0.06 * clip.w;
    gl_Position = clip;
    gl_PointSize = uSize * (0.6 + aSeed) / -mv.z;
    vAlpha = 0.3 + 0.5 * aSeed;
  }
`;
const FRAG = /* glsl */ `
  uniform vec3 uColor; uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.1, d) * vAlpha * uOpacity);
  }
`;

export function RoleMorph() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!window.matchMedia(MOTION_OK).matches || conn?.saveData) return;
    if (!document.createElement('canvas').getContext('webgl2')) return;

    let cancelled = false;
    let cleanup = () => {};

    const start = async () => {
      const THREE = await import('three');
      if (cancelled) return;

      const small = window.innerWidth < 768;
      const n = small ? 3200 : 7000;
      const geo = new THREE.BufferGeometry();
      const first = book(n);
      geo.setAttribute('position', new THREE.BufferAttribute(first, 3));
      geo.setAttribute('aS0', new THREE.BufferAttribute(first, 3));
      geo.setAttribute('aS1', new THREE.BufferAttribute(network(n), 3));
      geo.setAttribute('aS2', new THREE.BufferAttribute(chip(n), 3));
      geo.setAttribute('aS3', new THREE.BufferAttribute(ring(n), 3));
      const seeds = new Float32Array(n).map(() => Math.random());
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

      const uniforms = {
        uStage: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: (small ? 24 : 32) * Math.min(window.devicePixelRatio, 1.75) },
        uColor: { value: new THREE.Color() },
        uOpacity: { value: 0 },
        uPointer: { value: new THREE.Vector2(9, 9) },
      };
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms,
        transparent: true,
        depthWrite: false,
      });
      const points = new THREE.Points(geo, mat);
      const scene = new THREE.Scene();
      scene.add(points);
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.z = 6.4;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      el.appendChild(renderer.domElement);

      const paint = () => {
        const dark = document.documentElement.classList.contains('dark');
        uniforms.uColor.value.set(dark ? '#a5b4ff' : '#2e3fe1');
      };
      paint();
      const themeObs = new MutationObserver(paint);
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

      let wide = window.innerWidth >= 1024;
      const resize = () => {
        const w = window.innerWidth,
          h = window.innerHeight;
        wide = w >= 1024;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // wide screens: the cloud sits in the right-hand margin, clear of the text column
        camera.setViewOffset(w, h, w >= 1024 ? -w * 0.31 : 0, w >= 1024 ? 0 : -h * 0.2, w, h);
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener('resize', resize);

      gsap.to(uniforms.uOpacity, { value: 1, duration: 1.6, ease: 'power2.out', delay: 0.2 });

      const pointer = { x: 0, y: 0, nx: 9, ny: 9 };
      const onMove = (e: PointerEvent) => {
        pointer.x = e.clientX / window.innerWidth - 0.5;
        pointer.y = e.clientY / window.innerHeight - 0.5;
        pointer.nx = pointer.x * 2;
        pointer.ny = -pointer.y * 2;
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      const tick = (time: number) => {
        const t = time / 1000;
        uniforms.uTime.value = t;
        uniforms.uStage.value = morph.stage;
        const p = uniforms.uPointer.value;
        p.x += (pointer.nx - p.x) * 0.12;
        p.y += (pointer.ny - p.y) * 0.12;
        points.rotation.y = t * 0.08 + pointer.x * 0.5;
        points.rotation.x = pointer.y * 0.3;
        renderer.domElement.style.opacity = String(morph.fade * (wide ? 1 : 0.4));
        if (morph.fade > 0.01) renderer.render(scene, camera); // nothing to draw once the stage has passed
      };
      gsap.ticker.add(tick); // shares GSAP's rAF, which already pauses in hidden tabs

      cleanup = () => {
        gsap.ticker.remove(tick);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onMove);
        themeObs.disconnect();
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // Wait until the browser is idle, so the 3D never competes with first paint.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const handle = idle(() => void start());
    return () => {
      cancelled = true;
      (window.cancelIdleCallback ?? clearTimeout)(handle as number);
      cleanup();
    };
  }, []);

  return (
    <div aria-hidden className="role-morph">
      <div
        ref={host}
        className="absolute inset-0 [&>canvas]:h-full [&>canvas]:w-full [&>canvas]:transition-opacity [&>canvas]:duration-700"
      />
    </div>
  );
}

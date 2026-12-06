'use client';

import { useEffect, useRef, useState } from 'react';
import { MOTION_OK, ScrollTrigger, gsap } from '@/components/motion/gsap';
import { book, chip, network, ring } from './role-shapes';

/**
 * The thread through the home page: one particle cloud that changes shape as the
 * story moves through each role.
 *
 *   hero → chip (engineer) · #today → open book (educator)
 *   #work → network (researcher) · #next → ring (let's connect)
 *
 * three.js is imported only after the page is interactive, and only when motion is
 * allowed, WebGL exists and Save-Data is off; otherwise nothing renders and the page
 * is unchanged. The canvas is decorative (aria-hidden); the role label repeats what
 * the headings already say.
 */
const STAGES = [
  { label: 'Engineer', at: null },
  { label: 'Educator', at: 'teaching' },
  { label: 'Researcher', at: 'research' },
  { label: 'Let’s connect', at: 'contact' },
] as const;

const VERT = /* glsl */ `
  attribute vec3 aChip; attribute vec3 aBook; attribute vec3 aNet; attribute vec3 aRing;
  attribute float aSeed;
  uniform float uStage; uniform float uTime; uniform float uSize;
  varying float vAlpha;
  vec3 at(float s) {
    if (s < 1.0) return mix(aChip, aBook, s);
    if (s < 2.0) return mix(aBook, aNet, s - 1.0);
    return mix(aNet, aRing, s - 2.0);
  }
  void main() {
    // each point travels on its own schedule, so the morph flows instead of snapping
    float s = clamp(uStage + (aSeed - 0.5) * 0.35 * sin(3.14159 * fract(uStage)), 0.0, 3.0);
    vec3 p = at(s);
    float t = fract(s);
    p += normalize(p + 0.001) * sin(t * 3.14159) * 0.35 * aSeed; // bloom outwards mid-morph
    p += 0.015 * vec3(sin(uTime + aSeed * 40.0), cos(uTime * 0.8 + aSeed * 30.0), 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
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
  const [label, setLabel] = useState<number | null>(null);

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
      geo.setAttribute('position', new THREE.BufferAttribute(chip(n), 3));
      geo.setAttribute('aChip', new THREE.BufferAttribute(chip(n), 3));
      geo.setAttribute('aBook', new THREE.BufferAttribute(book(n), 3));
      geo.setAttribute('aNet', new THREE.BufferAttribute(network(n), 3));
      geo.setAttribute('aRing', new THREE.BufferAttribute(ring(n), 3));
      const seeds = new Float32Array(n).map(() => Math.random());
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

      const uniforms = {
        uStage: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: (small ? 24 : 32) * Math.min(window.devicePixelRatio, 1.75) },
        uColor: { value: new THREE.Color() },
        uOpacity: { value: 0 },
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
        const dark =
          document.documentElement.classList.contains('dark') ||
          el.parentElement!.classList.contains('is-front');
        uniforms.uColor.value.set(dark ? '#a5b4ff' : '#2e3fe1');
      };
      paint();
      const themeObs = new MutationObserver(paint);
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

      const resize = () => {
        const w = window.innerWidth,
          h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // wide screens: the cloud sits in the right-hand margin, clear of the text column
        camera.setViewOffset(w, h, w >= 1024 ? -w * 0.31 : 0, w >= 1024 ? 0 : -h * 0.2, w, h);
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener('resize', resize);

      // Scroll → shape. Each section's arrival scrubs the cloud into the next role.
      const state = { stage: 0, fade: 1 };
      const tweens: gsap.core.Tween[] = [];
      STAGES.forEach((s, i) => {
        const target = s.at && document.getElementById(s.at);
        if (!target) return;
        tweens.push(
          gsap.fromTo(
            state,
            { stage: i - 1 },
            {
              stage: i,
              ease: 'none',
              immediateRender: false,
              scrollTrigger: { trigger: target, start: 'top 85%', end: 'top 25%', scrub: 1 },
            },
          ),
        );
      });
      // Quieter while long reading sections are on screen, full strength in the hero and the close.
      // Phones have no side margin, so there the cloud steps out of reading sections entirely.
      const quiet = (
        small
          ? ['about', 'teaching', 'research', 'impact', 'world']
          : ['about', 'research', 'impact', 'world']
      )
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .map((sec) =>
          ScrollTrigger.create({
            trigger: sec,
            start: 'top 40%',
            end: 'bottom 60%',
            onToggle: (self) =>
              gsap.to(state, { fade: self.isActive ? (small ? 0 : 0.3) : 1, duration: 0.6 }),
          }),
        );
      // The closing scene is a dark panel: bring the ring in front of it, in a light tint.
      const closing = document.getElementById('contact');
      const front = closing
        ? ScrollTrigger.create({
            trigger: closing,
            start: 'top 60%',
            end: 'bottom 40%',
            onToggle: (self) => {
              el.parentElement!.classList.toggle('is-front', self.isActive);
              paint();
            },
          })
        : null;
      quiet.push(...(front ? [front] : []));
      gsap.to(uniforms.uOpacity, { value: 1, duration: 1.6, ease: 'power2.out', delay: 0.2 });

      const pointer = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        pointer.x = e.clientX / window.innerWidth - 0.5;
        pointer.y = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      let last = -1;
      const tick = (time: number) => {
        const t = time / 1000;
        uniforms.uTime.value = t;
        uniforms.uStage.value = state.stage;
        points.rotation.y = t * 0.08 + pointer.x * 0.5;
        points.rotation.x = pointer.y * 0.3;
        renderer.domElement.style.opacity = String(state.fade * (small ? 0.45 : 1));
        renderer.render(scene, camera);
        const current = Math.round(state.stage);
        if (current !== last) {
          last = current;
          setLabel(current);
        }
      };
      gsap.ticker.add(tick); // shares GSAP's rAF, which already pauses in hidden tabs

      cleanup = () => {
        gsap.ticker.remove(tick);
        tweens.forEach((tw) => {
          tw.scrollTrigger?.kill();
          tw.kill();
        });
        quiet.forEach((q) => q.kill());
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
      {label !== null && (
        <p className="role-morph-label">
          <span className="font-mono text-ink-400">{String(label + 1).padStart(2, '0')} / 04</span>
          <span key={label} className="role-morph-word">
            {STAGES[label].label}
          </span>
        </p>
      )}
    </div>
  );
}

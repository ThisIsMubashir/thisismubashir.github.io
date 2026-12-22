'use client';

// One place to register GSAP plugins, so every component gets the same instance.
// Plugins only one component needs are registered there (Draggable in story/wall.tsx).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

export { MOTION_OK } from './media';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

/** True when an element starts below the fold, so hiding it before its reveal can't flash. */
export const belowFold = (el: Element) =>
  el.getBoundingClientRect().top > window.innerHeight * 0.92;

export { gsap, ScrollTrigger, useGSAP };

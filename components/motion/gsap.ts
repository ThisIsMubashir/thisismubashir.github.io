'use client';

// One place to register GSAP plugins, so every component gets the same instance.
// SplitText, Draggable and InertiaPlugin ship in the free `gsap` package since 3.13.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, useGSAP);
}

/** Animations only run inside this media query; reduced-motion users get the final state. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

/** True when an element starts below the fold, so hiding it before its reveal can't flash. */
export const belowFold = (el: Element) =>
  el.getBoundingClientRect().top > window.innerHeight * 0.92;

export { gsap, ScrollTrigger, SplitText, Draggable, useGSAP };

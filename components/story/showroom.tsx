'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  ArrowRight,
  CircuitBoard,
  Cpu,
  Gamepad2,
  GitPullRequest,
  MessagesSquare,
  Piano,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { MOTION_OK, gsap, useGSAP } from '@/components/motion/gsap';
import { buttonClass } from '@/components/ui/button';
import { AUDIENCE_NAME, LensChips, inLens, useLens, type Audience } from './lens';

interface Exhibit {
  icon: LucideIcon;
  label: string;
  title: string;
  text: string;
  /** One line for each audience this piece is for, in the order shown. */
  ways: Partial<Record<Audience, string>>;
  href: string;
  cta: string;
}

const EXHIBITS: Exhibit[] = [
  {
    icon: Cpu,
    label: 'PhD research, 2017 to 2018',
    title: 'A chip that catches its own spies',
    text: 'A detection unit in Verilog and C++ that spots hardware Trojans leaking or hijacking packets inside a network-on-chip.',
    ways: {
      researcher: 'Four papers on Trojan detection in NoC-based multiprocessors.',
      engineer: 'RTL design, simulation and an energy-aware detector.',
      employer: 'Hardware security taken from an idea to a working design.',
      student: 'A real example of why computer architecture matters for security.',
    },
    href: '/projects/hardware-trojan-detection-noc/',
    cta: 'Open the project',
  },
  {
    icon: Gamepad2,
    label: 'Book chapter, 2024',
    title: 'Can games help teach programming?',
    text: 'A chapter on game-based learning and gamification: how they can lift engagement and practice where lectures alone fall short.',
    ways: {
      student: 'Why some of my classes feel like a game.',
      researcher: 'An overview of game-based learning in computing education.',
      employer: 'Teaching that draws on published practice.',
    },
    href: '/publications/game-based-learning-programming-2024/',
    cta: 'Read the chapter',
  },
  {
    icon: GitPullRequest,
    label: 'Teaching tool',
    title: 'Student Contribution Playground',
    text: 'An open-source C codebase where students make real pull requests, checked by CI, before their capstone.',
    ways: {
      student: 'Practise your first real pull request safely.',
      engineer: 'CI/CD wired into a teaching repository.',
      employer: 'Graduates who have already worked the way your team works.',
    },
    href: '/projects/student-contribution-playground/',
    cta: 'Open the project',
  },
  {
    icon: CircuitBoard,
    label: 'Hardware for teaching',
    title: 'A USB PIC development kit',
    text: 'A microcontroller board designed in Altium, so a whole lab can learn embedded C on the same hardware.',
    ways: {
      student: 'The kind of board you program in the lab.',
      engineer: 'From PCB design to firmware, end to end.',
    },
    href: '/projects/pic-micro-dev-kit/',
    cta: 'Open the project',
  },
  {
    icon: ShieldCheck,
    label: 'Journal paper, 2026',
    title: 'Quantum-safe smart grids',
    text: 'Planning hybrid quantum key distribution and post-quantum cryptography for power grids, driven by service-level agreements.',
    ways: {
      researcher: 'Open access, on SDG 7 and SDG 9.',
      employer: 'Security research aimed at real infrastructure.',
    },
    href: '/publications/sla-qkd-pqc-smart-grids-2026/',
    cta: 'Read the paper',
  },
  {
    icon: Piano,
    label: 'Side project, live',
    title: 'A piano for kids',
    text: 'An installable web app where children learn nursery songs by following glowing notes.',
    ways: {
      engineer: 'A Next.js PWA with offline play and recording.',
      employer: 'Ships finished products, not only papers.',
      student: 'Try it, then read how it was built.',
    },
    href: '/projects/kids-virtual-piano/',
    cta: 'Open the project',
  },
  {
    icon: MessagesSquare,
    label: 'Open case',
    title: 'Your project goes here',
    text: 'Supervision, research collaboration, a guest talk or an industry problem. This case is empty on purpose.',
    ways: {
      student: 'Ask about supervision.',
      researcher: 'Propose a collaboration.',
      engineer: 'Bring a hard problem.',
      employer: 'Talk about a role or a project.',
    },
    href: '/contact/',
    cta: 'Get in touch',
  },
];

const audiencesOf = (e: Exhibit) => Object.keys(e.ways) as Audience[];
const PINNED = `${MOTION_OK} and (min-width: 768px)`;

/**
 * The showroom: seven pieces of work in glass cases. At ≥768px with motion the room
 * pins and scrolling walks past the cases, each turning towards the visitor as it
 * passes the centre. Elsewhere it is a swipeable row. Opening a case lifts the glass
 * and slides in a panel (a modal <dialog>, so focus, Escape and the backdrop work).
 */
export function Showroom() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [lens] = useLens();
  const [open, setOpen] = useState(0);
  const [count, setCount] = useState(1);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const room = root.current!.querySelector<HTMLElement>('.showroom-room')!;
      const track = room.querySelector<HTMLElement>('.showroom-track')!;
      const cases = gsap.utils.toArray<HTMLElement>('.case', track);
      const mm = gsap.matchMedia();
      mm.add(PINNED, () => {
        root.current!.classList.add('is-pinned');
        const tilt = () => {
          const mid = window.innerWidth / 2;
          let best = 0;
          let bestD = Infinity;
          cases.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const off = (r.left + r.width / 2 - mid) / window.innerWidth;
            gsap.set(c, { rotateY: off * -36, z: -Math.abs(off) * 220 });
            if (Math.abs(off) < bestD) [best, bestD] = [i, Math.abs(off)];
          });
          setCount(best + 1);
        };
        const dist = () => track.scrollWidth - window.innerWidth;
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          onUpdate: tilt,
          scrollTrigger: {
            trigger: room,
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefresh: tilt,
          },
        });
        return () => root.current?.classList.remove('is-pinned');
      });
    },
    { scope: root },
  );

  const openCase = (i: number, button: HTMLElement) => {
    setOpen(i);
    const dlg = panel.current!;
    dlg.showModal();
    tl.current?.progress(1).kill();
    if (!window.matchMedia(MOTION_OK).matches) return;
    tl.current = gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .to(button.querySelectorAll('.case-pane, .case-lid'), {
        y: -56,
        opacity: 0.35,
        duration: 0.5,
        ease: 'power3.inOut',
      })
      .to(button.querySelector('.case-exhibit'), { y: -36, scale: 1.12, duration: 0.55 }, '-=0.25')
      .fromTo(dlg, { x: '100%' }, { x: 0, duration: 0.5 }, '<-0.1');
  };

  const closeCase = () => {
    const dlg = panel.current!;
    if (!tl.current) return dlg.close();
    tl.current
      .eventCallback('onReverseComplete', () => dlg.close())
      .timeScale(1.6)
      .reverse();
    tl.current = null;
  };

  const e = EXHIBITS[open];
  const ways = (Object.entries(e.ways) as [Audience, string][]).sort(
    ([a], [b]) => Number(b === lens) - Number(a === lens),
  );

  return (
    <section ref={root} aria-labelledby="showroom-title" className="showroom full-bleed py-16">
      <div className="container-wide">
        <p className="text-sm font-medium text-brand-700 dark:text-brand-300">The showroom</p>
        <h2
          id="showroom-title"
          className="mt-2 text-balance font-serif text-4xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-6xl"
        >
          Work you can pick up and look at.
        </h2>
        <p className="mt-4 max-w-[60ch] text-lg text-ink-600 dark:text-ink-300">
          Seven pieces, from a chip that catches spies to a piano for kids. Tell me who you are and
          the ones made for you light up.
        </p>
        <LensChips label="I am a" className="mt-6" />
      </div>

      <div className="showroom-room">
        <p aria-hidden className="showroom-count">
          Case {count} of {EXHIBITS.length}
        </p>
        <ul className="showroom-track" aria-label="Exhibits">
          {EXHIBITS.map((x, i) => {
            const Icon = x.icon;
            const aud = audiencesOf(x);
            return (
              <li key={x.title} className="case" data-dim={inLens(lens, aud) ? undefined : ''}>
                <button
                  type="button"
                  className="case-button"
                  onClick={(ev) => openCase(i, ev.currentTarget)}
                  aria-haspopup="dialog"
                >
                  <span className="case-glass" aria-hidden>
                    <span className="case-exhibit">
                      <Icon strokeWidth={1.25} />
                    </span>
                    <span className="case-pane" />
                    <span className="case-lid" />
                  </span>
                  <span className="case-plinth">
                    <span className="text-sm text-ink-500 dark:text-ink-400">{x.label}</span>
                    <span className="mt-1 block font-serif text-2xl font-bold leading-tight text-ink-900 dark:text-ink-50">
                      {x.title}
                    </span>
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      {aud.map((a) => (
                        <span key={a} className="case-tag" data-on={lens === a ? '' : undefined}>
                          {AUDIENCE_NAME[a]}
                        </span>
                      ))}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p aria-hidden className="showroom-hint">
          Scroll to walk along the cases. Open one to look inside.
        </p>
      </div>

      {/* Clicking the backdrop is a mouse shortcut; Escape and the Close button cover keyboards. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={panel}
        className="showroom-panel"
        aria-labelledby="showroom-panel-title"
        onCancel={(ev) => {
          ev.preventDefault();
          closeCase();
        }}
        onClick={(ev) => ev.target === ev.currentTarget && closeCase()}
      >
        <button type="button" onClick={closeCase} aria-label="Close" className="showroom-close">
          <X className="h-5 w-5" />
        </button>
        <p className="text-sm font-medium text-brand-700 dark:text-brand-300">{e.label}</p>
        <h3
          id="showroom-panel-title"
          className="mt-2 font-serif text-4xl font-bold leading-[1.05] text-ink-900 dark:text-ink-50"
        >
          {e.title}
        </h3>
        <p className="mt-4 leading-relaxed text-ink-700 dark:text-ink-200">{e.text}</p>
        <ul className="mt-6 space-y-3 border-t border-ink-100 pt-5 dark:border-ink-800">
          {ways.map(([a, line]) => (
            <li
              key={a}
              className={
                lens === 'all' || lens === a
                  ? 'text-ink-800 dark:text-ink-100'
                  : 'text-ink-400 dark:text-ink-500'
              }
            >
              <b className="font-medium text-brand-700 dark:text-brand-300">
                For {AUDIENCE_NAME[a].toLowerCase()}s.
              </b>{' '}
              {line}
            </li>
          ))}
        </ul>
        <Link
          href={e.href}
          className={buttonClass({
            variant: 'primary',
            size: 'lg',
            className: 'mt-8 rounded-full',
          })}
        >
          {e.cta} <ArrowRight className="h-4 w-4" />
        </Link>
      </dialog>
    </section>
  );
}

'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { MOTION_OK, ScrollTrigger, belowFold, gsap, useGSAP } from '@/components/motion/gsap';
import { AUDIENCE_NAME, LensChips, useLens, type Audience } from './lens';

interface Chapter {
  mark: string;
  name: string;
  title: string;
  text: string;
  links: [string, string][];
  ways: Partial<Record<Audience, string>>;
}

const chapters = (courses: number): Chapter[] => [
  {
    mark: '2017',
    name: 'The question',
    title: 'Could a chip spy on its own network?',
    text: 'Modern processors pass messages over a tiny on-chip network. My PhD asked what happens when a hidden hardware Trojan sits on that network, leaking or hijacking packets.',
    links: [
      ['/publications/packet-leak-detection-noc-2017/', 'Packet leak detection (2017)'],
      ['/publications/customized-authentication-noc-2017/', 'Traffic hijacking detection (2018)'],
      ['/publications/hardware-trojan-noc-phd-thesis-2018/', 'PhD thesis (2018)'],
    ],
    ways: {
      student: 'A real example of why computer architecture matters for security.',
      researcher: 'Four papers on Trojans in NoC-based multiprocessors.',
      engineer: 'Threat models at the register-transfer level.',
      employer: 'Spotting risks that other people miss.',
    },
  },
  {
    mark: '2018',
    name: 'The build',
    title: 'So I built the thing that catches it.',
    text: 'A detection unit in Verilog and C++, then an energy-efficient version that runs while the chip is working.',
    links: [
      ['/projects/hardware-trojan-detection-noc/', 'Hardware Trojan detection unit'],
      ['/publications/eetd-trojan-detection-2018/', 'EETD (2018)'],
      ['/publications/hydra-mpsoc-2023/', 'HyDra task mapping (2023)'],
    ],
    ways: {
      student: 'How an idea becomes a circuit you can simulate.',
      researcher: 'Runtime detection within bandwidth and energy limits.',
      engineer: 'Verilog, C++, simulation and measurement.',
      employer: 'Research taken all the way to a working design.',
    },
  },
  {
    mark: 'Since',
    name: 'The classroom',
    title: 'Then I taught people to build it themselves.',
    text: `${courses} courses, from digital logic to applied cyber security, with tools I made so students learn on real hardware and real codebases.`,
    links: [
      ['/teaching/', 'Courses'],
      ['/projects/pic-micro-dev-kit/', 'USB PIC development kit'],
      ['/projects/single-cycle-pipelined-processor/', 'Processor and assembly interpreter'],
      ['/projects/student-contribution-playground/', 'Student Contribution Playground'],
    ],
    ways: {
      student: 'The courses, the lab kit and a repository you can practise on.',
      researcher: 'Teaching design informed by the research.',
      engineer: 'Teaching tools built like products, with CI.',
      employer: 'Graduates who have already worked the way your team works.',
    },
  },
  {
    mark: '2024',
    name: 'The method',
    title: 'And I asked what helps it stick.',
    text: 'A book chapter on game-based learning in programming courses, plus talks on student engagement and on supporting students at risk.',
    links: [
      ['/publications/game-based-learning-programming-2024/', 'Game-based learning (2024)'],
      ['/cpd/', 'Talks and workshops'],
    ],
    ways: {
      student: 'Why some classes feel like a game, and why that helps.',
      researcher: 'An overview of game-based learning in computing education.',
      employer: 'Teaching that draws on published practice.',
    },
  },
  {
    mark: '2026',
    name: 'What’s next',
    title: 'Now the question is bigger: power grids and AI.',
    text: 'Quantum-safe security for smart grids, a review of cyber-physical systems in healthcare, and hands-on work with AI agents.',
    links: [
      ['/publications/sla-qkd-pqc-smart-grids-2026/', 'Quantum-safe smart grids (2026)'],
      ['/publications/cyber-physical-healthcare-review-2025/', 'Cyber-physical healthcare review'],
      ['/projects/technical-rag-assistant/', 'RAG assistant'],
      ['/projects/mcp-enabled-agent/', 'MCP agent'],
    ],
    ways: {
      student: 'Ideas for final-year and research projects.',
      researcher: 'Open to collaboration on post-quantum and cyber-physical security.',
      engineer: 'RAG and MCP agents, built and documented.',
      employer: 'Security and AI skills for current problems.',
    },
  },
  {
    mark: 'You',
    name: 'Your chapter',
    title: 'The next chapter could be yours.',
    text: 'Supervision, research collaboration, a guest talk or an industry problem. I’m happy to hear about it.',
    links: [
      ['/contact/', 'Get in touch'],
      ['/cv/', 'CV'],
    ],
    ways: {
      student: 'Ask about supervision.',
      researcher: 'Propose a joint paper or grant.',
      engineer: 'Bring me a hard problem.',
      employer: 'Talk about a role.',
    },
  },
];

/**
 * One thread: the story as six chapters on a line that fills as you scroll, with a
 * sticky mark (2017, 2018, ... You) that flips per chapter. Each chapter ends with
 * four "ways in"; the lens highlights the visitor's and dims the rest.
 * Reduced motion: the line is full and nothing moves.
 */
export function Thread({ courses }: { courses: number }) {
  const root = useRef<HTMLElement>(null);
  const [lens] = useLens();
  const [at, setAt] = useState(0);
  const list = chapters(courses);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.thread-fill',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.thread-chapters',
              start: 'top 45%',
              end: 'bottom 55%',
              scrub: true,
            },
          },
        );
        gsap.utils.toArray<HTMLElement>('.thread-ch').forEach((ch, i) => {
          if (belowFold(ch))
            gsap.from(ch.children, {
              y: 24,
              opacity: 0,
              stagger: 0.07,
              duration: 0.6,
              ease: 'power3.out',
              scrollTrigger: { trigger: ch, start: 'top 80%', once: true },
            });
          ScrollTrigger.create({
            trigger: ch,
            start: 'top 50%',
            end: 'bottom 50%',
            onToggle: (s) => {
              ch.toggleAttribute('data-lit', s.isActive || s.progress === 1);
              if (s.isActive) setAt(i);
            },
          });
        });
      });
    },
    { scope: root },
  );

  // The sticky mark flips when the chapter changes.
  useGSAP(
    () => {
      if (window.matchMedia(MOTION_OK).matches)
        gsap.fromTo(
          '.thread-mark > *',
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
        );
    },
    { scope: root, dependencies: [at] },
  );

  return (
    <section ref={root} aria-labelledby="thread-title" className="thread py-20">
      <p className="text-sm font-medium text-brand-700 dark:text-brand-300">
        One thread, four ways in
      </p>
      <h2
        id="thread-title"
        className="mt-2 max-w-[22ch] text-balance font-serif text-4xl font-bold leading-[1.05] tracking-tight text-ink-900 dark:text-ink-50 sm:text-6xl"
      >
        Can we trust the machines we build, and teach people to build them well?
      </h2>
      <p className="mt-4 max-w-[60ch] text-lg text-ink-600 dark:text-ink-300">
        That one question runs through my research, teaching and projects. Follow it from a spy
        inside a chip to the classroom and beyond.
      </p>

      <div className="thread-lens">
        <LensChips label="Read it as a" />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <div aria-hidden className="thread-mark hidden lg:block">
          <span className="block font-serif text-7xl font-bold leading-none text-brand-600 dark:text-brand-400">
            {list[at].mark}
          </span>
          <span className="mt-2 block text-sm text-ink-500 dark:text-ink-400">{list[at].name}</span>
        </div>

        <div className="thread-chapters">
          <span aria-hidden className="thread-rail" />
          <span aria-hidden className="thread-fill" />
          <ol>
            {list.map((c) => (
              <li key={c.name} className="thread-ch">
                <p className="text-sm font-medium text-brand-700 dark:text-brand-300">
                  <span className="lg:hidden">{c.mark}: </span>
                  {c.name}
                </p>
                <h3 className="mt-2 max-w-[20ch] text-balance font-serif text-3xl font-bold leading-[1.08] text-ink-900 dark:text-ink-50 sm:text-5xl">
                  {c.title}
                </h3>
                <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-700 dark:text-ink-200">
                  {c.text}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {c.links.map(([href, name]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-block rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm text-ink-800 no-underline transition-colors hover:border-brand-500 hover:text-brand-700 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:hover:text-brand-300"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="mt-6 grid max-w-3xl gap-2.5 sm:grid-cols-2">
                  {(Object.entries(c.ways) as [Audience, string][]).map(([a, line]) => (
                    <li
                      key={a}
                      className="thread-way"
                      data-state={lens === 'all' ? undefined : lens === a ? 'on' : 'off'}
                    >
                      <b className="block text-sm font-medium text-brand-700 dark:text-brand-300">
                        For {AUDIENCE_NAME[a].toLowerCase()}s
                      </b>
                      {line}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

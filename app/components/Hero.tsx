'use client';
import { useRef, useState } from 'react';
import SubtleAlert from './SubtleAlert';
import Button from './Button';
import Image from 'next/image';
import { Briefcase, FileText, RefreshCcw } from 'react-feather';
import ScrollHint from './ScrollHint';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import {
  initial,
  transition,
  viewport,
  whileInView,
} from '@/lib/animation-settings';
import { jetBrainsMono } from '@/lib/fonts';
import Link from 'next/link';

const Hero = () => {
  const [topCard, setTopCard] = useState<'photo' | 'note'>('photo');
  const [isShuffling, setIsShuffling] = useState(false);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const isShufflingRef = useRef(false);

  const photoX = useMotionValue(0);
  const photoDragRotate = useTransform(photoX, [-240, 0, 240], [-12, 0, 12]);
  const noteX = useMotionValue(0);
  const noteDragRotate = useTransform(noteX, [-240, 0, 240], [-12, 0, 12]);

  const shuffleCard = async (from: 'photo' | 'note', dir: 1 | -1) => {
    if (isShufflingRef.current) return;
    isShufflingRef.current = true;
    setIsShuffling(true);

    const mv = from === 'photo' ? photoX : noteX;
    const width = deckRef.current?.offsetWidth ?? 384;
    const clearDistance = Math.min(240, Math.round(width * 0.62));

    try {
      await animate(mv, dir * clearDistance, {
        duration: 0.18,
        ease: 'easeOut',
      });
      setTopCard(from === 'photo' ? 'note' : 'photo');
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      await animate(mv, 0, {
        type: 'spring',
        stiffness: 280,
        damping: 25,
      });
    } finally {
      if (Math.abs(mv.get()) > 0.5) {
        mv.set(0);
      }
      isShufflingRef.current = false;
      setIsShuffling(false);
    }
  };

  const snapCardBack = (card: 'photo' | 'note') => {
    if (isShufflingRef.current) return;
    const mv = card === 'photo' ? photoX : noteX;
    void animate(mv, 0, {
      type: 'spring',
      stiffness: 360,
      damping: 26,
    });
  };

  const handleDragEnd = (card: 'photo' | 'note', info: PanInfo) => {
    if (
      !isShufflingRef.current &&
      (Math.abs(info.offset.x) >= 90 || Math.abs(info.velocity.x) >= 420)
    ) {
      void shuffleCard(card, info.offset.x >= 0 ? 1 : -1);
      return;
    }

    snapCardBack(card);
  };

  const handleReset = () => {
    if (topCard === 'note') {
      void shuffleCard('note', 1);
    }
  };
  return (
    <div>
      <section
        id="about"
        className="flex flex-col md:flex-row scroll-mt-16 py-[clamp(4rem,8vw,5rem)] md:min-h-[88vh] gap-8 md:items-center md:justify-between"
      >
        <motion.div
          initial={initial}
          whileInView={whileInView}
          transition={transition}
          viewport={viewport}
          className="flex flex-col items-start gap-6 max-w-xl"
        >
          <SubtleAlert>available for opportunities</SubtleAlert>
          <h1 className="text-[clamp(1.85rem,4.1vw,3.35rem)] font-bold leading-[1.12] tracking-tight">
            Hi, I&apos;m Kev.
            <span className="text-(--color-primary) block">
              Full-Stack Developer.
            </span>
          </h1>
          <p className="text-pretty text-base md:text-[1.0625rem] leading-relaxed">
            I&apos;m a final-year BSc Computer Science student. I combine CS
            fundamentals with AI-assisted workflows to build fast, reliable apps
            for web, mobile, and desktop using React, Next.js, and SQL. <br />
            Before moving into IT full-time, I completed two years of medical
            school (MBBS).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full sm:w-auto">
            <Button isLinkBtn href="#projects" type="primary">
              <Briefcase size={16} />
              View Projects
            </Button>
            <Button isLinkBtn href="#resume" type="secondary">
              <FileText size={16} />
              Request Resume
            </Button>
          </div>
        </motion.div>
        <motion.div
          ref={deckRef}
          initial={initial}
          whileInView={whileInView}
          transition={transition}
          viewport={viewport}
          className="isolate relative w-14/15 md:ml-0 ml-2 aspect-square md:w-96 md:h-96"
        >
          {/* Easter Egg Note Card */}
          <motion.div
            style={{ x: noteX, rotate: noteDragRotate }}
            drag={!isShuffling && topCard === 'note' ? 'x' : false}
            dragConstraints={{ left: -160, right: 160 }}
            dragElastic={0.18}
            dragMomentum={false}
            whileDrag={{ scale: 1.02 }}
            onDragEnd={(_, info) => handleDragEnd('note', info)}
            onPointerCancel={() => snapCardBack('note')}
            className={`absolute inset-0 touch-pan-y ${
              isShuffling ? 'pointer-events-none' : ''
            } ${
              topCard === 'note'
                ? 'z-20 cursor-grab active:cursor-grabbing'
                : 'z-10'
            }`}
          >
            <motion.div
              animate={{
                rotate: topCard === 'note' ? 0 : 4,
                scale: topCard === 'note' ? 1 : 0.96,
                y: topCard === 'note' ? 0 : 4,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="h-full w-full rounded-2xl border-4 border-dotted border-(--color-primary) bg-(--background) overflow-hidden"
            >
              <div
                style={{
                  backgroundImage: `
                    linear-gradient(to right, var(--color-border) 1px, transparent 1px),
                    linear-gradient(to bottom, var(--color-border) 1px, transparent 1px),
                    radial-gradient(circle 240px at 15% 100%, color-mix(in srgb, var(--color-primary) 16%, transparent), transparent 72%),
                    radial-gradient(circle 240px at 95% 15%, color-mix(in srgb, var(--color-primary) 16%, transparent), transparent 72%)
                  `,
                  backgroundSize: '28px 28px, 28px 28px, 100% 100%, 100% 100%',
                }}
                className={`${jetBrainsMono.className} relative h-full w-full bg-(--background) p-6 flex flex-col items-center justify-center gap-2`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReset();
                  }}
                  className="font-bold cursor-pointer absolute bottom-0 left-1/2 -translate-x-1/2 p-6 flex gap-2 items-center text-xs"
                >
                  Reset <RefreshCcw size={12} />
                </button>
                <h3 className="font-bold">You found smth !</h3>
                <p className="text-sm">
                  I started out building static pages with raw HTML, CSS, and
                  vanilla JavaScript. You can actually{' '}
                  <Link
                    href="https://my-demo-portfolio-woad.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-(--color-primary) font-bold underline underline-offset-2"
                  >
                    view my very first portfolio here
                  </Link>
                  .
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Profile Photo Card */}
          <motion.div
            style={{ x: photoX, rotate: photoDragRotate }}
            drag={!isShuffling && topCard === 'photo' ? 'x' : false}
            dragConstraints={{ left: -160, right: 160 }}
            dragElastic={0.18}
            dragMomentum={false}
            whileDrag={{ scale: 1.02 }}
            onDragEnd={(_, info) => handleDragEnd('photo', info)}
            onPointerCancel={() => snapCardBack('photo')}
            onClick={() => {
              if (!isShufflingRef.current && topCard === 'note') {
                void shuffleCard('note', 1);
              }
            }}
            className={`absolute inset-0 touch-pan-y ${
              isShuffling ? 'pointer-events-none' : ''
            } ${
              topCard === 'photo'
                ? 'z-20 cursor-grab active:cursor-grabbing'
                : 'z-10 cursor-pointer'
            }`}
          >
            <motion.div
              animate={{
                rotate: topCard === 'photo' ? 0 : 4,
                scale: topCard === 'photo' ? 1 : 0.96,
                y: topCard === 'photo' ? 0 : 4,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="relative h-full w-full border-4 border-dotted border-(--foreground) rounded-2xl overflow-hidden"
            >
              <Image
                className="bg-(--foreground) pointer-events-none object-cover object-bottom saturate-85 contrast-100"
                alt="Portrait of Kev"
                fill
                preload
                src="/profile.jpeg"
                sizes="(max-width: 768px) 100vw, 384px"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>
      <ScrollHint to="top" className="hidden md:block -mt-16">
        scroll
      </ScrollHint>
    </div>
  );
};

export default Hero;

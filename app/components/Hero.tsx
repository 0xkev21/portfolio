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
import { JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';

const JetBrainsMono = JetBrains_Mono({ subsets: ['latin'] });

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
        className="flex flex-col md:flex-row py-[clamp(4rem,8vw,5rem)] min-h-[90vh] gap-8 md:items-center"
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
            Currently in the final year of BSc in Computer Science. I pair solid
            CS fundamentals with AI-accelerated workflows to ship fast, reliable
            products across web, mobile, and desktop — from React and Next.js to
            SQL backends. <br />I pivoted from passing 2nd-year MBBS (Medical
            School) to Information Technology full-time.
          </p>
          <div className="grid grid-cols-2 gap-4">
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
                className={`${JetBrainsMono.className} relative h-full w-full bg-(--color-primary-subtle) p-6 flex flex-col items-center justify-center gap-2`}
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
                  I started my journey building static pages with raw HTML, CSS,
                  and vanilla JavaScript, you can actually{' '}
                  <Link
                    href="https://my-demo-portfolio-woad.vercel.app"
                    target="_blank"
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
                alt="profile-picture"
                fill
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

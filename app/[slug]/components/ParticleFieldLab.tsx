'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Cpu } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

interface Particle {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface CanvasColors {
  primary: string;
  foreground: string;
  border: string;
}

function readThemeColors(): CanvasColors {
  if (typeof window === 'undefined') {
    return { primary: '#3b82f6', foreground: '#505050', border: '#e5e7eb' };
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    primary: styles.getPropertyValue('--color-primary').trim() || '#3b82f6',
    foreground: styles.getPropertyValue('--foreground').trim() || '#505050',
    border: styles.getPropertyValue('--color-border').trim() || '#e5e7eb',
  };
}

export default function ParticleFieldLab() {
  const [cols, setCols] = useState(34);
  const [repulsionRadius, setRepulsionRadius] = useState(72);
  const [flowMode, setFlowMode] = useState<'descent' | 'ascent'>('descent');

  const rows = Math.round(cols * 0.48);
  const particleCount = cols * rows;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });
  const colorsRef = useRef<CanvasColors>({
    primary: '#3b82f6',
    foreground: '#505050',
    border: '#e5e7eb',
  });
  const radiusRef = useRef(repulsionRadius);
  const flowRef = useRef(flowMode);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    radiusRef.current = repulsionRadius;
  }, [repulsionRadius]);

  useEffect(() => {
    flowRef.current = flowMode;
  }, [flowMode]);

  const buildGrid = useCallback(
    (width: number, height: number) => {
      const next: Particle[] = [];
      const padX = 20;
      const padY = 18;
      const usableW = Math.max(40, width - padX * 2);
      const usableH = Math.max(40, height - padY * 2);

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const u = cols > 1 ? c / (cols - 1) : 0.5;
          const v = rows > 1 ? r / (rows - 1) : 0.5;
          const bx = padX + u * usableW;
          const by = padY + v * usableH;
          const distCenter = Math.hypot(u - 0.5, v - 0.5);
          const alpha = Math.max(0.2, 0.95 - distCenter * 1.1);
          next.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            size: distCenter < 0.25 ? 2.4 : 1.7,
            alpha,
            phase: u * 6.28 + v * 4.1,
          });
        }
      }
      particlesRef.current = next;
    },
    [cols, rows],
  );

  useEffect(() => {
    colorsRef.current = readThemeColors();

    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeAndRebuild = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      buildGrid(width, height);
    };

    resizeAndRebuild();

    const resizeObserver = new ResizeObserver(resizeAndRebuild);
    resizeObserver.observe(canvas);

    const mutationObserver = new MutationObserver(() => {
      colorsRef.current = readThemeColors();
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let time = 0;
    const render = () => {
      const ctx = canvas.getContext('2d');
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (ctx && width > 0 && height > 0) {
        const dpr = window.devicePixelRatio || 1;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        time += flowRef.current === 'descent' ? 0.025 : -0.025;
        const ptr = pointerRef.current;
        const rad = radiusRef.current;
        const palette = colorsRef.current;
        const list = particlesRef.current;

        for (let i = 0; i < list.length; i += 1) {
          const p = list[i];

          if (!reducedMotion) {
            const driftY = Math.sin(time + p.phase) * 3.5;
            const driftX = Math.cos(time * 0.8 + p.phase) * 2.0;
            const targetX = p.baseX + driftX;
            const targetY = p.baseY + driftY;

            if (ptr.active) {
              const dx = p.x - ptr.x;
              const dy = p.y - ptr.y;
              const dist = Math.hypot(dx, dy);
              if (dist < rad && dist > 0.01) {
                const force = ((rad - dist) / rad) * 3.2;
                p.vx += (dx / dist) * force;
                p.vy += (dy / dist) * force;
              }
            }

            p.vx += (targetX - p.x) * 0.08;
            p.vy += (targetY - p.y) * 0.08;
            p.vx *= 0.84;
            p.vy *= 0.84;
            p.x += p.vx;
            p.y += p.vy;
          }

          const speed = Math.hypot(p.vx, p.vy);
          ctx.fillStyle = speed > 0.8 ? palette.primary : palette.foreground;
          ctx.globalAlpha = speed > 0.8 ? 0.95 : p.alpha * 0.72;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (!reducedMotion) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [buildGrid]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const controls = (
    <div
      role="tablist"
      aria-label="Particle flow direction"
      className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
    >
      {(
        [
          { id: 'descent' as const, label: 'Descent Drift', Icon: ArrowDown },
          { id: 'ascent' as const, label: 'Ascent Lift', Icon: ArrowUp },
        ] as const
      ).map(({ id, label, Icon }) => {
        const active = flowMode === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setFlowMode(id)}
            className={`relative inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              active
                ? 'text-(--foreground)'
                : 'text-(--foreground)/70 hover:text-(--foreground)'
            }`}
          >
            {active && (
              <motion.span
                layoutId="particle-flow-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
              />
            )}
            <Icon size={12} className="relative z-10" />
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <InteractiveFrame
      title="Interactive Point-Cloud Repulsion Lab"
      icon={<Cpu size={16} />}
      controls={controls}
      footer={
        <span>
          Move your cursor or finger across the grid to test pointer repulsion.
          In production,{' '}
          <code className={jetBrainsMono.className}>
            src/particleImageEngine.js
          </code>{' '}
          scales this concept to a 260 &times; 146 GPU shader grid (37,960
          points).
        </span>
      }
    >
      <div className="rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-2">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          aria-label="Interactive particle field canvas"
          className="h-52 w-full block cursor-crosshair touch-none"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs text-(--foreground)/80">
          <div className="flex items-center justify-between">
            <span className="font-medium">Grid Density</span>
            <span className={`${jetBrainsMono.className} tabular-nums`}>
              {cols} &times; {rows} ({particleCount} points)
            </span>
          </div>
          <input
            type="range"
            min={18}
            max={48}
            step={2}
            value={cols}
            onChange={(e) => setCols(Number(e.target.value))}
            className="w-full cursor-pointer accent-(--color-primary)"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-(--foreground)/80">
          <div className="flex items-center justify-between">
            <span className="font-medium">Repulsion Radius</span>
            <span className={`${jetBrainsMono.className} tabular-nums`}>
              {repulsionRadius} px
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={120}
            step={5}
            value={repulsionRadius}
            onChange={(e) => setRepulsionRadius(Number(e.target.value))}
            className="w-full cursor-pointer accent-(--color-primary)"
          />
        </label>
      </div>
    </InteractiveFrame>
  );
}

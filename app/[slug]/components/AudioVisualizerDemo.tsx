'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

type AudioMode = 'simulated' | 'microphone';
type DemoPhase = 'idle' | 'recording' | 'encoding' | 'ready';

interface AudioVisualizerDemoProps {
  message?: string;
}

interface CanvasPalette {
  primary: string;
  border: string;
  foreground: string;
}

function readThemePalette(): CanvasPalette {
  if (typeof window === 'undefined') {
    return { primary: '#3b82f6', border: '#e5e7eb', foreground: '#505050' };
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    primary: styles.getPropertyValue('--color-primary').trim() || '#3b82f6',
    border: styles.getPropertyValue('--color-border').trim() || '#e5e7eb',
    foreground: styles.getPropertyValue('--foreground').trim() || '#505050',
  };
}

function formatDuration(ms: number): string {
  const totalTenths = Math.max(0, Math.floor(ms / 100));
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
}

export default function AudioVisualizerDemo({
  message = 'Test the MediaRecorder + Web Audio waveform pipeline injected into Meta Business Suite.',
}: AudioVisualizerDemoProps) {
  const [mode, setMode] = useState<AudioMode>('simulated');
  const [phase, setPhase] = useState<DemoPhase>('idle');
  const [frequency, setFrequency] = useState(240);
  const [gain, setGain] = useState(72);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [encodeProgress, setEncodeProgress] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedSizeKb, setRecordedSizeKb] = useState<number>(0);
  const [isPlayingSim, setIsPlayingSim] = useState(false);
  const [sentFlash, setSentFlash] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paletteRef = useRef<CanvasPalette>({
    primary: '#3b82f6',
    border: '#e5e7eb',
    foreground: '#505050',
  });
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const encodeTimerRef = useRef<number | null>(null);
  const playbackTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const simPhaseRef = useRef<number>(0);
  const freqRef = useRef<number>(frequency);
  const gainRef = useRef<number>(gain);
  const phaseRef = useRef<DemoPhase>(phase);
  const modeRef = useRef<AudioMode>(mode);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const recordedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    freqRef.current = frequency;
  }, [frequency]);

  useEffect(() => {
    gainRef.current = gain;
  }, [gain]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const stopMediaResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const clearEncodeAndPlayback = useCallback(() => {
    if (encodeTimerRef.current !== null) {
      window.clearInterval(encodeTimerRef.current);
      encodeTimerRef.current = null;
    }
    if (playbackTimerRef.current !== null) {
      window.clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    setIsPlayingSim(false);
  }, []);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    if (
      canvas.width !== Math.floor(width * dpr) ||
      canvas.height !== Math.floor(height * dpr)
    ) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const palette = paletteRef.current;
    const midY = height / 2;

    // Subtle center baseline
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    const currentPhase = phaseRef.current;
    const currentMode = modeRef.current;

    if (currentPhase === 'recording') {
      if (currentMode === 'microphone' && analyserRef.current) {
        const analyser = analyserRef.current;
        const bufferLen = analyser.frequencyBinCount;
        const data = new Uint8Array(bufferLen);
        analyser.getByteTimeDomainData(data);

        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.25;
        ctx.lineJoin = 'round';
        ctx.beginPath();

        const sliceWidth = width / bufferLen;
        let x = 0;
        for (let i = 0; i < bufferLen; i += 1) {
          const v = data[i] / 128.0;
          const y = (v * height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
      } else {
        // Multi-harmonic speech envelope simulation
        simPhaseRef.current += 0.085;
        const amp = (gainRef.current / 100) * (height * 0.38);
        const cycles = (freqRef.current / 140) * 2.4;

        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = 2.25;
        ctx.lineJoin = 'round';
        ctx.beginPath();

        const steps = Math.max(80, Math.floor(width / 3));
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const windowEnv = Math.sin(Math.PI * t);
          const speechPulse =
            0.65 +
            0.35 *
              Math.sin(simPhaseRef.current * 0.7 + t * 5.2) *
              Math.cos(simPhaseRef.current * 0.35);
          const wave =
            Math.sin(t * Math.PI * 2 * cycles + simPhaseRef.current * 2.1) *
              0.6 +
            Math.sin(t * Math.PI * 4.7 * cycles - simPhaseRef.current * 1.4) *
              0.28 +
            Math.sin(t * Math.PI * 8.1 + simPhaseRef.current * 3.0) * 0.12;
          const y = midY + wave * amp * windowEnv * speechPulse;
          const x = t * width;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (currentPhase === 'ready') {
      // Static bar waveform preview matching Meta Business Suite bubble
      const bars = Math.max(24, Math.floor(width / 10));
      const barWidth = 3;
      const gap = (width - bars * barWidth) / Math.max(1, bars - 1);
      ctx.fillStyle = palette.primary;
      for (let i = 0; i < bars; i += 1) {
        const norm =
          0.22 +
          0.68 *
            Math.abs(
              Math.sin(i * 0.55 + freqRef.current * 0.01) *
                Math.cos(i * 0.23),
            );
        const barH = Math.max(6, norm * height * 0.68 * (gainRef.current / 100));
        const x = i * (barWidth + gap);
        const y = midY - barH / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 2);
        ctx.fill();
      }
    } else {
      // Idle gentle dotted baseline pulse
      ctx.strokeStyle = palette.foreground;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(12, midY);
      ctx.lineTo(width - 12, midY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }, []);

  // Keep canvas palette synced with theme toggle & resize
  useEffect(() => {
    paletteRef.current = readThemePalette();
    drawFrame();

    const observer = new MutationObserver(() => {
      paletteRef.current = readThemePalette();
      drawFrame();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const canvas = canvasRef.current;
    const resizeObserver = canvas
      ? new ResizeObserver(() => drawFrame())
      : null;
    if (canvas && resizeObserver) {
      resizeObserver.observe(canvas);
    }

    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
    };
  }, [drawFrame]);

  // Cleanup all active streams, URLs, and timers on unmount
  useEffect(() => {
    return () => {
      stopMediaResources();
      clearEncodeAndPlayback();
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
        recordedUrlRef.current = null;
      }
    };
  }, [stopMediaResources, clearEncodeAndPlayback]);

  const startAnimationLoop = useCallback(() => {
    const tick = () => {
      drawFrame();
      if (phaseRef.current === 'recording') {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [drawFrame]);

  const runSimulatedEncoding = useCallback(
    (finalDurationMs: number) => {
      setPhase('encoding');
      phaseRef.current = 'encoding';
      setEncodeProgress(0);
      drawFrame();

      const estimatedKb = Math.max(
        4,
        Math.round(((finalDurationMs / 1000) * 128) / 8),
      );
      setRecordedSizeKb(estimatedKb);

      let step = 0;
      encodeTimerRef.current = window.setInterval(() => {
        step += 1;
        const pct = Math.min(100, step * 25);
        setEncodeProgress(pct);
        if (pct >= 100) {
          if (encodeTimerRef.current !== null) {
            window.clearInterval(encodeTimerRef.current);
            encodeTimerRef.current = null;
          }
          setPhase('ready');
          phaseRef.current = 'ready';
          drawFrame();
        }
      }, 95);
    },
    [drawFrame],
  );

  const handleStart = async () => {
    setMicError(null);
    setSentFlash(false);
    clearEncodeAndPlayback();

    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
      setRecordedUrl(null);
    }

    if (mode === 'microphone') {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        setMicError(
          'Your browser does not expose MediaRecorder or microphone capture here. Switch to Simulated Voice to test the pipeline without permissions.',
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        mediaStreamRef.current = stream;

        const audioCtx = new AudioContext();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = analyser;

        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          });
          const url = URL.createObjectURL(blob);
          recordedUrlRef.current = url;
          setRecordedUrl(url);
          setRecordedSizeKb(Math.max(1, Math.round(blob.size / 1024)));
          stopMediaResources();
          setPhase('ready');
          phaseRef.current = 'ready';
          drawFrame();
        };

        recorder.start();
      } catch (err) {
        stopMediaResources();
        const errMessage =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Microphone permission was denied. Allow mic access in your browser bar or switch to Simulated Voice.'
            : 'Unable to access microphone hardware. Switch to Simulated Voice to test the visualizer.';
        setMicError(errMessage);
        return;
      }
    }

    startTimeRef.current = performance.now();
    setElapsedMs(0);
    setPhase('recording');
    phaseRef.current = 'recording';

    timerRef.current = window.setInterval(() => {
      setElapsedMs(performance.now() - startTimeRef.current);
    }, 100);

    startAnimationLoop();
  };

  const handleStop = () => {
    const finalMs = Math.max(400, performance.now() - startTimeRef.current);
    setElapsedMs(finalMs);

    if (mode === 'microphone' && mediaRecorderRef.current) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    stopMediaResources();
    runSimulatedEncoding(finalMs);
  };

  const handleReset = () => {
    stopMediaResources();
    clearEncodeAndPlayback();
    if (recordedUrlRef.current) {
      URL.revokeObjectURL(recordedUrlRef.current);
      recordedUrlRef.current = null;
    }
    setRecordedUrl(null);
    setElapsedMs(0);
    setEncodeProgress(0);
    setSentFlash(false);
    setMicError(null);
    setPhase('idle');
    phaseRef.current = 'idle';
    drawFrame();
  };

  const handleModeChange = (nextMode: AudioMode) => {
    if (nextMode === mode) return;
    handleReset();
    setMode(nextMode);
    modeRef.current = nextMode;
  };

  const handlePlaySimulatedClip = () => {
    if (isPlayingSim) {
      clearEncodeAndPlayback();
      return;
    }

    try {
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now);
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.18, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.92, now + 0.85);

      const level = Math.max(0.04, (gain / 100) * 0.14);
      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(level, now + 0.06);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.92);
      setIsPlayingSim(true);

      playbackTimerRef.current = window.setTimeout(() => {
        setIsPlayingSim(false);
        void ctx.close().catch(() => {});
      }, 950);
    } catch {
      setIsPlayingSim(false);
    }
  };

  const controls = (
    <div
      role="tablist"
      aria-label="Audio input mode"
      className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
    >
      {(
        [
          { id: 'simulated', label: 'Simulated Voice' },
          { id: 'microphone', label: 'Live Microphone' },
        ] as const
      ).map((tab) => {
        const active = mode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => handleModeChange(tab.id)}
            className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              active
                ? 'text-(--foreground)'
                : 'text-(--foreground)/70 hover:text-(--foreground)'
            }`}
          >
            {active && (
              <motion.span
                layoutId="audio-mode-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <InteractiveFrame
      title="DOM-Injected Voice Recorder & MP3 Encoder"
      icon={<Mic size={16} />}
      controls={controls}
      footer={
        <span>
          Mirrors{' '}
          <code className={`${jetBrainsMono.className} text-(--color-primary)`}>
            scripts/content.js
          </code>
          : MediaRecorder capture &rarr; chunked 1152-sample{' '}
          <code className={`${jetBrainsMono.className} text-(--color-primary)`}>
            lamejs.Mp3Encoder(1, rate, 128)
          </code>{' '}
          &rarr; DataTransfer file attach.
        </span>
      }
    >
      <p className="mb-4 text-sm text-(--foreground)/80">{message}</p>

      {micError && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-(--color-error) bg-(--color-error)/10 px-3.5 py-2.5 text-xs text-(--foreground)"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              size={15}
              className="mt-0.5 shrink-0 text-(--color-error)"
            />
            <span>{micError}</span>
          </div>
          <button
            type="button"
            onClick={() => handleModeChange('simulated')}
            className="rounded-md border border-(--color-border) bg-(--background) px-2.5 py-1 text-xs font-medium text-(--foreground) hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            Switch to Simulated Voice
          </button>
        </div>
      )}

      {/* Waveform canvas surface */}
      <div className="rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-3">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-(--foreground)/80">
            <span
              className={`h-2 w-2 rounded-full ${
                phase === 'recording'
                  ? 'bg-(--color-error) animate-pulse'
                  : phase === 'ready'
                    ? 'bg-(--color-success)'
                    : 'bg-(--foreground)/35'
              }`}
            />
            {phase === 'idle' && 'Ready to record'}
            {phase === 'recording' &&
              (mode === 'microphone'
                ? 'Capturing live microphone'
                : 'Synthesizing voice waveform')}
            {phase === 'encoding' &&
              `Encoding MP3 chunks (${encodeProgress}%)`}
            {phase === 'ready' && 'MP3 blob ready for Meta Business Suite'}
          </span>
          <span
            className={`${jetBrainsMono.className} tabular-nums text-(--foreground)/80`}
          >
            {formatDuration(elapsedMs)}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          aria-label="Audio waveform visualizer"
          className="h-24 w-full block"
        />

        {phase === 'encoding' && (
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-(--color-border)">
            <motion.div
              className="h-full bg-(--color-primary)"
              initial={{ width: 0 }}
              animate={{ width: `${encodeProgress}%` }}
              transition={{ duration: 0.12 }}
            />
          </div>
        )}
      </div>

      {/* Mode-specific controls */}
      {mode === 'simulated' && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs text-(--foreground)/80">
            <div className="flex items-center justify-between">
              <span className="font-medium">Voice Pitch</span>
              <span className={`${jetBrainsMono.className} tabular-nums`}>
                {frequency} Hz
              </span>
            </div>
            <input
              type="range"
              min={140}
              max={420}
              step={5}
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
              className="w-full cursor-pointer accent-(--color-primary)"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs text-(--foreground)/80">
            <div className="flex items-center justify-between">
              <span className="font-medium">Input Gain</span>
              <span className={`${jetBrainsMono.className} tabular-nums`}>
                {gain}%
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={2}
              value={gain}
              onChange={(e) => setGain(Number(e.target.value))}
              className="w-full cursor-pointer accent-(--color-primary)"
            />
          </label>
        </div>
      )}

      {/* Action buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {phase !== 'recording' ? (
          <button
            type="button"
            disabled={phase === 'encoding'}
            onClick={() => void handleStart()}
            className="inline-flex items-center gap-2 rounded-lg bg-(--color-primary) px-3.5 py-2 text-xs font-semibold text-(--background) transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            <Mic size={14} />
            {phase === 'ready' ? 'Record Another' : 'Start Recording'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-2 rounded-lg border border-(--color-error) bg-(--color-error)/15 px-3.5 py-2 text-xs font-semibold text-(--foreground) transition-colors hover:bg-(--color-error)/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            <Square size={13} />
            Stop &amp; Encode MP3
          </button>
        )}

        {phase !== 'idle' && phase !== 'recording' && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) px-3 py-2 text-xs font-medium text-(--foreground)/80 transition-colors hover:border-(--color-primary) hover:text-(--foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>

      {/* Simulated Meta Business Suite Composer Bar Preview */}
      {phase === 'ready' && (
        <div className="mt-4 border-t border-(--color-border) pt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-(--foreground)/75">
            <span className="font-medium text-(--foreground)">
              Injected Composer Attachment Preview
            </span>
            <span className={`${jetBrainsMono.className} tabular-nums`}>
              voice_note.mp3 &middot; {recordedSizeKb} KB &middot; 128 kbps
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2.5">
            {mode === 'microphone' && recordedUrl ? (
              <audio
                controls
                src={recordedUrl}
                className="h-9 max-w-full flex-1"
              />
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePlaySimulatedClip}
                  aria-label={
                    isPlayingSim ? 'Stop tone preview' : 'Play tone preview'
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-(--color-primary) text-(--background) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                >
                  {isPlayingSim ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <div className="flex items-center gap-2 text-xs text-(--foreground)/85">
                  <Volume2 size={14} className="text-(--color-primary)" />
                  <span className={`${jetBrainsMono.className} tabular-nums`}>
                    {formatDuration(elapsedMs)}
                  </span>
                  <span className="text-(--foreground)/65">
                    (synthesized preview)
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSentFlash(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                sentFlash
                  ? 'border-(--color-success) bg-(--color-success)/15 text-(--foreground)'
                  : 'border-(--color-primary) bg-(--color-primary-subtle) text-(--foreground) hover:bg-(--color-primary) hover:text-(--background)'
              }`}
            >
              {sentFlash ? <Check size={13} /> : <Send size={13} />}
              {sentFlash
                ? 'Attached via DataTransfer'
                : 'Simulate Messenger Send'}
            </button>
          </div>
        </div>
      )}
    </InteractiveFrame>
  );
}

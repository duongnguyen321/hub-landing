'use client';
import { startTransition, useCallback, useEffect, useState, ViewTransition } from 'react';
import { type Scenario, scenarios } from '../lib/demo';
import { Icon } from './icons';

type Phase = 'idle' | 'typing' | 'running' | 'confirm' | 'done' | 'cancelled' | 'limit';
type Run = {
  selected: number;
  phase: Phase;
  step: number;
  revision: number;
  previous: { selected: number; phase: Phase; step: number } | null;
};
export function useDemo(autoplay = false) {
  const [run, setRun] = useState<Run>({
    selected: 0,
    phase: 'idle',
    step: 0,
    revision: 0,
    previous: null,
  });
  const reduced = useReducedMotion();
  const scenario = scenarios[run.selected] as Scenario;
  const start = useCallback(
    (index: number) =>
      startTransition(() =>
        setRun((old) => ({
          selected: index,
          phase: 'typing',
          step: 0,
          revision: old.revision + 1,
          previous:
            old.phase === 'typing'
              ? old.previous
              : old.phase === 'idle'
                ? null
                : { selected: old.selected, phase: old.phase, step: old.step },
        })),
      ),
    [],
  );
  const setPhase = useCallback(
    (phase: Phase) => startTransition(() => setRun((old) => ({ ...old, phase }))),
    [],
  );
  useEffect(() => {
    if (autoplay) start(0);
  }, [autoplay, start]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (run.phase === 'typing')
      timer = setTimeout(
        () => setPhase('running'),
        reduced ? 200 : scenario.text.length * (autoplay ? 36 : 24) + 280,
      );
    else if (run.phase === 'running')
      timer = setTimeout(
        () =>
          startTransition(() =>
            setRun((old) => {
              if (old.revision !== run.revision || old.step !== run.step) return old;
              if (old.step + 1 < scenario.steps.length) return { ...old, step: old.step + 1 };
              return {
                ...old,
                phase: 'limit' in scenario ? 'limit' : 'confirm' in scenario ? 'confirm' : 'done',
              };
            }),
          ),
        1100,
      );
    else if (run.phase === 'done' && autoplay)
      timer = setTimeout(() => start(run.selected === 0 ? 1 : 0), 3200);
    return () => clearTimeout(timer);
  }, [
    run.phase,
    run.step,
    run.revision,
    run.selected,
    autoplay,
    scenario,
    reduced,
    setPhase,
    start,
  ]);
  const credits = scenario.steps
    .slice(0, run.phase === 'done' || run.phase === 'confirm' ? scenario.steps.length : run.step)
    .reduce((sum, s) => sum + Number(s[1]), 0);
  return {
    ...run,
    scenario,
    running: run.phase === 'typing' || run.phase === 'running',
    credits,
    start: (index = run.selected) => start(index),
    cancel: () => setPhase('cancelled'),
    approve: () => setPhase('done'),
    setPhase,
  };
}
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
}
export function TypedPrompt({
  text,
  speed,
  revision,
}: {
  text: string;
  speed: number;
  revision: number;
}) {
  const [count, setCount] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    void revision;
    setCount(0);
    if (reduced) {
      setCount(text.length);
      return;
    }
    let frame = 0;
    const start = performance.now();
    let previous = -1;
    const tick = (now: number) => {
      const next = Math.min(text.length, Math.floor((now - start) / speed));
      if (next !== previous) {
        previous = next;
        setCount(next);
      }
      if (next < text.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, speed, revision, reduced]);
  return (
    <>
      {text.slice(0, count)}
      <span className="caret" />
    </>
  );
}
export type DemoState = ReturnType<typeof useDemo>;
export function Tee({ size = 44 }: { size?: number | string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-label="White T-shirt with a small blue logo"
      role="img"
    >
      <path
        d="M22 10l-12 6-6 14 9 4 3-6v30h32V28l3 6 9-4-6-14-12-6c-2 5-6 7-10 7s-8-2-10-7z"
        fill="#fff"
        stroke="#c9c2b6"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="26" r="2.5" fill="#3d7bff" />
    </svg>
  );
}
export function DemoGreeting() {
  return (
    <div className="row-flex" style={{ justifyContent: 'space-between' }}>
      <div>
        <div className="t-foot fg2">Good morning</div>
        <div className="t-large">Hub</div>
      </div>
      <div className="orb" style={{ width: 48, height: 48 }} />
    </div>
  );
}
export function DemoChat({ demo: d }: { demo: DemoState }) {
  const previous = d.phase === 'typing' ? d.previous : null;
  const phase = previous?.phase || d.phase;
  const step = previous?.step ?? d.step;
  const s = previous ? (scenarios[previous.selected] as Scenario) : d.scenario;
  if (phase === 'idle' || phase === 'typing') return <div className="demo-chat-empty" />;
  return (
    <ViewTransition key={s.id} name="demo-chat" default="none" share="demo-swap" enter="demo-swap">
      <div className="demo-chat" aria-live="polite">
        {'photo' in s && (
          <div className="photo">
            <Tee size="70%" />
          </div>
        )}
        <div className="bubble-me">{s.text}</div>
        <div className="card mt3">
          <div className="steps">
            {s.steps.map(([t], i) => (
              <div
                key={t}
                className={`step ${phase === 'running' ? (i === step ? 'now' : i > step ? 'todo' : '') : ''}`}
              >
                <div className="st">{t}</div>
              </div>
            ))}
            <div
              className={`step ${phase === 'confirm' ? 'ask' : phase === 'running' ? 'todo' : ''}`}
            >
              <div className="st">
                {phase === 'cancelled'
                  ? 'Cancelled. Nothing was sent.'
                  : phase === 'confirm'
                    ? 'Waiting for your OK'
                    : phase === 'done' && 'done' in s
                      ? s.done
                      : 'Done'}
              </div>
            </div>
          </div>
          {phase === 'done' && 'products' in s && (
            <div className="products">
              {[
                ['#f6f3ee', '₫129k'],
                ['#eef2fb', '₫159k'],
                ['#f3eefb', '₫189k'],
              ].map(([bg, p]) => (
                <div key={p} className="product">
                  <div className="im" style={{ background: bg }}>
                    <Tee />
                  </div>
                  <b>{p}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ViewTransition>
  );
}
export function ScenarioList({ demo: d }: { demo: DemoState }) {
  return (
    <>
      {scenarios.map((s, i) => (
        <button
          type="button"
          key={s.id}
          className={`scn press ${i === d.selected ? 'on' : ''}`}
          onClick={() => d.start(i)}
          aria-pressed={i === d.selected}
        >
          <span className="ic" style={{ background: s.color }}>
            <Icon name={s.icon} className="sm" />
          </span>
          <span>
            {s.title}
            <small>{s.sub}</small>
          </span>
        </button>
      ))}
    </>
  );
}
export function DemoOverlay({ demo: d }: { demo: DemoState }) {
  if (d.phase === 'confirm')
    return (
      <>
        <div className="scrim demo-scrim" style={{ borderRadius: 'inherit' }} />
        <div
          className="sheet glass thick abs demo-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Send this message?"
          style={{ left: 0, right: 0, bottom: 0, zIndex: 30 }}
        >
          <div className="grabber" />
          <div className="row-flex">
            <Icon name="shieldCheck" />
            <b>Send this message?</b>
          </div>
          <div className="card mt3" style={{ padding: 12 }}>
            <div className="t-foot fg2">To Lan · Zalo</div>
            <div>Running 10 min late</div>
          </div>
          <button type="button" className="btn block glass tint press mt3" onClick={d.approve}>
            Send
          </button>
          <button type="button" className="btn block plain mt2" onClick={d.cancel}>
            Cancel
          </button>
        </div>
      </>
    );
  if (d.phase === 'limit')
    return (
      <>
        <div className="scrim demo-scrim" style={{ borderRadius: 'inherit' }} />
        <div
          className="sheet glass thick abs demo-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Background tasks are a Pro feature"
          style={{ left: 0, right: 0, bottom: 0, zIndex: 30 }}
        >
          <div className="grabber" />
          <div className="t-title3">Background tasks are a Pro feature</div>
          <p className="t-sub fg2">
            Pro runs 4 at once while you keep using your phone. Lifetime and Team include it too.
          </p>
          <a className="btn block glass tint press mt3" href="/#pricing">
            See plans
          </a>
          <button type="button" className="btn block plain mt2" onClick={() => d.setPhase('done')}>
            Run one now
          </button>
        </div>
      </>
    );
  if ('pip' in d.scenario && d.phase === 'running')
    return (
      <div className="pip glass float demo-pip">
        <b>Grab</b>
        <div className="progress" style={{ '--v': `${30 + d.step * 30}%` } as React.CSSProperties}>
          <i />
        </div>
        <div className="fg2" style={{ marginTop: 6 }}>
          Running on hidden screen
        </div>
      </div>
    );
  if ('pip' in d.scenario && d.phase === 'done')
    return (
      <div className="toast glass float abs" style={{ left: 16, right: 16, top: 64, zIndex: 20 }}>
        <Icon name="check" />
        Grab: {d.scenario.done}
        <button type="button" className="act" onClick={() => d.setPhase('idle')}>
          Open
        </button>
      </div>
    );
  return null;
}
export function DemoLog({ demo: d }: { demo: DemoState }) {
  return (
    <div aria-live="polite">
      {d.phase === 'idle' ? (
        <div className="fg2">Pick a scenario to see the plan, steps and credit use.</div>
      ) : (
        <>
          <div>
            <b>Plan</b> · {d.scenario.steps.length} steps
          </div>
          {d.scenario.steps
            .slice(0, d.phase === 'running' ? d.step : d.scenario.steps.length)
            .map(([t, c]) => (
              <div key={t}>
                <Icon name="check" className="sm" />
                {t} <span className="fg2">· {c} cr</span>
              </div>
            ))}
          {d.phase === 'confirm' && (
            <div>
              <b>Paused</b> · sending is sensitive, asking first
            </div>
          )}
          {d.phase === 'cancelled' && <div>Cancelled by you.</div>}
          {d.phase === 'done' && (
            <div>
              <b>Done</b> · {d.credits} Hub AI credits
            </div>
          )}
          {d.phase === 'limit' && (
            <div>
              <b>Not in plan</b> · <code>background.concurrent</code> = 0 on Free
            </div>
          )}
        </>
      )}
    </div>
  );
}

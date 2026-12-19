import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Cloud } from 'lucide-react';

const GUIDE_KEY = 'microbioflow.intro';

const STEPS = [
  {
    target: '[data-guide="quick-icon"], [data-guide="icons"]',
    side: 'right',
    title: 'Add a figure',
    text: 'Choose an icon on the left to add a step, or open the full icon library for more choices. Click an empty area before adding another step. With a step selected, choosing an icon replaces its image.'
  },
  {
    target: '[data-guide="labels"], [data-guide="new-step"]',
    side: 'right',
    title: 'Edit and move a step',
    text: 'Type the title and details under an icon. Drag the icon to move the step. Select it and open the right panel to edit parameters or add a branch.'
  },
  {
    target: '[data-guide="arrows"]',
    side: 'below',
    title: 'Draw a connection',
    text: 'In Illustration mode, choose Draw arrow. Drag from one icon to another or click the two icons in order. Press Esc when you finish connecting steps.'
  },
  {
    target: '[data-guide="font"]',
    side: 'below',
    title: 'Set the figure text size',
    text: 'Use Text size to resize titles, details, parameters, and arrow labels together. The same size is used when you export your figure.'
  },
  {
    target: '[data-guide="layout"]',
    side: 'below',
    title: 'Arrange the diagram',
    text: 'Auto-Layout arranges steps by their connections. Use Fit View in the lower-right corner to see the whole figure.'
  },
  {
    target: '[data-guide="export"]',
    side: 'below',
    title: 'Export your figure',
    text: 'Export the current view as a PNG or JPEG, or save the diagram as a JSON project file.'
  }
] as const;

export function getInitialGuideStep() {
  try {
    return localStorage.getItem(GUIDE_KEY) ? null : 0;
  } catch {
    return 0;
  }
}

interface IntroGuideProps {
  step: number;
  onStepChange: (step: number | null) => void;
}

export function IntroGuide({ step, onStepChange }: IntroGuideProps) {
  const page = STEPS[step];
  const bubbleRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [position, setPosition] = useState({ left: 16, top: 100, tailX: 24, tailY: 24, side: '' });
  const [highlight, setHighlight] = useState<DOMRect | null>(null);
  const lastStep = step === STEPS.length - 1;

  useLayoutEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    let frame = 0;
    const update = () => {
      const bubble = bubbleRef.current;
      if (!bubble) return;
      const target = page.target.split(', ').map(selector => document.querySelector(selector)).find(Boolean);
      const rect = target?.getBoundingClientRect();
      const visible = rect && rect.width > 0 && rect.height > 0
        && rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight;
      const clamp = (value: number, limit: number, size: number) => Math.max(12, Math.min(value, limit - size - 12));
      if (!visible) {
        setHighlight(null);
        setPosition({ left: clamp(16, innerWidth, bubble.offsetWidth), top: clamp(110, innerHeight, bubble.offsetHeight), tailX: 0, tailY: 0, side: '' });
        return;
      }
      setHighlight(rect);
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      if (page.side === 'right' && rect.right + bubble.offsetWidth + 30 < innerWidth) {
        const top = clamp(centerY - 36, innerHeight, bubble.offsetHeight);
        setPosition({ left: rect.right + 16, top, tailX: 0, tailY: centerY - top, side: 'left' });
      } else {
        const above = rect.bottom + bubble.offsetHeight + 24 > innerHeight && rect.top > bubble.offsetHeight + 24;
        const left = clamp(centerX - bubble.offsetWidth / 2, innerWidth, bubble.offsetWidth);
        const top = clamp(above ? rect.top - bubble.offsetHeight - 16 : rect.bottom + 16, innerHeight, bubble.offsetHeight);
        const tailX = Math.max(22, Math.min(centerX - left, bubble.offsetWidth - 22));
        setPosition({ left, top, tailX, tailY: 0, side: above ? 'bottom' : 'top' });
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    const canvas = document.querySelector('.canvas-background');
    const resize = new ResizeObserver(schedule);
    if (canvas) resize.observe(canvas);
    if (bubbleRef.current) resize.observe(bubbleRef.current);
    const changes = new MutationObserver(schedule);
    changes.observe(document.getElementById('root')!, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pointerup', schedule);
    window.addEventListener('click', schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      changes.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pointerup', schedule);
      window.removeEventListener('click', schedule);
    };
  }, [page]);

  const close = (choice: 'skipped' | 'completed') => {
    try {
      localStorage.setItem(GUIDE_KEY, choice);
    } catch {
      // The walkthrough can still be dismissed when browser storage is unavailable.
    }
    onStepChange(null);
    document.querySelector<HTMLButtonElement>('[data-guide="replay"]')?.focus();
  };

  return (
    <>
      {highlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-40 rounded-lg ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-50"
          style={{ left: highlight.left, top: highlight.top, width: highlight.width, height: highlight.height }}
        />
      )}
      <section
        ref={bubbleRef}
        aria-labelledby="intro-heading"
        className="fixed z-40 w-[316px] max-w-[calc(100vw-24px)] rounded-[28px] border border-blue-200 bg-white p-4 shadow-xl shadow-blue-950/15"
        style={{ left: position.left, top: position.top }}
      >
        {position.side && (
          <span
            aria-hidden="true"
            className={`absolute size-3.5 rotate-45 border-blue-200 bg-white ${position.side === 'left'
              ? '-left-[8px] -translate-y-1/2 border-b border-l'
              : position.side === 'top' ? '-top-[8px] -translate-x-1/2 border-l border-t'
              : '-bottom-[8px] -translate-x-1/2 border-b border-r'}`}
            style={position.side === 'left' ? { top: position.tailY } : { left: position.tailX }}
          />
        )}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
            <Cloud className="size-4" aria-hidden="true" />
            Quick tour · {step + 1} of {STEPS.length}
          </span>
          <button type="button" onClick={() => close('skipped')} className="rounded px-1 text-xs font-medium text-slate-600 hover:text-blue-700">
            Skip tour
          </button>
        </div>
        <h2 id="intro-heading" ref={headingRef} tabIndex={-1} className="text-sm font-bold text-slate-900 outline-none">
          {page.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{page.text}</p>
        <div className="mt-3.5 flex items-center justify-end gap-2">
          {step > 0 && (
            <button type="button" onClick={() => onStepChange(step - 1)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100">
              <ArrowLeft className="size-3.5" /> Back
            </button>
          )}
          <button
            type="button"
            onClick={() => lastStep ? close('completed') : onStepChange(step + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
          >
            {lastStep ? 'Finish tour' : 'Next'}
            {!lastStep && <ArrowRight className="size-3.5" />}
          </button>
        </div>
      </section>
    </>
  );
}

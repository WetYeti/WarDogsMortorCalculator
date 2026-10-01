import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeftRight, Check, ChevronDown, Copy, Crosshair, RotateCcw } from "lucide-react";
import {
  SAMPLE_TARGET,
  SAMPLE_YOU,
  SELF_CHECK,
  VIDEO_NOTE,
  computeRange,
  formatMeters,
  parseMark,
  rangeCallout,
  type Mark,
} from "@/lib/range";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [you, setYou] = useState(SAMPLE_YOU);
  const [target, setTarget] = useState(SAMPLE_TARGET);
  const [mathOpen, setMathOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const youMark = useMemo(() => parseMark(you), [you]);
  const targetMark = useMemo(() => parseMark(target), [target]);
  const range = useMemo(() => {
    if (!youMark.ok || !targetMark.ok) return null;
    return computeRange(youMark, targetMark);
  }, [youMark, targetMark]);

  useEffect(() => {
    setCopied(false);
  }, [range?.whole, range?.tenth]);

  async function copyMeters() {
    if (!range) return;
    const text = String(range.whole);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
  }

  const callout = range ? rangeCallout(range.whole) : null;
  const calloutTone =
    range == null ? "idle" : range.whole < 700 ? "near" : range.whole <= 1500 ? "mid" : "far";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-5 px-4 pt-6 pb-12">
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 grid size-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-amber"
        >
          <Crosshair className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-widest text-amber uppercase">Wardogs</p>
          <h1 className="font-display text-4xl leading-none font-semibold text-balance text-fg">
            Range Calculator
          </h1>
          <p className="mt-2 max-w-sm text-base leading-normal text-pretty text-muted">
            Paste the gun and the target. Straight-line meters, with the proof.
          </p>
        </div>
      </header>

      {!SELF_CHECK.ok ? (
        <p role="alert" className="rounded-md border border-danger bg-surface px-3 py-2 text-sm text-danger">
          Self-check failed. Do not trust this range. {SELF_CHECK.detail}
        </p>
      ) : (
        <p className="sr-only">Self-check passed. Sample range is {SELF_CHECK.detail}.</p>
      )}

      <section className="flex flex-col gap-3" aria-label="Marks">
        <MarkField
          id="you-mark"
          label="You / gun"
          value={you}
          placeholder={SAMPLE_YOU}
          mark={youMark}
          onChange={setYou}
        />
        <MarkField
          id="target-mark"
          label="Target"
          value={target}
          placeholder={SAMPLE_TARGET}
          mark={targetMark}
          onChange={setTarget}
        />
        <div className="grid grid-cols-3 gap-2">
          <ToolButton
            label="Swap"
            onClick={() => {
              setYou(target);
              setTarget(you);
            }}
          >
            <ArrowLeftRight className="size-4" strokeWidth={1.75} />
          </ToolButton>
          <ToolButton
            label="Sample"
            onClick={() => {
              setYou(SAMPLE_YOU);
              setTarget(SAMPLE_TARGET);
            }}
          >
            <Crosshair className="size-4" strokeWidth={1.75} />
          </ToolButton>
          <ToolButton
            label="Clear"
            onClick={() => {
              setYou("");
              setTarget("");
            }}
          >
            <RotateCcw className="size-4" strokeWidth={1.75} />
          </ToolButton>
        </div>
      </section>

      <section
        aria-live="polite"
        className="rounded-lg border border-border bg-surface px-4 py-5"
        data-meters={range ? String(range.whole) : ""}
        data-tenth={range?.tenth ?? ""}
      >
        <p className="font-mono text-xs tracking-widest text-muted uppercase">Range</p>
        {range ? (
          <>
            <p className="mt-2 font-mono leading-none text-amber tabular-nums">
              <span className="text-6xl font-medium">{formatMeters(range.whole)}</span>
              <span className="ml-2 text-2xl">m</span>
            </p>
            <p className="mt-3 font-mono text-sm text-muted tabular-nums">
              <span className="text-fg">{range.tenth}</span> m to one decimal
            </p>
            <p
              data-callout={calloutTone}
              className={
                "mt-4 border-l-2 pl-3 text-base leading-snug text-fg " +
                (calloutTone === "far"
                  ? "border-danger"
                  : calloutTone === "near"
                    ? "border-amber"
                    : "border-muted")
              }
            >
              {callout}
            </p>
            {range.videoExample ? (
              <p className="mt-3 text-sm leading-normal text-pretty text-muted">{VIDEO_NOTE}</p>
            ) : null}
            {range.stepMeters !== range.whole ? (
              <p className="mt-3 text-sm leading-normal text-pretty text-muted">
                The 2-decimal steps land on {formatMeters(range.stepMeters)} m. The dial uses the full
                square root.
              </p>
            ) : null}
            <button
              type="button"
              onClick={copyMeters}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-amber text-base font-semibold text-amber-ink transition-opacity duration-150 hover:opacity-90 active:opacity-80"
            >
              {copied ? (
                <Check className="size-4" strokeWidth={2} />
              ) : (
                <Copy className="size-4" strokeWidth={2} />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </>
        ) : (
          <div className="mt-2">
            <p className="font-mono text-6xl leading-none text-subtle tabular-nums">—</p>
            <p className="mt-3 text-base text-muted">
              {youMark.ok || targetMark.ok
                ? "Waiting on both marks."
                : you.trim() || target.trim()
                  ? "Fix the marks above."
                  : "Paste both marks."}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-border bg-surface">
        <button
          type="button"
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left"
          aria-expanded={mathOpen}
          aria-controls="math-panel"
          onClick={() => setMathOpen((open) => !open)}
        >
          <span className="font-display text-xl leading-none font-semibold tracking-wide text-fg">
            Show the math
          </span>
          <ChevronDown
            className={
              "size-5 shrink-0 text-amber transition-transform duration-150 " +
              (mathOpen ? "rotate-180" : "")
            }
            strokeWidth={1.75}
          />
        </button>
        {mathOpen ? (
          <div id="math-panel" className="border-t border-border px-4 py-4">
            {range ? (
              <ol className="flex flex-col gap-2">
                {range.steps.map((step, index) => (
                  <li key={step} className="flex gap-3 font-mono text-sm leading-normal text-fg tabular-nums">
                    <span className="w-4 shrink-0 text-right text-amber">{index + 1}</span>
                    <span className="min-w-0 break-words">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm leading-normal text-muted">
                The steps show up once both marks parse.
              </p>
            )}
          </div>
        ) : null}
      </section>

      <section className="rounded-lg border border-border bg-surface px-4 py-4">
        <h2 className="font-display text-xl leading-none font-semibold tracking-wide text-fg">On the gun</h2>
        <p className="mt-2 text-base leading-normal text-pretty text-muted">
          Middle-click the target to drop the warning marker, slew the tube until the diamond is centered,
          set RNG to the meter value (interpolate between the nearest ticks).
        </p>
      </section>

      <footer className="text-sm leading-normal text-pretty text-muted">
        Straight-line map distance. Terrain and obstructions still block the shell. a² + b² = c², then ×100
        for meters.
      </footer>
    </main>
  );
}

function MarkField({
  id,
  label,
  value,
  placeholder,
  mark,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  mark: Mark;
  onChange: (value: string) => void;
}) {
  const errorId = `${id}-error`;
  const readId = `${id}-read`;
  const invalid = !mark.ok && !mark.empty;
  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span className="font-mono text-xs tracking-widest text-muted uppercase">{label}</span>
      <textarea
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : readId}
        className={
          "min-h-24 w-full resize-y rounded-md border bg-surface-2 px-3 py-3 font-mono text-base leading-normal text-fg tabular-nums outline-none placeholder:text-subtle focus-visible:border-amber " +
          (invalid ? "border-danger" : "border-border")
        }
      />
      {!mark.ok && !mark.empty ? (
        <span id={errorId} className="text-sm leading-normal text-danger">
          {mark.error}
        </span>
      ) : mark.ok ? (
        <span id={readId} className="font-mono text-xs text-muted tabular-nums">
          X {formatAxis(mark.x)} · Y {formatAxis(mark.y)}
        </span>
      ) : (
        <span id={readId} className="sr-only">
          Empty
        </span>
      )}
    </label>
  );
}

function formatAxis(n: number): string {
  const sign = n < 0 ? "−" : "";
  const body = Math.abs(n)
    .toFixed(4)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
  return sign + body;
}

function ToolButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 items-center justify-center gap-2 rounded-md border border-border bg-surface text-sm font-medium text-fg transition-opacity duration-150 hover:opacity-90 active:opacity-80"
    >
      {children}
      {label}
    </button>
  );
}

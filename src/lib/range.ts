/** War Dogs straight-line range. X/Y only. All math stays in the browser. */

const MINUS = "−";
const TIMES = "×";

export const SAMPLE_YOU = "x98.43, y110.38";
export const SAMPLE_TARGET = "x94.53, y109.03";

export const VIDEO_NOTE =
  "Rough intermediate rounding in the video lands near 412 m.";

export type Mark =
  | { ok: true; x: number; y: number }
  | { ok: false; empty: true }
  | { ok: false; empty: false; error: string };

export interface RangeResult {
  /** Full √(Δx² + Δy²) × 100, before rounding. */
  exactMeters: number;
  /** Nearest whole meter — the RNG dial. */
  whole: number;
  /** Exact meters to one decimal. */
  tenth: string;
  /** Guide-style 2-decimal walk, which can land 1 m off the dial. */
  stepMeters: number;
  steps: readonly string[];
  /** True only for the video's you/target pair. */
  videoExample: boolean;
}

const LABELED =
  /(?:^|[^A-Za-z0-9_])([xy])\s*[:=]?\s*(-?\d+(?:\.\d+)?)/gi;
const NUMBER = /-?\d+(?:\.\d+)?/g;

/** Round half away from zero. Avoids Math.round's half-up-toward-+∞ on negatives. */
export function roundTo(n: number, places: number): number {
  if (!Number.isFinite(n)) return n;
  const sign = n < 0 ? -1 : 1;
  const shifted = Number(`${Math.abs(n)}e${places}`);
  if (!Number.isFinite(shifted)) {
    const factor = 10 ** places;
    return sign * (Math.round(Math.abs(n) * factor) / factor);
  }
  return sign * Number(`${Math.round(shifted)}e-${places}`);
}

function fmtCoord(n: number): string {
  const sign = n < 0 ? MINUS : "";
  const trimmed = roundTo(Math.abs(n), 4)
    .toFixed(4)
    .replace(/0+$/, "")
    .replace(/\.$/, "");
  return sign + (trimmed === "" ? "0" : trimmed);
}

function fmtPlaces(n: number, places: number): string {
  const rounded = roundTo(n, places);
  const sign = rounded < 0 ? MINUS : "";
  return sign + Math.abs(rounded).toFixed(places);
}

function squareTerm(roundedDelta: number): string {
  const body = fmtPlaces(roundedDelta, 2);
  return roundedDelta < 0 ? `(${body})²` : `${body}²`;
}

export function parseMark(input: string): Mark {
  const text = input.trim();
  if (!text) return { ok: false, empty: true };

  const labeled = new RegExp(LABELED.source, "gi");
  const found: { x?: number; y?: number } = {};
  for (const match of text.matchAll(labeled)) {
    const axis = match[1].toLowerCase() as "x" | "y";
    if (found[axis] === undefined) found[axis] = Number(match[2]);
  }
  if (found.x !== undefined && found.y !== undefined && Number.isFinite(found.x) && Number.isFinite(found.y)) {
    return { ok: true, x: found.x, y: found.y };
  }

  const nums = text.match(new RegExp(NUMBER.source, "g"));
  if (!nums || nums.length < 2) {
    return { ok: false, empty: false, error: "Need both an X and a Y." };
  }
  const x = Number(nums[0]);
  const y = Number(nums[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return { ok: false, empty: false, error: "Need both an X and a Y." };
  }
  return { ok: true, x, y };
}

export function rangeCallout(wholeMeters: number): string {
  if (wholeMeters < 700) return "Inside mortar reach (~600–700 m)";
  if (wholeMeters <= 1500) return "Likely artillery, check your gun";
  return "Out of practical tube range";
}

function isVideoExample(you: { x: number; y: number }, target: { x: number; y: number }): boolean {
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  return near(you.x, 98.43) && near(you.y, 110.38) && near(target.x, 94.53) && near(target.y, 109.03);
}

export function computeRange(
  you: { x: number; y: number },
  target: { x: number; y: number },
): RangeResult {
  const dx = you.x - target.x;
  const dy = you.y - target.y;
  const dxR = roundTo(dx, 2);
  const dyR = roundTo(dy, 2);
  const dx2 = roundTo(dxR * dxR, 2);
  const dy2 = roundTo(dyR * dyR, 2);
  const sum = roundTo(dx2 + dy2, 2);
  const root = roundTo(Math.sqrt(Math.max(0, sum)), 2);
  const stepMeters = Math.round(root * 100);

  const exactMeters = Math.hypot(dx, dy) * 100;
  const whole = Math.round(exactMeters);
  const tenth = exactMeters.toFixed(1);

  const dxShown = fmtPlaces(dxR, 2);
  const dyShown = fmtPlaces(dyR, 2);
  const dx2Shown = fmtPlaces(dx2, 2);
  const dy2Shown = fmtPlaces(dy2, 2);
  const sumShown = fmtPlaces(sum, 2);
  const rootShown = fmtPlaces(root, 2);
  const stepLabel = stepMeters.toLocaleString("en-US");

  const steps = [
    `X: ${fmtCoord(you.x)} ${MINUS} ${fmtCoord(target.x)} = ${dxShown}`,
    `${squareTerm(dxR)} = ${dx2Shown}`,
    `Y: ${fmtCoord(you.y)} ${MINUS} ${fmtCoord(target.y)} = ${dyShown}`,
    `${squareTerm(dyR)} = ${dy2Shown}`,
    `${dx2Shown} + ${dy2Shown} = ${sumShown}`,
    `√${sumShown} = ${rootShown}`,
    `${rootShown} ${TIMES} 100 = ${stepLabel} m`,
  ] as const;

  return {
    exactMeters,
    whole,
    tenth,
    stepMeters,
    steps,
    videoExample: isVideoExample(you, target),
  };
}

export function formatMeters(whole: number): string {
  return whole.toLocaleString("en-US");
}

const EXPECTED_STEPS = [
  `X: 98.43 ${MINUS} 94.53 = 3.90`,
  "3.90² = 15.21",
  `Y: 110.38 ${MINUS} 109.03 = 1.35`,
  "1.35² = 1.82",
  "15.21 + 1.82 = 17.03",
  "√17.03 = 4.13",
  `4.13 ${TIMES} 100 = 413 m`,
];

const PARSE_CASES: Array<[string, number, number]> = [
  ["x98.43, y110.38", 98.43, 110.38],
  ["x98.43 y110.38", 98.43, 110.38],
  ["X: 98.43 Y: 110.38", 98.43, 110.38],
  ["X=98.43 Y=110.38", 98.43, 110.38],
  ["98.43, 110.38", 98.43, 110.38],
  ["98.43 110.38", 98.43, 110.38],
  ["y110.38, x98.43", 98.43, 110.38],
  ["x98.43,y110.38", 98.43, 110.38],
  ["  X : 98.43   Y : 110.38  ", 98.43, 110.38],
  ["gun is x98.43, y110.38, z4.2 heading 12", 98.43, 110.38],
  ["-3.5, 8", -3.5, 8],
  ["x-3.5 y8.25", -3.5, 8.25],
  ["98.43, 110.38, 7", 98.43, 110.38],
  ["Y=110.38, X=98.43", 98.43, 110.38],
];

export function runSelfCheck(): { ok: boolean; detail: string } {
  const problems: string[] = [];
  for (const [input, x, y] of PARSE_CASES) {
    const parsed = parseMark(input);
    if (!parsed.ok || Math.abs(parsed.x - x) > 1e-9 || Math.abs(parsed.y - y) > 1e-9) {
      problems.push(`parse failed: ${input} → ${JSON.stringify(parsed)}`);
    }
  }
  for (const bad of ["", "   ", "x98.43", "hello", "12", "y only"]) {
    const parsed = parseMark(bad);
    if (parsed.ok) problems.push(`should reject: ${JSON.stringify(bad)}`);
  }
  const you = parseMark(SAMPLE_YOU);
  const target = parseMark(SAMPLE_TARGET);
  if (!you.ok || !target.ok) {
    problems.push("sample marks did not parse");
  } else {
    const range = computeRange(you, target);
    if (range.whole !== 413) problems.push(`whole ${range.whole} !== 413`);
    if (range.tenth !== "412.7") problems.push(`tenth ${range.tenth} !== 412.7`);
    if (range.stepMeters !== 413) problems.push(`steps ${range.stepMeters} !== 413`);
    if (!range.videoExample) problems.push("video example flag missing");
    range.steps.forEach((step, i) => {
      if (step !== EXPECTED_STEPS[i]) problems.push(`step ${i + 1}: ${step} !== ${EXPECTED_STEPS[i]}`);
    });
    if (rangeCallout(413) !== "Inside mortar reach (~600–700 m)") problems.push("callout 413");
    if (rangeCallout(699) !== "Inside mortar reach (~600–700 m)") problems.push("callout 699");
    if (rangeCallout(700) !== "Likely artillery, check your gun") problems.push("callout 700");
    if (rangeCallout(1500) !== "Likely artillery, check your gun") problems.push("callout 1500");
    if (rangeCallout(1501) !== "Out of practical tube range") problems.push("callout 1501");
  }
  if (problems.length === 0) return { ok: true, detail: "413 m" };
  return { ok: false, detail: problems.join(" | ") };
}

export const SELF_CHECK = runSelfCheck();

if (!SELF_CHECK.ok) {
  console.error("Wardogs range self-check failed:", SELF_CHECK.detail);
}

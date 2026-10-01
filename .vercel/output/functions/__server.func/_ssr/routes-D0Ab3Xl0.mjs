import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as ChevronDown, i as Copy, n as RotateCcw, o as Check, r as Crosshair, s as ArrowLeftRight } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-D0Ab3Xl0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** War Dogs straight-line range. X/Y only. All math stays in the browser. */
var MINUS = "−";
var TIMES = "×";
var SAMPLE_YOU = "x98.43, y110.38";
var SAMPLE_TARGET = "x94.53, y109.03";
var VIDEO_NOTE = "Rough intermediate rounding in the video lands near 412 m.";
var LABELED = /(?:^|[^A-Za-z0-9_])([xy])\s*[:=]?\s*(-?\d+(?:\.\d+)?)/gi;
var NUMBER = /-?\d+(?:\.\d+)?/g;
/** Round half away from zero. Avoids Math.round's half-up-toward-+∞ on negatives. */
function roundTo(n, places) {
	if (!Number.isFinite(n)) return n;
	const sign = n < 0 ? -1 : 1;
	const shifted = Number(`${Math.abs(n)}e${places}`);
	if (!Number.isFinite(shifted)) {
		const factor = 10 ** places;
		return sign * (Math.round(Math.abs(n) * factor) / factor);
	}
	return sign * Number(`${Math.round(shifted)}e-${places}`);
}
function fmtCoord(n) {
	const sign = n < 0 ? MINUS : "";
	const trimmed = roundTo(Math.abs(n), 4).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
	return sign + (trimmed === "" ? "0" : trimmed);
}
function fmtPlaces(n, places) {
	const rounded = roundTo(n, places);
	return (rounded < 0 ? MINUS : "") + Math.abs(rounded).toFixed(places);
}
function squareTerm(roundedDelta) {
	const body = fmtPlaces(roundedDelta, 2);
	return roundedDelta < 0 ? `(${body})²` : `${body}²`;
}
function parseMark(input) {
	const text = input.trim();
	if (!text) return {
		ok: false,
		empty: true
	};
	const labeled = new RegExp(LABELED.source, "gi");
	const found = {};
	for (const match of text.matchAll(labeled)) {
		const axis = match[1].toLowerCase();
		if (found[axis] === void 0) found[axis] = Number(match[2]);
	}
	if (found.x !== void 0 && found.y !== void 0 && Number.isFinite(found.x) && Number.isFinite(found.y)) return {
		ok: true,
		x: found.x,
		y: found.y
	};
	const nums = text.match(new RegExp(NUMBER.source, "g"));
	if (!nums || nums.length < 2) return {
		ok: false,
		empty: false,
		error: "Need both an X and a Y."
	};
	const x = Number(nums[0]);
	const y = Number(nums[1]);
	if (!Number.isFinite(x) || !Number.isFinite(y)) return {
		ok: false,
		empty: false,
		error: "Need both an X and a Y."
	};
	return {
		ok: true,
		x,
		y
	};
}
function rangeCallout(wholeMeters) {
	if (wholeMeters < 700) return "Inside mortar reach (~600–700 m)";
	if (wholeMeters <= 1500) return "Likely artillery, check your gun";
	return "Out of practical tube range";
}
function isVideoExample(you, target) {
	const near = (a, b) => Math.abs(a - b) < 1e-6;
	return near(you.x, 98.43) && near(you.y, 110.38) && near(target.x, 94.53) && near(target.y, 109.03);
}
function computeRange(you, target) {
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
	return {
		exactMeters,
		whole,
		tenth,
		stepMeters,
		steps: [
			`X: ${fmtCoord(you.x)} ${MINUS} ${fmtCoord(target.x)} = ${dxShown}`,
			`${squareTerm(dxR)} = ${dx2Shown}`,
			`Y: ${fmtCoord(you.y)} ${MINUS} ${fmtCoord(target.y)} = ${dyShown}`,
			`${squareTerm(dyR)} = ${dy2Shown}`,
			`${dx2Shown} + ${dy2Shown} = ${sumShown}`,
			`√${sumShown} = ${rootShown}`,
			`${rootShown} ${TIMES} 100 = ${stepLabel} m`
		],
		videoExample: isVideoExample(you, target)
	};
}
function formatMeters(whole) {
	return whole.toLocaleString("en-US");
}
var EXPECTED_STEPS = [
	`X: 98.43 ${MINUS} 94.53 = 3.90`,
	"3.90² = 15.21",
	`Y: 110.38 ${MINUS} 109.03 = 1.35`,
	"1.35² = 1.82",
	"15.21 + 1.82 = 17.03",
	"√17.03 = 4.13",
	`4.13 ${TIMES} 100 = 413 m`
];
var PARSE_CASES = [
	[
		"x98.43, y110.38",
		98.43,
		110.38
	],
	[
		"x98.43 y110.38",
		98.43,
		110.38
	],
	[
		"X: 98.43 Y: 110.38",
		98.43,
		110.38
	],
	[
		"X=98.43 Y=110.38",
		98.43,
		110.38
	],
	[
		"98.43, 110.38",
		98.43,
		110.38
	],
	[
		"98.43 110.38",
		98.43,
		110.38
	],
	[
		"y110.38, x98.43",
		98.43,
		110.38
	],
	[
		"x98.43,y110.38",
		98.43,
		110.38
	],
	[
		"  X : 98.43   Y : 110.38  ",
		98.43,
		110.38
	],
	[
		"gun is x98.43, y110.38, z4.2 heading 12",
		98.43,
		110.38
	],
	[
		"-3.5, 8",
		-3.5,
		8
	],
	[
		"x-3.5 y8.25",
		-3.5,
		8.25
	],
	[
		"98.43, 110.38, 7",
		98.43,
		110.38
	],
	[
		"Y=110.38, X=98.43",
		98.43,
		110.38
	]
];
function runSelfCheck() {
	const problems = [];
	for (const [input, x, y] of PARSE_CASES) {
		const parsed = parseMark(input);
		if (!parsed.ok || Math.abs(parsed.x - x) > 1e-9 || Math.abs(parsed.y - y) > 1e-9) problems.push(`parse failed: ${input} → ${JSON.stringify(parsed)}`);
	}
	for (const bad of [
		"",
		"   ",
		"x98.43",
		"hello",
		"12",
		"y only"
	]) if (parseMark(bad).ok) problems.push(`should reject: ${JSON.stringify(bad)}`);
	const you = parseMark(SAMPLE_YOU);
	const target = parseMark(SAMPLE_TARGET);
	if (!you.ok || !target.ok) problems.push("sample marks did not parse");
	else {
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
	if (problems.length === 0) return {
		ok: true,
		detail: "413 m"
	};
	return {
		ok: false,
		detail: problems.join(" | ")
	};
}
var SELF_CHECK = runSelfCheck();
if (!SELF_CHECK.ok) console.error("Wardogs range self-check failed:", SELF_CHECK.detail);
function Home() {
	const [you, setYou] = (0, import_react.useState)(SAMPLE_YOU);
	const [target, setTarget] = (0, import_react.useState)(SAMPLE_TARGET);
	const [mathOpen, setMathOpen] = (0, import_react.useState)(true);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const youMark = (0, import_react.useMemo)(() => parseMark(you), [you]);
	const targetMark = (0, import_react.useMemo)(() => parseMark(target), [target]);
	const range = (0, import_react.useMemo)(() => {
		if (!youMark.ok || !targetMark.ok) return null;
		return computeRange(youMark, targetMark);
	}, [youMark, targetMark]);
	(0, import_react.useEffect)(() => {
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
	const calloutTone = range == null ? "idle" : range.whole < 700 ? "near" : range.whole <= 1500 ? "mid" : "far";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex w-full max-w-lg flex-col gap-5 px-4 pt-6 pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "mt-1 grid size-11 shrink-0 place-items-center rounded-md border border-border bg-surface text-amber",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, {
						className: "size-5",
						strokeWidth: 1.75
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-xs tracking-widest text-amber uppercase",
							children: "Wardogs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-4xl leading-none font-semibold text-balance text-fg",
							children: "Range Calculator"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-sm text-base leading-normal text-pretty text-muted",
							children: "Paste the gun and the target. Straight-line meters, with the proof."
						})
					]
				})]
			}),
			!SELF_CHECK.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "alert",
				className: "rounded-md border border-danger bg-surface px-3 py-2 text-sm text-danger",
				children: ["Self-check failed. Do not trust this range. ", SELF_CHECK.detail]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "sr-only",
				children: [
					"Self-check passed. Sample range is ",
					SELF_CHECK.detail,
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-3",
				"aria-label": "Marks",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkField, {
						id: "you-mark",
						label: "You / gun",
						value: you,
						placeholder: SAMPLE_YOU,
						mark: youMark,
						onChange: setYou
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkField, {
						id: "target-mark",
						label: "Target",
						value: target,
						placeholder: SAMPLE_TARGET,
						mark: targetMark,
						onChange: setTarget
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
								label: "Swap",
								onClick: () => {
									setYou(target);
									setTarget(you);
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeftRight, {
									className: "size-4",
									strokeWidth: 1.75
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
								label: "Sample",
								onClick: () => {
									setYou(SAMPLE_YOU);
									setTarget(SAMPLE_TARGET);
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, {
									className: "size-4",
									strokeWidth: 1.75
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToolButton, {
								label: "Clear",
								onClick: () => {
									setYou("");
									setTarget("");
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
									className: "size-4",
									strokeWidth: 1.75
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-live": "polite",
				className: "rounded-lg border border-border bg-surface px-4 py-5",
				"data-meters": range ? String(range.whole) : "",
				"data-tenth": range?.tenth ?? "",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs tracking-widest text-muted uppercase",
					children: "Range"
				}), range ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 font-mono leading-none text-amber tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-6xl font-medium",
							children: formatMeters(range.whole)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-2xl",
							children: "m"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 font-mono text-sm text-muted tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-fg",
							children: range.tenth
						}), " m to one decimal"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						"data-callout": calloutTone,
						className: "mt-4 border-l-2 pl-3 text-base leading-snug text-fg " + (calloutTone === "far" ? "border-danger" : calloutTone === "near" ? "border-amber" : "border-muted"),
						children: callout
					}),
					range.videoExample ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm leading-normal text-pretty text-muted",
						children: VIDEO_NOTE
					}) : null,
					range.stepMeters !== range.whole ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm leading-normal text-pretty text-muted",
						children: [
							"The 2-decimal steps land on ",
							formatMeters(range.stepMeters),
							" m. The dial uses the full square root."
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: copyMeters,
						className: "mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-amber text-base font-semibold text-amber-ink transition-opacity duration-150 hover:opacity-90 active:opacity-80",
						children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "size-4",
							strokeWidth: 2
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
							className: "size-4",
							strokeWidth: 2
						}), copied ? "Copied" : "Copy"]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-6xl leading-none text-subtle tabular-nums",
						children: "—"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-base text-muted",
						children: youMark.ok || targetMark.ok ? "Waiting on both marks." : you.trim() || target.trim() ? "Fix the marks above." : "Paste both marks."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-lg border border-border bg-surface",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left",
					"aria-expanded": mathOpen,
					"aria-controls": "math-panel",
					onClick: () => setMathOpen((open) => !open),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display text-xl leading-none font-semibold tracking-wide text-fg",
						children: "Show the math"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
						className: "size-5 shrink-0 text-amber transition-transform duration-150 " + (mathOpen ? "rotate-180" : ""),
						strokeWidth: 1.75
					})]
				}), mathOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					id: "math-panel",
					className: "border-t border-border px-4 py-4",
					children: range ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "flex flex-col gap-2",
						children: range.steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3 font-mono text-sm leading-normal text-fg tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-4 shrink-0 text-right text-amber",
								children: index + 1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 break-words",
								children: step
							})]
						}, step))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-normal text-muted",
						children: "The steps show up once both marks parse."
					})
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-lg border border-border bg-surface px-4 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl leading-none font-semibold tracking-wide text-fg",
					children: "On the gun"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-base leading-normal text-pretty text-muted",
					children: "Middle-click the target to drop the warning marker, slew the tube until the diamond is centered, set RNG to the meter value (interpolate between the nearest ticks)."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "text-sm leading-normal text-pretty text-muted",
				children: "Straight-line map distance. Terrain and obstructions still block the shell. a² + b² = c², then ×100 for meters."
			})
		]
	});
}
function MarkField({ id, label, value, placeholder, mark, onChange }) {
	const errorId = `${id}-error`;
	const readId = `${id}-read`;
	const invalid = !mark.ok && !mark.empty;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-2",
		htmlFor: id,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-xs tracking-widest text-muted uppercase",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				id,
				value,
				placeholder,
				onChange: (event) => onChange(event.target.value),
				rows: 3,
				spellCheck: false,
				autoCapitalize: "off",
				autoCorrect: "off",
				"aria-invalid": invalid,
				"aria-describedby": invalid ? errorId : readId,
				className: "min-h-24 w-full resize-y rounded-md border bg-surface-2 px-3 py-3 font-mono text-base leading-normal text-fg tabular-nums outline-none placeholder:text-subtle focus-visible:border-amber " + (invalid ? "border-danger" : "border-border")
			}),
			!mark.ok && !mark.empty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				id: errorId,
				className: "text-sm leading-normal text-danger",
				children: mark.error
			}) : mark.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				id: readId,
				className: "font-mono text-xs text-muted tabular-nums",
				children: [
					"X ",
					formatAxis(mark.x),
					" · Y ",
					formatAxis(mark.y)
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				id: readId,
				className: "sr-only",
				children: "Empty"
			})
		]
	});
}
function formatAxis(n) {
	return (n < 0 ? "−" : "") + Math.abs(n).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
}
function ToolButton({ label, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: "flex h-12 items-center justify-center gap-2 rounded-md border border-border bg-surface text-sm font-medium text-fg transition-opacity duration-150 hover:opacity-90 active:opacity-80",
		children: [children, label]
	});
}
//#endregion
export { Home as component };

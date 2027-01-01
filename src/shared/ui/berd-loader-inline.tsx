/**
 * In-app variant of the Milan loader used for session activity (left nav,
 * responding pill). Renders the Milan architectural "M" monogram and spins
 * the crown diamond with an ease-in/ease-out rotation, then rests.
 *
 * Tunable values live in the SPIN_* constants below.
 */
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { BERD_LOADER_INLINE_LOOP_MS } from "@/shared/ui/berd-loader-timing";

/** Degrees the crown diamond rotates each loop. 360 reads as one full spin. */
const SPIN_DEGREES = 360;
/** Fraction of the loop spent spinning; the remainder is a rest hold. */
const SPIN_PORTION = 0.9;
/** cubic-bezier control points for the spin (ease-in and ease-out). */
const SPIN_EASE = "0.43 0.12 0.45 0.89";
/** Rotation center of the crown diamond in viewBox coordinates. */
const CROWN_CENTER = "512 182";

const DURATION = `${BERD_LOADER_INLINE_LOOP_MS / 1000}s`;
const HOLD_EASE = "0 0 1 1";

// Keyframes: an eased spin (0 -> SPIN_PORTION) followed by a linear rest hold
// (SPIN_PORTION -> 1). At SPIN_PORTION >= 1 there is no rest, so the hold
// keyframe is dropped — SMIL requires keyTimes to be strictly increasing.
const SPIN_IS_CONTINUOUS = SPIN_PORTION >= 1;
const SPIN_KEY_TIMES = SPIN_IS_CONTINUOUS ? "0;1" : `0;${SPIN_PORTION};1`;
const SPIN_KEY_SPLINES = SPIN_IS_CONTINUOUS
  ? SPIN_EASE
  : `${SPIN_EASE};${HOLD_EASE}`;
const SPIN_VALUES = SPIN_IS_CONTINUOUS
  ? `0 ${CROWN_CENTER};${SPIN_DEGREES} ${CROWN_CENTER}`
  : `0 ${CROWN_CENTER};${SPIN_DEGREES} ${CROWN_CENTER};${SPIN_DEGREES} ${CROWN_CENTER}`;

const MILAN_MONOGRAM_PATH =
  "M210 800V356C210 272 274 220 352 220C426 220 482 272 494 348L512 486L530 348C542 272 598 220 672 220C750 220 814 272 814 356V800H718V360C718 326 696 306 668 306C638 306 618 328 612 364L554 704H470L412 364C406 328 386 306 356 306C328 306 306 326 306 360V800H210Z";

const MILAN_CROWN_DIAMOND_PATH = "M512 128L566 182L512 236L458 182L512 128Z";

export interface BerdLoaderInlineProps extends ComponentProps<"svg"> {
  /** When false, renders the settled Milan mark without the crown spin. */
  animated?: boolean;
  /**
   * When true, marks the loader as purely decorative:
   * sets `role="none"`, `aria-hidden="true"`, and removes the label.
   */
  decorative?: boolean;
  /** Width and height of the rendered SVG box in CSS pixels. */
  size?: number;
}

function BerdLoaderInline({
  "aria-hidden": ariaHidden,
  "aria-label": ariaLabel,
  animated = true,
  className,
  color,
  decorative = false,
  height,
  role,
  size = 70,
  style,
  width,
  ...rest
}: BerdLoaderInlineProps) {
  const resolvedRole = role ?? (decorative ? "none" : "img");
  const resolvedAriaHidden = ariaHidden ?? (decorative ? true : undefined);
  const resolvedAriaLabel = ariaLabel ?? (decorative ? undefined : "Loading");

  return (
    <svg
      aria-hidden={resolvedAriaHidden}
      aria-label={resolvedAriaLabel}
      className={cn("block shrink-0", className)}
      data-slot="berd-loader-inline"
      fill="currentColor"
      height={height ?? size}
      role={resolvedRole}
      style={{
        color,
        inlineSize: width ?? size,
        blockSize: height ?? size,
        ...style,
      }}
      viewBox="120 96 784 784"
      width={width ?? size}
      xmlns="http://www.w3.org/2000/svg"
      {...rest}
    >
      <path d={MILAN_MONOGRAM_PATH} />
      <path d={MILAN_CROWN_DIAMOND_PATH} opacity="0.82">
        {animated ? (
          <animateTransform
            attributeName="transform"
            type="rotate"
            begin="0s"
            calcMode="spline"
            dur={DURATION}
            keySplines={SPIN_KEY_SPLINES}
            keyTimes={SPIN_KEY_TIMES}
            repeatCount="indefinite"
            values={SPIN_VALUES}
          />
        ) : null}
      </path>
      <circle cx="512" cy="778" r="24" opacity="0.72" />
    </svg>
  );
}

export { BerdLoaderInline };

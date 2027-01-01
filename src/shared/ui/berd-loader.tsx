import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { BERD_LOADER_LOOP_MS } from "@/shared/ui/berd-loader-timing";

const DURATION = `${BERD_LOADER_LOOP_MS / 1000}s`;
const LOOP = "indefinite";

const MILAN_PLINTH_PATH = "M188 834 H836 L822 802 H202 Z";
const MILAN_MONOGRAM_PATH =
  "M224 786 V362 C224 294 274 244 348 224 C418 244 470 294 484 372 L512 542 L540 372 C554 294 606 244 676 224 C750 244 800 294 800 362 V786 H708 V384 C708 346 690 318 660 308 C628 318 608 348 600 390 L548 708 H476 L424 390 C416 348 396 318 364 308 C334 318 316 346 316 384 V786 H224 Z";
const MILAN_CROWN_DIAMOND_PATH =
  "M512 252 C526 252 534 264 524 274 C534 264 546 272 546 286 C546 300 534 308 524 298 C534 308 526 320 512 320 C498 320 490 308 500 298 C490 308 478 300 478 286 C478 272 490 264 500 274 C490 264 498 252 512 252 Z";
const MILAN_SPIRE_PATH = "M512 100 L536 164 L512 214 L488 164 Z";

export interface BerdLoaderProps extends ComponentProps<"svg"> {
  /** When false, renders the settled Milan mark without looping animation. */
  animated?: boolean;
  /**
   * When true, marks the loader as purely decorative:
   * sets `role="none"`, `aria-hidden="true"`, and removes the label.
   */
  decorative?: boolean;
  /** Width and height of the rendered SVG box in CSS pixels. */
  size?: number;
}

function BerdLoader({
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
}: BerdLoaderProps) {
  const resolvedRole = role ?? (decorative ? "none" : "img");
  const resolvedAriaHidden = ariaHidden ?? (decorative ? true : undefined);
  const resolvedAriaLabel = ariaLabel ?? (decorative ? undefined : "Loading");

  return (
    <svg
      aria-hidden={resolvedAriaHidden}
      aria-label={resolvedAriaLabel}
      className={cn("block shrink-0", className)}
      data-slot="berd-loader"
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
      <path d={MILAN_PLINTH_PATH} opacity="0.72" />
      <path d={MILAN_SPIRE_PATH} opacity="0.88" />
      <path d={MILAN_MONOGRAM_PATH}>
        {animated ? (
          <animate
            attributeName="opacity"
            begin="0s"
            calcMode="spline"
            dur={DURATION}
            keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
            keyTimes="0;0.5;1"
            repeatCount={LOOP}
            values="1;0.68;1"
          />
        ) : null}
      </path>
      <path d={MILAN_CROWN_DIAMOND_PATH} opacity="0.9">
        {animated ? (
          <animateTransform
            attributeName="transform"
            type="rotate"
            begin="0s"
            calcMode="spline"
            dur={DURATION}
            keySplines="0.43 0.12 0.45 0.89;0 0 1 1"
            keyTimes="0;0.85;1"
            repeatCount={LOOP}
            values="0 512 286;360 512 286;360 512 286"
          />
        ) : null}
      </path>
    </svg>
  );
}

export { BerdLoader };

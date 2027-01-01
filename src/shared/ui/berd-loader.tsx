import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/cn";
import { BERD_LOADER_LOOP_MS } from "@/shared/ui/berd-loader-timing";

const DURATION = `${BERD_LOADER_LOOP_MS / 1000}s`;
const LOOP = "indefinite";

const MILAN_MONOGRAM_PATH =
  "M210 800V356C210 272 274 220 352 220C426 220 482 272 494 348L512 486L530 348C542 272 598 220 672 220C750 220 814 272 814 356V800H718V360C718 326 696 306 668 306C638 306 618 328 612 364L554 704H470L412 364C406 328 386 306 356 306C328 306 306 326 306 360V800H210Z";

const MILAN_CROWN_DIAMOND_PATH = "M512 128L566 182L512 236L458 182L512 128Z";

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
      <path d={MILAN_CROWN_DIAMOND_PATH} opacity="0.86">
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
            values="0 512 182;360 512 182;360 512 182"
          />
        ) : null}
      </path>
      <circle cx="512" cy="778" r="24" opacity="0.72">
        {animated ? (
          <animate
            attributeName="opacity"
            begin="0s"
            calcMode="spline"
            dur={DURATION}
            keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
            keyTimes="0;0.5;1"
            repeatCount={LOOP}
            values="0.45;0.95;0.45"
          />
        ) : null}
      </circle>
    </svg>
  );
}

export { BerdLoader };

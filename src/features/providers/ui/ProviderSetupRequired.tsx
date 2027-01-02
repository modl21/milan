import { VeniceApiKeyForm } from "@/features/providers/ui/VeniceApiKeyForm";

export function ProviderSetupRequired() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-dot-grid p-6">
      {/* Subtle Milan architectural Gothic-arch & rose-window backdrop */}
      <svg
        aria-hidden="true"
        data-milan-canvas-backdrop="true"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full text-foreground opacity-[0.05] dark:opacity-[0.07]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="600"
          cy="400"
          r="340"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle
          cx="600"
          cy="400"
          r="292"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="6 10"
        />
        <circle
          cx="600"
          cy="400"
          r="220"
          stroke="currentColor"
          strokeWidth="0.75"
        />
        <path
          d="M360 760 V360 C360 220 465 130 600 72 C735 130 840 220 840 360 V760"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M410 760 V376 C410 258 494 180 600 132 C706 180 790 258 790 376 V760"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <path
          d="M460 760 V420 C460 355 505 310 558 292 C585 304 596 334 600 372 C604 334 615 304 642 292 C695 310 740 355 740 420 V760"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path d="M600 42 L614 82 L600 112 L586 82 Z" fill="currentColor" />
      </svg>
      <div className="relative z-10 flex w-full justify-center">
        <VeniceApiKeyForm />
      </div>
    </div>
  );
}

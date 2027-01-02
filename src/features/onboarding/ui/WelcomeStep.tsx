import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui/button";
import { BerdIcon } from "@/shared/ui/icons/BerdIcon";
import { useProfileCapability } from "@/shared/profile/capabilities";
import {
  telemetryConsentEnforced,
  updateTelemetryEnabled,
} from "@/shared/telemetry/consent";
import { OnboardingShell } from "./OnboardingShell";

interface WelcomeStepProps {
  onStart: () => void;
  recordedShareUsageData: boolean | null;
  onRecordShareUsageData: (shareUsageData: boolean) => void;
}

const reveal = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export function WelcomeStep({
  onStart,
  onRecordShareUsageData,
}: WelcomeStepProps) {
  const { t } = useTranslation("onboarding");
  const reduceMotion = useReducedMotion() === true;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const consentAvailable = useProfileCapability("telemetry");
  const consentHidden = telemetryConsentEnforced() || !consentAvailable;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  function handleStart() {
    if (!consentHidden) {
      onRecordShareUsageData(false);
      updateTelemetryEnabled(false).catch((error) => {
        console.warn("Failed to persist the usage-data choice:", error);
      });
    }
    onStart();
  }

  return (
    <OnboardingShell contentClassName="max-[760px]:overflow-x-hidden max-[760px]:overflow-y-auto">
      <div className="relative flex h-full w-full items-center justify-center px-6 pt-[var(--spacing-app-top-bar)]">
        {/* Subtle Milan architectural rose-window & Gothic-arch backdrop */}
        <svg
          aria-hidden="true"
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
            r="285"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="6 10"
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
        </svg>

        <motion.section
          className="relative z-10 flex w-full max-w-[460px] flex-col items-center rounded-2xl border border-border bg-card px-9 py-10 text-center shadow-lg"
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: reduceMotion ? 0 : 0.08 }}
        >
          <motion.div
            variants={reveal}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="mb-6 flex size-20 items-center justify-center rounded-2xl border border-border bg-muted text-foreground shadow-sm"
          >
            <BerdIcon className="size-12" />
          </motion.div>

          <motion.p
            variants={reveal}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="mb-2 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase"
          >
            {t("welcome.eyebrow")}
          </motion.p>

          <motion.h1
            ref={headingRef}
            tabIndex={-1}
            variants={reveal}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.06] font-normal tracking-tight text-foreground outline-none"
          >
            {t("welcome.title")}
            <br />
            {t("welcome.subtitle")}
          </motion.h1>

          <motion.p
            variants={reveal}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="mt-4 max-w-[360px] text-sm leading-relaxed text-muted-foreground"
          >
            {t("welcome.description")}
          </motion.p>

          <motion.div
            variants={reveal}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="mt-8 w-full"
          >
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleStart}
            >
              {t("welcome.getStarted")}
            </Button>
          </motion.div>

          <motion.p
            variants={reveal}
            transition={{ duration: reduceMotion ? 0 : 0.3 }}
            className="mt-5 text-xs text-muted-foreground"
          >
            {t("welcome.privacyNote")}
          </motion.p>
        </motion.section>
      </div>
    </OnboardingShell>
  );
}

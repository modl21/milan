import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getOnboardingSnapshot,
  resetOnboardingStoreForTests,
} from "../model/onboardingStore";
import { OnboardingFlow } from "./OnboardingFlow";

const mockUpdateTelemetryEnabled = vi.hoisted(() =>
  vi.fn(async () => undefined),
);

vi.mock("@/shared/telemetry/consent", () => ({
  updateTelemetryEnabled: mockUpdateTelemetryEnabled,
  telemetryConsentEnforced: () => false,
}));

vi.mock("@/shared/profile/capabilities", () => ({
  useProfileCapability: () => true,
}));

function renderFlow() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <OnboardingFlow />
    </QueryClientProvider>,
  );
}

describe("OnboardingFlow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    resetOnboardingStoreForTests();
  });

  it("completes first-run onboarding directly from the Milan welcome screen with telemetry disabled", async () => {
    renderFlow();

    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Get started" }));

    expect(getOnboardingSnapshot()).toMatchObject({
      lifecycle: "completed",
      step: "complete",
      shareUsageData: false,
    });
    expect(
      screen.queryByRole("heading", {
        name: "What type of work will you use Milan for?",
      }),
    ).not.toBeInTheDocument();
    expect(mockUpdateTelemetryEnabled).toHaveBeenCalledWith(false);
  });
});

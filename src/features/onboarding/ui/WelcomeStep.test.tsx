import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi, type Mock } from "vitest";
import { WelcomeStep } from "./WelcomeStep";

const motionMocks = vi.hoisted(() => ({ reduced: false }));
const consentMocks = vi.hoisted(() => ({
  update: vi.fn(async () => undefined),
  enforced: vi.fn(() => false),
  available: true,
}));

vi.mock("@/shared/telemetry/consent", () => ({
  updateTelemetryEnabled: consentMocks.update,
  telemetryConsentEnforced: () => consentMocks.enforced(),
}));

vi.mock("@/shared/profile/capabilities", () => ({
  useProfileCapability: (capability: string) =>
    capability === "telemetry" ? consentMocks.available : true,
}));

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return {
    ...actual,
    useReducedMotion: () => motionMocks.reduced,
  };
});

function renderStep({
  onStart = vi.fn(),
  recordedShareUsageData = null,
  onRecordShareUsageData = vi.fn(),
}: {
  onStart?: Mock<() => void>;
  recordedShareUsageData?: boolean | null;
  onRecordShareUsageData?: Mock<(shareUsageData: boolean) => void>;
} = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <WelcomeStep
        onStart={onStart}
        recordedShareUsageData={recordedShareUsageData}
        onRecordShareUsageData={onRecordShareUsageData}
      />
    </QueryClientProvider>,
  );
  return { onStart, onRecordShareUsageData };
}

describe("WelcomeStep", () => {
  afterEach(() => {
    motionMocks.reduced = false;
    consentMocks.update.mockReset().mockResolvedValue(undefined);
    consentMocks.enforced.mockReset().mockReturnValue(false);
    consentMocks.available = true;
  });

  it("renders Milan × Venice.ai branding with no analytics opt-in and defaults telemetry off", async () => {
    const { onStart, onRecordShareUsageData } = renderStep();

    const heading = screen.getByRole("heading", {
      name: "Welcome to Milan. Private AI on your desktop.",
    });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveFocus();
    expect(screen.getByText("Milan × Venice.ai")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Milan" })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Get started" }));
    expect(consentMocks.update).toHaveBeenCalledExactlyOnceWith(false);
    expect(onRecordShareUsageData).toHaveBeenCalledExactlyOnceWith(false);
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("advances even when the telemetry disable write fails", async () => {
    const error = new Error("read-only disk");
    consentMocks.update.mockRejectedValue(error);
    const consoleWarn = vi
      .spyOn(console, "warn")
      .mockImplementation(() => undefined);
    const { onStart } = renderStep();

    await userEvent.click(screen.getByRole("button", { name: "Get started" }));

    expect(consentMocks.update).toHaveBeenCalledExactlyOnceWith(false);
    expect(onStart).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(consoleWarn).toHaveBeenCalledWith(
        "Failed to persist the usage-data choice:",
        error,
      );
    });
    consoleWarn.mockRestore();
  });

  it.each([
    [
      "telemetry is enforced by the build",
      () => {
        consentMocks.enforced.mockReturnValue(true);
      },
    ],
    [
      "the telemetry capability is unavailable",
      () => {
        consentMocks.available = false;
      },
    ],
  ])("writes nothing when %s", async (_case, arrange) => {
    arrange();
    const { onStart, onRecordShareUsageData } = renderStep();

    await userEvent.click(screen.getByRole("button", { name: "Get started" }));
    expect(consentMocks.update).not.toHaveBeenCalled();
    expect(onRecordShareUsageData).not.toHaveBeenCalled();
    expect(onStart).toHaveBeenCalledOnce();
  });
});

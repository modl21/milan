import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProvidersSettings } from "../ProvidersSettings";

const mocks = vi.hoisted(() => ({
  listCustomProviders: vi.fn(),
}));

vi.mock("@/features/providers/api/customProviders", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("@/features/providers/api/customProviders")
    >();
  return { ...actual, listCustomProviders: mocks.listCustomProviders };
});

vi.mock("@/features/providers/ui/VeniceApiKeyForm", () => ({
  VeniceApiKeyForm: () => <div>Venice API key setup</div>,
}));

vi.mock("@/features/settings/ui/AgentProviderCard", () => ({
  AgentProviderCard: ({
    provider,
    collapsedSummary,
    expandedContent,
  }: {
    provider: { displayName: string };
    collapsedSummary?: ReactNode;
    expandedContent?: ReactNode;
  }) => (
    <div>
      <span>{provider.displayName}</span>
      <span>{collapsedSummary}</span>
      {expandedContent}
    </div>
  ),
}));

vi.mock("@/features/providers/hooks/useCredentials", () => ({
  useCredentials: () => ({ configuredIds: new Set(), loading: false }),
}));

vi.mock("@/features/providers/hooks/useAgentProviderStatus", () => ({
  useAgentProviderStatus: () => ({
    agentReadiness: new Map(),
    agentChecks: new Map(),
    loading: false,
  }),
}));

vi.mock("@/shared/api/useDoctorReport", () => ({
  rerunDoctorReport: vi.fn(),
  useDoctorReport: () => ({ isFetching: false }),
  useDoctorReportFreshnessFetching: () => false,
}));

describe("ProvidersSettings", () => {
  function renderSettings() {
    return render(
      <QueryClientProvider client={new QueryClient()}>
        <ProvidersSettings />
      </QueryClientProvider>,
    );
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listCustomProviders.mockResolvedValue([]);
  });

  it("shows only the Venice API key setup for Goose models", () => {
    renderSettings();

    expect(screen.getByText("Venice API key setup")).toBeInTheDocument();
    expect(screen.queryByText("OpenAI")).not.toBeInTheDocument();
    expect(screen.queryByText("Databricks")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /add provider/i }),
    ).not.toBeInTheDocument();
  });

  it("restores a configured Venice provider", async () => {
    mocks.listCustomProviders.mockResolvedValue([
      {
        providerId: "custom_venice",
        displayName: "Venice.ai",
        configured: true,
        modelCount: 3,
      },
    ]);

    renderSettings();

    await waitFor(() => {
      expect(screen.getAllByText("Venice.ai").length).toBeGreaterThan(0);
    });
    expect(mocks.listCustomProviders).toHaveBeenCalledOnce();
  });
});

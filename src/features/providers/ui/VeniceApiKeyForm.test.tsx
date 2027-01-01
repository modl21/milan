import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { VeniceApiKeyForm } from "./VeniceApiKeyForm";

const mocks = vi.hoisted(() => ({
  listCustomProviders: vi.fn(),
  createCustomProvider: vi.fn(),
  readCustomProvider: vi.fn(),
  updateCustomProvider: vi.fn(),
  saveDefaultProviderSelection: vi.fn(),
  openUrl: vi.fn(),
}));

vi.mock("@/features/providers/api/customProviders", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("@/features/providers/api/customProviders")
    >();
  return {
    ...actual,
    listCustomProviders: mocks.listCustomProviders,
    createCustomProvider: mocks.createCustomProvider,
    readCustomProvider: mocks.readCustomProvider,
    updateCustomProvider: mocks.updateCustomProvider,
  };
});

vi.mock("@/features/providers/defaultProviderConfig", () => ({
  saveDefaultProviderSelection: mocks.saveDefaultProviderSelection,
}));

vi.mock("@tauri-apps/plugin-opener", () => ({
  openUrl: mocks.openUrl,
}));

describe("VeniceApiKeyForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listCustomProviders.mockResolvedValue([]);
    mocks.createCustomProvider.mockResolvedValue({
      providerId: "custom_venice",
    });
    mocks.saveDefaultProviderSelection.mockResolvedValue({
      providerId: "custom_venice",
      modelId: "venice-model",
    });
  });

  it("creates Venice with a fixed endpoint and refreshes its models", async () => {
    const user = userEvent.setup();
    const onConnected = vi.fn();
    render(<VeniceApiKeyForm onConnected={onConnected} />);

    const input = screen.getByLabelText("Venice API key");
    expect(input).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Connect" })).toBeDisabled();

    await user.type(input, "venice-secret");
    await user.click(screen.getByRole("button", { name: "Connect" }));

    await waitFor(() => {
      expect(mocks.createCustomProvider).toHaveBeenCalledWith({
        displayName: "Venice.ai",
        engine: "openai_compatible",
        apiUrl: "https://api.venice.ai/api/v1",
        models: [],
        apiKey: "venice-secret",
        requiresAuth: true,
        supportsStreaming: true,
        headers: {},
      });
    });
    expect(mocks.saveDefaultProviderSelection).toHaveBeenCalledWith(
      "custom_venice",
    );
    expect(onConnected).toHaveBeenCalledWith("custom_venice");
  });

  it("updates the same Venice provider when retrying after model discovery fails", async () => {
    const user = userEvent.setup();
    mocks.saveDefaultProviderSelection
      .mockRejectedValueOnce(new Error("model discovery unavailable"))
      .mockResolvedValueOnce({
        providerId: "custom_venice",
        modelId: "venice-model",
      });
    mocks.readCustomProvider.mockResolvedValue({
      editable: true,
      provider: {
        providerId: "custom_venice",
        displayName: "Venice.ai",
        engine: "openai_compatible",
        apiUrl: "https://api.venice.ai/api/v1",
        apiKeySet: true,
        models: [],
        requiresAuth: true,
        supportsStreaming: true,
        headers: {},
      },
    });
    mocks.updateCustomProvider.mockResolvedValue({
      providerId: "custom_venice",
    });
    render(<VeniceApiKeyForm />);

    const input = screen.getByLabelText("Venice API key");
    await user.type(input, "venice-secret");
    await user.click(screen.getByRole("button", { name: "Connect" }));
    await screen.findByRole("alert");

    await user.click(screen.getByRole("button", { name: "Connect" }));
    await waitFor(() => {
      expect(mocks.updateCustomProvider).toHaveBeenCalledOnce();
    });
    expect(mocks.createCustomProvider).toHaveBeenCalledOnce();
    expect(mocks.saveDefaultProviderSelection).toHaveBeenCalledTimes(2);
  });

  it("opens Venice account creation in the browser", async () => {
    const user = userEvent.setup();
    render(<VeniceApiKeyForm />);

    await user.click(
      screen.getByRole("button", {
        name: "Don't have a Venice account? Create one",
      }),
    );

    expect(mocks.openUrl).toHaveBeenCalledWith("https://venice.ai");
  });
});

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { VeniceApiKeyForm } from "./VeniceApiKeyForm";

const mocks = vi.hoisted(() => ({
  checkAllProviderStatus: vi.fn(),
  deleteProviderConfig: vi.fn(),
  saveProviderConfig: vi.fn(),
  saveDefaultProviderSelection: vi.fn(),
  openUrl: vi.fn(),
}));

vi.mock("@/features/providers/api/credentials", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("@/features/providers/api/credentials")
    >();
  return {
    ...actual,
    checkAllProviderStatus: mocks.checkAllProviderStatus,
    deleteProviderConfig: mocks.deleteProviderConfig,
    saveProviderConfig: mocks.saveProviderConfig,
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
    mocks.checkAllProviderStatus.mockResolvedValue([]);
    mocks.saveProviderConfig.mockResolvedValue({
      status: { providerId: "venice", isConfigured: true },
      refresh: { started: ["venice"] },
    });
    mocks.saveDefaultProviderSelection.mockResolvedValue({
      providerId: "venice",
      modelId: "venice-model",
    });
  });

  it("saves the Venice API key to the built-in venice provider and refreshes models", async () => {
    const user = userEvent.setup();
    const onConnected = vi.fn();
    render(<VeniceApiKeyForm onConnected={onConnected} />);

    const input = screen.getByLabelText("Venice API key");
    expect(input).toHaveAttribute("type", "password");
    expect(
      screen.getByRole("button", { name: "Connect Venice.ai" }),
    ).toBeDisabled();

    await user.type(input, "venice-secret");
    await user.click(screen.getByRole("button", { name: "Connect Venice.ai" }));

    await waitFor(() => {
      expect(mocks.saveProviderConfig).toHaveBeenCalledWith("venice", [
        { key: "VENICE_API_KEY", value: "venice-secret" },
      ]);
    });
    expect(mocks.saveDefaultProviderSelection).toHaveBeenCalledWith("venice");
    expect(onConnected).toHaveBeenCalledWith("venice");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Venice.ai connected! Your Venice models are ready to use.",
    );
    expect(
      screen.getByRole("button", { name: "Update API key" }),
    ).toBeInTheDocument();
  });

  it("surfaces errors and allows retrying against the built-in venice provider", async () => {
    const user = userEvent.setup();
    mocks.saveDefaultProviderSelection
      .mockRejectedValueOnce(new Error("model discovery unavailable"))
      .mockResolvedValueOnce({
        providerId: "venice",
        modelId: "venice-model",
      });
    render(<VeniceApiKeyForm />);

    const input = screen.getByLabelText("Venice API key");
    await user.type(input, "venice-secret");
    await user.click(screen.getByRole("button", { name: "Connect Venice.ai" }));
    await screen.findByRole("alert");

    await user.click(screen.getByRole("button", { name: "Connect Venice.ai" }));
    await waitFor(() => {
      expect(mocks.saveProviderConfig).toHaveBeenCalledTimes(2);
    });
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

  it("opens the Venice API key creation page in one click", async () => {
    const user = userEvent.setup();
    render(<VeniceApiKeyForm />);

    await user.click(screen.getByRole("button", { name: "Get API key" }));

    expect(mocks.openUrl).toHaveBeenCalledWith(
      "https://venice.ai/settings/api?create_key=true",
    );
  });

  it("disconnects Venice.ai from the hero card", async () => {
    const user = userEvent.setup();
    const onDisconnected = vi.fn();
    mocks.deleteProviderConfig.mockResolvedValue({
      status: { providerId: "venice", isConfigured: false },
      refresh: { started: [] },
    });

    render(
      <VeniceApiKeyForm
        variant="hero"
        initialConnected={true}
        onDisconnected={onDisconnected}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Disconnect" }));

    await waitFor(() => {
      expect(mocks.deleteProviderConfig).toHaveBeenCalledWith("venice");
    });
    expect(onDisconnected).toHaveBeenCalledWith("venice");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Venice.ai disconnected.",
    );
  });
});

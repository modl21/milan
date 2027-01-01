import { describe, expect, it } from "vitest";
import { DEFAULT_RUNTIME_CONFIG } from "@/shared/runtime-config/schema";
import type { ProviderCatalogEntry } from "@/shared/types/providers";
import {
  filterModelProvidersForRuntimeConfig,
  hasAllowedModelProvider,
} from "./runtimeProviderConstraints";

const venice: ProviderCatalogEntry = {
  id: "custom_venice",
  displayName: "Venice.ai",
  category: "model",
  description: "Venice models",
  setupMethod: "config_fields",
  group: "default",
  customProvider: true,
};

const openai: ProviderCatalogEntry = {
  id: "openai",
  displayName: "OpenAI",
  category: "model",
  description: "GPT models",
  setupMethod: "single_api_key",
  group: "default",
};

describe("Venice-only provider constraints", () => {
  it("keeps runtime provider filtering separate from Venice picker filtering", () => {
    expect(
      filterModelProvidersForRuntimeConfig([openai, venice], null),
    ).toEqual([openai, venice]);
  });

  it("keeps runtime provider filtering separate with runtime config", () => {
    expect(
      filterModelProvidersForRuntimeConfig(
        [openai, venice],
        DEFAULT_RUNTIME_CONFIG,
        { byoKeyProvidersEnabled: false },
      ),
    ).toEqual([openai, venice]);
  });

  it("does not treat another provider as an allowed Goose model provider", () => {
    expect(hasAllowedModelProvider([venice], null)).toBe(true);
    expect(hasAllowedModelProvider([openai], null)).toBe(false);
  });
});

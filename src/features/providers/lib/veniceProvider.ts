import type { CustomProviderSummary } from "@/features/providers/api/customProviders";
import type { ProviderCatalogEntry } from "@/shared/types/providers";

export const VENICE_PROVIDER_ID = "venice";
export const VENICE_API_KEY_FIELD = "VENICE_API_KEY";
export const VENICE_PROVIDER_DISPLAY_NAME = "Venice.ai";
export const VENICE_API_URL = "https://api.venice.ai/api/v1";
export const VENICE_ACCOUNT_URL = "https://venice.ai";
export const VENICE_API_KEY_URL =
  "https://venice.ai/settings/api?create_key=true";

export const VENICE_PROVIDER_CATALOG_ENTRY: ProviderCatalogEntry = {
  id: VENICE_PROVIDER_ID,
  displayName: VENICE_PROVIDER_DISPLAY_NAME,
  category: "model",
  description: "Venice.ai models",
  setupMethod: "config_fields",
  group: "default",
  aliases: ["venice", "venice.ai"],
  catalogSource: "setup",
  setupCatalogProvider: true,
  supportsInstall: false,
  supportsAuth: false,
  supportsAuthStatus: false,
};

export function isVeniceProvider(
  provider: Pick<ProviderCatalogEntry, "id"> &
    Partial<Pick<ProviderCatalogEntry, "displayName">>,
): boolean {
  const id = provider.id.toLowerCase();
  const displayName = provider.displayName?.trim().toLowerCase();
  return (
    id === "venice" ||
    /^custom_venice(?:_\d+)?$/.test(id) ||
    displayName === "venice" ||
    displayName === "venice.ai"
  );
}

export function findVeniceCustomProvider(
  providers: readonly CustomProviderSummary[],
): CustomProviderSummary | undefined {
  return providers.find((provider) =>
    isVeniceProvider({
      id: provider.providerId,
      displayName: provider.displayName,
    }),
  );
}

export function veniceCustomProviderToCatalogEntry(
  provider: CustomProviderSummary,
): ProviderCatalogEntry {
  return {
    id: provider.providerId,
    displayName: VENICE_PROVIDER_DISPLAY_NAME,
    category: "model",
    description: "Venice.ai models",
    setupMethod: "config_fields",
    group: "default",
    customProvider: true,
    catalogSource: "custom",
    supportsInstall: false,
    supportsAuth: false,
    supportsAuthStatus: false,
  };
}

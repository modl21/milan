import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { openUrl } from "@tauri-apps/plugin-opener";
import { IconCheck } from "@tabler/icons-react";
import {
  createCustomProvider,
  listCustomProviders,
  readCustomProvider,
  updateCustomProvider,
  type CustomProviderSummary,
} from "@/features/providers/api/customProviders";
import { saveDefaultProviderSelection } from "@/features/providers/defaultProviderConfig";
import {
  customProviderDraftToUpsertRequest,
  readToCustomProviderDraft,
} from "@/features/providers/lib/customProviderDraft";
import {
  findVeniceCustomProvider,
  VENICE_ACCOUNT_URL,
  VENICE_API_URL,
  VENICE_PROVIDER_DISPLAY_NAME,
  veniceCustomProviderToCatalogEntry,
} from "@/features/providers/lib/veniceProvider";
import { useProviderCatalogStore } from "@/features/providers/stores/providerCatalogStore";
import { formatAcpErrorMessage } from "@/shared/api/acpErrors";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Spinner } from "@/shared/ui/spinner";

interface VeniceApiKeyFormProps {
  onConnected?: (providerId: string) => void;
  variant?: "card" | "inline";
}

export function VeniceApiKeyForm({
  onConnected,
  variant = "card",
}: VeniceApiKeyFormProps) {
  const { t } = useTranslation("settings");
  const [apiKey, setApiKey] = useState("");
  const [existingProvider, setExistingProvider] =
    useState<CustomProviderSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void listCustomProviders()
      .then((providers) => {
        if (!cancelled) {
          setExistingProvider(findVeniceCustomProvider(providers) ?? null);
        }
      })
      .catch(() => {
        // The form can still create Venice when the existing-provider read fails.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedKey = apiKey.trim();
    if (!trimmedKey) {
      setError(t("providers.venice.errors.apiKeyRequired"));
      return;
    }

    setSaving(true);
    setError("");
    try {
      let providerId: string;
      if (existingProvider) {
        const current = await readCustomProvider(existingProvider.providerId);
        const draft = readToCustomProviderDraft(current);
        const request = {
          ...customProviderDraftToUpsertRequest(draft),
          displayName: VENICE_PROVIDER_DISPLAY_NAME,
          engine: "openai_compatible" as const,
          apiUrl: VENICE_API_URL,
          apiKey: trimmedKey,
          requiresAuth: true,
          supportsStreaming: true,
        };
        await updateCustomProvider(existingProvider.providerId, request);
        providerId = existingProvider.providerId;
      } else {
        const created = await createCustomProvider({
          displayName: VENICE_PROVIDER_DISPLAY_NAME,
          engine: "openai_compatible",
          apiUrl: VENICE_API_URL,
          models: [],
          apiKey: trimmedKey,
          requiresAuth: true,
          supportsStreaming: true,
          headers: {},
        });
        providerId = created.providerId;
      }

      const connectedProvider = {
        providerId,
        displayName: VENICE_PROVIDER_DISPLAY_NAME,
        configured: true,
        modelCount: 0,
      };
      useProviderCatalogStore
        .getState()
        .mergeEntries([veniceCustomProviderToCatalogEntry(connectedProvider)]);
      // Remember a successful create/update even if model discovery fails so
      // retrying updates the same Venice provider instead of creating another.
      setExistingProvider(connectedProvider);
      await saveDefaultProviderSelection(providerId);
      setApiKey("");
      onConnected?.(providerId);
    } catch (nextError) {
      setError(
        formatAcpErrorMessage(
          nextError,
          t("providers.venice.errors.connectFailed"),
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className={cn(
        "w-full max-w-[420px] space-y-4",
        variant === "card" &&
          "rounded-2xl border border-border bg-card p-8 text-center shadow-sm",
      )}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-center gap-2">
          <h2
            className={cn(
              "font-semibold text-foreground",
              variant === "card" ? "text-xl" : "text-base",
            )}
          >
            {t("providers.venice.title")}
          </h2>
          {existingProvider?.configured ? (
            <IconCheck
              aria-label={t("providers.venice.connected")}
              className="size-4 text-success"
            />
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">
          {t("providers.venice.body")}
        </p>
      </div>

      <form className="space-y-3 text-left" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor={`venice-api-key-${variant}`}>
            {t("providers.venice.apiKeyLabel")}
          </Label>
          <Input
            id={`venice-api-key-${variant}`}
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(event) => {
              setApiKey(event.target.value);
              setError("");
            }}
            placeholder={t("providers.venice.apiKeyPlaceholder")}
            disabled={saving}
            aria-invalid={Boolean(error)}
            spellCheck={false}
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          className="w-full"
          disabled={saving || !apiKey.trim()}
        >
          {saving ? <Spinner className="size-3.5 text-current" /> : null}
          {saving
            ? t("providers.venice.connecting")
            : t("providers.venice.connect")}
        </Button>
      </form>

      <Button
        type="button"
        variant="link"
        className="h-auto whitespace-normal p-0 text-xs"
        onClick={() => void openUrl(VENICE_ACCOUNT_URL)}
      >
        {t("providers.venice.createAccount")}
      </Button>
    </div>
  );
}

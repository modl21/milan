import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { openUrl } from "@tauri-apps/plugin-opener";
import { IconCheck } from "@tabler/icons-react";
import {
  checkAllProviderStatus,
  saveProviderConfig,
} from "@/features/providers/api/credentials";
import { saveDefaultProviderSelection } from "@/features/providers/defaultProviderConfig";
import {
  VENICE_ACCOUNT_URL,
  VENICE_API_KEY_FIELD,
  VENICE_PROVIDER_CATALOG_ENTRY,
  VENICE_PROVIDER_ID,
} from "@/features/providers/lib/veniceProvider";
import { useProviderCatalogStore } from "@/features/providers/stores/providerCatalogStore";
import { useProviderModelCacheStore } from "@/features/providers/stores/providerModelCacheStore";
import { formatAcpErrorMessage } from "@/shared/api/acpErrors";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { BerdIcon } from "@/shared/ui/icons/BerdIcon";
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
  const [connected, setConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    void checkAllProviderStatus({ coalesce: true })
      .then((statuses) => {
        if (!cancelled) {
          const veniceStatus = statuses.find(
            (status) => status.providerId === VENICE_PROVIDER_ID,
          );
          setConnected(Boolean(veniceStatus?.isConfigured));
        }
      })
      .catch(() => {
        // The form can still configure Venice when the status probe fails.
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
      await saveProviderConfig(VENICE_PROVIDER_ID, [
        { key: VENICE_API_KEY_FIELD, value: trimmedKey },
      ]);
      useProviderCatalogStore
        .getState()
        .mergeEntries([VENICE_PROVIDER_CATALOG_ENTRY]);
      useProviderModelCacheStore
        .getState()
        .invalidateProvider(VENICE_PROVIDER_ID);
      await saveDefaultProviderSelection(VENICE_PROVIDER_ID);
      setConnected(true);
      setApiKey("");
      onConnected?.(VENICE_PROVIDER_ID);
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
        "w-full max-w-[440px] space-y-5",
        variant === "card" &&
          "rounded-2xl border border-border bg-card p-8 text-center shadow-lg",
      )}
    >
      <div className="space-y-3">
        {variant === "card" ? (
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
            <BerdIcon className="size-7" />
          </div>
        ) : null}
        <div className="flex items-center justify-center gap-2">
          <h2
            className={cn(
              "text-foreground",
              variant === "card"
                ? "font-serif text-2xl font-normal tracking-tight"
                : "text-base font-semibold",
            )}
          >
            {t("providers.venice.title")}
          </h2>
          {connected ? (
            <IconCheck
              aria-label={t("providers.venice.connected")}
              className="size-4 text-success"
            />
          ) : null}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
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

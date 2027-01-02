import { IconCheck } from "@tabler/icons-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { type FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  checkAllProviderStatus,
  deleteProviderConfig,
  saveProviderConfig,
} from "@/features/providers/api/credentials";
import { saveDefaultProviderSelection } from "@/features/providers/defaultProviderConfig";
import {
  VENICE_ACCOUNT_URL,
  VENICE_API_KEY_FIELD,
  VENICE_API_KEY_URL,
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
  onDisconnected?: (providerId: string) => void;
  initialConnected?: boolean;
  variant?: "card" | "hero" | "inline";
}

export function VeniceApiKeyForm({
  onConnected,
  onDisconnected,
  initialConnected,
  variant = "card",
}: VeniceApiKeyFormProps) {
  const { t } = useTranslation("settings");
  const [apiKey, setApiKey] = useState("");
  const [connected, setConnected] = useState(Boolean(initialConnected));
  const [statusMessage, setStatusMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState("");
  const veniceModelCount = useProviderModelCacheStore(
    (state) => state.providers.get(VENICE_PROVIDER_ID)?.models.length ?? 0,
  );

  useEffect(() => {
    if (initialConnected !== undefined) {
      setConnected(initialConnected);
      return;
    }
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
  }, [initialConnected]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedKey = apiKey.trim();
    if (!trimmedKey) {
      setError(t("providers.venice.errors.apiKeyRequired"));
      return;
    }

    setSaving(true);
    setError("");
    setStatusMessage("");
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
      setStatusMessage(t("providers.venice.connectedConfirmation"));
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

  async function handleDisconnect() {
    setDisconnecting(true);
    setError("");
    setStatusMessage("");
    try {
      await deleteProviderConfig(VENICE_PROVIDER_ID);
      useProviderModelCacheStore
        .getState()
        .invalidateProvider(VENICE_PROVIDER_ID);
      setConnected(false);
      setApiKey("");
      setStatusMessage(t("providers.venice.disconnectedConfirmation"));
      onDisconnected?.(VENICE_PROVIDER_ID);
    } catch (nextError) {
      setError(
        formatAcpErrorMessage(
          nextError,
          t("providers.venice.errors.disconnectFailed"),
        ),
      );
    } finally {
      setDisconnecting(false);
    }
  }

  const isHero = variant === "hero";
  const isCard = variant === "card";
  const connectedBadgeLabel =
    veniceModelCount > 0
      ? t("providers.venice.connectedBadgeWithCount", {
          count: veniceModelCount,
        })
      : t("providers.venice.connectedBadge");

  return (
    <div
      className={cn(
        "space-y-5",
        isCard &&
          "w-full max-w-[440px] rounded-2xl border border-border bg-card p-8 text-center shadow-lg",
        isHero &&
          "w-full rounded-2xl border border-border bg-card p-6 shadow-md",
        variant === "inline" && "w-full max-w-[440px]",
      )}
    >
      <div
        className={cn(
          isHero
            ? "flex flex-wrap items-start justify-between gap-4"
            : "space-y-3",
        )}
      >
        <div
          className={cn(
            isHero ? "flex items-start gap-4 text-left" : "space-y-3",
          )}
        >
          {isCard || isHero ? (
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground",
                isHero ? "size-12" : "mx-auto size-12",
              )}
            >
              <BerdIcon className="size-7" />
            </div>
          ) : null}
          <div className="space-y-1">
            {isHero ? (
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                {t("providers.venice.eyebrow")}
              </p>
            ) : null}
            <div
              className={cn(
                "flex items-center gap-2",
                !isHero && "justify-center",
              )}
            >
              <h2
                className={cn(
                  "text-foreground",
                  isCard || isHero
                    ? "font-serif text-2xl font-normal tracking-tight"
                    : "text-base font-semibold",
                )}
              >
                {t("providers.venice.title")}
              </h2>
              {!isHero && connected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-medium text-success">
                  <IconCheck
                    aria-label={t("providers.venice.connected")}
                    className="size-3.5"
                  />
                  {connectedBadgeLabel}
                </span>
              ) : null}
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("providers.venice.body")}
            </p>
          </div>
        </div>

        {isHero ? (
          connected ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success/30 bg-success/15 px-3 py-1 text-xs font-medium text-success">
              <IconCheck
                aria-label={t("providers.venice.connected")}
                className="size-3.5"
              />
              {connectedBadgeLabel}
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {t("providers.venice.notConnectedBadge")}
            </span>
          )
        ) : null}
      </div>

      {statusMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-left text-sm font-medium text-success"
        >
          <IconCheck className="size-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      ) : null}

      <form className="space-y-3 text-left" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={`venice-api-key-${variant}`}>
              {t("providers.venice.apiKeyLabel")}
            </Label>
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-xs"
              onClick={() => void openUrl(VENICE_API_KEY_URL)}
            >
              {t("providers.venice.getApiKey")}
            </Button>
          </div>
          <Input
            id={`venice-api-key-${variant}`}
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(event) => {
              setApiKey(event.target.value);
              setError("");
            }}
            placeholder={
              connected
                ? t("providers.venice.apiKeyUpdatePlaceholder")
                : t("providers.venice.apiKeyPlaceholder")
            }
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
        <div
          className={cn(
            isHero
              ? "flex flex-wrap items-center justify-between gap-3 pt-1"
              : "space-y-3",
          )}
        >
          <div
            className={cn(isHero ? "flex flex-wrap items-center gap-2" : "")}
          >
            <Button
              type="submit"
              className={cn(isHero ? "min-w-[180px]" : "w-full")}
              disabled={saving || disconnecting || !apiKey.trim()}
            >
              {saving ? <Spinner className="size-3.5 text-current" /> : null}
              {saving
                ? t("providers.venice.connecting")
                : connected
                  ? t("providers.venice.updateKey")
                  : t("providers.venice.connect")}
            </Button>
            {isHero && connected ? (
              <Button
                type="button"
                variant="outline"
                disabled={saving || disconnecting}
                onClick={() => void handleDisconnect()}
              >
                {disconnecting ? (
                  <Spinner className="size-3.5 text-current" />
                ) : null}
                {disconnecting
                  ? t("providers.venice.disconnecting")
                  : t("providers.venice.disconnect")}
              </Button>
            ) : null}
          </div>
          {isHero ? (
            <Button
              type="button"
              variant="link"
              className="h-auto whitespace-normal p-0 text-xs"
              onClick={() => void openUrl(VENICE_ACCOUNT_URL)}
            >
              {t("providers.venice.createAccount")}
            </Button>
          ) : null}
        </div>
      </form>

      {!isHero ? (
        <Button
          type="button"
          variant="link"
          className="h-auto whitespace-normal p-0 text-xs"
          onClick={() => void openUrl(VENICE_ACCOUNT_URL)}
        >
          {t("providers.venice.createAccount")}
        </Button>
      ) : null}
    </div>
  );
}

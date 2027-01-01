import { VeniceApiKeyForm } from "@/features/providers/ui/VeniceApiKeyForm";
import {
  findVeniceCustomProvider,
  VENICE_PROVIDER_ID,
} from "@/features/providers/lib/veniceProvider";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Spinner } from "@/shared/ui/spinner";
import { IconCheck } from "@tabler/icons-react";
import {
  rerunDoctorReport,
  useDoctorReport,
  useDoctorReportFreshnessFetching,
} from "@/shared/api/useDoctorReport";
import { getAgentProvidersFromEntries } from "@/features/providers/providerCatalog";
import { useCredentials } from "@/features/providers/hooks/useCredentials";
import { useAgentProviderStatus } from "@/features/providers/hooks/useAgentProviderStatus";
import {
  listCustomProviders,
  type CustomProviderSummary,
} from "@/features/providers/api/customProviders";
import { projectModelProviderState } from "@/features/providers/lib/providerState";
import { useProviderCatalogStore } from "@/features/providers/stores/providerCatalogStore";
import { AgentProviderCard } from "./AgentProviderCard";
import { SettingsPage } from "@/shared/ui/SettingsPage";
import { useRuntimeConfigStore } from "@/shared/runtime-config/runtimeConfigStore";
import type { AgentSetupTroubleshootingRequest } from "@/features/providers/lib/agentSetupTroubleshooting";
import type {
  ProviderDisplayInfo,
  ProviderSetupStatus,
  ProviderCatalogEntry,
} from "@/shared/types/providers";

function resolveStatus(
  entry: ProviderCatalogEntry,
  configuredIds: Set<string>,
  runtimeManagedIds: ReadonlySet<string>,
  credentialedIds: ReadonlySet<string>,
  configuredBySavedValueIds: ReadonlySet<string>,
): ProviderSetupStatus {
  if (entry.id === "goose") return "built_in";
  if (entry.category === "agent") {
    return entry.setupMethod === "none" ? "built_in" : "not_installed";
  }
  return projectModelProviderState(entry, {
    configuredIds,
    credentialedIds,
    runtimeManagedIds,
    configuredBySavedValueIds,
  }).status;
}

function toDisplayInfo(
  entries: ProviderCatalogEntry[],
  configuredIds: Set<string>,
  runtimeManagedIds: ReadonlySet<string>,
  credentialedIds: ReadonlySet<string> = new Set(),
  configuredBySavedValueIds: ReadonlySet<string> = new Set(),
): ProviderDisplayInfo[] {
  return entries.map((entry) => ({
    ...entry,
    status: resolveStatus(
      entry,
      configuredIds,
      runtimeManagedIds,
      credentialedIds,
      configuredBySavedValueIds,
    ),
  }));
}

function customProviderSummaryToCatalogEntry(
  provider: CustomProviderSummary,
): ProviderCatalogEntry {
  return {
    id: provider.providerId,
    displayName: provider.displayName,
    category: "model",
    description: provider.description ?? "Custom model provider",
    setupMethod: "config_fields",
    group: "additional",
    customProvider: true,
    catalogSource: "custom",
    supportsInstall: false,
    supportsAuth: false,
    supportsAuthStatus: false,
  };
}

interface ProvidersSettingsProps {
  onStartTroubleshootingChat?: (
    request: AgentSetupTroubleshootingRequest,
  ) => void;
  onReturnToAgentDraft?: () => void;
}

const PROVIDER_STATUS_LOADING_TIMEOUT_MS = 3000;

export function ProvidersSettings({
  onStartTroubleshootingChat,
  onReturnToAgentDraft,
}: ProvidersSettingsProps) {
  const { t } = useTranslation(["settings", "common"]);
  const runtimeConfig = useRuntimeConfigStore((state) => state.config);
  const [setupDetourReadyProviderId, setSetupDetourReadyProviderId] = useState<
    string | null
  >(null);
  const catalogEntries = useProviderCatalogStore((state) => state.entries);
  const runtimeManagedIds = useMemo(
    () =>
      new Set(
        runtimeConfig.goose.modelProviders
          .filter((provider) => provider.endpointEnv != null)
          .map((provider) => provider.id),
      ),
    [runtimeConfig],
  );
  const queryClient = useQueryClient();

  const [customProviders, setCustomProviders] = useState<
    CustomProviderSummary[]
  >([]);

  const refreshCustomProviders = useCallback(async () => {
    try {
      const providers = await listCustomProviders();
      const venice = findVeniceCustomProvider(providers);
      const visibleProviders = venice ? [venice] : [];
      setCustomProviders(visibleProviders);
      useProviderCatalogStore
        .getState()
        .mergeEntries(
          visibleProviders.map(customProviderSummaryToCatalogEntry),
        );
    } catch (error) {
      console.warn("Failed to list custom providers:", error);
    }
  }, []);

  useEffect(() => {
    void refreshCustomProviders();
  }, [refreshCustomProviders]);

  const rerunAgentStatus = useCallback(() => {
    // Bust the shared `["doctor","report"]` query and re-run the freshness
    // pass, so install/auth state + version badges repopulate everywhere
    // reading the report (this page, Doctor, chat picker).
    void rerunDoctorReport(queryClient);
  }, [queryClient]);

  const { configuredIds, loading } = useCredentials();
  const [credentialStatusLoading, setCredentialStatusLoading] =
    useState(loading);
  useEffect(() => {
    if (!loading) {
      setCredentialStatusLoading(false);
      return;
    }

    setCredentialStatusLoading(true);
    const timeoutId = window.setTimeout(() => {
      setCredentialStatusLoading(false);
    }, PROVIDER_STATUS_LOADING_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [loading]);

  // Agent install/auth status comes from the shared doctor report (the same
  // `["doctor","report"]` query the Doctor page and chat picker read), so the
  // cards paint from the warmed cache instead of each probing on mount.
  const {
    agentReadiness,
    agentChecks,
    loading: agentStatusLoading,
  } = useAgentProviderStatus();
  // `agentStatusLoading` is `isPending` (first-load only). The shared query's
  // `isFetching` tracks the fast `runDoctor` queryFn (covers manual reruns
  // after `invalidateDoctorReport`), and `freshnessFetching` tracks the slower
  // freshness pass driven through React Query as a sibling key. OR all three
  // so the per-card "checking" state and the rerun button stay up until the
  // version / install-source / update badges have actually populated, not
  // just until the fast offline pass returns.
  const doctorReportQuery = useDoctorReport();
  const freshnessFetching = useDoctorReportFreshnessFetching();
  const agentStatusRefreshing =
    agentStatusLoading || doctorReportQuery.isFetching || freshnessFetching;

  const agents = useMemo(
    () =>
      toDisplayInfo(
        getAgentProvidersFromEntries(catalogEntries),
        configuredIds,
        runtimeManagedIds,
      ),
    [configuredIds, catalogEntries, runtimeManagedIds],
  );

  const [veniceConnectedOverride, setVeniceConnectedOverride] = useState(false);
  const activeCustomProviders = customProviders.filter(
    (provider) => provider.configured,
  );
  const veniceConnected =
    veniceConnectedOverride ||
    configuredIds.has(VENICE_PROVIDER_ID) ||
    activeCustomProviders.length > 0;
  const modelProviderStatusLoading = credentialStatusLoading;
  const showSetupDetourReturn =
    Boolean(onReturnToAgentDraft) && Boolean(setupDetourReadyProviderId);

  if (!onReturnToAgentDraft && setupDetourReadyProviderId !== null) {
    setSetupDetourReadyProviderId(null);
  }

  function handleProviderConnected(providerId: string) {
    setVeniceConnectedOverride(true);
    if (onReturnToAgentDraft) {
      setSetupDetourReadyProviderId(providerId);
    }
  }

  const gooseStatusIndicator = modelProviderStatusLoading ? (
    <div className="flex h-6 shrink-0 items-center">
      <Spinner className="size-3.5 text-primary" />
    </div>
  ) : veniceConnected ? (
    <div className="flex h-6 shrink-0 items-center">
      <IconCheck className="size-4 text-success" />
    </div>
  ) : (
    <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
      {t("providers.models.connectPrompt")}
    </span>
  );

  const gooseModelProviderSummary = modelProviderStatusLoading
    ? t("providers.models.checkingStatus")
    : veniceConnected
      ? "Venice.ai"
      : t("providers.models.connectPrompt");

  // The model-provider list only powers the goose harness, so it renders
  // inside the goose card's expandable region instead of a sibling section.
  const modelProvidersContent = (
    <div className="px-3 py-3">
      <VeniceApiKeyForm
        variant="inline"
        onConnected={(providerId) => {
          handleProviderConnected(providerId);
          void refreshCustomProviders();
        }}
      />
    </div>
  );

  return (
    <SettingsPage title={t("nav.providers")}>
      {showSetupDetourReturn ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-card-chat bg-foreground px-3 py-2 text-background">
          <p className="text-xs">
            {t("providers.setupDetour.readyDescription")}
          </p>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={onReturnToAgentDraft}
            className="shrink-0 border-transparent bg-background text-foreground hover:bg-background/90 hover:text-foreground"
          >
            {t("providers.setupDetour.returnToDraft")}
          </Button>
        </div>
      ) : null}

      <section>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h4 className="text-base text-foreground">
              {t("providers.agents.title")}
            </h4>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("providers.agents.description")}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={rerunAgentStatus}
            disabled={agentStatusRefreshing}
            leftIcon={
              agentStatusRefreshing ? (
                <Spinner className="size-3" />
              ) : (
                <RefreshCw className="size-3" />
              )
            }
            className="shrink-0"
          >
            {t("providers.agents.refresh")}
          </Button>
        </div>

        <div>
          {agents.map((agent, index) => (
            <div
              key={agent.id}
              className={
                agent.id === "goose"
                  ? "border-b border-border"
                  : index > 0 && agents[index - 1]?.id !== "goose"
                    ? "border-t border-border"
                    : undefined
              }
            >
              <AgentProviderCard
                provider={agent}
                readiness={agentReadiness.get(agent.id)}
                versionCheck={agentChecks.get(agent.id)}
                statusLoading={agentStatusRefreshing}
                onStartTroubleshootingChat={onStartTroubleshootingChat}
                onProviderReady={handleProviderConnected}
                expandedContent={
                  agent.id === "goose" ? modelProvidersContent : undefined
                }
                expandableLabel={
                  agent.id === "goose" ? t("providers.models.title") : undefined
                }
                collapsedSummary={
                  agent.id === "goose" ? gooseModelProviderSummary : undefined
                }
                statusIndicator={
                  agent.id === "goose" ? gooseStatusIndicator : undefined
                }
                statusIndicatorOpensDetails={
                  agent.id === "goose" &&
                  !modelProviderStatusLoading &&
                  activeCustomProviders.length === 0
                }
                showDisclosure={agent.id === "goose"}
                defaultExpanded={agent.id === "goose"}
              />
            </div>
          ))}
        </div>
      </section>
    </SettingsPage>
  );
}

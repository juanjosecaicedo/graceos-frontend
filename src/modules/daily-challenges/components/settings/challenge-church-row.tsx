"use client";

import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { ChurchChallengeFlag } from "../../hooks/useToggleChurchDailyChallenge";

interface Props {
  name: string;
  city?: string | null;
  enabled: boolean;
  network: boolean;
  networkOn: boolean;
  busy: boolean;
  onToggle: (field: ChurchChallengeFlag, value: boolean) => void;
}

/** A church with its daily challenge switch and, with the network on, whether it plays in it. */
export function ChallengeChurchRow({ name, city, enabled, network, networkOn, busy, onToggle }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm font-medium">{name}</p>
        {city && <p className="text-xs text-muted-foreground">{city}</p>}
      </div>
      <div className="flex items-center gap-5">
        {networkOn && (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            {t("daily_challenges.settings.church_network")}
            <Switch
              checked={enabled && network} disabled={busy || !enabled}
              aria-label={t("daily_challenges.settings.church_network_toggle", { church: name })}
              onCheckedChange={(checked) => onToggle("daily_challenge_network", checked)}
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          {t("daily_challenges.settings.church_challenge")}
          <Switch
            checked={enabled} disabled={busy}
            aria-label={t("daily_challenges.settings.church_toggle", { church: name })}
            onCheckedChange={(checked) => onToggle("daily_challenge_enabled", checked)}
          />
        </label>
      </div>
    </div>
  );
}

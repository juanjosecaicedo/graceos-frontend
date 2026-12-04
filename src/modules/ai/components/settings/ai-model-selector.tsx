"use client";

import { Fragment } from "react";
import { ChevronDownIcon, SparklesIcon } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import { AiProviderOption, AiProviderValue } from "../../types";

interface Props {
  providers: AiProviderOption[];
  provider: AiProviderValue;
  model: string;
  invalid?: boolean;
  onChange: (provider: AiProviderValue, model: string) => void;
}

const TIERS = ["default", "cheapest", "smartest"] as const;

/**
 * AI Elements "Model Selector": pick a suggested model grouped by provider,
 * or type any model id the provider offers. Empty means the provider default.
 */
export function AiModelSelector({ providers, provider, model, invalid, onChange }: Props) {
  const { t } = useTranslation();
  const current = providers.find((p) => p.value === provider);
  const value = `${provider}::${model || current?.models.default || ""}`;

  return (
    <InputGroup>
      <InputGroupAddon>
        <SparklesIcon />
      </InputGroupAddon>
      <InputGroupInput
        id="ai_model"
        value={model}
        aria-invalid={invalid}
        placeholder={t("ai.settings.model_placeholder", { model: current?.models.default ?? "" })}
        onChange={(e) => onChange(provider, e.target.value)}
      />
      <InputGroupAddon align="inline-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <InputGroupButton variant="outline" aria-label={t("ai.settings.model_suggestions")}>
              {current?.label}
              <ChevronDownIcon />
            </InputGroupButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-96 w-72 overflow-y-auto">
            <DropdownMenuRadioGroup
              value={value}
              onValueChange={(v) => {
                const [nextProvider, nextModel] = v.split("::") as [AiProviderValue, string];
                const defaults = providers.find((p) => p.value === nextProvider)?.models.default;
                onChange(nextProvider, nextModel === defaults ? "" : nextModel);
              }}
            >
              {providers.map((item, index) => (
                <Fragment key={item.value}>
                  {index > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
                    {[...new Set(TIERS.map((tier) => item.models[tier]))].map((id) => (
                      <DropdownMenuRadioItem key={id} value={`${item.value}::${id}`}>
                        <span className="truncate">{id}</span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          {t(`ai.settings.tier_${TIERS.find((tier) => item.models[tier] === id)}`)}
                        </span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuGroup>
                </Fragment>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </InputGroupAddon>
    </InputGroup>
  );
}

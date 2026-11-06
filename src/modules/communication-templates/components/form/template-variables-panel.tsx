"use client";

import { useMemo } from "react";
import { CheckIcon, CopyIcon, Sparkles } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useTranslation } from "@/context/i18n-context";
import { useEntityVariables } from "../../hooks/useCommunicationTemplatesQueries";

interface TemplateVariablesPanelProps {
  entity_type?: string;
}

export function TemplateVariablesPanel({
  entity_type,
}: TemplateVariablesPanelProps) {
  const { t } = useTranslation();
  const { copyToClipboard, isCopied, valueCopied } = useCopyToClipboard();
  const { data: entityVariablesData } = useEntityVariables(entity_type || null);

  const availableVariables = useMemo(() => {
    if (!entityVariablesData) return [];
    return [
      ...entityVariablesData.columns,
      ...entityVariablesData.custom_variables,
    ];
  }, [entityVariablesData]);

  return (
    <aside className="w-full lg:w-80 shrink-0 border border-border/80 rounded-xl p-4 bg-muted/20 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Sparkles className="size-3.5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-foreground">
            {t("communication_templates.form.available_variables")}
          </h4>
          {entityVariablesData && (
            <span className="text-[11px] text-muted-foreground font-mono truncate block">
              {entityVariablesData.label}
            </span>
          )}
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto space-y-2 pr-1">
        {availableVariables.length === 0 ? (
          <p className="text-xs text-muted-foreground font-mono p-2 text-center border border-dashed rounded-lg">
            {t("communication_templates.form.no_variables")}
          </p>
        ) : (
          availableVariables.map((variable) => {
            const token = `{{${variable}}}`;
            return (
              <InputGroup key={variable}>
                <InputGroupInput
                  placeholder={token}
                  disabled
                  className="font-mono text-xs"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    aria-label={t("communication_templates.form.copy_variable")}
                    title={t(
                      "communication_templates.form.copy_variable_title",
                      { variable: token },
                    )}
                    size="icon-xs"
                    onClick={() => copyToClipboard(token)}
                  >
                    {isCopied && valueCopied === token ? (
                      <CheckIcon className="size-3 text-emerald-500" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            );
          })
        )}
      </div>
    </aside>
  );
}


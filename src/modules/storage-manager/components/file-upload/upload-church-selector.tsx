"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface ChurchResource {
  id: string;
  attributes: {
    name: string;
  };
}

interface Props {
  churches: ChurchResource[];
  ownerChurchId: string | null;
  onSelectChurch: (id: string) => void;
}

export function UploadChurchSelector({ churches, ownerChurchId, onSelectChurch }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg border bg-card">
        <Select
          defaultValue={churches[0]?.id || ""}
          value={ownerChurchId ?? undefined}
          onValueChange={onSelectChurch}
        >
          <SelectTrigger className="w-[220px] h-9">
            <SelectValue placeholder={t("storage_manager.select_church")} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>{t("storage_manager.churches")}</SelectLabel>
              {churches.map((church) => (
                <SelectItem key={church.id} value={church.id}>
                  {church.attributes.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground">
          {t("storage_manager.select_church_hint")}
        </span>
      </div>

      {!ownerChurchId && (
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertTitle>{t("storage_manager.select_church")}</AlertTitle>
          <AlertDescription>{t("storage_manager.select_church_warning")}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}


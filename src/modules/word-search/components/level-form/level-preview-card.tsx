"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { WordSearchPreview } from "../../types";
import { GridPreview } from "../shared/grid-preview";
import { PreviewChecks } from "./preview-checks";

interface Props {
  preview: WordSearchPreview | null;
  error: ApiError | null;
  isLoading: boolean;
  onShuffle: () => void;
}

/** The grid members will play, rebuilt as the level is edited. */
export function LevelPreviewCard({ preview, error, isLoading, onShuffle }: Props) {
  const { t } = useTranslation();

  return (
    <Card className="h-fit lg:sticky lg:top-4">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>{t("word_search.preview.title")}</CardTitle>
        {preview && <span className="text-xs text-muted-foreground">{t("word_search.preview.seed", { seed: preview.seed })}</span>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {preview
          ? <GridPreview rows={preview.rows} placements={preview.placements} hiddenCells={preview.hidden_cells} className={isLoading ? "opacity-60" : undefined} />
          : isLoading ? <Skeleton className="aspect-square w-full" /> : <p className="text-sm text-muted-foreground">{t("word_search.preview.empty")}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onShuffle} disabled={isLoading}>
            <RefreshCw data-icon="inline-start" />
            {t("word_search.preview.shuffle")}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t("word_search.preview.legend")}</p>
        {preview && !error && <PreviewChecks preview={preview} />}
      </CardContent>
    </Card>
  );
}

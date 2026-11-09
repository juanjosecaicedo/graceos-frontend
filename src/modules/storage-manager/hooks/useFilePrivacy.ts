import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { filesApi } from "../api/files";
import { useTranslation } from "@/context/i18n-context";

export const createPrivacySchema = (t: (key: string) => string) =>
  z.object({
    churchIds: z.array(z.number(), {
      message: t("storage_manager.at_least_one_church"),
    }),
  });

export function useFilePrivacy(
  open: boolean,
  fileId: number | null,
  onOpenChange: (open: boolean) => void,
  onSaved?: () => void
) {
  const { t } = useTranslation();
  const schema = createPrivacySchema(t);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { churchIds: [] },
  });

  const [initialChurchIds, setInitialChurchIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !fileId) return;
    let mounted = true;
    filesApi
      .getVisibility(fileId)
      .then((ids) => {
        if (mounted) {
          form.reset({ churchIds: ids });
          setInitialChurchIds(ids);
        }
      })
      .catch((e) => {
        if (mounted) setError(e instanceof Error ? e.message : t("storage_manager.privacy_load_error"));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [open, fileId, form, t]);

  const onSubmit = async (values: { churchIds: number[] }) => {
    if (!fileId) return;
    setError(null);
    setLoading(true);
    try {
      await filesApi.setVisibility(fileId, values.churchIds || []);
      onSaved?.();
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("storage_manager.privacy_save_error"));
    } finally {
      setLoading(false);
    }
  };

  return { form, initialChurchIds, loading, error, onSubmit };
}

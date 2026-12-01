"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import EnrollmentsContent from "./enrollments-content";

interface CoursesStudentsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CoursesStudentsDialog({ isOpen, onOpenChange }: CoursesStudentsDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <Users className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">{t("schools.enrollments.title")}</DialogTitle>
              <DialogDescription className="text-xs">
                {t("schools.subtitle")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="pt-2 min-w-0">
          <EnrollmentsContent />
        </div>
      </DialogContent>
    </Dialog>
  );
}

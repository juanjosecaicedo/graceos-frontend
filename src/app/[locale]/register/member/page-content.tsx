"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import MemberFormStepper from "@/modules/members/components/MemberFormStepper";
import { transformMemberFormToApiFormat } from "@/modules/members/utils/formTransformers";
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation";
import { usePublicMemberMutations } from "@/modules/members/hooks/usePublicMemberMutations";
import { useTranslation } from "@/context/i18n-context";
import { CheckCircle2 } from "lucide-react";

export default function PublicMemberRegistrationPage() {
  const { register, isLoading } = usePublicMemberMutations();
  const { t } = useTranslation();
  const [isSuccess, setIsSuccess] = useState(false);
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentYear(new Date().getFullYear());
  }, []);

  const handleSubmit = async (data: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(data);
    await register.mutateAsync(apiData);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary/10 p-4">
        <Card className="max-w-md w-full border-2 border-primary/20 shadow-2xl backdrop-blur-xs bg-background/80">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-primary/10 p-3 rounded-full">
                <CheckCircle2 className="h-12 w-12 text-primary animate-in zoom-in duration-500" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">
              {t("register.member.success.title")}
            </CardTitle>
            <CardDescription className="text-lg">
              {t("register.member.success.description")}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-primary/5 via-background to-secondary/5 p-4 py-12">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-primary">
            {t("register.member.title")}
          </h1>
          <p className="text-xl text-muted-foreground">
            {t("register.member.description")}
          </p>
        </div>

        <Card className="border-none shadow-2xl bg-background/95 backdrop-blur-md">
          <CardHeader className="border-b bg-muted/30 pb-8">
            <CardTitle className="text-2xl">
              {t("members.form.title")}
            </CardTitle>
            <CardDescription>
              {t("members.form.create_description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8 register-member-public">
            <MemberFormStepper
              onSubmit={handleSubmit}
              submitButtonText={t("register.member.submit_button")}
              isSubmitting={isLoading}
              isPublic={true}
            />
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          © {currentYear} {t("register.member.footer.company")}.{" "}
          {t("register.member.footer.rights")}
        </div>
      </div>
    </div>
  );
}

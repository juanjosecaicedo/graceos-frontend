"use client";

import Link from "next/link";
import { CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, UserPlus } from "lucide-react";

interface Props {
  t: (key: string) => string;
}

export function PublicMemberLookupFooter({ t }: Props) {
  return (
    <CardFooter className="flex flex-col gap-4 border-t bg-muted/20 px-6 py-6 text-center border-t-primary">
      <div className="flex items-center justify-center gap-1.5 text-xs text-primary font-bold">
        <Sparkles className="h-4 w-4 text-primary" />
        <span>{t("appointments.lookup.first_time")}</span>
      </div>
      <Button variant="default" asChild className="w-full h-11 border-dashed hover:border-primary">
        <Link href="/register/member" className="flex items-center justify-center gap-2 font-medium">
          <UserPlus className="h-4 w-4 text-primary" />
          {t("appointments.lookup.register_button")}
        </Link>
      </Button>
    </CardFooter>
  );
}


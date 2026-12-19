"use client";

import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useKidCheckin } from "../../hooks/useKidsCheckinQueries";
import { useKidsCheckinMutations } from "../../hooks/useKidsCheckinMutations";
import { KidCheckoutForm } from "./kid-checkout-form";

/** Secure hand-over: label code + someone on the family's list, or a leader's approval. */
export function KidCheckoutContent({ checkinId }: { checkinId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isLoading } = useKidCheckin(checkinId);
  const { checkout } = useKidsCheckinMutations();

  if (isLoading || !data) return <Skeleton className="mx-auto h-96 max-w-2xl" />;

  const kid = data.data.attributes;
  const backToRoom = () => router.push(kid.room ? `/kids-checkin/rooms/${kid.room.id}` : "/kids-checkin");

  if (kid.status !== "checked_in") {
    return <p className="text-center text-sm text-muted-foreground">{t("kids_checkin.checkout.not_in_room")}</p>;
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>{t("kids_checkin.checkout.title", { name: kid.child?.full_name ?? "" })}</CardTitle>
        <p className="text-sm text-muted-foreground">{kid.room?.name}</p>
        {kid.allergies && (
          <p className="flex items-center gap-2 text-sm text-destructive">
            <TriangleAlert className="h-4 w-4" aria-hidden="true" />
            {t("kids_checkin.allergy", { allergies: kid.allergies })}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <KidCheckoutForm
          checkinId={checkinId}
          requireCode={data.meta.require_code}
          people={data.meta.pickup_people}
          isPending={checkout.isPending}
          onSubmit={async (values) => {
            await checkout.mutateAsync({ id: checkinId, data: values });
            backToRoom();
          }}
        />
      </CardContent>
    </Card>
  );
}

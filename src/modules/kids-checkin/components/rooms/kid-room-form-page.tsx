"use client";

import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useChurchScope } from "@/modules/church-scope/context";
import { useKidRoom } from "../../hooks/useKidRooms";
import { useKidRoomsMutations } from "../../hooks/useKidRoomsMutations";
import { KidRoomForm } from "./kid-room-form";

/** Wires the room form to create (no id) or update (with id). */
export function KidRoomFormPage({ id }: { id?: string }) {
  const router = useRouter();
  const { churchId } = useChurchScope();
  const { data, isLoading } = useKidRoom(id);
  const { create, update } = useKidRoomsMutations();

  if (id && (isLoading || !data)) return <Skeleton className="mx-auto h-96 max-w-2xl" />;
  if (!churchId) return null;

  return (
    <KidRoomForm
      room={data?.data.attributes}
      isPending={create.isPending || update.isPending}
      onSubmit={async (values) => {
        const payload = { ...values, church_id: data?.data.attributes.church_id ?? churchId };
        if (id) await update.mutateAsync({ id, data: payload });
        else await create.mutateAsync(payload);
        router.push("/kids-checkin/rooms");
      }}
    />
  );
}

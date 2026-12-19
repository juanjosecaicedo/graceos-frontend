"use client";

import { useState } from "react";
import { useChurchScope } from "@/modules/church-scope/context";
import { KidCheckinBatchResource, StationFamily } from "../../types";
import { StationFamilyCheckin } from "./station-family-checkin";
import { StationFinder } from "./station-finder";
import { StationLabel } from "./station-label";
import { StationServiceSelect } from "./station-service-select";

/** Check-in station: find the family (or scan its QR), pick the children, show the label. */
export function StationContent() {
  const { churchId } = useChurchScope();
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [family, setFamily] = useState<StationFamily | null>(null);
  const [batch, setBatch] = useState<KidCheckinBatchResource | null>(null);
  const reset = () => { setFamily(null); setBatch(null); };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <StationServiceSelect churchId={churchId} value={serviceId} onChange={setServiceId} />
      {batch ? (
        <StationLabel batch={batch} onDone={reset} />
      ) : family ? (
        <StationFamilyCheckin
          key={family.family.id}
          family={family}
          churchId={churchId}
          serviceId={serviceId}
          onBack={reset}
          onCheckedIn={setBatch}
        />
      ) : (
        <StationFinder churchId={churchId} onFound={setFamily} />
      )}
    </div>
  );
}

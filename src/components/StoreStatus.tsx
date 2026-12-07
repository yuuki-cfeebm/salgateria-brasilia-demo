"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { getStoreStatus, type StoreStatus } from "@/lib/storeStatus";

export function useStoreStatus() {
  const storeConfig = useStore();
  // Calculado só no cliente para evitar divergência de horário entre servidor e navegador
  const [status, setStatus] = useState<StoreStatus | null>(null);
  useEffect(() => {
    const update = () => setStatus(getStoreStatus(storeConfig));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [storeConfig]);
  return status;
}

export function StatusBadge({ status }: { status: StoreStatus | null }) {
  if (!status) return <span className="inline-block h-6 w-28 animate-pulse rounded-full bg-surface-2" />;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        status.open ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
      }`}
    >
      <span className="relative flex size-2">
        {status.open && <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />}
        <span className={`relative inline-flex size-2 rounded-full ${status.open ? "bg-success" : "bg-danger"}`} />
      </span>
      {status.label}
    </span>
  );
}

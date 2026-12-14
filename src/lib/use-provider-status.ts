import { useEffect } from "react";
import { getProviderStatus } from "./llm/provider-fns";
import { useDesk } from "./store";

let inflight: Promise<void> | null = null;

/** Load which providers have keys on the server, once per page load. */
export function loadProviderStatus(force = false) {
  if (inflight && !force) return inflight;
  inflight = getProviderStatus()
    .then((s) => useDesk.getState().setProviderStatus(s))
    .catch(() => {
      inflight = null;
    });
  return inflight;
}

export function useProviderStatus() {
  const status = useDesk((s) => s.providerStatus);
  useEffect(() => {
    if (!status) void loadProviderStatus();
  }, [status]);
  return status;
}

import { createServerFn } from "@tanstack/react-start";
import { isProviderId, type ProviderId, type ProviderStatus } from "../providers.ts";

/** Which providers have credentials on this server. Never returns a key. */
export const getProviderStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<ProviderStatus[]> => {
    const { providerStatuses } = await import("./registry.ts");
    return providerStatuses();
  },
);

export type ModelListResult = { ok: true; models: string[] } | { ok: false; error: string };

/** The provider's live model list. User-initiated; spends no tokens. */
export const listProviderModels = createServerFn({ method: "POST" })
  .validator((input: { provider: ProviderId }) => {
    if (!isProviderId(input?.provider)) throw new Error("Unknown provider");
    return { provider: input.provider };
  })
  .handler(async ({ data }): Promise<ModelListResult> => {
    const { listModels } = await import("./registry.ts");
    const { ProviderError } = await import("./chat.ts");
    try {
      return { ok: true, models: await listModels(data.provider) };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof ProviderError ? err.message : "Could not load models",
      };
    }
  });

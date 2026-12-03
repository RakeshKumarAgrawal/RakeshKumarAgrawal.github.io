import type { ResearchSyncConfig } from "../config";
import type { SourceName } from "../types";

export type FetchJsonOptions = {
  timeoutMs?: number;
  retries?: number;
  retryBaseMs?: number;
};

export async function fetchJson<T>(
  url: string,
  source: SourceName,
  config: ResearchSyncConfig,
  options: FetchJsonOptions = {},
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? config.sync.timeoutMs;
  const retries = options.retries ?? config.sync.maxRetries;
  const retryBaseMs = options.retryBaseMs ?? config.sync.retryBaseMs;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": `RakeshKumarAgrawal.github.io research-sync/1.0${config.contactEmail ? ` (${config.contactEmail})` : ""}`,
        },
        signal: controller.signal,
      });

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("retry-after") ?? "");
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, Number.isFinite(retryAfter) ? retryAfter * 1000 : retryBaseMs * 2 ** attempt));
          continue;
        }
      }
      if (!response.ok) throw new Error(`${source}: HTTP ${response.status}`);
      return (await response.json()) as T;
    } catch (error) {
      if (attempt >= retries) throw error;
      await new Promise((resolve) => setTimeout(resolve, retryBaseMs * 2 ** attempt));
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`${source}: exhausted retries`);
}

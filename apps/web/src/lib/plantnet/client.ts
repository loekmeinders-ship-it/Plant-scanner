// Server-only PlantNet client. The API key never leaves the server: this
// module is only ever imported from Route Handlers.
//
// "all" is PlantNet's broadest species project. Swap for a regional flora
// list (e.g. "weurope") to bias matches towards local species, or make it
// configurable via an env var if that's ever needed.
const PLANTNET_PROJECT = "all";
const PLANTNET_BASE_URL = "https://my-api.plantnet.org/v2/identify";

// PlantNet requires a plant organ per photo. "leaf" is the most common
// subject for a casual snapshot; there is no "auto"/unspecified option in
// the API. A future iteration could let the user pick leaf/flower/fruit/etc.
const DEFAULT_ORGAN = "leaf";

export interface PlantNetMatch {
  scientificName: string;
  commonName: string | null;
  confidence: number;
}

export type PlantNetIdentifyResult =
  | { ok: true; matches: PlantNetMatch[] }
  | {
      ok: false;
      reason:
        | "no_match"
        | "rate_limited"
        | "invalid_key"
        | "network_error"
        | "invalid_image";
    };

interface PlantNetApiSpecies {
  scientificNameWithoutAuthor: string;
  commonNames?: string[];
}

interface PlantNetApiResultItem {
  score: number;
  species: PlantNetApiSpecies;
}

interface PlantNetApiResponse {
  results?: PlantNetApiResultItem[];
}

function getApiKey(): string {
  const key = process.env.PLANTNET_API_KEY;
  if (!key) {
    throw new Error("Missing environment variable: PLANTNET_API_KEY");
  }
  return key;
}

export async function identifyPlant(
  imageBuffer: Buffer,
  mimeType: string,
): Promise<PlantNetIdentifyResult> {
  const url = `${PLANTNET_BASE_URL}/${PLANTNET_PROJECT}?api-key=${getApiKey()}`;

  const form = new FormData();
  form.append(
    "images",
    new Blob([Uint8Array.from(imageBuffer)], { type: mimeType }),
    "photo",
  );
  form.append("organs", DEFAULT_ORGAN);

  let response: Response;
  try {
    response = await fetch(url, { method: "POST", body: form });
  } catch {
    return { ok: false, reason: "network_error" };
  }

  if (response.status === 401 || response.status === 403) {
    return { ok: false, reason: "invalid_key" };
  }
  if (response.status === 404) {
    return { ok: false, reason: "no_match" };
  }
  if (response.status === 429) {
    return { ok: false, reason: "rate_limited" };
  }
  if (response.status === 400) {
    return { ok: false, reason: "invalid_image" };
  }
  if (!response.ok) {
    return { ok: false, reason: "network_error" };
  }

  let data: PlantNetApiResponse;
  try {
    data = (await response.json()) as PlantNetApiResponse;
  } catch {
    return { ok: false, reason: "network_error" };
  }

  const results = data.results ?? [];
  if (results.length === 0) {
    return { ok: false, reason: "no_match" };
  }

  const matches: PlantNetMatch[] = results.map((result) => ({
    scientificName: result.species.scientificNameWithoutAuthor,
    commonName: result.species.commonNames?.[0] ?? null,
    confidence: result.score,
  }));

  return { ok: true, matches };
}

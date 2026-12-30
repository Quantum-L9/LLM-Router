// Fails when OpenRouter's public list no longer offers a model id this router sends.
// Network check: the nightly runs it (npm run verify:models), pull requests do not.
import { pathToFileURL } from "node:url";
import { GeneralModel } from "../dist/index.js";

const LISTING = "https://openrouter.ai/api/v1/models";
const ATTEMPTS = 3;

/** The configured ids absent from the listing. Throws on a listing that is not one. */
export function missingModels(configured, listing) {
  const listed = new Set(
    Array.isArray(listing?.data) ? listing.data.map((model) => model?.id) : [],
  );
  if (listed.size === 0) throw new Error("the OpenRouter listing holds no models");
  return [...new Set(configured)].filter((id) => !listed.has(id));
}

async function fetchListing() {
  let failure;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(LISTING, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      failure = error;
      if (attempt < ATTEMPTS) await new Promise((done) => setTimeout(done, attempt * 5_000));
    }
  }
  throw new Error(`the OpenRouter listing could not be read: ${failure.message}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const configured = Object.values(GeneralModel);
  try {
    const missing = missingModels(configured, await fetchListing());
    if (missing.length > 0) {
      console.error(`FAIL: OpenRouter no longer lists ${missing.join(", ")}`);
      console.error("Replace them in src/types.ts (GeneralModel) and src/pricing.ts.");
      process.exitCode = 1;
    } else {
      console.log(`OK: OpenRouter lists all ${new Set(configured).size} configured models`);
    }
  } catch (error) {
    console.error(`FAIL: models not verified: ${error.message}`);
    process.exitCode = 1;
  }
}

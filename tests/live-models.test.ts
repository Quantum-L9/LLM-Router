import { describe, expect, it } from "vitest";
import { missingModels } from "../scripts/verify-models.mjs";
import { getDowngradedModel, resolveRoute } from "../src/index.js";
import { getFallbackChain } from "../src/matrices/general-matrix.js";
import { MODEL_RATES_PER_1M } from "../src/pricing.js";
import { GeneralModel, Provider, SonarModel, TaskComplexity, TaskType } from "../src/types.js";
import { resolveVisionConfig } from "../src/vision/index.js";

// Not listed by OpenRouter on 2026-12-30: each id answered 404.
const RETIRED = ["openai/o1", "openai/o3", "google/gemini-2.5-flash", "google/gemini-2.5-pro"];
const canonical = [...new Set<string>(Object.values(GeneralModel))] as GeneralModel[];

describe("models OpenRouter retired", () => {
  it("are sent for no route, fallback, downgrade or alias", () => {
    for (const id of RETIRED) expect(canonical).not.toContain(id);
  });

  it.each([TaskType.STRATEGIC_REASONING, TaskType.CODE_GENERATION])(
    "routes %s at CRITICAL to a live model",
    (type) => {
      const route = resolveRoute({
        type,
        complexity: TaskComplexity.CRITICAL,
        requiresSearch: false,
      });
      expect(route.model).toBe("google/gemini-4-argon");
    },
  );

  it("sends the quick visual check to a live model", () => {
    const config = resolveVisionConfig(TaskType.VISUAL_QA, TaskComplexity.LOW);
    expect(config.model).toBe("google/gemini-3.5-flash-lite");
  });

  it("prices the replacements as listed on 2026-12-30", () => {
    expect(MODEL_RATES_PER_1M[GeneralModel.GEMINI_ARGON]).toEqual({ input: 4, output: 20 });
    expect(MODEL_RATES_PER_1M[GeneralModel.GEMINI_FLASH]).toEqual({ input: 0.3, output: 2.5 });
  });

  it("keeps the 1.x members as aliases of the critical tier", () => {
    for (const alias of [GeneralModel.O1, GeneralModel.O3, GeneralModel.GEMINI_PRO])
      expect(alias).toBe(GeneralModel.GEMINI_ARGON);
  });

  it("never sends the model Perplexity removed", () => {
    expect(Object.values(SonarModel)).not.toContain("sonar-reasoning");
    expect(SonarModel.SONAR_REASONING).toBe(SonarModel.SONAR_REASONING_PRO);
  });

  it("still downgrades the critical tier below critical", () => {
    const at = (tier: "strategic" | "critical") =>
      getDowngradedModel(GeneralModel.GEMINI_ARGON, Provider.OPENROUTER, tier);
    expect(at("strategic")).toBe(GeneralModel.CLAUDE_SONNET);
    expect(at("critical")).toBe(GeneralModel.GEMINI_ARGON);
  });

  it("leaves every model at least one fallback that is not itself, with no repeats", () => {
    for (const model of canonical) {
      const chain = getFallbackChain(model);
      expect(chain.length).toBeGreaterThan(0);
      expect(chain).not.toContain(model);
      expect(new Set(chain).size).toBe(chain.length);
    }
  });
});

describe("verify:models", () => {
  const listing = { data: [{ id: "a/one" }, { id: "b/two" }] };
  it("names each configured id the listing lacks, once", () => {
    expect(missingModels(["a/one", "c/gone", "c/gone"], listing)).toEqual(["c/gone"]);
    expect(missingModels(["a/one", "b/two"], listing)).toEqual([]);
  });
  it.each([{}, { data: [] }, null, { error: "down" }])("refuses %j as a listing", (bad) => {
    expect(() => missingModels(["a/one"], bad)).toThrow("holds no models");
  });
});

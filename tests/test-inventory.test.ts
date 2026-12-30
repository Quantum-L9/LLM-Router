import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function walk(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)],
  );
}

describe("Vitest discovery contract", () => {
  it("discovers all TypeScript test files under tests/", () => {
    const files = walk("tests").filter((file) => file.endsWith(".test.ts"));
    expect(files.length).toBeGreaterThanOrEqual(10);
    expect(files.every((file) => file.startsWith("tests"))).toBe(true);
  });
});

describe("Workflow callers", () => {
  it("call no reusable workflow of the CI SDK", () => {
    // The SDK keeps its Biome workflow for itself since 2026-10-15; Core runs Biome here.
    const callers = walk(join(".github", "workflows")).filter((file) =>
      readFileSync(file, "utf8").includes("l9-ci-sdk/.github/workflows/"),
    );
    expect(callers).toEqual([]);
  });
});

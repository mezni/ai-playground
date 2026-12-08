import yaml from "js-yaml";
import type { AgentProjectSpec } from "@/types/spec";

export function dumpSpecToYaml(spec: AgentProjectSpec): string {
  return yaml.dump(spec, {
    noRefs: true,
    sortKeys: false,
    lineWidth: 100,
  });
}

export function parseYamlToSpec(rawYaml: string):
  | { ok: true; spec: AgentProjectSpec }
  | { ok: false; error: string } {
  try {
    const parsed = yaml.load(rawYaml);
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "YAML root must be an object." };
    }

    const candidate = parsed as Partial<AgentProjectSpec>;
    if (candidate.apiVersion !== "agentstudio.io/v1") {
      return {
        ok: false,
        error: `Unsupported apiVersion "${String(candidate.apiVersion)}". Expected "agentstudio.io/v1".`,
      };
    }

    if (candidate.kind !== "AgentProject") {
      return {
        ok: false,
        error: `Unsupported kind "${String(candidate.kind)}". Expected "AgentProject".`,
      };
    }

    if (!candidate.metadata?.name || !Array.isArray(candidate.spec?.nodes)) {
      return {
        ok: false,
        error: "Spec requires metadata.name and spec.nodes array.",
      };
    }

    return { ok: true, spec: candidate as AgentProjectSpec };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid YAML syntax";
    return { ok: false, error: message };
  }
}

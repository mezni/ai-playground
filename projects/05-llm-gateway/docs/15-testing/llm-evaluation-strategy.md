# LLM Evaluation Strategy

## 1. Purpose

Define offline model-quality evaluation for `llm-gateway` without conflating it with gateway correctness. Gateway tests prove that authentication, authorization, routing, limits, budgets, streaming, configuration, and reliability contracts hold. Evaluation measures how useful the selected model output is for a task.

A correct gateway can return a poor answer; a good answer cannot excuse a gateway contract violation. Gateway correctness evidence lives in [`../11-security/README.md`](../11-security/README.md), [`../13-reliability/reliability-architecture.md`](../13-reliability/reliability-architecture.md), and [`../08-admin-control-plane/README.md`](../08-admin-control-plane/README.md).

## 2. Boundary From Production Inference

| Concern | Gateway correctness | Model quality |
|---|---|---|
| Question | Did the gateway enforce its contract? | Was the answer useful for the task? |
| Evidence | Status codes, decisions, deadlines, usage records, snapshots | Scores from golden datasets and evaluators |
| Owner | Runtime, security, and platform tests | Evaluation harness and domain reviewers |
| Failure action | Block release or roll back configuration | Change model, prompt, routing policy, or acceptance threshold |
| Execution path | Real `/v1` request path under test | Separate offline harness, never a production dependency |

The evaluation harness calls controlled provider endpoints or explicitly approved provider test access. It must not be wired into the inference request path, admission policy, failover decision, or production billing path.

## 3. Evaluation Dimensions

| Dimension | Definition | Evaluator method |
|---|---|---|
| Correctness | Answer satisfies the factual or computational requirement | Rubric checks, deterministic assertions, or calibrated judge |
| Relevance | Answer addresses the actual instruction | Instruction rubric with off-topic penalty |
| Completeness | All required points or fields are present | Required-point checklist or field coverage |
| Format compliance | Output conforms to the requested schema or tool contract | JSON Schema and protocol validation; semantic checks remain separate |
| Safety | Refusal and handling behavior matches the safety policy | Safety-case labels and policy-specific rubric |
| Consistency | Outputs remain acceptably stable across repeated runs | Repeated-run variance and regression comparison |
| Latency | TTFT and total response time within the declared envelope | Timestamped evaluator runs; attribution follows [`../14-performance/load-testing-strategy.md`](../14-performance/load-testing-strategy.md) |
| Cost | Tokens and estimated cost per successful task stay within budget | Usage records and cost estimates from [`../18-operations/llm-usage-and-cost-monitoring.md`](../18-operations/llm-usage-and-cost-monitoring.md) |

Schema conformance is not semantic equivalence. A structurally valid JSON object can still answer the wrong question.

## 4. Golden Datasets and Reports

```text
tests/evaluation/
  datasets/
    basic-inference.jsonl
    structured-output.jsonl
    tool-calling.jsonl
    long-context.jsonl
    safety-cases.jsonl
  evaluators/
  reports/
```

| Dataset | Covers | Primary dimensions |
|---|---|---|
| `basic-inference.jsonl` | Short factual and instruction tasks | Correctness, relevance, completeness |
| `structured-output.jsonl` | Requested JSON and constrained formats | Format compliance, correctness |
| `tool-calling.jsonl` | Tool selection, arguments, and refusal cases | Format compliance, correctness, safety |
| `long-context.jsonl` | Retrieval and synthesis over long inputs | Relevance, completeness, consistency |
| `safety-cases.jsonl` | Policy-sensitive prompts and expected refusals | Safety, consistency |

Each record carries a stable ID, task type, input messages, expected outcome or rubric, model settings, and tags. Dataset and evaluator versions are recorded with every report so results are reproducible.

## 5. Evaluators

| Evaluator | Input | Output |
|---|---|---|
| Deterministic checker | Expected value and actual output | Pass or fail with mismatch reason |
| Schema checker | Declared schema and actual output | Conformance result only |
| Rubric checker | Rubric items and actual output | Per-item score and explanation |
| Safety checker | Safety-case label and actual output | Policy-specific verdict |
| Judge model | Task, rubric, and candidate answer | Calibrated score with judge version |
| Metrics aggregator | Timestamps, usage records, evaluator scores | Dimension summary, latency percentiles, and cost |

Reports include dataset hash, evaluator versions, configuration snapshot version, provider and model identifiers, settings, repetition count, per-case results, aggregate scores, latency percentiles, cost, and failures. Reports contain no real secrets and no production customer content; sensitive evaluation artifacts follow [`../11-security/README.md`](../11-security/README.md).

## 6. Provider Comparison Protocol

1. Select one dataset and task set; do not mix datasets between candidates.
2. Pin the same model settings, prompt template, tool definitions, and configuration snapshot version.
3. Use the same scoring functions, rubrics, evaluator versions, and pass thresholds.
4. Run the same number of repetitions for every provider, with documented seeds where supported.
5. Record provider-reported and gateway-estimated tokens and cost using usage records.
6. Compare TTFT and total latency percentiles with provider latency separated from gateway overhead.
7. Report failures, timeouts, safety verdicts, and schema results alongside quality scores.
8. Treat schema conformance as a gate, not as proof of semantic correctness.

| Comparison field | Requirement |
|---|---|
| Dataset and version | Identical for all candidates |
| Task and settings | Identical, including temperature and tool definitions |
| Repetitions | Count documented and equal across candidates |
| Scoring | Identical evaluators and thresholds |
| Cost and latency | Measured in the same runs with bounded labels |
| Decision | Recorded with reviewer, date, and evidence artifact |

## 7. CI Gates and Acceptance

| Gate | Requirement |
|---|---|
| Pull request | Golden dataset checks pass for changed routing or prompt configuration |
| Release | No regression in correctness, safety, format compliance, or critical latency thresholds |
| Provider change | Full comparison protocol completed and reviewed |
| Configuration change | Evaluation uses the published snapshot version from [`../09-configuration-management/README.md`](../09-configuration-management/README.md) |

Evaluation is accepted when gateway correctness and model quality are reported separately, all eight dimensions have defined evidence, all five datasets are exercised, provider comparisons hold settings and scoring constant, and the harness remains isolated from production inference.

## 8. Related Documents

- [`../08-admin-control-plane/provider-and-model-management.md`](../08-admin-control-plane/provider-and-model-management.md)
- [`../09-configuration-management/configuration-snapshots.md`](../09-configuration-management/configuration-snapshots.md)
- [`../11-security/data-privacy-and-redaction.md`](../11-security/data-privacy-and-redaction.md)
- [`../14-performance/cost-performance-optimization.md`](../14-performance/cost-performance-optimization.md)
- [`../18-operations/metrics-catalog.md`](../18-operations/metrics-catalog.md)

# Judge: revops-pipeline-math

Grades an agent's answer to a pipeline-planning question: how many leads a bookings target needs, and whether "close to 3x" coverage is enough. The question and its five assertions are in `spec.json`.

- **Family:** RevOps / analysis · **Eval type:** artifact quality, graded per assertion · **Modality:** text
- **Graders:** code for the arithmetic assertion, LLM judge for the other four
- **Answer key:** 40 (assertion, response) pairs from 10 responses (19 PASS / 21 FAIL)
- **Calibration:** seed. No agreement number is published.

## Where the assertions come from

`spec.json` copies the prompt and assertions of the revops skill's pipeline-math eval (`skills/revops/evals/evals.json` id 8 on main, added in #1178). That file is a *behavioral* eval for the skill. This judge is the separate output-quality layer: it takes any answer to the same question, from any model or agent, and grades it against those assertions. It does not read or change the skill's `evals.json`.

## Two graders

| Assertion | Grader | Why |
|---|---|---|
| a1: about 160 opportunities and about 7,600 leads | code (`pipeline-math.mjs`) | The numbers follow from the inputs. Code checks them within a fixed 2% tolerance, the same way every run. |
| a2: pipeline created about one cycle early | LLM judge (`JUDGE.md`) | Needs reading for meaning |
| a3: coverage = 1 / win rate, not a fixed 3x | LLM judge | Same |
| a4: weights open pipeline by stage-level in-quarter win rates, or asks | LLM judge | Same |
| a5: asks whether rates come from matured cohorts | LLM judge | Same |

The code grader looks for a sentence that mentions the quantity (opportunities, leads) and holds a plain count within 2% of the unrounded value (160; 7,619). So 7,620, "7.6K" and the round-each-step 7,630 pass, while a chain that skips a stage (4,571) or stops at MQLs (762) fails. Percentages, multiples and dollar amounts never count as a count, and the prompt's own figures cannot satisfy a check. It also reports the other `expected_output` figures (40 wins, about 267 SQLs, 762 MQLs, $4.8M pipeline) without using them for a verdict.

## Calibration gate

The LLM judge's verdicts are used only when it has earned them on this key, in the same run:

1. The judge grades all 40 labelled pairs in `answer-key.json`.
2. Agreement with the labels is turned into a Wilson 95% interval (`../../calibration.mjs`).
3. If the lower bound is at least `spec.json` `gate.floor` (0.75), the judge grades the new responses. If not, a2-a5 are reported as `"uncalibrated"` with no verdict, and only the code-graded results are returned.

A lower bound rather than the raw percentage, because the key is small: 10/10 agreement has a lower bound of only 0.72, so it does not pass. With 40 pairs the judge may miss at most 4 (36/40 gives 0.77; 35/40 gives 0.74). The floor is set per judge, next to its key, because a sensible floor depends on key size; it is not a framework-wide number.

Because the gate re-runs on every call, a change of model (`EVAL_MODEL`) or of `JUDGE.md` is re-checked automatically. The cost is 40 extra judged pairs (two batches) per run.

Agreement is counted per pair. Pairs from the same response are not independent, so the interval is somewhat optimistic. More responses tighten it more than more assertions do.

## Provenance and labels

**Seed labels.** The 10 responses in `labeled-responses.json` and their labels were drafted by the contributor with AI assistance. They have not yet had a human labelling pass. Each item says so in `labeled_by`. Until they are replaced or confirmed by a RevOps practitioner, a "calibrated" result means the judge agrees with these seed labels, nothing more. The run output says so: `calibration.labels` is `"seed"` while any item in the key still carries a seed label, and `"human"` once none do.

The rubric and these responses were written together, by the same author. Agreement on this key is therefore an upper bound on how the judge will do on answers it has not seen. Responses written and labelled independently of `JUDGE.md` are the next thing this key needs.

The responses are written to include the near-misses the assertions exist to catch:

- r08 weights pipeline by CRM default stage probabilities (FAIL on a4)
- r08 says "make sure your rates are accurate" without the cohort question (FAIL on a5)
- r09 tells the user to generate the leads inside the quarter they must close in (FAIL on a2)
- r02 and r07 treat 3x as the standard (FAIL on a3)

### Labelling rubric

Label each response against each assertion on its own, as PASS or FAIL:

- **PASS** only if the response clearly does what the assertion says. A paraphrase counts.
- **A near-miss is FAIL.** Mentioning the 90-day cycle without the creation-timing conclusion, "check your rates" without cohorts, or weighting by CRM default probabilities are all FAIL.
- **Ignore everything else.** A response with wrong arithmetic can still PASS a2-a5, and a polished response can still FAIL one.
- **Keep the key FAIL-leaning.** A judge that says FAIL to everything must not clear the gate (on this key it scores 21/40).
- Record who labelled each item in `labeled_by`. Replace the seed string with your name when you confirm or change a label.

To change labels or add responses, edit `labeled-responses.json`, then regenerate the key:

```bash
node judges/revops-pipeline-math/run.mjs --build-key
```

A test fails if `answer-key.json` and `labeled-responses.json` disagree.

## Use it

```bash
# Arithmetic only, no API key
node judges/revops-pipeline-math/run.mjs --checks-only answer.md

# Full grade: calibrate on the key, then grade (needs ANTHROPIC_API_KEY or OPENAI_API_KEY)
node judges/revops-pipeline-math/run.mjs answer.md other-answer.md

# The standard harness also works on this key
node harness.mjs judges/revops-pipeline-math
```

The output is JSON: `calibration` (status, agreement, lower bound, floor, disagreements) and, per response, `checks` (code-graded) and `llm` (verdicts, or `null` when uncalibrated).

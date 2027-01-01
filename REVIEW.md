# Independent verification — Experiment 001

## Reproduce the review

Run `node review-tests.cjs` from the project root. No external packages or network access are needed. The script prints the SHA-256 of the exact model source it tests.

**Reviewed source:** `model.js`, SHA-256 `b14c0f1af51fe1de603dd00e91d4eb9a8cc09190af21a4b1a353ab4910adf7aa`. A new hash requires fresh verification; results from a prior revision do not establish correctness of a changed engine.

## Defect identified and corrected

The first implementation still reduced workers' expected retraining opportunities in AI-addressable sectors when cheap AI was assumed, even when the AI compute limit was zero. Thus a zero-compute run still changed its household histories when AI costs and capabilities were altered. The defect was reproduced by comparing paired-seed populations with different AI parameters.

The revised implementation gates the automation-risk term in the retraining heuristic on positive compute capacity (and substitution mode), and gates the optional AI capability-linked external demand response on positive compute capacity. When `computeCap=0`, neither term can affect economic decisions. Capability may still be recorded as a scenario parameter, but changing it should not affect household histories. The independent suite reruns this counterfactual and asserts exact equality of those histories.

## Results

| Verification | Result |
|---|---|
| 80 configurations spanning eight seeds, substitute/assist modes, both training rules, extreme demand, lease costs, taxes, and 0–100 compute units per firm | Pass |
| 2,240 scenario-years checked, every configuration independently replayed | Pass |
| Deterministic replay and identical reference-scenario results | Pass |
| Household and firm cash ledger checks (engine), household income/tax/dividend/consumption reconciliation (review) | Pass |
| Employment count, AI upper bound, training/job exclusivity, sales vs production, zero tax/compute cases, nonnegative household cash | Pass |
| Zero-AI counterfactual invariance to changes in AI capability, cost, and demand expansion | Pass |
| Largest absolute observed cash-ledger discrepancy | 9.095 × 10⁻¹² model money units |

### Matched-seed comparison checks

The final engine additionally returns paired summaries. For a 7-seed, 12-year experiment, the independent suite reran both treatment and reference separately, computed each seed's selected-minus-reference difference, independently interpolated all 360 reported percentiles, and compared to the engine's paired summaries. The suite also verifies that reference overrides cannot change shared sample size, firm count, horizon, or seed; that initial person identities match; that identical arms yield exactly zero paired differences; and that reversing the experimental arms negates medians and reverses percentile signs. All passed. A nonzero effect was required to avoid a vacuous equality test.

The browser reference-selector mappings were inspected in source and match the described contrasts, including that zero AI capability growth is not a no-AI world. Live browser testing is separate.

No additional material implementation defect was identified within the reviewed engine and exercised cases.

## What this does not prove

These tests are checks on implementation, not real-world validity. The independent suite cannot directly observe firm-by-firm output, actual vacancies or each worker's assignment identity from the returned history, and it does not exhaust all possible inputs. The extreme-case sweep is not a calibrated ensemble or a statement about the likelihood of any future. Verification of web rendering and usability is a separate task. Economic assumptions, behavioral rules, parameter values and external validity remain subject to testing and revision.

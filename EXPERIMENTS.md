# First experimental results

> **Synthetic, illustrative and uncalibrated. Not a forecast.**

600 households, 30 firms, 25 years, 30 matched random seeds (42 + 9973i; i=0…29). Default parameters are from model.js. Each cell is the median of the paired difference (first minus second), followed by its 10th–90th percentile across those same seeds. This range describes simulation variation only; it is not a confidence interval for real-world impact. Employment changes are in percentage points; sales and income in synthetic cash units; Gini on 0–1 scale; retraining is cumulative completed events.

| Selected – reference | Employment Δ (pp) | Realized sales Δ | Median income Δ | Cash Gini Δ | Completed training Δ |
|---|---:|---:|---:|---:|---:|
| substitution – zeroGrowth | -46.7/-50.6/-39.3 | 448.5/317.9/721.7 | -1.2/-1.3/-0.3 | 0.303/0.283/0.319 | 76.5/60.7/90.3 |
| assistance – zeroGrowth | -26.3/-32.9/-18.8 | 642.2/518.5/1058.8 | -0.7/-0.7/0.3 | 0.222/0.194/0.236 | 22.5/13.0/32.1 |
| assistanceExpansion – zeroGrowth | 0.0/0.0/5.1 | 2462.5/1833.7/2981.2 | 0.3/0.1/1.2 | 0.150/0.140/0.161 | -2.0/-4.0/0.0 |
| assistanceExpansion – assistance | 27.9/18.9/35.4 | 1869.1/776.0/2296.8 | 0.9/0.3/1.1 | -0.071/-0.085/-0.057 | -25.0/-35.2/-16.0 |
| defaultOut – substitution | 1.2/-3.4/3.2 | 66.7/-51.8/122.5 | 0.3/-0.0/0.5 | 0.001/-0.003/0.005 | 126.5/69.9/182.5 |
| sharedOwnership – substitution | 11.2/6.1/17.4 | 528.2/439.3/673.7 | 3.1/2.9/3.5 | -0.432/-0.451/-0.412 | -26.0/-34.1/-16.9 |
| rationalOut – rationalIn | 0.0/0.0/0.0 | 0.0/0.0/0.0 | 0.0/0.0/0.0 | 0.000/0.000/0.000 | 0.0/0.0/0.0 |

Max absolute cash-ledger residual across all scenario-runs and years: 8.7311e-11 synthetic units.

Scenario design: zeroGrowth changes growth from 0.16 to 0 (does not disable AI); substitution uses defaults; assistance changes AI role to human augmentation; assistanceExpansion also sets exogenous demandExpansion to 0.18; defaultOut sets bounded-choice enrollment to opt-out; sharedOwnership sets concentrated payout share to zero; rationalIn uses rational rule and opt-in; rationalOut differs only by opt-out.

Demand expansion is not discovered by the model; it is an explicit alternative hypothetical demand response. Conditional outcomes must not be generalized without empirical calibration, sensitivity analysis, and omitted-mechanism studies. Fixed prices, fixed role wages, exogenous export demand and cash constraints substantially shape the results.

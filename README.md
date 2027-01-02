# The Long Arc

A laboratory for possible human futures. The central question is not how to predict one inevitable future, but **under what mechanisms does accelerating AI spread human flourishing, and under what mechanisms does prosperity concentrate while people lose opportunities?**

Experiment 001 is a small, browser-native agent-based model of a synthetic labor economy. Heterogeneous households work, receive income, spend cash and sometimes retrain. Firms lease AI capacity or employ workers, constrained by their available cash, sector task opportunities and compute. Two distinct AI mechanisms represent substitution and assistance. Alternative ownership, redistribution, retraining defaults and external demand assumptions can be compared with matched seeds. Follow a household through both worlds alongside population-level outcomes.

**This is an illustrative, uncalibrated research prototype, not a forecast.** All numerical parameter choices are synthetic assumptions; cited research motivates mechanisms, not estimates for these inputs. Cash is not comprehensive wealth, disposable income is not wellbeing, and realized sales are not measured GDP. No real people's data are included.

## Explore

Open [The Long Arc GitHub Pages experiment](https://woodexplorer.github.io/the-long-arc/) or open `index.html` in a modern browser. The application needs no server, API key, network request, or dependency after the static files load. Change settings and choose what the reference world varies. Run matched-seed experiments, view trajectories, inspect annual results and download reproducible JSON.

## Run locally

Requires Node.js (verified with v24). No package install.

```sh
node --test tests.js ui-tests.cjs review-tests.cjs
node experiments.js
```

The test suite covers seeded repeatability, same initial households, cash accounting, meaningful interventions, no-AI and identical-scenario counterfactuals, default behavior, paired quantiles and script/DOM-boundary integration. The latter is a simulated DOM integration check rather than a browser layout test. The independent review additionally includes 80 extreme scenarios.

To serve the static files locally:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

## Research record

- [Research charter](RESEARCH.md): research question, evidence, methods, validation plan and next stages.
- [Assumptions registry](ASSUMPTIONS.md): implemented mechanisms, parameter provenance and omissions.
- [First experimental results](EXPERIMENTS.md): 30 matched-seed comparisons of alternative assumptions.
- [Independent review](REVIEW.md): adversarial methodological and technical checks.
- [V1 empirical design and first historical reality check](research/2027-01-02-v1-empirical-design.md): independently reproduced published-data comparison and proposed post-displacement recovery benchmark. No calibration of the simulator yet.
- [Simulation engine](model.js), [experiment runner](experiments.js), [engine tests](tests.js), [UI boundary test](ui-tests.cjs), [independent review tests](review-tests.cjs).

## Interpretation

The reference called “zero AI capability growth” preserves existing AI capability; it is not an AI-free world. The explicit no-AI model counterfactual is `computeCap: 0`. The aggregate series reports medians and 10th–90th simulation percentiles across seeds, not real-world confidence intervals. Comparisons report the median of paired differences using the same random seeds, not a difference between independently aggregated medians.

The model has fixed role wages, fixed unit prices, exogenous outside demand, and does not include demographic change, debt, an explicit energy/compute industry, national policy interactions or geopolitics. Its mechanisms are intended to be replaced or extended when better evidence or critiques justify doing so. Sensitivity and falsification take precedence over persuasive storytelling.

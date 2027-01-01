# The Long Arc: research charter

## A laboratory for possible futures

**Question:** Under what conditions might rising AI capability and falling AI production costs improve household living standards broadly, and under what conditions might benefits accrue chiefly to owners while workers experience prolonged hardship?

We aim to connect society's aggregate trajectory to the lives of actual simulated individuals. Neither a country's growing output nor a compelling story alone establishes that its citizens are flourishing. A reader should be able to inspect the mechanism, change an assumption, replay a scenario, and see how outcomes differ for the same simulated people.

**Status:** This is an exploratory, synthetic model, not a calibrated forecast. Its outputs are conditional on its rules and starting conditions. It cannot estimate the likelihood or arrival date of AGI or ASI, accurately predict an individual's future, or recommend a career or public policy.

## Philosophy and scope

- Models are hypotheses, not truths. An internally consistent result may still be externally unrealistic.
- Avoid scripted social outcomes. Agents' actions and interactions should produce their histories through documented rules, under resource and institutional constraints.
- Use heterogeneous people, limited resources, bounded behavior and alternative decision rules; distinguish human agents from AI productive units. AI units consume resources, can be owned and can differ in capacity and capability. This does not assume they have consciousness.
- Show both the aggregate economy and individual paths. A story about a household must be traceable to the simulation's actual event/state history, not invented to fit the scenario.
- Publish uncertainties, failed tests, omissions and limitations along with interesting results. Begin with a small, inspectable economy; expand when a module can be specified and tested.

## Evidence and rival mechanisms

**Task substitution and reinstatement.** [Acemoglu & Restrepo (2019)](https://doi.org/10.1257/jep.33.2.3) develop a task-based framework where machines replace labor in some tasks, while new tasks can increase the demand for human labor. V0 exposes substitution and human assistance modes, plus an optional, externally imposed demand expansion. The latter is not a mechanism for genuinely endogenous new-task formation; formation of novel task categories remains a research goal. Compare these mechanisms rather than assuming either mass displacement or universal prosperity.

**Productivity is not employment.** [Brynjolfsson, Li & Raymond (2025)](https://doi.org/10.1093/qje/qjae044) estimate around 15% higher issues resolved per hour after introducing AI assistance among 5,172 customer-support workers, with different effects by experience. [Humlum & Vestergaard (2025 onward)](https://www.nber.org/papers/w33777) use Danish worker and employer records and find early chatbot adoption reorganized tasks while average wages and recorded hours had little detectable change (the current working-paper summary rules out effects larger than 2% after two years). Neither result establishes the aggregate effect of general-purpose autonomous AI. They are useful empirical reference patterns, not parameters to transplant into a future economy.

**Hidden behavioral factors.** Duncan Watts discusses organ-donation defaults in *Everything Is Obvious: Once You Know the Answer*. In [Johnson & Goldstein (2003)](https://doi.org/10.1126/science.1091721), the default setting influences whether people agree to be organ donors. Consent is distinct from a completed transplant: infrastructure, medical eligibility and other institutions also matter. Similarly, [Madrian & Shea (2001)](https://www.nber.org/papers/w7682) find that automatic enrollment strongly influences employee retirement-plan participation and that some participants stay at default contribution levels. These mechanisms motivate competing hypotheses about retraining: deliberate decisions based on expected returns versus bounded decisions affected by inertia, information, liquidity and opt-in/opt-out friction. They do not justify applying either study's effect sizes to retraining, nor assuming enrollment guarantees completion or a new job.

**Ownership and redistribution.** Who receives AI profits and bears transition costs is a policy/organizational scenario, not an assumed historical law. V0 tests concentrated versus widespread distribution of firms' profits with explicitly financed transfers; it does not represent actual assets or changes in ownership. Tax-funded transfers should come from collected revenue, not appear as money from nowhere.

## Verification and validation

Use the [ODD protocol](https://www.jasss.org/23/2/7.html) as a documentation target: purpose, entities/state variables, processes/scheduling, design concepts, initialization, inputs and submodels. Emphasize pattern-based external validation rather than just plausible outcomes. If LLMs later make decisions in the simulation, consider the [PIMMUR preprint](https://arxiv.org/abs/2509.18052): profile diversity, real interactions, memory, minimal prompt control, unawareness of the experiment's hypothesis and real data. [Park et al. (2023)](https://arxiv.org/abs/2304.03442) illustrates interactive generative agents; believable behavior is not, by itself, evidence of predictive social modeling.

Distinguish implementation verification (does code implement the rules?) from validation (do the rules explain independently observed phenomena?).

- Verify deterministic replay, bounds on state, accounting conservation, no double-booked workers, no production beyond represented capacity, and consistency between individual history and aggregate measures.
- Test a no-AI baseline, limiting cases (zero capacity or high cost), zero-tax/no-dividend cases, alternative default rules, and alternative assumptions about substitution, demand and ownership.
- Use paired seeds and stable individual IDs. Keep initial conditions fixed when changing one policy; document what random streams are shared if decision branches diverge. For each matched pair compute selected-minus-reference before summarizing the effects; the median of the paired differences need not equal the difference of the two marginal medians. A browser reference selector compares individual assumptions directly, and the API allows broader sensitivity analyses.
- Before making robustness claims, run an ensemble (at least 30 seeds initially), explore parameter interactions and competing rules, and report ranges and sign reversals. Variability across seeds is not a confidence interval for real-world outcomes. If the sign of an effect changes with plausible assumptions, report that dependency.
- Compare realized production, not just theoretical productive capacity; distinguish nominal and real purchasing power if prices vary. Report median and lower-tail measures as well as aggregate output.

An effect is most interesting when it arises from interacting mechanisms, survives alternatives and is not merely a restatement of the input. For example, a funded dividend raising income in an accounting period is an accounting consequence; its longer-run effect on employment or material security depends on the modeled economy.

## Roadmap

1. **Individual and firm:** start with a transparent labor/AI economy, individual histories, ownership scenarios, and a single reproducible entry point. Treat the first release as an experimental sandbox.
2. **Institutions and networks:** add explicit skill formation, human networks and information diffusion, delayed adoption, credit constraints, supply chains, consumption/demand and training capacity. Compare behavioral rules with appropriate empirical evidence.
3. **Countries:** introduce separately calibrated regions, trade, migration, energy/compute scarcity and institutions only after accounting and validation of core economic behavior are established. Do not imply fixed country trajectories or predictions.
4. **Long horizons:** explore demography, institutions, technology and resource constraints at planetary scales when justified. Interplanetary scenarios are speculative extensions, not near-term forecasts.

Promotion between stages is conditional on transparent documentation, tests and evidence, not on completing a fixed number of weeks. New questions discovered during experimentation can revise this plan.

## What is not yet known

The model does not capture the full range of human motives, social institutions or technological uncertainty. There is no validated distribution of advanced-AI capability timelines. Real-world labor markets contain many distinct sectors and policies; a stylized economy is not a representative sample of the world. Every assumption remains subject to scrutiny.

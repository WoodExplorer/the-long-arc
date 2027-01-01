# Model assumptions, scope and parameter registry

**Version:** v0, synthetic annual economy. All numeric inputs below are illustrative; none has been fitted to observations. The empirical literature in [RESEARCH.md](RESEARCH.md) motivates some qualitative mechanisms, but does not validate their quantitative implementation. The unit of money is arbitrary; there is no mapping to any national currency. One unit of product sells at a fixed unit price, so modeled product units and money at sale are numerically equal. Inspect `model.js` for source of truth and executable rules.

## Overview, design concepts, details (ODD-style)

### Entities and state

- **Households:** one person/worker per household, stable ID, sector skill, ability, cash savings, dividend-owner flag, individual decision friction, current job, and education history. Starting sector/ability/cash/ownership are randomized using keyed draws, not sampled from real microdata. No birth, death, migration, dependent family members or health shocks.
- **Firms:** fixed number assigned to three sectors, stable ID, cash, productivity modifier, leased AI units, workers, output, sales and profit. Firms remain in operation rather than entering and leaving the market. No debt, inventories, financial securities or market-valued capital.
- **AI production:** AI compute is rented as divisible-by-count capacity units rather than humans; each unit can independently produce a capability-dependent quantity in substitution mode or augment the production of up to two human workers in assistance mode; a unit costs a fixed lease fee per year. These units are not independently deliberating LLM agents. Compute lease payment exits the economy. No energy grid, chip supply chain, autonomous AI research, strategic AI ownership, or AI preferences.
- **Government:** tax collection and immediate equal per-capita transfers. No independent budget, debt or strategic policy adjustment. Profit distribution depends on a policy input and fixed owner flags.
- **Open boundary:** fixed-price external purchases inject export revenue; their demand can optionally rise exogenously with AI capability; training and computation purchased externally drain cash. The economy is not a closed national accounting system. Domestic consumption, wages, taxes and dividends redistribute cash internally.

### Process and scheduling, each year

1. Update the exogenous AI capability curve, complete previously initiated retraining, reset employment, income and consumption.
2. Previously non-employed people may retrain if able to pay. Destination is selected by an opportunity heuristic based on previous sales/workers, wages and expected automation risk. Paid training takes the person out of the current labor pool and completes next year. Eligibility, available funds and employment determine whether training is possible.
3. Households commit consumption from cash net of training costs. Domestic and external demand are allocated to sectors; fixed shares divide sector demand among firms. No strategic shopping, market-clearing price or elasticity estimated from data.
4. Firms are visited in keyed randomized order. They allocate affordable AI leases in substitution mode where the unit cost is below estimated human cost; assistance mode uses an approximate wage-savings criterion and leases with up to two worker-assistance slots per unit. In both modes sector/task AI limits, liquidity and firm-specific compute ceilings constrain leases. Assistance has no independent AI output, and may consume leases that cannot be fully used when workers are scarce. This is a heuristic, not a solved competitive equilibrium. Humans are matched by productivity-to-wage ratio, with a small incumbent bonus and wage/skills schedule. Hiring cannot exceed cash liquidity or continue after demand is reached; training people cannot work.
5. Production occurs. Sales are limited by committed demand and produced units; unsold output expires. Firms collect sales, pay specified wages, compute leases, taxes on positive profits and a proportion of positive post-tax profits as dividends.
6. Settle household domestic consumption in proportion to commitments, allocate firm dividends to owners and/or all households, distribute all wage and profit taxes equally, log household and aggregate states. Current wages, dividends and transfers enter future consumption budgets.

The random function is keyed by seed, year, entity ID and event category, avoiding a shared mutable generator whose call order would shift draws across treatments. Changing a rule can change whether an event is eligible, while corresponding keyed draws remain the same. In comparison runs, population, number of firms, number of years and seed are held fixed. Only one exemplar per scenario exposes the full individual history; aggregate percentile bands describe model variation across the selected seed ensemble.

The browser's reference-world selector overrides one chosen mechanism: zero capability growth (AI remains available at its initial capability), forced opt-in training, equal household dividend shares, the opposite AI role, or no additional external demand. The other inputs and initial population stay the same; API callers may supply alternative overrides, excluding sample size, firm count, horizon and seed. If the selected world already uses a reference setting, the comparison is identical by construction. A selected opt-in world versus forced opt-in is not a default-effect test. For a default-effect test, choose opt-out in the selected world, the opt-in reference, and bounded behavior.

**Paired differences** at each year are calculated separately for every matched seed (selected minus reference), then summarized using the median and 10th–90th percentiles. This differs from subtracting the two separately computed medians. The browser plots the marginal selected and reference trajectories, reports paired median differences, and includes the paired percentile summaries in downloadable JSON. These are differences conditional on the model rules, not estimates of causal effects in real people.

## Configurable assumptions

All values are scenario controls, not empirical estimates. The default and permitted range are code-defined; consult the version of `model.js` used to run a given experiment.

| Parameter | Default | Range / units | Implemented meaning and limitations |
|---|---:|---|---|
| `population` | 600 | 60–3000 people | Sample size for synthetic economy; not a statistical sample of the world. |
| `firms` | 30 | 6–120 firms | Fixed count, assigned cyclically to sectors. Firms have equal demand shares within sectors. |
| `years` | 25 | 1–40 annual ticks | Horizon, not calendar years or a dated technology forecast. |
| `seed` | 42 | Unsigned 32-bit integer | Determines the initial synthetic population, firm heterogeneity and keyed stochastic draws. |
| `aiMode` | substitute | substitute / assist | Substitution produces direct AI output. Assistance instead augments human output for up to two workers per lease, with a multiplier of `1 + min(1.5, capability / 12)`. Neither mode creates new job categories. |
| `growth` | 0.16 | 0–0.5 per year | AI capability starts at 2 output units per leased AI unit and grows multiplicatively, capped at 18. Capability is imposed exogenously. |
| `leaseCost` | 3.4 | 0.1–20 money per unit/year | Fixed external cost per lease. Can fall relative to productive capacity even if nominal cost is unchanged. |
| `computeCap` | 7 | 0–100 units per firm | Hard limit on leased AI units each year; no global compute market. Zero disables productive AI. |
| `tax` | 0.20 | 0–0.9 fraction | Same rate on gross wages and positive pre-tax profits; every collected unit is rebated equally. |
| `ownership` | 0.85 | 0–1 fraction | Fraction of distributed profits allocated equally among fixed initial owners (~10%); the rest allocated to all people equally. Does not model acquired wealth, ownership transfer or actual shares. |
| `dividendRate` | 0.75 | 0–1 fraction | Portion of positive post-tax profit distributed; not a percentage of all output or gross revenue. |
| `retrainingDefault` | 0 | 0 opt-in, 1 opt-out-style | Changes bounded-agent enrollment probability; not an implemented enrollment interface or a guarantee of participation/completion outside the model. Does not affect the rational rule directly. |
| `behavior` | bounded | bounded / rational | Bounded: probabilistic training choice with friction and default term. Rational: positive expected-return threshold, not a full-information optimizer. |
| `trainingCost` | 1.2 | 0–20 money | Paid to external supplier when training starts. People must retain a cash buffer and spend the year not working. Training changes sector, not underlying ability. |
| `trainingFriction` | 0.30 | 0–1 | Sensitivity of bounded agents' training probability to heterogeneous friction; this coefficient is not measured empirically. |
| `exportDemand` | 2.3 | 0–20 product units/person/year | Exogenous foreign buyers. Positive external demand is a major source of cash; outcomes depend on this boundary. |
| `demandExpansion` | 0 | 0–1 coefficient | Exogenous foreign demand multiplier `1 + demandExpansion × (capability / 2 − 1)` when AI is enabled. This is not demand generated by AI adoption or a change in price and is not human-task creation. |
| `spendRate` | 0.30 | 0–1 annual fraction | Domestic consumption commitment from cash after training, also capped by an arbitrary saturation function. Does not represent market clearing. |

### Hard-coded illustrative constants

- Sectors: routine services, knowledge work, care & physical services. Base wages 4.5/6.1/4.8, base human productivity 8/9/7.5, potentially AI-addressable shares 0.85/0.72/0.20, fixed demand shares 0.36/0.35/0.29. These are constructed categories, not official occupational statistics.
- Starting workers: skill sectors probabilities 37%/35%/28%, ability 0.72–1.28, cash 3–23 (skewed distribution), owner probability 10% (at least one owner), individualized friction 0–1.
- Starting firms: money scaled by population per firm and random multiplier 5–8, efficiency 0.88–1.12. Firms reserve 10% of cash before wage/lease commitments.
- Cross-sector worker productivity falls to 52%; wages are role-specific with a skill-adjustment rule. The incumbent hiring preference is a heuristic, not a validated estimate of firm behavior.
- Retraining destination uses lagged sector receipts/worker ratios; a positive opportunity gain competes with a fixed training cost and cash eligibility. The bounded-choice propensity is an additive function of utility, default and friction, clipped to a probability range. Training is deterministic once started (no attrition).
- The household low-cash threshold is 2 money units. It is not a poverty line or a measure of happiness or nutritional adequacy.

## Outputs and measurement

- **Output:** produced product units, including unsold products. **Sales:** realized units sold against modeled demand; distinguish the two rather than treating all produced units as income.
- **Employment:** share of working-age synthetic people employed; no separate categories for labor-force participation or involuntary unemployment. Training takes one simulated year.
- **Median and mean disposable income:** wages net of modeled taxes plus dividends and transfers during one tick; not measured annual income in currency.
- **Wealth Gini:** distribution of household cash balances only (not homes, debt, pensions or equity value). **Income Gini:** distribution of modeled annual disposable income.
- **Low cash:** share with less than 2 money units; this is an illustrative hardship proxy, not a calibrated poverty rate.
- **AI lease count, capability, training:** totals of represented activities, not observations from the real world.
- **Ledger:** annual combined household and firm cash must equal starting cash plus export receipts minus compute/training payments. Taxes, wages, consumption and dividends are internal transfers. No monetary creation is represented, but exports and imports constitute an explicit external boundary. This cash-flow identity does not establish the realism of the economic model.

## Future mechanisms (not implemented unless explicitly noted above)

Market-clearing prices, wage bargaining, explicit resource/energy supply, independent AI decision-making, creation and extinction of task categories, full retraining capacity/attrition, firms entering or failing, social networks, institutions, politics, multiple regions/countries, demographics and interplanetary structures require separate design, data and verification. No parameter may be described as empirically calibrated until the data, fitting method, and independent validation results are published.


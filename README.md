# Grievance Deadline Ledger

**Decision:** Preserve the opening clock when moving a complaint to another desk. In a synthetic 1.2-million-case audit, 413,475 cases were late under a 72-hour original clock but would appear on time if the clock restarted at routing (no evidence deductions in either arm).

[Interactive demo](https://rydham-ops-dec18.vercel.app/grievance-deadline-ledger/) · [Full audit](audit.json) · [Generator](ledger.py)

![Chart of audited 72-hour deadline scenarios, showing 941022 late cases without pause, 760054 with an evidence-only 24-hour cap, and 413475 missed cases masked by an erroneous reset](preview.svg)

## Data and clock policy

* **Seed:** 81272, NumPy default PCG64; 180-day simulated intake. Synthetic West/North/South regions, servicing categories, and owners have no relationship to real institutions, staff, customers or law.
* **Case grain:** one unique case ID, region, complaint type, intake hour and evidence eligibility; 1,200,000 cases.
* **Fact grain:** one ordered lifecycle event per case/sequence. OPENED → ASSIGNED → EVIDENCE_REQUESTED → ROUTED → EVIDENCE_RECEIVED → RESOLVED; 7,200,000 linked events. Strict chronology, owner transfer and elapsed-hour arithmetic are asserted on all facts. All cases were constructed to route once and resolve; unresolved cases and multiple pauses are not modeled.
* **Baseline clock:** opened-to-resolution elapsed hours, minus evidence wait only if eligible, capped at 24 hours in the default demo. No holidays, suspensions outside evidence, external escalation, or actual regulatory periods. “Late” is strictly over the threshold; “near due” counts on-time cases within the chosen review window.
* **Reset counterfactual:** even if it receives no evidence-pause deduction, a fresh clock at transfer can hide late cases. For the no-pause full-corpus comparator, 941,022 cases were late and 413,475 would be masked by a reset. With a 24-hour evidence-only cap and preserved opening clock, 760,054 cases are late; these are distinct comparisons.
* **Lightweight demo:** every 100th case ID yields 12,000 cases. The six controls change region, complaint type, intake window, deadline, pause cap and review window. At default browser settings: 7,555 late, 1,915 near due, 2,523 masked. “Masked” means late under the selected actual policy but on time with the conservative fresh-clock comparator. CSV contains the displayed metrics and chart bins, not the full case dataset.

## Reproduce

Python 3 + NumPy and Node.js:

```sh
python -m pip install -r requirements.txt
python ledger.py
python -m unittest -q
node test-demo.cjs
python -m http.server 8000 -d docs
```

Open http://localhost:8000 for the demo. Optional: `python ledger.py --csv events.csv` writes all 7.2 million event rows; the output is large and intentionally not tracked. Regenerate on the same NumPy version to compare committed checksums.

| Demonstrated skill | Working evidence |
|---|---|
| Operational control design | Accountable clock and conservative routing comparator in [docs/app.js](docs/app.js) |
| Python/NumPy pipeline and data-quality checks | Batched generation, assertions and export in [ledger.py](ledger.py) |
| UAT and reconciliation | [test_ledger.py](test_ledger.py) and [test-demo.cjs](test-demo.cjs): event keys, ownership, count audit, browser engine and 1,280 combined scenarios |
| Reporting and visual analytics | [Dashboard source](docs/index.html): 6 control inputs, immediate change summary, exact distinct elapsed-hour bands and data export |

Portfolio simulation, not actual banking performance or legal/SLA advice.

## Dashboard redesign

An adjudication register separates decision lanes, policy and cohort evidence. An actual Bklit Sankey shows cases moving between the same-scope reference and selected policy; the exact count list remains available without the chart.

[Open the redesigned dashboard](https://rydham-ops-dec18.vercel.app/grievance-deadline-ledger/) · [Design notes](docs/design-notes.md)

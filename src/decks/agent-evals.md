---
title: AI Agent Evaluation Metrics
description: Scoring LLM apps and agents: RAG and trajectory metrics, LLM judges, multi-turn evals and benchmarks.
icon: 🎯
category: AI & Machine Learning
order: 2
---

## Anatomy of an eval test case
The unit most frameworks score. **Input** (the user query), **actual output** (what your system produced), and optionally an **expected output** (reference answer), the **retrieval context** (the chunks your RAG pipeline actually fetched) and the ideal **context** it should have used. A **golden** is the stored version without the actual output; running your app over goldens produces test cases, and a versioned set of goldens is your dataset. The fields a metric needs tell you whether it can run in production without labels.

## Reference-based vs referenceless metrics
**Reference-based** metrics compare against a label: expected output, expected tool calls, ideal context. They are precise but need curated data, so they live in CI. **Referenceless** metrics judge the output on its own or against what the system saw: is the answer relevant to the question, faithful to the retrieved chunks, free of PII? They need no labels, so they can run on sampled production traces as monitoring. Use both: references catch regressions, referenceless metrics catch drift on real traffic.

## Exact match, BLEU/ROUGE and embedding similarity
**Exact match** suits short factual answers after normalizing case and punctuation. **BLEU** and **ROUGE** count n-gram overlap with a reference. They were built for translation and summarization and correlate poorly with quality on open-ended LLM output, since a correct paraphrase scores low. **Embedding similarity** (or BERTScore) captures meaning better but rewards topically similar wrong answers. For open-ended tasks, prefer rubrics, code checks or judges validated against humans.

## pass@k
For code generation: a problem counts as solved if **any** of *k* sampled solutions passes its unit tests. pass@1 reflects a single attempt; pass@10 shows what's reachable with sampling plus a verifier. The standard unbiased estimator draws n ≥ k samples and computes the chance that a random subset of k contains a passing one, instead of running k samples once. Only compare models at the same k and temperature. **pass^k** (all k succeed) measures reliability instead.

## Retrieval metrics: recall@k, MRR and nDCG
Evaluate the retriever separately from generation. **Recall@k** is the fraction of relevant documents that appear in the top *k*; if the answer isn't retrieved, the LLM can't use it. **MRR** averages 1/rank of the first relevant result, rewarding putting it near the top. **nDCG** handles graded relevance and discounts results further down the list. All of them need labeled query → relevant-document pairs, which you can bootstrap with LLM-generated questions plus human spot checks.

## Contextual precision, recall and relevancy
Retriever-side RAG metrics judged by an LLM instead of a labeled document list. **Contextual recall**: what fraction of the expected answer's statements can be attributed to the retrieved chunks (did we fetch everything needed?). **Contextual precision**: are relevant chunks ranked above irrelevant ones? A useful chunk at position 8 is penalized because models attend more to the top. **Contextual relevancy**: what fraction of the retrieved chunks are relevant at all. Low recall points at indexing or chunking; low precision points at reranking.

## Faithfulness, hallucination and answer relevancy
Three generator-side RAG metrics that are easy to confuse. **Faithfulness**: extract the claims in the answer and count how many the *retrieved* context supports; score = supported ÷ total claims. **Hallucination** grades each sentence against a *ground-truth* context or the tool outputs as supported, unsupported or contradictory. **Answer relevancy**: how much of the answer addresses the question. A fluent, relevant answer can still be unfaithful: that's the model using its own knowledge instead of the sources.

## Trajectory evaluation
For agents the final answer isn't the whole story: evaluate the **trajectory**, the sequence of tool calls and intermediate steps. Compare it with an expected one using a match type: **exact** (same calls, same order, nothing extra), **in order** (expected calls appear in order, extras allowed) or **any order**. ADK's `tool_trajectory_avg_score` scores each turn 1 or 0 and averages. Exact matching is brittle, since many valid paths exist, so pair it with rubric-based judgments of tool choice and **argument correctness**: right tool, wrong parameters is a common failure.

## Task completion and efficiency metrics
Outcome metrics for a whole trace. **Task completion**: did the agent achieve the user's goal? **Step efficiency** and **plan adherence**: did it take a reasonable path, or loop, retry and call tools it didn't need? Next to them, track cost signals per eval case: tool call count, inference call count, token usage and wall-clock duration. ADK reports these but never fails a test on them. They catch an agent that got "better" by making ten times more calls.

## G-Eval
The most common recipe for a custom LLM judge. You write a **criterion** in plain language ("the summary covers every decision in the transcript"); the judge first generates **evaluation steps** by chain-of-thought, then scores the output (1–5) following them. The original paper refines the score with the token probabilities of each possible score, giving a weighted average instead of one sampled number. Supplying the steps yourself makes it much more reproducible than a bare criterion. Good for subjective qualities such as tone and completeness; for rules that must hold, use a decision tree or code.

## Decision-tree (DAG) judges
Instead of one holistic score, break a rubric into small LLM decisions wired as a graph: a **task node** extracts evidence (list the headings), **binary** or **multi-way judgment nodes** answer one narrow question each, and leaves map to fixed scores. "No disclaimer → 0 immediately; otherwise check accuracy, then style." Each narrow question is easier for the judge to get right, and the score mapping is deterministic, so results are more stable and explainable than G-Eval. It costs more setup; use it when your criteria have gates and conditions.

## Rubrics, majority voting and judge sampling
Writing a judge prompt as a **rubric** of yes/no properties ("cites a source", "stays under 100 words", "doesn't promise a refund") beats asking for a 1–10 score: binary checks are more consistent, and the pass rate per property tells you *what* failed. Because judges are non-deterministic, frameworks sample the judge several times (ADK's `num_samples`) and take a **majority vote** per property. Score bands with explicit descriptions (0–2 = wrong, 7–9 = correct but incomplete) stop scores from clustering in the middle.

## Inter-rater agreement (Cohen's kappa)
How consistently two raters label the same items, corrected for chance. Raw agreement misleads: if 90% of items pass, two raters who mostly say "pass" agree a lot by luck. **Cohen's kappa** = (observed − chance agreement) / (1 − chance agreement), where 0 is chance and 1 is perfect. Use it to check that humans agree with each other (is the rubric clear?) and that an LLM judge agrees with humans about as well as they agree among themselves.

## Non-determinism and repeated runs
The same prompt can pass on one run and fail the next. A single run per item mixes item difficulty with sampling luck, so scores jump between identical runs. Run each item several times and average, report the run-to-run spread, and fix temperature and settings across compared runs. Repeats reduce sampling noise but not the uncertainty from having few items, so more items usually help more than more repeats.

## Pairwise preferences, Elo and Bradley–Terry
Instead of absolute scores, show a rater (human or LLM) two outputs and ask which is better. That's easier and more consistent than 1–10 ratings. A **win rate** summarizes one matchup; handle ties explicitly and swap the order to cancel position bias. **Bradley–Terry** (and **Elo**, its online cousin) turn many pairwise results into one strength scale for all models, which is how leaderboards like LMArena rank them. Ratings are uncertain too, so check their intervals.

## Multi-turn evaluation and user simulation
Chatbots and agents fail across turns, not only within one: forgetting what the user said (**knowledge retention**), drifting out of persona (**role adherence**), ending without resolving the request (**conversation completeness**) or going off-topic (**conversation relevancy**). Scripted multi-turn test files cover known paths; a **simulated user** with a persona and conversation plan generates turns dynamically, so the agent meets phrasing you didn't script. The simulator needs checking too: ADK scores whether its turns stayed on plan.

## Safety and compliance metrics
Referenceless checks that an output doesn't do harm, usually LLM-judged: **toxicity**, **bias**, **PII leakage** (echoing emails, card numbers or data from other users), **misuse** (helping with something the product shouldn't), **non-advice** (no medical, legal or financial advice when policy forbids it) and **role violation** (breaking persona or system-prompt rules). They are the metrics most worth running on production traffic, because adversarial inputs rarely appear in a hand-built dataset. Score with high recall and review the flags.

## Synthetic test data
Generating goldens with an LLM instead of writing them by hand: feed it your documents and ask for realistic questions with grounded answers, then **evolve** them (add constraints, multi-hop reasoning, ambiguity, a different persona) to raise difficulty. It bootstraps a RAG or agent eval set in hours. Risks: synthetic questions mirror the generating model's style and miss how real users phrase things, and a model grading its own synthetic questions can be too kind. Mix in real production failures and have a human review a sample.

## Error analysis
Before picking metrics, read the outputs. Sample 50–100 traces, write a one-line note on what went wrong in each (**open coding**), then group the notes into failure categories and count them. The categories tell you what to measure and what to fix first: a few failure modes usually cause most errors. Repeat after each major change, because the mix shifts. Generic metrics such as "helpfulness" rarely find the problems; error analysis is how you discover the use-case-specific ones worth automating as judges.

## Thresholds, strict mode and flaky metrics
A metric produces a 0–1 score; a **threshold** turns it into pass/fail so it can gate CI. Defaults (0.5 in DeepEval, 0.8 for ROUGE in ADK, 1.0 for exact trajectories) are placeholders, so set them from a baseline run. **Strict mode** makes a metric binary: 1 only if perfect. Mark noisy metrics as **flaky**: still computed and tracked, never deciding the verdict. Keep few gating metrics (two or three generic plus one or two custom) so a failure means something.

## End-to-end vs component-level evals
**End-to-end** treats the system as a black box: input in, output out. It measures what users see but can't tell you *which* step broke. **Component-level** evals attach metrics to individual spans in a trace (the retriever, the planner, one tool call), so you can score the retrieval step's recall separately from the generator's faithfulness. It needs tracing in the app. Use end-to-end for release decisions and component-level for debugging and targeted regression tests.

## Record-and-replay conformance tests
Record an agent's real sessions (model calls, tool calls, responses) as a baseline, then replay them to detect behavior changes. In **replay** mode the recorded model and tool outputs are substituted, so the test is deterministic, cheap and checks your orchestration code. In **live** mode the agent runs for real on the same inputs and the new trajectory is compared with the recording. Both turn "it worked yesterday" into a regression test without hand-writing expected outputs.

## Online A/B testing
Offline evals predict quality; **A/B tests** measure impact on real users by randomly splitting traffic between variants and comparing a behavior or business metric such as task success, thumbs-up rate, escalations or retention. Fix the metric, sample size and duration up front, and don't stop the moment the result looks significant: **peeking** inflates false positives. Track guardrail metrics like latency, cost and complaints too.

## Public benchmarks: knowledge and reasoning
Standard datasets for comparing base models. **MMLU** (multiple choice across 57 subjects; **MMLU-Pro** is harder), **GPQA Diamond** (graduate-level science questions designed to be Google-proof), **Humanity's Last Exam** (expert-written frontier questions), **ARC-AGI** (abstract visual puzzles testing fluid reasoning), **GSM8K**, **MATH** and **AIME** for math, **BIG-Bench Hard**, **HellaSwag** (commonsense), **DROP** (reading comprehension), **TruthfulQA** (imitative falsehoods) and **MMMU** (multimodal). Most are scored by exact match with n-shot prompts, which is why DeepEval ships them ready to run.

## Public benchmarks: coding and agents
**HumanEval** and **MBPP**: write a function from a docstring, scored pass@k. **SWE-bench Verified**: resolve real GitHub issues inside a repo; it's near saturation, so attention moved to **SWE-bench Pro** and **Terminal-Bench** (tasks in a real shell). **BFCL** (Berkeley Function Calling Leaderboard) for tool-call correctness, **τ-bench** for agents following policies with simulated users, **GAIA**, **WebArena** and **OSWorld** for browser and OS agents. **LMArena** is a crowdsourced pairwise-preference leaderboard, and **LiveBench** refreshes its questions to resist contamination.

## What benchmarks can and can't tell you
Benchmarks rank *models* on generic skills; they don't say how a model performs on *your* task with your prompts and tools. Scores depend on prompting, n-shot setup and sampling, so numbers from different reports aren't comparable, and headroom shrinks as benchmarks **saturate** and contamination creeps in. Use them to shortlist models and learn a model's profile (strong at code, weak at long context), then decide with your own eval set. A model tuned to look good on public sets can do worse on fresh data.

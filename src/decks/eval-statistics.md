---
title: Stats & ML for Evals
description: The statistics and ML methodology behind trustworthy evals: error bars, significance, classifier metrics and how not to fool yourself.
icon: 📊
category: AI & Machine Learning
order: 3
---

## Mean, median and percentiles
The **mean** is pulled by outliers; the **median** (p50) is the middle value and isn't. **Percentiles** such as p95 and p99 describe the tail: p95 latency means 95% of requests were faster. Report LLM latency and cost as p50/p95/p99, not averages, because a few long generations or runaway agent loops can dominate the mean, and a fine-looking mean can hide a painful tail. Don't average percentiles across servers or days; compute them from the raw data.

## Variance and standard deviation
**Variance** is the average squared distance from the mean, and the **standard deviation** (SD) is its square root, in the same units as the data. SD describes how spread out individual values are. In evals it shows up twice: scores vary *across items* (some questions are easy, some hard), and the *same item* varies across repeated runs because of sampling. Large spread is why a handful of examples can't tell two models apart.

## Bernoulli and binomial distributions
A **Bernoulli** variable is one yes/no trial with success probability *p*, which is exactly what a pass/fail eval item is. The number of successes in *n* independent trials follows a **binomial** distribution. The per-item variance is p(1−p), largest at p = 0.5. That gives a handy formula: the standard error of an accuracy score is √(p(1−p)/n). At 80% accuracy on 100 items that's 4 points, so 80% vs 84% is noise.

## Central Limit Theorem
The mean of many independent samples is approximately **normally distributed**, whatever the shape of the underlying data, and its spread shrinks with √n. That's why an eval score, which is an average over items, can get error bars from the normal distribution, and why mean ± 1.96 standard errors gives a 95% interval. Caveats: it needs independent items and enough of them. With small sets or scores near 0% or 100%, use a Wilson interval or the bootstrap instead.

## Standard error vs standard deviation
**Standard deviation** measures the spread of individual values. **Standard error** measures the uncertainty of an *estimate* such as the mean score: SE = SD / √n. Adding eval items doesn't change the SD of item scores but does shrink the SE. Because of the √n, quadrupling the dataset only halves the error bar. Report scores with their uncertainty ("72% ± 3") instead of a bare number.

## Confidence intervals
A range built by a procedure that, if you repeated the whole experiment many times, would contain the true value 95% of the time. Strictly, it's **not** "a 95% chance the true value is in this particular interval". Rough recipe: mean ± 1.96 × SE. Overlapping intervals for two models do **not** prove there's no difference; compute an interval for the *difference* itself, ideally with a paired test.

## Bootstrap resampling
Estimate uncertainty by resampling the eval set **with replacement** many times (say 1,000–10,000), recomputing the metric each time, and taking the 2.5th and 97.5th percentiles as a 95% interval. It works for any metric (F1, nDCG, judge win rate, medians) without a closed-form formula. Resample the right unit: if items are grouped, such as several questions per document, resample the groups. It can't fix a small or unrepresentative dataset.

## Hypothesis testing and p-values
Assume a **null hypothesis** (say, the two prompts are equally good) and ask how surprising the observed difference would be if it were true. The **p-value** is the probability of a result at least that extreme under the null. The 0.05 cutoff is a convention, not a law. A p-value is **not** the probability that the null is true, and it says nothing about how big or important the difference is.

## Type I vs Type II errors
A **Type I** error (false positive) is concluding a change helped when it didn't. Its rate is α, often 5%. A **Type II** error (false negative) is missing a real effect. Its rate is β, and **power** = 1 − β. In eval terms, a Type I error ships a "win" that was noise, and a Type II error lets a real regression through because the eval set was too small. At a fixed sample size, lowering one rate raises the other.

## Statistical power and sample size
**Power** is the probability of detecting a real effect of a given size. It grows with sample size and effect size and falls with variance. Before trusting an eval, ask what difference it *can* detect. With 100 pass/fail items per model, an unpaired comparison only reliably catches gaps of roughly 15–20 points. Detecting a 3-point change takes thousands of items, or a paired design that cuts the variance.

## Paired comparisons
When two models answer the **same** items, compare them item by item instead of comparing two averages. Item difficulty is shared, so it cancels out and the variance of the difference drops, often making a small improvement detectable with the same data. Tools: a paired t-test on per-item scores, **McNemar's test** for pass/fail (it only looks at items where the models disagree), or a paired bootstrap.

## The multiple comparisons problem
Run 20 tests at α = 0.05 and you expect about one "significant" result by pure chance. Trying many prompt variants, slicing results into many categories, or checking many metrics and reporting the best one all inflate false positives. Fixes: choose the primary metric up front, adjust thresholds (**Bonferroni** divides α by the number of tests; **Benjamini–Hochberg** controls the false discovery rate), and confirm the winner on a fresh held-out set.

## Statistical vs practical significance
With enough data, tiny differences become statistically significant; with too little, large ones don't. Significance only says a difference is probably not noise. The **effect size**, the size of the difference with its confidence interval, says whether it matters. A 0.4-point accuracy gain with p = 0.01 may not be worth doubling latency or cost. Decide in advance how big an improvement is worth shipping.

## Confusion matrix
For any classifier (a guardrail, a router, a judge's pass/fail verdict), a table of predicted vs actual labels: true positives, false positives, true negatives and false negatives. Accuracy, precision, recall, specificity and F1 are all computed from it. The matrix shows *which* mistakes happen, which a single score hides. False positives and false negatives rarely cost the same, so pick metrics that reflect that.

## Precision, recall and F1
**Precision** = TP / (TP + FP): of everything flagged, how much was right. **Recall** = TP / (TP + FN): of everything that should have been flagged, how much was caught. Raising a threshold usually trades recall for precision. **F1** is their harmonic mean, which punishes a big gap between the two. A jailbreak detector needs high recall; an agent that acts without review needs high precision. F1 assumes both errors matter equally, and they often don't.

## Accuracy under class imbalance
If 98% of messages are benign, a classifier that always answers "benign" scores 98% accuracy and catches nothing. With imbalanced classes, accuracy mostly measures the majority class. Use per-class precision and recall, balanced accuracy or PR-AUC instead. Make sure the eval set has enough rare-class examples to measure them, oversampling them if needed and reweighting when you estimate production rates.

## Macro vs micro averaging
**Micro** averaging pools all items and computes the metric once, so large classes dominate. **Macro** averaging computes the metric per class and takes the unweighted mean, so every class counts equally. The same idea applies to eval categories: an overall score can rise while a small but critical category, such as refunds or medical questions, regresses. Report per-category results next to the aggregate.

## Simpson's paradox
A trend that holds in every subgroup can reverse when the groups are combined, because the group sizes differ. Model A can beat model B on both easy and hard questions yet lose overall if A was tested on more of the hard ones. In evals this shows up when runs cover different item mixes, or when traffic composition changes between periods. Compare models on the same items and slice results by meaningful segments.

## Base rates and Bayes' theorem
P(A|B) = P(B|A) · P(A) / P(B). The practical lesson: a detector with 99% recall and a 1% false-positive rate, run where only 0.1% of inputs are actually malicious, produces flags that are about **91% false alarms**. Precision depends on the **base rate** in production, not just on the classifier. Measure on data with a realistic class mix, or correct for the difference.

## ROC-AUC vs PR-AUC
For classifiers that output a score. The **ROC curve** plots the true-positive rate against the false-positive rate across all thresholds, and **ROC-AUC** is the chance that a random positive scores higher than a random negative. Under heavy imbalance it can look great while precision is poor, because the false-positive *rate* stays tiny even with many false positives. The **PR curve** (precision vs recall) and **PR-AUC** focus on the positive class and are more informative for rare events.

## Choosing a decision threshold
A score only becomes a decision once you pick a cutoff. Choose it on a validation set from the costs involved: maximize recall subject to a minimum precision, cap the false-positive rate, or minimize expected cost (cost of an FP × number of FPs + cost of an FN × number of FNs). Never tune the threshold on the test set. Re-check it whenever the model, prompt or traffic changes, because score distributions shift.

## Calibration
A model is **calibrated** when its confidence matches reality: of the predictions it makes with 80% confidence, about 80% are correct. Check it with a **reliability diagram** (confidence bins vs observed accuracy) and summarize it with **ECE** (expected calibration error). It matters whenever you act on confidence: abstaining, escalating to a human or setting thresholds. Verbalized LLM confidence ("I'm 90% sure") is often poorly calibrated. Token log-probs can do better but still need checking.

## Perplexity
The exponential of the average negative log-likelihood per token: how "surprised" a language model is by a text. Lower means the model predicts the text better. It's useful for comparing pretraining runs, spotting distribution shift or hinting at contamination, but only across models that share a tokenizer. It says nothing about whether generated answers are correct or helpful, so it's not a way to compare chat models on product tasks.

## Train, validation and test splits
**Training** data fits the model (or supplies few-shot examples). **Validation** (dev) data guides choices such as prompts, hyperparameters and thresholds. **Test** data is touched rarely, to estimate final performance. Prompt iteration is a form of training: once you tweak prompts while watching a set, that set is a dev set and its score is optimistic. Keep a held-out set that you only check at milestones.

## Data leakage
Information from the evaluation data reaching the thing being evaluated, which inflates scores. Examples: few-shot examples copied from the test set, near-duplicates across splits, the same customer's tickets in both train and test, a retrieval index that contains the gold answers, or future data used to predict the past. Split by the natural unit (user, document or time period) and deduplicate before splitting.

## Overfitting and the bias–variance trade-off
**Overfitting** is when performance on the data you tuned on exceeds performance on new data because you fit its quirks. **Bias–variance**: simple models underfit (high bias) and very flexible ones overfit (high variance). In LLM apps it looks like a prompt full of special cases for each failing eval item: the score climbs but production doesn't improve. The warning sign is a widening gap between dev and held-out scores.

## Benchmark contamination
Public benchmark items or their answers ending up in a model's training data, so a high score reflects memorization rather than ability. Signs include large drops on fresh paraphrases or newer versions of the benchmark, and the model completing test items verbatim. Mitigations: private held-out sets, benchmarks with items newer than the training cutoff, and canary strings. Evals built from your own production data are the best defense.

## Goodhart's law
"When a measure becomes a target, it ceases to be a good measure." Optimize hard for one eval score and you get prompts or models that game it: verbose answers for a length-biased judge, keyword stuffing for ROUGE, code that special-cases the tests. Use several complementary metrics, read raw outputs regularly, refresh the eval set with new production failures, and keep some evals the team doesn't iterate against.

## Distribution shift and drift
Production inputs drift away from the eval set: new user types, languages, product features, seasonality, adversarial users. **Covariate shift** changes the inputs; **concept drift** changes what the right answer is. An eval set is a snapshot, so a stable score can hide falling real-world quality. Monitor input distributions and online metrics, sample production traffic into the eval set, and version the dataset.

## Clustered standard errors
The usual SE formula assumes independent items, and many eval sets don't have them: several questions about one document, variants of one template, turns of one conversation. Correlated items carry less information than their count suggests, so naive error bars come out too narrow, sometimes several times too narrow. Use **clustered standard errors** or a bootstrap that resamples whole clusters.

---
title: "Perplexity, hallucinations and benchmarks"
description: "Calculate a surprise score, compare two marking schemes and audit a benchmark claim."
order: 2
source: "From Bigrams to Benchmarks (Part 2) - Presentation.pdf"
addedAt: "2026-12-13"
updatedAt: "2026-12-13"
estimatedMinutes: 7
keywords: ["perplexity", "surprise", "hallucination", "benchmark", "contamination", "temperature", "MMLU", "evaluation"]
---

## How surprising was the real continuation?

Suppose the actual next word is “rain”. A model that gave rain 1/2 probability was less surprised than one that gave it 1/8. Measure surprise in bits with **−log₂(p)**. The two surprises are 1 bit and 3 bits.

To calculate perplexity, average the surprises and raise 2 to that average.

1. The actual tokens received probabilities 1/2 and 1/8.
2. Mean surprise is (1 + 3) ÷ 2 = 2 bits per token.
3. **Perplexity = 2² = 4.** This is the effective uncertainty of choosing between four equally likely options at each step.

It is possible to have perplexity 4 with thousands of vocabulary items. The number describes average uncertainty. Giving a true token zero probability makes its log loss infinite, which is one reason a simple count model may need smoothing.

## Use a fair test

Training text helps choose the parameters. Validation text guides decisions such as which model to keep. Reserve fresh test text for the final comparison. For comparable token-level perplexities use the same evaluation text, tokenizer and scoring setup. A lower value means better prediction there. You still need a separate check for factual accuracy.

## When is invention a mistake?

“Suggest a fictional name for our fest” invites invention. “Who won our fest last year?” requires evidence. A fabricated winner presented as real is a **hallucination**. A model learns plausible continuations, and a rare local fact may have little support in its data.

Lower sampling temperature concentrates probability on higher-scoring tokens. Higher temperature spreads it out. Turning temperature down can repeat the same wrong name. For factual work, retrieve the official result, check whether it supports the answer, cite the relevant line and say when the record is missing. Use a calculator to verify arithmetic.

## Work through the lecture’s marking example

| Model | Right | Wrong | Blank | Score with +4, −1, 0 |
| --- | --- | --- | --- | --- |
| A | 22 | 26 | 52 | 88 − 26 = 62 |
| B | 24 | 75 | 1 | 96 − 75 = 21 |

With one point per correct answer and no penalty, B wins 24 to 22. With negative marking A wins. A guess with probability p of being right is worth **4p − (1 − p) = 5p − 1** on average. It beats a blank when p exceeds 20%, assuming the probability estimate is reliable.

## Read a benchmark like an examiner

A benchmark fixes tasks and scoring rules. MMLU asks subject questions, Humanity’s Last Exam uses difficult expert questions, ARC-style puzzles probe adaptation and an arena vote measures human preference between responses. Success on one can coexist with poor performance on another.

- **Saturation** happens when nearly everyone scores close to the ceiling. Harder items may separate the models.
- **Contamination** happens when test material reaches training. Try a fresh private set.
- **Teaching to the test** can reward narrow tricks. Change the wording and test transfer.
- **Uneven ability** means even a strong model can fail a simple subtask. Inspect examples of failure.

Before accepting “Model X wins”, ask who ran the comparison, whether tools and retries were equal, how fresh the items were and whether the task resembles yours. For a campus assistant, test real timetable questions with missing or conflicting notices.

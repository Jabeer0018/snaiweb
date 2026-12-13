---
title: "How a language model learns from pairs"
description: "Build a bigram table, calculate probabilities and see why a model can generate an unseen sentence."
order: 1
source: "From Bigrams to Benchmarks - Presentation_compressed.pdf"
addedAt: "2026-12-13"
updatedAt: "2026-12-13"
estimatedMinutes: 7
keywords: ["bigram", "loss", "optimisation", "instruction tuning", "RLHF", "pre-training", "inference", "foundation model"]
---

## Where does a training answer come from?

Read “The bus stops here”. A next-token learner can see “The bus” and predict “stops”. The original sentence supplies the target. This is **self-supervised pre-training**. Repeating the task across varied text gives a foundation model that can later be adapted to many uses.

| Stage | Evidence available | What changes |
| --- | --- | --- |
| Pre-training | Raw sequences with their actual continuations | Parameters learn predictive patterns |
| Supervised fine-tuning | Instructions paired with demonstrations | Useful response formats become more likely |
| RLHF | Human preferences between responses, used to shape a reward signal | The policy is adjusted toward preferred behaviour |
| Ordinary inference | A prompt and the current context | The output and context change while weights stay fixed |

A language model works mainly with language. A multimodal model can also use signals such as images or audio. Asking about a photograph requires access to its visual information. A familiar-sounding answer alone cannot establish that the model saw it.

## Mark a prediction, then improve it

Suppose the correct tokens are red, hot, rain and tea. The guesses are red, cold, rain and coffee. Give a correct guess 0 and a wrong one 1. The total is **0 + 1 + 0 + 1 = 2**, or 0.5 per guess.

That classroom rule hides confidence. A model assigning the right token 49% and one assigning it 1% might both miss. Language training usually uses **negative log probability** of the actual token, which penalizes the 1% prediction much more. An optimizer uses gradients to update parameters and tries to reduce average loss over many batches.

## Build a model you can check by hand

A word bigram is a pair of consecutive words. This model uses only the previous word to predict the next. Take these four lines from the lecture. START and END mark sentence boundaries.

```text
START main canteen jaa raha hoon END
START main ghar jaa raha hoon END
START wo canteen mein hai END
START wo ghar mein hai END
```

| Current word | Following words and counts | Total outgoing pairs |
| --- | --- | --- |
| START | main × 2, wo × 2 | 4 |
| main or wo, counted separately | canteen × 1, ghar × 1 | 2 each |
| canteen or ghar, counted separately | jaa × 1, mein × 1 | 2 each |
| jaa | raha × 2 | 2 |
| raha | hoon × 2 | 2 |
| mein | hai × 2 | 2 |
| hoon or hai, counted separately | END × 2 | 2 each |

**P(next given current) = count(current, next) ÷ all pairs starting with current.** After canteen, one of two pairs goes to jaa. Its probability is 1/2. After jaa, both pairs lead to raha. Its probability is 2/2.

## Why four lines become eight

There are two starting words, two places and two continuations. The remaining steps are fixed. That gives **2 × 2 × 2 = 8** possible paths. Each path has probability 1/2 × 1/2 × 1/2 = 1/8 when sampling from the table.

The model can write “wo canteen jaa raha hoon”. Each pair occurred, but “hoon” disagrees with “wo”. Once it reached canteen it had lost the subject. A longer context can distinguish “main canteen” from “wo canteen”. More context also creates more combinations that need evidence. Neural models learn representations that can share information across similar contexts.

---
title: "How a Transformer reads a sentence"
description: "Trace a pronoun through attention, positional information and next-token prediction."
order: 1
source: "Inside the Modern LLM- Part 2 - Presentation_compressed.pdf"
addedAt: "2026-12-13"
updatedAt: "2026-12-13"
estimatedMinutes: 7
keywords: ["attention", "Transformer", "masked language model", "autoregressive", "positional encoding", "embeddings", "RNN"]
---

## Which object was too big?

A trophy will not fit inside a bag. If **it** is too big, you probably mean the trophy. If **it** is too small, you probably mean the bag. The same pronoun points to a different object once you see the ending.

In [Part 1](/notes/17-modern-llm/inside-the-modern-llm) you saw how a tokenizer maps pieces of text to IDs and an embedding table gives each ID a vector, a list of numbers. This lesson explains how a network turns that starting vector into a representation that depends on the sentence.

## Which clues can the model see?

| Training task | Visible text | What the model predicts |
| --- | --- | --- |
| Autoregressive | The match was cancelled because | The next token using the prefix |
| Masked | The match was [MASK] because of rain | The missing token using both sides |

A masked model can use the words after the gap. A causal decoder cannot peek ahead. When it reaches “it” in our first sentence, it has yet to see “too big”. A later position can combine that clue with both earlier nouns. This distinction matters when explaining how a chatbot writes forward.

## How self-attention mixes information

An older recurrent network passes a state along the sequence one position at a time. An early clue has to survive those updates. Self-attention gives a position a direct way to draw information from other allowed positions.

1. A **query** represents what the current position is looking for.
2. Each position supplies a **key** for comparison and a **value** carrying information.
3. Compare the query to the keys. Mask forbidden positions and convert the remaining scores to weights that sum to one.
4. Multiply each value by its weight and add. Several attention heads can learn different patterns.

For a tiny example, take one coordinate of two value vectors. The first is 8 and the second is 2. Weights of 75% and 25% give **0.75 × 8 + 0.25 × 2 = 6.5**. That is one mixed feature. A weight of 75% does not imply a 75% probability that a pronoun refers to the first noun.

## Why order still matters

“Riya called Dev” and “Dev called Riya” contain the same words. The caller changes. A Transformer needs position information to represent order. One approach adds positional encodings to embeddings. Other approaches encode relative position within attention.

A Transformer block combines attention with a **feed-forward network**. Attention moves information across positions. The feed-forward network applies the same learned transformation to each position separately. Residual connections carry earlier information forward, and normalization helps stabilize the computation. Stacking blocks lets later layers use clues assembled earlier.

## From a prefix to an answer

Imagine the prompt “I love”. The decoder produces a score, or **logit**, for each possible next token. Softmax converts scores to a probability distribution. Suppose pizza gets 0.5, music gets 0.3 and everything else shares 0.2. Greedy decoding picks pizza. Sampling can pick music. Append the chosen token, update the context and repeat until a stopping condition.

**Exam trap.** During training the entire example is available, so many positions can be processed together under a causal mask. During ordinary autoregressive generation the next input depends on the latest choice. Parallel training and sequential writing are compatible.

---
title: "What does it mean for a machine to learn?"
description: "Define a prediction task, take a gradient step and spot overfitting on unseen examples."
order: 1
source: "Machine Learning- Presentation.pdf"
addedAt: "2026-12-13"
updatedAt: "2026-12-13"
estimatedMinutes: 7
keywords: ["artificial intelligence", "machine learning", "deep learning", "supervised", "unsupervised", "regression", "classification", "overfitting", "gradient descent"]
---

## Begin with one prediction

Your order is 4 km away. An app predicts it will arrive in 22 minutes. How would you tell whether its estimates have improved over a month?

Use the three parts of Mitchell’s definition of learning. A program improves at a **task** through **experience**, measured by its **performance**.

| Part | Delivery example |
| --- | --- |
| Task T | Estimate minutes to arrival |
| Experience E | Past distances, traffic conditions and actual delivery times |
| Performance P | Mean absolute error on fresh orders, in minutes |

If the errors are 2 minutes early, 5 late and 2 late, take absolute values. The mean is (2 + 5 + 2) ÷ 3 = **3 minutes**. Early and late errors cannot cancel. Reducing this measure on comparable fresh orders is improvement.

## Place the terms on the map

**AI** covers systems that perform tasks such as planning or recognizing speech. A hand-coded search procedure can solve a puzzle without learning. **Machine learning** fits patterns from examples. **Deep learning** uses neural networks with many layers.

**Generative** describes a job, creating new content. A next-token LLM generates text and a diffusion model can generate images. Even a small bigram table can generate sentences. A deep network that simply assigns an image to a class is doing classification.

## What actually changes during training?

Use a simple model with a fixed preparation time of 10 minutes and a learned travel time of w minutes per kilometre. Its prediction is **10 + w × distance**. Distance is an input feature. The learned number w is a parameter. The recorded arrival time is the target.

1. Start at w = 3. For 4 km, predict 10 + 3 × 4 = 22 minutes.
2. The actual time was 26. Error is 22 − 26 = −4. Squared loss is 16.
3. The slope of the squared loss with respect to w is twice the error times the distance. Here it is 2 × (−4) × 4 = −32.
4. Gradient descent subtracts the learning rate times the slope. With rate 0.025, the new w is 3 − 0.025 × (−32) = 3.8.
5. Predict again. The estimate is 25.2 and the squared loss falls to 0.64.

The slope tells you the local direction. The learning rate sets the step size. A very large step can overshoot. One order is too little evidence to decide how the model will perform across the city.

## Which learning problem is it?

| Goal | Training signal | Type |
| --- | --- | --- |
| Predict delivery minutes | Observed times | Supervised regression |
| Predict late or on time | Known categories | Supervised classification |
| Discover common order patterns | Features without supplied groups | Unsupervised clustering |

A class may be stored as a number. A code of 0 for on time and 1 for late still names categories. Clusters also require interpretation. A group of similar orders does not tell you why the customers ordered.

## The 98% trap

On the lecture’s match prediction example, A scores 98% in training and 55% on unseen matches. B scores 76% and 74%. Their gaps are 43 and 2 percentage points. Choose **B** on the shared unseen set. A’s gap suggests overfitting. A small gap alone is insufficient because a model can also perform poorly on both sets.

When predicting future matches, train on earlier games and evaluate on later ones. Do not include final scores as input features. They will be unknown at prediction time.

---
title: "From learning signals to AI agents"
description: "Compare four learning methods, trace a reward loop and follow a prompt through latent diffusion."
order: 2
source: "Machine Learning Part 2 - Presentation.pdf"
addedAt: "2026-12-13"
updatedAt: "2026-12-13"
estimatedMinutes: 7
keywords: ["self-supervised learning", "reinforcement learning", "rewards", "policy", "RLHF", "diffusion", "latent space", "AI agents"]
---

## Find the source of feedback

Consider four projects that all use the same campus library. The subject tells you little about how the system learns. Ask what information is available when it makes a mistake.

| Project | Feedback | Learning method |
| --- | --- | --- |
| Classify requests as urgent or routine | Librarians have assigned categories | Supervised |
| Group similar requests | No categories are supplied | Unsupervised clustering |
| Predict a hidden word in each request | Original text provides the missing word | Self-supervised |
| Learn which shelf to visit next | A reward depends on time and successful collection | Reinforcement learning |

Self-supervision can use the same prediction losses as supervised training. The key difference here is how the targets are produced. Hiding part of an image or adding known noise can create practice targets too.

## Follow the reward around the loop

A library robot needs to collect a book. The **agent** is the robot controller. Its **environment** includes shelves, obstacles and the return desk. A **state** could describe its location and whether it carries the book. Its **policy** tells it which action to take given the state.

The robot moves. The environment returns an updated state and a reward. Suppose each move costs one point and delivery adds ten. A six-move trip earns 10 − 6 = 4. A four-move trip earns 6. Earlier actions matter even when the main reward arrives later.

If you reward only speed, a robot that skips collection may look successful. Include task completion and safety constraints when designing the objective. A reward is a measurement choice, and a poor one can encourage shortcuts.

## How the pieces fit in a chat assistant

1. **Pre-training** uses raw sequences to practise predicting hidden or future tokens.
2. **Supervised fine-tuning** uses examples of useful replies, such as turning a long notice into three bullet points.
3. In a classic **RLHF** pipeline, people compare candidate replies. Their preferences train a reward model, which helps adjust the response policy.

Preference feedback can improve tone and instruction following. It cannot certify every claim. At inference time the model generates one continuation at a time. A product can also retrieve a document before asking the model to answer.

## Why two images from one prompt can differ

Imagine the prompt “a blue bicycle beside a tea stall”. A text encoder turns the prompt into numerical features. In a latent diffusion system, the generator works with a compact representation called a **latent**. During training, a common objective is to predict noise deliberately added to an encoded image. The original image and the added noise supply the training signal.

During generation the system starts with random noise in latent space. The prompt guides successive denoising steps. A decoder turns the resulting latent into pixels. Different starting noise can change the bicycle or background. The smaller representation reduces the cost of repeated computation.

## Model, product or agent?

A **model** predicts a continuation. A **product** wraps the model in an interface with features such as memory and instructions. An **agent** can choose an action, use a tool, inspect the result and decide what to do next.

A chatbot that drafts a schedule is generating text. A study assistant that checks a calendar, discovers a clash, searches for another slot and asks before booking demonstrates an action loop. Tool access alone does not imply that the system learned through reinforcement learning.

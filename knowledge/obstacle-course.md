---
title: Agent Obstacle Course
asks: How do you evaluate an AI agent? | What is the Agent Obstacle Course? | How does he test agents?
terms: evaluate evaluation agents benchmark test obstacle course harness pass evaluator
sources: Agent Obstacle Course | https://github.com/rkendel1/agent-obstacle
---
The Agent Obstacle Course evaluates whole agent systems, not just models: the runtime, model, tools and controls together, on real tasks. It never reports a pass because the agent says it succeeded. It separates what the agent claims, what the runtime observed and what an independent evaluator verified in a fresh copy of the workspace. A pass needs the evaluator's acceptance.

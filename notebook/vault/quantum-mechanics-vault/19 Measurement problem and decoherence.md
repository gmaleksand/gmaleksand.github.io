---
title: Measurement problem and decoherence
tags: [foundations, interpretation, decoherence]
prerequisites: ["[[06 Operators, measurement and expectation]]", "[[07 Dynamics — the Schrödinger equation]]"]
next: "[[20 Formula sheet]]"
---

# 19. Measurement problem and decoherence

This note contains no new mathematics. Its job is to state precisely what the formalism of this vault does and does not explain, so nothing earlier reads more settled than it is.

## The tension, stated exactly

The vault uses *two* incompatible-looking rules:

1. **Unitary evolution** ([[07 Dynamics — the Schrödinger equation]]): states evolve deterministically and linearly, superpositions included — applied to a measuring device, this predicts an entangled superposition of "device shows outcome A" and "device shows outcome B" ([[16 Two qubits and entanglement]]).
2. **Collapse** ([[06 Operators, measurement and expectation]] Postulate 4): a measurement yields *one* eigenvalue and leaves that eigenstate.

Neither rule says when a process counts as "measurement" versus ordinary evolution. That undefined cut is the **measurement problem**. It is not a calculational error: every prediction in this vault is unambiguous. It is a question about what the formalism *means*.

## Decoherence: what it settles and what it doesn't

Real devices interact with an environment (air, photons, thermal motion). Unitary evolution then entangles device + particle with the environment, and interference between different outcomes becomes unobservable in practice (the relative phases are scrambled into countless environmental degrees of freedom). This **decoherence** explains *why* macroscopic superpositions never show interference — a genuine, calculable part of physics.

It does **not**, by itself, explain why *this* run gave outcome A rather than B: the global state is still a superposition. Decoherence selects the preferred basis (effectively), not the single realised outcome. Any note claiming decoherence "solves" the measurement problem single-handedly is overstating.

## Interpretations (all reproduce the vault's tested predictions)

- **Copenhagen (operational):** collapse is real and primitive at the measurement cut; asking what happens "between" is not a physical question. The working physicist's default.
- **Many-worlds:** no collapse at all; unitary evolution only, outcomes branch into decohered components. One rule, at the price of a branching ontology.
- **Objective collapse (e.g. GRW):** collapse is a real physical stochastic process added to the dynamics, testable in principle.
- **Hidden variables (e.g. Bohm):** particles always have definite positions; the wavefunction guides them. Reproduces non-relativistic predictions; relativistic extension is the hard part.

No experiment to date distinguishes these where they overlap;
they differ in ontology, not (yet) in numbers. This vault takes no position — it teaches the shared formalism.

![](figures/figure-20-measurement-cut.png)

*Figure 20 — The measurement cut. The formalism gives two rules and no internal criterion for when to switch between them. That gap is the measurement problem.*

## Check yourself

1. Why doesn't decoherence alone remove the need for collapse (or an interpretation)?
2. A friend says "uncertainty means measurement disturbs the particle, that's the whole story." Which two notes correct this?
   ([[10 Uncertainty principle]], this note.)

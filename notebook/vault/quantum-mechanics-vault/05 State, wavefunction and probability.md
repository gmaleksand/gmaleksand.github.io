---
title: State, wavefunction and probability
tags: [postulates, born-rule, superposition]
prerequisites: ["[[02 Vectors and matrices refresher]]", "[[03 Functions, derivatives and integrals refresher]]", "[[04 Why classical mechanics fails]]"]
next: "[[06 Operators, measurement and expectation]]"
---

# 5. State, wavefunction and probability

## Postulate 1 — State

At every instant a system is described by a **state vector** $|\psi\rangle$, a normalised vector whose components may be complex. For a particle in 1D the components are labelled by position, so the state is equivalently a complex function $\psi(x,t)$, the **wavefunction**. Normalisation:

$$\langle\psi|\psi\rangle=\int_{-\infty}^{\infty}|\psi(x,t)|^2dx=1
\qquad\text{(continuous)},\qquad
\sum_k|\psi_k|^2=1 \qquad\text{(finite case)}$$

The wavefunction contains *all* the information the theory allows about the system — more than any single measurement reveals, less than classical $(x,p)$ would claim (see [[10 Uncertainty principle]]).

## Postulate 2 — Born rule (probability)

$|\psi(x,t)|^2\,dx$ is the probability that a position measurement
at time $t$ finds the particle in $[x,x+dx]$. Probability in
$[a,b]$: $\int_a^b|\psi|^2dx$. For a finite basis state
$|\psi\rangle=\sum_k c_k|k\rangle$: probability of outcome $k$ is
$|c_k|^2=|\langle k|\psi\rangle|^2$.

This is an empirical postulate (Born, 1926). It is the **only** bridge from amplitudes to observed frequencies, and it is why $|\psi|^2$ — a real, non-negative number — is what experiments test.

**Worked example.** $\psi(x)=\sqrt{2/L}\sin(\pi x/L)$, $0\le x\le L$ ([[09 Particle in a box]]). Probability between $L/4$ and $L/2$:
$\int_{L/4}^{L/2}|\psi|^2dx$ — a definite number between 0 and 1, computable with $\sin^2u=\frac{1-\cos2u}{2}$. Try it in [[21 Problems]].

## Superposition and interference

If $|\psi_1\rangle$ and $|\psi_2\rangle$ are states, so is
$c_1|\psi_1\rangle+c_2|\psi_2\rangle$ (renormalised). This linearity is built into the dynamics ([[07 Dynamics — the Schrödinger equation]]).

Probabilities of a superposition contain an **interference term**:

$$|c_1\psi_1+c_2\psi_2|^2
=|c_1|^2|\psi_1|^2+|c_2|^2|\psi_2|^2
+2\,\mathrm{Re}\big[c_1^*c_2\,\psi_1^*\psi_2\big]$$

*Derivation:* expand $(c_1\psi_1+c_2\psi_2)^*(c_1\psi_1+c_2\psi_2)$ and group terms. The last term depends on the *relative phase* ([[01 Complex numbers refresher]]) and is exactly what makes the double-slit pattern ([[04 Why classical mechanics fails]]) differ from (slit 1 alone) + (slit 2 alone). A classical **mixture** ("actually in state 1 or state 2, we just don't know") has no such term. Superposition $\neq$ ignorance. Remember this in [[14 Qubit and Bloch sphere]].

![](figures/figure-05-superposition-mixture.png)

*Figure 5 — Superposition vs mixture. Amplitudes add, then square. The cross term creates interference that a mere mixture of the two states cannot produce.*

## Global phase is meaningless; relative phase is physical

$|\psi\rangle$ and $e^{i\gamma}|\psi\rangle$ give identical
probabilities for every measurement:
$|\langle k|e^{i\gamma}\psi\rangle|^2=|e^{i\gamma}|^2|\langle k|\psi\rangle|^2 =|\langle k|\psi\rangle|^2$ since $|e^{i\gamma}|=1$.
We therefore identify states differing by a global phase.

But $(|0\rangle+|1\rangle)/\sqrt2$ and $(|0\rangle-|1\rangle)/\sqrt2$
differ by a **relative** phase and are told apart by measuring [[13 Spin one-half and Pauli matrices]]'s $x$-observable (events: certain $+x$ vs certain $-x$). Relative phase is real physics.

## What the wavefunction is not

- Not a physical wave in space for multi-particle systems (for two particles $\psi(x_1,x_2)$ lives in a 6D configuration space — see [[16 Two qubits and entanglement]] for the finite version).
- Not "the particle smeared out": a position measurement always finds one whole particle at one point.

Next: [[06 Operators, measurement and expectation]] turns these states into predictions for every measurable quantity.

---
title: Operators, measurement and expectation
tags: [postulates, operators, hermitian]
prerequisites: ["[[02 Vectors and matrices refresher]]", "[[05 State, wavefunction and probability]]"]
next: "[[07 Dynamics — the Schrödinger equation]]"
---

# 6. Operators, measurement and expectation

## Postulate 3 — Observables are Hermitian operators

Each measurable quantity $A$ (position, momentum, energy, spin component…) is assigned a linear operator $\hat A$.

- **Finite case:** a Hermitian matrix, $\hat A^\dagger=\hat A$ ([[02 Vectors and matrices refresher]]). Hermiticity guarantees real eigenvalues — necessary, since measurement outcomes are real.
- **Particle in 1D (position representation):**
  $$\hat x\,\psi(x)=x\,\psi(x), \qquad
    \hat p\,\psi(x)=-i\hbar\frac{d\psi}{dx}, \qquad
    \hat H = \frac{\hat p^2}{2m}+V(\hat x)
    = -\frac{\hbar^2}{2m}\frac{d^2\psi}{dx^2}+V(x)\psi$$

  *Why $\hat p=-i\hbar\,d/dx$?* A plane wave of definite momentum $p$ has the form $Ae^{i(px-Et)/\hbar}$ (de Broglie: $p=\hbar k$, $E=\hbar\omega$). Applying $-i\hbar\,d/dx$ gives $-i\hbar\cdot\frac{ip}{\hbar}=p$ times the same wave: the wave is an eigenfunction with eigenvalue $p$. The operator is *defined* by this requirement plus linearity. Honest status: motivated, then confirmed by all of spectroscopy.

**Operators act in the given order.** $\hat x\hat p \neq \hat p\hat x$
in general: $\hat x\hat p\psi=-i\hbar x\psi'$ but
$\hat p\hat x\psi=-i\hbar\psi-i\hbar x\psi'$, so
$[\hat x,\hat p]\equiv\hat x\hat p-\hat p\hat x = i\hbar$.
This one commutator is the root of the [[10 Uncertainty principle]].

## Postulate 4 — Measurement

Measure $\hat A$ on $|\psi\rangle$:

1. Possible outcomes are exactly the **eigenvalues** $a_n$ of $\hat A$: $\hat A|a_n\rangle=a_n|a_n\rangle$.
2. Outcome $a_n$ occurs with probability $|\langle a_n|\psi\rangle|^2$ (finite case; continuous case: probability density $|\langle x|\psi\rangle|^2=|\psi(x)|^2$ for position).
3. Immediately after obtaining $a_n$, the state is $|a_n\rangle$ (**collapse** / state update). Repeating the same measurement instantly gives $a_n$ again with certainty.

Expand $|\psi\rangle=\sum_n c_n|a_n\rangle$ with $c_n=\langle a_n|\psi\rangle$. Orthonormality then gives $\sum_n |c_n|^2 = \langle\psi|\psi\rangle = 1$: the Born probabilities exhaust all possibilities.

## Expectation value

$$\langle A\rangle = \langle\psi|\hat A|\psi\rangle
= \sum_n a_n\,|\langle a_n|\psi\rangle|^2
\quad\text{(finite)};\qquad
\langle A\rangle=\int \psi^*(x)\,(\hat A\psi)(x)\,dx \quad\text{(1D)}$$

*Derivation (finite):* insert the expansion twice and use orthonormality of $|a_n\rangle$. $\langle A\rangle$ is the average over very many identical measurements — not a prediction for one measurement, whose outcomes are the discrete $a_n$.

## Worked example (two-level observable)

$\hat A=\begin{pmatrix}E_0&0\\0&E_1\end{pmatrix}$,
$|\psi\rangle=\alpha|0\rangle+\beta|1\rangle$.
Eigenvalues $E_0,E_1$; probabilities $|\alpha|^2,|\beta|^2$;
$\langle A\rangle = E_0|\alpha|^2+E_1|\beta|^2$. For
$\alpha=\beta=1/\sqrt2$, $E_0=0$, $E_1=2\,\mathrm{eV}$:
outcomes $0$ or $2\,\mathrm{eV}$ equally likely, average $1\,\mathrm{eV}$ — an outcome that *never occurs* in a single measurement. This gap between average and outcome is quantum mechanics in miniature.

![](figures/figure-06-measurement-eigenbasis.png)

*Figure 6 — Measurement in the eigenbasis. Measuring $\hat A$ chooses one eigenstate at random with Born-rule probability and leaves the system in that state.*

## Check yourself

1. Show $[\hat x,\hat p]=i\hbar$ on an arbitrary $\psi(x)$. (Above.)
2. For $\hat A$ above with $\alpha=i/\sqrt2$, $\beta=1/\sqrt2$, what changes? Only phases of amplitudes; probabilities and $\langle A\rangle$ unchanged — outcomes don't see global phase, but the $i$ is a *relative* phase and another observable (off-diagonal, [[13 Spin one-half and Pauli matrices]]) would see it.

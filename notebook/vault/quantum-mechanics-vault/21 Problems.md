---
title: Problems
tags: [exercises]
prerequisites: ["[[20 Formula sheet]]"]
next: "[[Glossary]]"
---

# 21. Problems

Attempt each before opening its answer. Answers check *method*,
not just the number.

### Problem 1 — Normalisation (finite)
Is $|\psi\rangle=\frac35|0\rangle+\frac{4i}{5}|1\rangle$ a valid
qubit state? What is $P(0)$ on a $z$-measurement?

> [!answer]- Answer
> $|\alpha|^2+|\beta|^2=\frac9{25}+\frac{16}{25}=1$ ✓.
> $P(0)=9/25=0.36$, $P(1)=16/25$. The $i$ (relative phase) is
> invisible to this measurement but visible to an $S_y$ measurement
> ([[13 Spin one-half and Pauli matrices]]).

### Problem 2 — Expectation vs outcome
$\hat A$ has eigenvalues $0,2\,\mathrm{eV}$ with eigenvectors $|0\rangle,|1\rangle$. State $\frac{|0\rangle+|1\rangle}{\sqrt2}$.
List outcomes, probabilities, $\langle A\rangle$. Can one measurement return $1\,\mathrm{eV}$?

> [!answer]- Answer
> $0$ w.p. $1/2$; $2\,\mathrm{eV}$ w.p. $1/2$; $\langle A\rangle=1\,\mathrm{eV}$.
> Never $1\,\mathrm{eV}$ in a single measurement
> ([[06 Operators, measurement and expectation]]).

### Problem 3 — Box probability
Electron in [[09 Particle in a box]], $L$ arbitrary, ground state.
Find $P(L/4<x<L/2)$.

> [!answer]- Answer
> $\int_{L/4}^{L/2}\frac2L\sin^2\frac{\pi x}{L}dx
> =\frac2L\big[\frac x2-\frac{L}{4\pi}\sin\frac{2\pi x}{L}\big]_{L/4}^{L/2}
> =\frac14+\frac1{2\pi}\approx0.41$.

### Problem 4 — Commutator
Show $[\hat x,\hat p]=i\hbar$ acting on any $\psi(x)$, and state one consequence for simultaneous eigenstates.

> [!answer]- Answer
> $\hat x\hat p\psi=-i\hbar x\psi'$;
> $\hat p\hat x\psi=-i\hbar\psi-i\hbar x\psi'$; difference $i\hbar\psi$.
> Hence no common eigenstate of $\hat x,\hat p$
> ([[10 Uncertainty principle]]).

### Problem 5 — Oscillator verification
For $\phi_1\propto xe^{-ax^2}$, $a=m\omega/2\hbar$, differentiate
twice and verify $\hat H\phi_1=\frac32\hbar\omega\phi_1$.

> [!answer]- Answer
> $\phi_1'=(1-2ax^2)e^{-ax^2}\cdot N$;
> $\phi_1''=(-6ax+4a^2x^3)e^{-ax^2}N$, i.e.
> $\phi_1''/\phi_1=-6a+4a^2x^2$. Grouping:
> $-\frac{\hbar^2}{2m}\phi_1''+\frac12m\omega^2x^2\phi_1
> =\big(\frac{3\hbar^2a}{m}+(\frac12m\omega^2-\frac{2\hbar^2a^2}{m})x^2\big)\phi_1$,
> and with $a=m\omega/2\hbar$ the $x^2$ term vanishes, leaving
> $\frac{3\hbar^2a}{m}=\frac32\hbar\omega$. ∎ ([[11 Harmonic oscillator]])

### Problem 6 — Probability conservation (guided)
$\rho=\psi^*\psi$. Using $i\hbar\dot\psi=\hat H\psi$ and its conjugate $-i\hbar\dot\psi^*=\hat H^*\psi^*$ (for real $V$), multiply the first by $\psi^*$, the second by $\psi$, subtract, and argue $\frac{d}{dt}\int\rho\,dx=0$ assuming $\psi,\psi'\to0$ at $\pm\infty$.

> [!answer]- Answer
> $\dot\rho=\psi^*\dot\psi+\dot\psi^*\psi
> =\frac{1}{i\hbar}\big[-\frac{\hbar^2}{2m}(\psi^*\psi''-\psi\psi^{*''})\big]$.
> The bracket is a total derivative
> $\frac{d}{dx}(\psi^*\psi'-\psi\psi^{*'})$; integrating over
> $\mathbb{R}$ leaves boundary terms that vanish. Total probability
> is conserved identically — normalisation is never "put back by hand"
> ([[07 Dynamics — the Schrödinger equation]]).

### Problem 7 — Bloch sphere
State $\cos\frac\pi3|0\rangle+e^{i\pi/2}\sin\frac\pi3|1\rangle$.
Give $(\theta,\phi)$, $\langle\sigma_x\rangle,\langle\sigma_y\rangle,\langle\sigma_z\rangle$,
and $P(S_z=+\hbar/2)$.

> [!answer]- Answer
> $\theta=2\pi/3$, $\phi=\pi/2$: point $(0,\sin\frac{2\pi}3,\cos\frac{2\pi}3)
> =(0,\frac{\sqrt3}{2},-\frac12)$.
> $P=\cos^2\frac\pi3=\frac14$ ([[14 Qubit and Bloch sphere]]).

### Problem 8 — Deutsch by hand
For $f(0)=1,\ f(1)=1$ (constant) and for $f(0)=0,\ f(1)=1$ (balanced), track [[17 Quantum circuits and Deutsch's algorithm]] through each stage and confirm the final first-qubit measurement.

> [!answer]- Answer
> Constant: first qubit $\frac{-|0\rangle-|1\rangle}{\sqrt2}=-|+\rangle
> \xrightarrow{H}-|0\rangle$: measure $0$.
> Balanced: $\frac{|0\rangle-|1\rangle}{\sqrt2}=|-\rangle
> \xrightarrow{H}|1\rangle$: measure $1$. In both cases with certainty.

### Problem 9 — Tunnelling estimate
Electron meets a $2\,\mathrm{eV}$-high (above its energy) barrier of width $0.3\,\mathrm{nm}$. Estimate $\kappa a$ and the exponential factor in $T$.

> [!answer]- Answer
> $\kappa=\sqrt{2m_e(2\times1.602\times10^{-19})}/\hbar
> \approx7.2\times10^9\,\mathrm{m^{-1}}$;
> $\kappa a\approx2.2$; $e^{-2\kappa a}\approx e^{-4.4}\approx0.013$.
> Small, but vastly larger than the classical $0$
> ([[12 Potential step and tunnelling]]).

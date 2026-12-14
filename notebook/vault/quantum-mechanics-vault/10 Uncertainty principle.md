---
title: Uncertainty principle
tags: [foundations, uncertainty]
prerequisites: ["[[06 Operators, measurement and expectation]]", "[[09 Particle in a box]]"]
next: "[[11 Harmonic oscillator]]"
---

# 10. Uncertainty principle

## Statement (Heisenberg–Kennard)

For any state, define standard deviations over many identical
measurements: $\Delta x=\sqrt{\langle x^2\rangle-\langle x\rangle^2}$,
$\Delta p=\sqrt{\langle p^2\rangle-\langle p\rangle^2}$
(expectation values as in [[06 Operators, measurement and expectation]]). Then

$$\Delta x\,\Delta p \ \ge\ \frac{\hbar}{2}$$

Status: a **theorem** of the formalism (Robertson–Kennard), whose proof needs Cauchy–Schwarz for integrals — beyond our toolkit, so the inequality is quoted. Its *root* is visible to us:
$[\hat x,\hat p]=i\hbar\neq0$ ([[06 Operators, measurement and expectation]]).
Operators that do not commute have no common eigenstates, so no state can make both spreads zero.

## What it does and does not say

- **It is about spreads in an ensemble**, not about clumsy apparatus "disturbing" a pre-existing value. The sloppy slogan "measuring $x$ kicks $p$" is not the theorem.
- It does **not** forbid a precise value in one measurement: a particle *can* be found at an exact $x$ (position eigenstate, spread in $p$ then enormous). It forbids a state with both spreads small simultaneously.
- Equality $\Delta x\Delta p=\hbar/2$ holds for Gaussian packets ([[11 Harmonic oscillator]] ground state).

## Three applications you can verify

1. **Box ground state.** $\phi_1=\sqrt{2/L}\sin(\pi x/L)$:
   $\langle p\rangle=0$ but $\langle p^2\rangle=2mE_1=\pi^2\hbar^2/L^2$,
   so $\Delta p=\pi\hbar/L$, while $\Delta x\approx0.18L$.
   Product $\approx0.57\hbar>\hbar/2$. Zero-point energy of
   [[09 Particle in a box]] is this inequality at work.
2. **Double slit.** Slit width $d$ localises $x$ to $\Delta x\sim d$;
   the diffraction spreading of momenta is $\Delta p\sim h/d$.
   Narrower slit → better localisation, blurrier pattern.
   Which-path precision and fringe visibility trade off exactly so.
3. **Atom size (order-of-magnitude).** Confine an electron to $\Delta x\sim r$: then $\Delta p\gtrsim\hbar/2r$, kinetic energy $\sim\hbar^2/8mr^2$, attraction $\sim -ke^2/r$.
   Minimising the crude estimate $\hbar^2/8mr^2-ke^2/r$ over $r$ gives $r$ of order $\hbar^2/(mke^2)\approx0.5$ Å — the Bohr radius (exact minimiser of the crude form: a quarter of this).
   (Full solution: [[18 Hydrogen atom and spectra]].)

![](figures/figure-11-uncertainty-hyperbola.png)

*Figure 11 — The trade-off in one picture. No state lies below the hyperbola. Squeezing the position spread necessarily grows the momentum spread.*

## Energy–time remark (handle with care)

The pair $(E,t)$ is **not** an operator commutator like $(\hat x,\hat p)$ — time is a parameter, not an observable with eigenstates. Statements like $\Delta E\,\Delta t\gtrsim\hbar/2$ concern how fast a state's probabilities can change (a state with definite $E$ never changes, [[07 Dynamics — the Schrödinger equation]]).
This vault does not use an "energy–time uncertainty" postulate;
where lifetimes matter ([[18 Hydrogen atom and spectra]]), decay is treated as real dynamics of an open system, not as a commutator.

## Check yourself

1. In the box ground state, why is $\langle p\rangle=0$ compatible with $\Delta p>0$? (The packet contains $+p$ and $-p$ equally;
   cf. $\sin kx$ = difference of two plane waves.)
2. Estimate $E_1$ for an electron confined to $1\,\text{Å}$ from
   $\Delta p\sim\hbar/\Delta x$ alone. Order $10\,\mathrm{eV}$ — the chemical energy scale, from $\hbar$ and $m_e$ alone.

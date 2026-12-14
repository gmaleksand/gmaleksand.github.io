---
title: Potential step and tunnelling
tags: [solvable-systems, tunnelling]
prerequisites: ["[[08 Free particle and waves]]", "[[09 Particle in a box]]"]
next: "[[13 Spin one-half and Pauli matrices]]"
---

# 12. Potential step and tunnelling

## Step: $E<V_0$

$$V(x)=0\ (x<0), \qquad V(x)=V_0\ (x\ge0), \qquad E<V_0$$

For a particle of energy $E<V_0$ coming from the left, try
plane-wave pieces ([[08 Free particle and waves]], ansatz):

$$\psi=\begin{cases}
Ae^{ikx}+Be^{-ikx}, & x<0,\\[2pt]
Ce^{-\kappa x}, & x\ge0,
\end{cases}
\qquad
k=\frac{\sqrt{2mE}}{\hbar},\quad
\kappa=\frac{\sqrt{2m(V_0-E)}}{\hbar}$$

On the right $\psi''=\kappa^2\psi$: exponential *decay*, not
oscillation, because $E-V_0<0$. The growing solution
$e^{+\kappa x}$ is discarded (not normalisable / unbounded).

**Matching.** At a finite jump, $\psi$ and $\psi'$ are continuous
(both must be, or $\psi''$ would contain an infinitely sharp spike
that no finite $V_0$ step can balance — this is the honest reason;
contrast the infinite walls in [[09 Particle in a box]]):

$$A+B=C, \qquad ik(A-B)=-\kappa C
\ \Longrightarrow\
\frac{B}{A}=\frac{ik+\kappa}{ik-\kappa},\qquad
\Big|\frac{B}{A}\Big|^2=1$$

Reflection probability is **1**: total reflection, yet
$\psi\neq0$ for $x>0$ — the particle penetrates a distance
$\sim1/\kappa$ into the forbidden region. (Probability *current*
on the right is zero: the evanescent tail carries no net flow,
which is why reflection is total despite penetration.)

## Barrier and tunnelling

Let $V=V_0$ only for $0\le x\le a$, zero beyond. Matching at both
edges (algebra, longer but elementary) gives transmission
probability, for a thick barrier $\kappa a\gg1$,

$$T\approx 16\,\frac{E}{V_0}\Big(1-\frac{E}{V_0}\Big)e^{-2\kappa a},
\qquad \kappa=\frac{\sqrt{2m(V_0-E)}}{\hbar}$$

The exponential is the physics: each extra $1/\kappa$ of width
multiplies $T$ by $e^{-2}$. Classically $T=0$ for $E<V_0$;
quantum mechanically it is small but non-zero. No approximation
(WKB) was needed for the formula's *existence* — thick-barrier
form quoted; exact $T$ is pure matching algebra.

![](figures/figure-13-tunnelling.png)

*Figure 13 — Step penetration and barrier tunnelling. In classically forbidden regions the wavefunction decays exponentially instead of oscillating. A thin enough barrier is crossed with probability $T\sim e^{-2\kappa a}$.*

## Numbers

Electron, $V_0-E=1\,\mathrm{eV}$:
$\kappa=\sqrt{2m_e(1.6\times10^{-19}\,\mathrm{J})}/\hbar
\approx5.1\times10^{9}\,\mathrm{m^{-1}}$, so $1/\kappa\approx0.2\,\mathrm{nm}$.
A $0.2\,\mathrm{nm}$ barrier gives $e^{-2}\approx0.14$ — tunnelling
is an atomic-scale effect, which is why it hides in everyday life.

## Real consequences

- **Scanning tunnelling microscope (STM):** tip ~$1\,\mathrm{nm}$
  from a surface; current $\propto e^{-2\kappa a}$ changes by
  $\sim10\times$ per $0.1\,\mathrm{nm}$ — atomic-resolution images.
- **Nuclear fusion in stars:** nuclei tunnel through Coulomb
  barriers at energies far below the classical threshold.
- **Alpha decay:** alpha particles tunnel out of nuclei that
  classically would confine them forever.

## Check yourself

1. Derive $B/A$ from the matching conditions.
2. Double the barrier width $a\to2a$ (thick limit): $T$ changes
   how? $T\to T^2$-like suppression, $e^{-4\kappa a}$ vs $e^{-2\kappa a}$
   up to prefactors.
3. Why is reflection total at a step but not at a barrier?
   (The transmitted side carries current away.)

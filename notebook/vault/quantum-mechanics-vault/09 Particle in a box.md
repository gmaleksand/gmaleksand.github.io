---
title: Particle in a box
tags: [solvable-systems, quantization]
prerequisites: ["[[07 Dynamics — the Schrödinger equation]]", "[[08 Free particle and waves]]"]
next: "[[10 Uncertainty principle]]"
---

# 9. Particle in a box

The cleanest exact model: a particle confined to $0\le x\le L$,

$$V(x)=0\ \ (0<x<L), \qquad V(x)=\infty\ \ (x\le0\text{ or }x\ge L)$$

Probability of finding it where $V=\infty$ is zero, so
$\psi(0)=\psi(L)=0$. Inside, stationary states obey
$-\frac{\hbar^2}{2m}\phi''=E\phi$, i.e. $\phi''+k^2\phi=0$ with
$k=\sqrt{2mE}/\hbar$.

## Solving the ODE

General solution: $\phi(x)=A\sin kx+B\cos kx$.
Boundary conditions:

- $\phi(0)=0 \Rightarrow B=0$.
- $\phi(L)=0 \Rightarrow \sin kL=0 \Rightarrow kL=n\pi,\ n=1,2,3,\dots$

$n=0$ gives $\phi\equiv0$ (not a state); negative $n$ repeats a solution up to sign. Hence only integer $n\ge1$ survive — **quantisation from boundary conditions**, not an extra postulate.

$$E_n=\frac{\hbar^2k_n^2}{2m}=\frac{n^2\pi^2\hbar^2}{2mL^2},
\qquad
\phi_n(x)=\sqrt{\frac2L}\sin\frac{n\pi x}{L}\ \ (0\le x\le L)$$

Normalisation $\int_0^L|\phi_n|^2dx=1$ fixes
$A=\sqrt{2/L}$ ([[03 Functions, derivatives and integrals refresher]]).
Full states: $\psi_n(x,t)=\phi_n(x)e^{-iE_nt/\hbar}$.

![](figures/figure-09-box-states.png)

*Figure 9 — Box eigenstates and energies. Boundaries force $\sin kx$ to fit an integer number of half-wavelengths in the box. Energies grow as $n^2$ and the lowest energy is not zero.*

## Consequences (each is a numbered, checkable claim)

1. **Zero-point energy.** $E_1=\pi^2\hbar^2/2mL^2>0$. A classical particle could sit still ($E=0$); a quantum one cannot — consistent with $\Delta p\neq0$ in [[10 Uncertainty principle]].
2. **Level spacing grows.** $E_{n+1}-E_n=(2n+1)E_1$.
3. **Nodes.** $\phi_n$ has $n-1$ nodes inside; $|\phi_n|^2$ has $n$ humps of equal area $1/n$ each.
4. **Superpositions move.** $\psi=c_1\psi_1+c_2\psi_2$ has time-dependent $|\psi|^2$ oscillating at $(E_2-E_1)/h$
   ([[07 Dynamics — the Schrödinger equation]], Figure 7).
   Measuring energy finds $E_1$ w.p. $|c_1|^2$, else $E_2$ — never in between.
5. **Large-$L$ limit.** As $L\to\infty$, spacing
   $\Delta E\approx 2n\pi^2\hbar^2/2mL^2$ at fixed $E$ shrinks (more levels per interval): the classical continuum is recovered for macroscopic boxes. Quantum discreteness is a small-system effect.

**Numbers.** Electron in $L=1\,\mathrm{nm}$ box:
$E_1=\pi^2(1.055\times10^{-34})^2/[2(9.11\times10^{-31})(10^{-9})^2] \approx6.0\times10^{-20}\,\mathrm{J}\approx0.38\,\mathrm{eV}$;
$E_2=4E_1\approx1.5\,\mathrm{eV}$. Visible-light energies from a nanometre box — the right scale for atoms and quantum dots.

![](figures/figure-10-ground-state-probability.png)

*Figure 10 — Probability in the ground state. Ground-state probability is largest at the centre and zero at the walls. $P(L/4<x<L/2)=1/4+\frac{1}{2\pi}\approx0.41$ (integrate $\sin^2$; see [[21 Problems]] Problem 3).*

## Boundary-condition subtlety

At a **finite** jump in $V$, $\phi$ and $\phi'$ are continuous ([[12 Potential step and tunnelling]]). At the **infinite** walls here only $\phi=0$ is imposed: $\phi'$ jumps to 0 outside. Insisting $\phi'$ also match would force $\phi\equiv0$. Infinite $V$ is an idealisation of a very steep finite wall; the energies above are the $V_0\to\infty$ limit and are insensitive to the details.

## Check yourself

1. Derive $E_n$ and $\phi_n$ from $\phi''+k^2\phi=0$.
2. A proton ($m_p\approx1836\,m_e$) in the same box: $E_1$ smaller by $1836$. Why does quantum behaviour hide faster for heavy particles?
3. State $\psi=\frac{1}{\sqrt2}(\psi_1+\psi_2)$. Energy outcomes and probabilities? $E_1,E_2$, each $1/2$; $\langle E\rangle=\frac32E_1$.

---
title: Functions, derivatives and integrals refresher
tags: [mathematics, calculus]
prerequisites: ["[[01 Complex numbers refresher]]", "[[02 Vectors and matrices refresher]]"]
next: "[[04 Why classical mechanics fails]]"
---

# 3. Functions, derivatives and integrals refresher

A one-particle state in space is a **function** $\psi(x,t)$, not a finite column. This note fixes the few calculus facts used later. We work in **one spatial dimension** until [[13 Spin one-half and Pauli matrices]]; $\frac{\partial}{\partial x}$ means "differentiate with respect to $x$, holding everything else fixed".

## Integrals as continuous sums

The norm of a function-state is the continuous version of $\sum_k|\psi_k|^2$:

$$\langle\psi|\psi\rangle = \int_{-\infty}^{\infty}|\psi(x,t)|^2\,dx$$

Normalisation means this integral equals $1$. The integral over a finite interval $[a,b]$ gives the total probability of finding the particle there (Born rule, [[05 State, wavefunction and probability]]).

Worked mini-example (used again in [[09 Particle in a box]]):
for $\psi(x)=\sqrt{2/L}\sin(\pi x/L)$ on $[0,L]$,
$\int_0^L|\psi|^2dx = \frac2L\int_0^L\sin^2(\pi x/L)dx = \frac2L\cdot\frac L2 = 1$, using $\sin^2u=\frac{1-\cos2u}{2}$.

## Derivatives we need

- $\frac{d}{dx}e^{ax}=ae^{ax}$, so
  $\frac{d}{dx}e^{ikx}=ike^{ikx}$ and
  $\frac{d^2}{dx^2}e^{ikx}=-k^2e^{ikx}$.
  This single fact makes plane waves eigenfunctions of
  $-i\hbar\frac{d}{dx}$ — see [[06 Operators, measurement and expectation]].
- $\frac{d}{dx}\sin kx = k\cos kx$, $\frac{d^2}{dx^2}\sin kx=-k^2\sin kx$.
- Product rule, including for complex functions, works as usual.
- If $\psi(x,t)=\phi(x)e^{-iEt/\hbar}$ (separated time dependence),
  then $\partial\psi/\partial t = -\frac{iE}{\hbar}\psi$, i.e.
  $i\hbar\,\partial\psi/\partial t = E\psi$. This is the key to [[07 Dynamics — the Schrödinger equation]].

## ODEs: separation of variables and "try and check"

Two methods are enough for every solvable model here:

1. **Separation:** assume $\psi(x,t)=X(x)T(t)$, substitute, divide by $\psi$, get one $x$-only side and one $t$-only side, both equal to a constant. Done explicitly in [[09 Particle in a box]].
2. **Ansatz (try a form, verify):** guess $\psi=Ae^{i(kx-\omega t)}$, plug into the equation, read off the condition on $k,\omega$. Used in [[08 Free particle and waves]] and [[11 Harmonic oscillator]]. This is honest mathematics: a verified solution of a linear ODE with the given initial condition *is* the solution (uniqueness for this equation is quoted from theory; experiments aside, no other solution fits).

Boundary conditions select solutions: e.g. $\psi=0$ outside a box forces $\sin(kx)=0$ at the walls, quantising $k$ ([[09 Particle in a box]]).

![](figures/figure-03-wavefunction-density.png)

*Figure 3 — A wavefunction, its probability density, and its norm. The wavefunction $\psi$ is complex and not itself a probability. Its squared modulus $|\psi|^2$ is a probability density: areas under it are probabilities and the total area is 1.*

## Check yourself

1. Differentiate $e^{i(kx-\omega t)}$ twice in $x$. Answer: $-k^2 e^{i(kx-\omega t)}$.
2. If $\psi=\phi(x)e^{-iEt/\hbar}$, show $|\psi(x,t)|^2=|\phi(x)|^2$. Answer: the phase has modulus 1, so it cancels in $\psi^*\psi$.

---
title: Harmonic oscillator
tags: [solvable-systems, oscillator]
prerequisites: ["[[07 Dynamics — the Schrödinger equation]]", "[[08 Free particle and waves]]"]
next: "[[12 Potential step and tunnelling]]"
---

# 11. Harmonic oscillator

$$V(x)=\tfrac12 m\omega^2x^2, \qquad
-\frac{\hbar^2}{2m}\phi''+\tfrac12 m\omega^2x^2\phi=E\phi$$

Classically $E=\frac12m\omega^2A^2$ is continuous. Quantum
mechanically the spectrum is discrete and equally spaced.
Obtaining *all* eigenstates needs a series method beyond our
toolkit, so this note does what school calculus honestly can:
**propose the two lowest states and verify them by substitution**
([[03 Functions, derivatives and integrals refresher]], method 2),
then quote the full spectrum with its status marked.

## Ground state: the Gaussian

Try $\phi_0(x)=N e^{-ax^2}$ with $a=m\omega/2\hbar>0$.
Then $\phi_0'=-2ax\phi_0$ and $\phi_0''=(4a^2x^2-2a)\phi_0$, so

$$-\frac{\hbar^2}{2m}\phi_0''+\tfrac12m\omega^2x^2\phi_0
=\Big[\frac{\hbar^2a}{m}
+\Big(\tfrac12m\omega^2-\frac{2\hbar^2a^2}{m}\Big)x^2\Big]\phi_0$$

The $x^2$ coefficient vanishes exactly when $a=m\omega/2\hbar$,
leaving $E_0=\hbar^2a/m=\tfrac12\hbar\omega$, independent of $x$:
$\phi_0$ is an eigenstate with $E_0=\frac12\hbar\omega$.
Normalisation: $N=(m\omega/\pi\hbar)^{1/4}$ (Gaussian integral
$\int e^{-2ax^2}dx=\sqrt{\pi/2a}$, quoted).

## First excited state

Try $\phi_1(x)\propto x e^{-ax^2}$ with the same $a$. Two
differentiations (do them — Problem 5 in [[21 Problems]]) give
$\hat H\phi_1=\frac32\hbar\omega\,\phi_1$. Pattern:

$$E_n=\Big(n+\tfrac12\Big)\hbar\omega,\qquad n=0,1,2,\dots
\quad\text{(full spectrum quoted)}$$

Higher states are $\phi_n(x)=P_n(x)e^{-m\omega x^2/2\hbar}$ with
$P_n$ a polynomial of degree $n$ (Hermite polynomials), $n$ nodes,
parity $(-1)^n$. The **equal spacing** $\hbar\omega$ is the
signature: transitions emit/absorb photons of one frequency,
matching molecular vibration spectra.

![](figures/figure-12-oscillator-states.png)

*Figure 12 — Oscillator potential and first states. Equally spaced levels. The quantum particle spends some probability where a classical oscillator of that energy could never go — see [[12 Potential step and tunnelling]].*

## Numbers and checks

- $\langle x\rangle=\langle p\rangle=0$ in every $\phi_n$ (parity),
  with $\Delta x\,\Delta p=(n+\tfrac12)\hbar$; ground state
  saturates $\hbar/2$ — it is the Gaussian of [[10 Uncertainty principle]].
- Zero-point again: $E_0=\frac12\hbar\omega>0$, even at "rest".
- Classical limit: states with $n\gg1$ oscillate in $|\psi|^2$ and
  concentrate (by the correspondence principle, quoted) near the
  classical turning points, like a classical oscillator lingering
  at its extremes.

## Check yourself

1. Verify the $x^2$-cancellation above step by step.
2. Differentiate $xe^{-ax^2}$ twice and confirm
   $E_1=\frac32\hbar\omega$ for $a=m\omega/2\hbar$.
3. Why is $E=0$ impossible here even though $V(0)=0$?
   ($E=0$ would need $\Delta x=\Delta p=0$.)

---
title: Complex numbers refresher
tags: [mathematics, complex-numbers]
prerequisites: []
next: "[[02 Vectors and matrices refresher]]"
---

# 1. Complex numbers refresher

Quantum amplitudes are complex numbers. This note is the whole toolkit needed; nothing else about complex numbers is ever used.

## Definition

$$i^2 = -1, \qquad z = a+ib,\quad a,b\in\mathbb{R}$$

$a$ is the **real part**, $b$ the **imaginary part**.
Examples: $3+2i$, $-i$, $5$.

## Conjugate and modulus

- Conjugate: $z^* = a-ib$ (flip the sign of the $i$ part).
- Modulus: $|z| = \sqrt{a^2+b^2}$, so $|z|^2 = zz^* = a^2+b^2$.

$|z|^2$ is always a non-negative **real** number. This matters:
probabilities are built from $|z|^2$, never from $z$ itself (see [[05 State, wavefunction and probability]]).

Rules used without comment: $(z+w)^*=z^*+w^*$, $(zw)^*=z^*w^*$, $|zw|=|z|\,|w|$, $(z^*)^*=z$.

## Polar form and Euler's formula

A complex number can be drawn as an arrow in the $(a,b)$ plane:
length $|z|$, angle $\theta$ from the real axis. Then

$$z = |z|\,(\cos\theta + i\sin\theta) = |z|\,e^{i\theta}$$

This equality $\cos\theta+i\sin\theta = e^{i\theta}$ is **Euler's formula** (quoted; it is the sum of the Taylor series of the three functions, grouped in real and imaginary parts).

Consequences used everywhere:

- $e^{i\theta_1}e^{i\theta_2} = e^{i(\theta_1+\theta_2)}$ — angles add.
- $|e^{i\theta}| = 1$ — $e^{i\theta}$ is a pure phase, no size change.
- Multiplication by $e^{i\theta}$ rotates the arrow, keeps its length.

![](figures/figure-01-complex-arrow.png)

*Figure 1 — A complex number as an arrow. A complex number has a length $|z|$ and an angle. Multiplying by $e^{i\theta}$ rotates it without changing its length. Relative angles between two such arrows are physically crucial in quantum mechanics; the common angle is not.*

## Why phases matter at all (preview)

Two amplitudes added together can reinforce or cancel depending on their relative angle: $1+1=2$ but $1+(-1)=0$, and $|1+i|^2 = 2$ while $|1+(-i)|^2 = 2$ too — same sizes, different angle, different interference in a third situation. This is the mathematics behind [[04 Why classical mechanics fails]] and [[14 Qubit and Bloch sphere]].

## Check yourself

1. Compute $(2-3i)^*$ and $|2-3i|^2$.  Answer: $2+3i$; $13$.
2. Write $1+i$ in polar form.  Answer:
   $\sqrt2\,e^{i\pi/4}$ since $\cos\frac\pi4=\sin\frac\pi4=\frac1{\sqrt2}$.
3. What is $|e^{i(2.3)}|^2$?  Answer: $1$.

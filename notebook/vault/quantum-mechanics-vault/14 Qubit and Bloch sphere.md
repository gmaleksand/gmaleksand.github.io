---
title: Qubit and Bloch sphere
tags: [qubits, bloch-sphere]
prerequisites: ["[[13 Spin one-half and Pauli matrices]]", "[[01 Complex numbers refresher]]"]
next: "[[15 Quantum gates]]"
---

# 14. Qubit and Bloch sphere

## Definition

A **qubit** is any system with a two-dimensional state space and
an orthonormal basis $\{|0\rangle,|1\rangle\}$. Its general state is

$$|\psi\rangle=\alpha|0\rangle+\beta|1\rangle,\qquad
|\alpha|^2+|\beta|^2=1,\quad \alpha,\beta\in\mathbb{C}$$

with $\alpha=\langle0|\psi\rangle$, $\beta=\langle1|\psi\rangle$
([[02 Vectors and matrices refresher]]). Examples: electron spin
([[13 Spin one-half and Pauli matrices]]), photon polarisation,
two energy levels of an atom, a superconducting circuit's two levels.

Measuring in the $\{|0\rangle,|1\rangle\}$ basis gives $0$ w.p.
$|\alpha|^2$, $1$ w.p. $|\beta|^2$ — one classical bit of outcome,
never both, never the amplitudes themselves.

## Bloch sphere parametrisation

Write $\alpha=|\alpha|e^{i\gamma_0}$, $\beta=|\beta|e^{i\gamma_1}$.
Drop the global phase $e^{i\gamma_0}$ (physically meaningless,
[[05 State, wavefunction and probability]]), keep the relative
phase $\phi=\gamma_1-\gamma_0$, and set $|\alpha|=\cos\frac\theta2$,
$|\beta|=\sin\frac\theta2$ (possible uniquely for
$0\le\theta\le\pi$ since $|\alpha|^2+|\beta|^2=1$):

$$|\psi\rangle=
\cos\frac\theta2\,|0\rangle
+ e^{i\phi}\sin\frac\theta2\,|1\rangle$$

Map $(\theta,\phi)$ to a point on a unit sphere: $\theta$ from
the north pole $|0\rangle$, $\phi$ around the equator. This is
the **Bloch sphere**. Every pure qubit state is exactly one point
on the surface — the parametrisation is a bijection (up to global phase).

![](figures/figure-15-bloch-sphere.png)

*Figure 15 — The Bloch sphere. Each point of the unit sphere is a qubit state. Opposite points are orthogonal states (certain to give opposite results along that axis). The centre is not a pure state.*

## Reading measurements off the sphere

Expectations of the Pauli operators ([[13 Spin one-half and Pauli matrices]])
are the coordinates of the point — *derivation* for $\sigma_z$:
$\langle\sigma_z\rangle=|\alpha|^2-|\beta|^2=\cos\theta$; similarly

$$\langle\sigma_x\rangle=\sin\theta\cos\phi,\qquad
  \langle\sigma_y\rangle=\sin\theta\sin\phi,\qquad
  \langle\sigma_z\rangle=\cos\theta$$

i.e. $(\langle\sigma_x\rangle,\langle\sigma_y\rangle,\langle\sigma_z\rangle)$
is the unit vector to the state. Measuring $\sigma_z$ (spin $S_z$):
$+1$ w.p. $\cos^2\frac\theta2$, $-1$ w.p. $\sin^2\frac\theta2$.
Probability depends only on the angle to the measured axis:
for axis $\hat n$, $P(+)=\cos^2(\Theta/2)$ where $\Theta$ is the
angle between the state vector and $\hat n$.
(For $z$ this is just $|\alpha|^2$; the general-axis case follows
by expanding in that axis's eigenbasis, [[13 Spin one-half and Pauli matrices]].)

**Superposition vs mixture, geometrically.** The maximally mixed
state "50% $|0\rangle$, 50% $|1\rangle$, but really one or the
other" sits at the **centre** (coordinates $(0,0,0)$) — a
different object from every surface point, e.g.
$(|0\rangle+|1\rangle)/\sqrt2$ on the $+x$ axis. They agree on
$z$-measurements (50/50) and differ on $x$-measurements
(centre: 50/50; $+x$ state: certain $+$). No-signalling of
the centre is formalised by density matrices, outside this vault;
the geometry already proves they are distinguishable states.

## Dynamics on the sphere (preview)

- Free evolution under a diagonal Hamiltonian rotates the point
  around the $z$-axis: $\phi$ advances at
  $(E_1-E_0)/\hbar$ ([[07 Dynamics — the Schrödinger equation]]).
- Gates ([[15 Quantum gates]]) rotate the point rigidly.

One sphere, rotations only — that is the entire kinematics of a
single qubit. The strange part begins with two qubits
([[16 Two qubits and entanglement]]).

## Check yourself

1. Which Bloch point is $(|0\rangle-|1\rangle)/\sqrt2$?
   $(\theta,\phi)=(\pi/2,\pi)$, the $-x$ point.
2. $|\psi\rangle=\cos\frac\pi6|0\rangle+e^{i\pi/3}\sin\frac\pi6|1\rangle$:
   $P(0)$ and $\langle\sigma_z\rangle$? $\cos^2\frac\pi6=\frac34$; $\cos\frac\pi3=\frac12$.
3. Why is there no Bloch point for "$\alpha|0\rangle+\beta|1\rangle$
   with $|\alpha|^2+|\beta|^2=2$"? Unnormalised — not a state.

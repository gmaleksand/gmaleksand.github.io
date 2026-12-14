---
title: Spin one-half and Pauli matrices
tags: [spin, pauli-matrices, two-level]
prerequisites: ["[[02 Vectors and matrices refresher]]", "[[06 Operators, measurement and expectation]]"]
next: "[[14 Qubit and Bloch sphere]]"
---

# 13. Spin one-half and Pauli matrices

Orbital angular momentum (from motion in space) needs 3D calculus
and is outside this vault (see [[00 Home]]). **Spin** is different:
an intrinsic two-valued quantity carried by the electron itself,
and it is the physical system behind the qubit. Everything here
is 2×2 matrix algebra from [[02 Vectors and matrices refresher]].

## The Stern–Gerlach fact

Pass a beam of silver atoms (one unpaired electron) through an
inhomogeneous magnetic field. Classically the spots would smear
continuously. Observed: **exactly two spots**. The spin component
along the field axis has exactly two possible measurement outcomes,

$$S_z = +\frac{\hbar}{2}\quad\text{or}\quad -\frac{\hbar}{2}$$

and likewise for $S_x,S_y$ in separate experiments. Spin is not a
tiny spinning ball; it is a two-outcome observable. (Stern–Gerlach, 1922.)

## Pauli matrices

Define three 2×2 Hermitian, unitary matrices
(each satisfies $\sigma^\dagger=\sigma$, $\sigma^2=I$ — verify by multiplication):

$$\sigma_x=\begin{pmatrix}0&1\\1&0\end{pmatrix},\qquad
\sigma_y=\begin{pmatrix}0&-i\\ i&0\end{pmatrix},\qquad
\sigma_z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$$

and set $\hat S_k=\frac\hbar2\sigma_k$. Spin operators obey
$\sigma_x\sigma_y=i\sigma_z$, $\sigma_y\sigma_x=-i\sigma_z$
(and cyclic): different components **anticommute**, hence cannot
share eigenstates — no state has definite $S_x$ and $S_z$ at once
(the [[10 Uncertainty principle]] for spin).

## Eigenstates (solve $ \hat S_z|\uparrow\rangle=+\frac\hbar2|\uparrow\rangle$ etc.)

$$\begin{aligned}
S_z:&\quad |\!\uparrow_z\rangle=\begin{pmatrix}1\\0\end{pmatrix},\quad
      |\!\downarrow_z\rangle=\begin{pmatrix}0\\1\end{pmatrix}\\[4pt]
S_x:&\quad \frac{1}{\sqrt2}\begin{pmatrix}1\\1\end{pmatrix}\ (+), \quad
      \frac{1}{\sqrt2}\begin{pmatrix}1\\-1\end{pmatrix}\ (-)\\[4pt]
S_y:&\quad \frac{1}{\sqrt2}\begin{pmatrix}1\\ i\end{pmatrix}\ (+), \quad
      \frac{1}{\sqrt2}\begin{pmatrix}1\\-i\end{pmatrix}\ (-)
\end{aligned}$$

*Check one:* $\sigma_x(1,1)^T/\sqrt2=(1,1)^T/\sqrt2$ ✓.
Each pair is orthonormal, as the Hermitian theorem promises
([[02 Vectors and matrices refresher]]).

## General spin state and sequential measurements

$$|\psi\rangle=\alpha|\!\uparrow_z\rangle+\beta|\!\downarrow_z\rangle,
\qquad |\alpha|^2+|\beta|^2=1$$

Measure $S_z$: $+\hbar/2$ w.p. $|\alpha|^2$, $-\hbar/2$ w.p.
$|\beta|^2$, state collapses accordingly ([[06 Operators, measurement and expectation]]).
Measure $S_x$ instead: expand in the $S_x$ basis first —
probabilities depend on the *relative phase* of $\alpha,\beta$.
E.g. $(|\!\uparrow\rangle+|\!\downarrow\rangle)/\sqrt2$ is the
$+S_x$ eigenstate: $S_x$ measurement is certain, $S_z$ is 50/50.
Measuring $S_z$ after preparing $+S_x$ destroys the $S_x$
certainty — measured $S_x$ afterwards is 50/50 again.
Incompatible observables in action, with no "disturbance" story needed.

![](figures/figure-14-stern-gerlach.png)

*Figure 14 — Stern–Gerlach sequence. Spin measured along any axis gives two outcomes. A definite result along one axis is a 50/50 superposition along any perpendicular axis.*

## Why this note exists

Rename $|\!\uparrow_z\rangle\to|0\rangle$,
$|\!\downarrow_z\rangle\to|1\rangle$: the general spin state is
$\alpha|0\rangle+\beta|1\rangle$ — **a qubit**. Spin gives the
qubit a concrete physical home and its gate matrices
([[15 Quantum gates]]) a concrete meaning: rotations of spin.

## Check yourself

1. Verify $\sigma_x^2=\sigma_y^2=\sigma_z^2=I$ and
   $\sigma_x\sigma_y=-\sigma_y\sigma_x$.
2. For $|\psi\rangle=(|\!\uparrow_z\rangle+i|\!\downarrow_z\rangle)/\sqrt2$,
   find $S_y$ outcome probabilities. (Certain $+\hbar/2$ — it is
   the $+S_y$ eigenstate above.)
3. Compute $\langle S_z\rangle$ for general $\alpha,\beta$.
   Answer: $\frac\hbar2(|\alpha|^2-|\beta|^2)$.

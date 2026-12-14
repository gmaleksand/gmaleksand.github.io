---
title: Quantum gates
tags: [qubits, gates, unitary]
prerequisites: ["[[14 Qubit and Bloch sphere]]", "[[02 Vectors and matrices refresher]]"]
next: "[[16 Two qubits and entanglement]]"
---

# 15. Quantum gates

## Postulate 5, finite form: evolution is unitary

Between measurements a closed system's state evolves by a unitary
matrix $U$ ($U^\dagger U=I$, [[02 Vectors and matrices refresher]]):
$|\psi\rangle\mapsto U|\psi\rangle$. Unitarity preserves
normalisation and inner products — it is the finite-dimensional
content of probability conservation ([[07 Dynamics — the Schrödinger equation]]).
A **quantum gate** is a unitary applied deliberately. Gates are
reversible: $U^{-1}=U^\dagger$ undoes them. Measurement is *not*
a gate (it is irreversible and probabilistic — Postulate 4).

## The standard single-qubit gates

| Gate | Matrix | Action on basis states | Bloch-sphere meaning |
|---|---|---|---|
| $I$ | $\begin{pmatrix}1&0\\0&1\end{pmatrix}$ | $\vert0\rangle\!\to\!\vert0\rangle$, $\vert1\rangle\!\to\!\vert1\rangle$ | nothing |
| $X$ | $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ | swaps $\vert0\rangle\leftrightarrow\vert1\rangle$ | $\pi$ rotation about $x$ (up to phase) |
| $Z$ | $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$ | $\vert1\rangle\to-\vert1\rangle$ | $\pi$ rotation about $z$ |
| $Y$ | $\begin{pmatrix}0&-i\\ i&0\end{pmatrix}$ | swap with phases | $\pi$ rotation about $y$ |
| $H$ | $\frac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ | $\vert0\rangle\to\vert+\rangle$, $\vert1\rangle\to\vert-\rangle$ | swaps $z$ and $x$ axes |
| $S$ | $\begin{pmatrix}1&0\\0&i\end{pmatrix}$ | $\vert1\rangle\to i\vert1\rangle$ | $\pi/2$ rotation about $z$ |
| $T$ | $\begin{pmatrix}1&0\\0&e^{i\pi/4}\end{pmatrix}$ | $\vert1\rangle\to e^{i\pi/4}\vert1\rangle$ | $\pi/4$ rotation about $z$ |

where $|\pm\rangle=(|0\rangle\pm|1\rangle)/\sqrt2$.
Note $H$ **creates** superposition from $|0\rangle$; $Z$ changes
only a relative phase ($|+\rangle\leftrightarrow|-\rangle$) —
invisible in the $z$ basis, decisive in the $x$ basis
([[05 State, wavefunction and probability]]).

*Verify one:* $H^\dagger H=H^2=I$ — multiply it out. $X,Y,Z$ are
the Pauli matrices of [[13 Spin one-half and Pauli matrices]].

**Rotation gates** (quoted form, unitary by direct check):
$R_z(\theta)=\begin{pmatrix}e^{-i\theta/2}&0\\0&e^{i\theta/2}\end{pmatrix}$,
$R_x(\theta)=\begin{pmatrix}\cos\frac\theta2&-i\sin\frac\theta2\\
-i\sin\frac\theta2&\cos\frac\theta2\end{pmatrix}$
rotate the Bloch point by $\theta$ about $z$/$x$.
Any single-qubit unitary is a Bloch rotation plus a global phase.
So single-qubit gates never leave the sphere surface — they are
rigid rotations, a strong restriction classical intuition resists.

![](figures/figure-16-gates-bloch.png)

*Figure 16 — Four gates on the Bloch sphere. Gates rotate the Bloch point. $Z$ and $S$ are invisible on $|0\rangle$ but move superposition states — phase gates act on relative phase, i.e. on longitude $\phi$.*

## Composition

Gates in sequence = matrix product, right-to-left:
$|\psi\rangle \xrightarrow{U_1} U_1|\psi\rangle
\xrightarrow{U_2} U_2U_1|\psi\rangle$.
Order matters ($XY\neq YX$). A circuit diagram reads left to right;
the matrix acts right to left. Keep both readings straight —
most beginner errors are order errors.

**Universality (quoted).** $H$ + $T$ + CNOT ([[16 Two qubits and entanglement]])
approximate any unitary on any number of qubits arbitrarily well;
single-qubit gates alone, however many, cannot create entanglement
and are not universal. Proof needs approximation theory beyond
this vault, flagged here as quoted.

## Worked micro-circuit

Start $|0\rangle$. Apply $H$, then $Z$, then $H$:

$$|0\rangle \xrightarrow{H} |+\rangle
 \xrightarrow{Z} |-\rangle
 \xrightarrow{H} |1\rangle$$

since $H|-\rangle=|1\rangle$ (check: $H(1,-1)^T/\sqrt2=(0,\sqrt2)^T/\sqrt2$).
So $HZH=X$ as matrices. Two phase/base changes simulate a flip —
the working principle behind [[17 Quantum circuits and Deutsch's algorithm]].

## Check yourself

1. Compute $H|1\rangle$ and $Z|+\rangle$.
2. Is $S$ unitary? $S^\dagger S=I$ ✓. Is $S$ Hermitian? No ($S^\dagger\neq S$) — gates need not be observables.
3. Find a gate sequence taking $|0\rangle$ to $|{+y}\rangle$.
   ($H$ then $S$.)

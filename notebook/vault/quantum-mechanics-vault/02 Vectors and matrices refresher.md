---
title: Vectors and matrices refresher
tags: [mathematics, linear-algebra]
prerequisites: ["[[01 Complex numbers refresher]]"]
next: "[[03 Functions, derivatives and integrals refresher]]"
---

# 2. Vectors and matrices refresher

Quantum states are **vectors**. In this vault a vector is a column of complex numbers. Everything below is ordinary school linear algebra, stated precisely.

## Vectors

A state with two amplitudes is written

$$|\psi\rangle = \begin{pmatrix}\alpha\\ \beta\end{pmatrix},
\qquad \alpha,\beta \in \mathbb{C}$$

The symbol $|\psi\rangle$ is just a name for the whole column; $\alpha,\beta$ are its components. Addition and multiplication by a complex number act component by component:

$$c|\psi\rangle = \begin{pmatrix}c\alpha\\ c\beta\end{pmatrix}$$

**Lengths and angles.** For complex vectors the dot product must use one conjugate ([[01 Complex numbers refresher]]):

$$\langle\phi|\psi\rangle = \phi_1^*\psi_1 + \phi_2^*\psi_2, \qquad
\|\psi\|^2 = \langle\psi|\psi\rangle = |\alpha|^2+|\beta|^2$$

Example: $\|\psi\|^2 = |\frac{1}{\sqrt2}|^2 + |i\frac{1}{\sqrt2}|^2 = \tfrac12+\tfrac12 = 1$. A vector of length 1 is **normalised**.
Physical states are always normalised, and $\langle\phi|\psi\rangle$ is called the **inner product**.

![](figures/figure-02-vectors-components.png)

*Figure 2 — Vectors in the complex plane of components. Two normalised two-component states. Same component sizes, different relative angle — they are different states and can be told apart by a suitable measurement.*

## Basis vectors

$$\langle 0| = (1\ \ 0), \qquad |0\rangle=\begin{pmatrix}1\\0\end{pmatrix},
\qquad |1\rangle=\begin{pmatrix}0\\1\end{pmatrix}$$

Why $\langle 0|$ is drawn as a row: $\langle\phi|\psi\rangle$ means "conjugate the components of $\phi$, then dot with $\psi$".
In particular $\langle 0|\psi\rangle = \alpha$ and $\langle 1|\psi\rangle = \beta$: the inner product with a basis vector **extracts a component**. Any state expands in this basis:

$$|\psi\rangle = \alpha|0\rangle + \beta|1\rangle$$

because $\alpha(1,0)^T+\beta(0,1)^T = (\alpha,\beta)^T$. This is the whole content of "superposition" for two-component states.

Rules: $\langle 0|0\rangle=\langle 1|1\rangle=1$, $\langle 0|1\rangle=\langle 1|0\rangle=0$. Basis vectors are **orthonormal**: length 1, mutually perpendicular (inner product 0).

## Matrices act on vectors

A matrix $A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$ acts by matrix multiplication: top row times vector, then bottom row times vector.
Matrices compose by the usual product $AB$ (apply $B$, then $A$).
In general $AB \neq BA$.

The **conjugate transpose** $A^\dagger$ flips the sign of every $i$ and swaps rows with columns. $A$ is **Hermitian** if $A^\dagger=A$ (all observables in [[06 Operators, measurement and expectation]]).
$A$ is **unitary** if $A^\dagger A = I$ (all gates in [[15 Quantum gates]]). Unitary matrices preserve length:
$\|A|\psi\rangle\|^2 = \langle\psi|A^\dagger A|\psi\rangle = \langle\psi|\psi\rangle$. Check this identity once by hand for a 2×2 example — it is used constantly.

## Eigenvalues and eigenvectors (2×2 case, needed later)

$|\phi\rangle\neq0$ is an **eigenvector** of $A$ with eigenvalue $\lambda$ if $A|\phi\rangle=\lambda|\phi\rangle$: the matrix only scales the vector. To find them, solve $\det(A-\lambda I)=0$ for $\lambda$, then solve $(A-\lambda I)|\phi\rangle=0$ for $|\phi\rangle$.
For a Hermitian 2×2 matrix the two eigenvalues are real and the two eigenvectors can be chosen orthonormal — this is a theorem for Hermitian matrices, quoted here and used in [[13 Spin one-half and Pauli matrices]]. [[06 Operators, measurement and expectation]] explains why physics needs exactly this.

## Identity and zero

$I=\begin{pmatrix}1&0\\0&1\end{pmatrix}$ does nothing.
The zero vector $(0,0)^T$ is **not** a physical state (length 0, nothing is normalised to it) — but sums of states can be zero.

## Check yourself

1. Is $\begin{pmatrix}3/5\\4i/5\end{pmatrix}$ normalised? Yes: $9/25+16/25=1$.
2. Compute $X|\psi\rangle$ for $X=\begin{pmatrix}0&1\\1&0\end{pmatrix}$ and $|\psi\rangle=(\alpha,\beta)^T$. Answer: $(\beta,\alpha)^T$ — $X$ swaps components.
3. Is $X$ unitary? $X^\dagger=X$ and $X^2=I$, so yes.

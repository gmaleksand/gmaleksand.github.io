---
title: Dynamics — the Schrödinger equation
tags: [postulates, schrodinger, hamiltonian]
prerequisites: ["[[05 State, wavefunction and probability]]", "[[06 Operators, measurement and expectation]]"]
next: "[[08 Free particle and waves]]"
---

# 7. Dynamics — the Schrödinger equation

## Postulate 5 — Time evolution

Between measurements, the state evolves deterministically by

$$i\hbar\frac{\partial\psi}{\partial t}=\hat H\psi
\qquad\Longleftrightarrow\qquad
i\hbar\frac{\partial\psi}{\partial t}
= -\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2}+V(x)\psi
\quad\text{(1D, one particle)}$$

$\hat H=\hat p^2/2m+V(\hat x)$ is the Hamiltonian: the same combination as classical energy $E=p^2/2m+V(x)$, with $p,x$ replaced by operators ([[06 Operators, measurement and expectation]]). This equation (Schrödinger, 1926) is a postulate, like Newton's second law: confirmed by experiment, not derived from deeper first principles within non-relativistic quantum mechanics.

Three properties matter, all checkable with school calculus:

1. **Linearity.** If $\psi_1,\psi_2$ solve it, so does
   $c_1\psi_1+c_2\psi_2$. Superpositions evolve into superpositions
   component-wise. (Substitute and use linearity of derivatives.)
2. **Determinism of $\psi$, randomness of outcomes.**
   Given $\psi(x,0)$, the equation fixes $\psi(x,t)$ for all
   $t$ (uniqueness quoted in [[03 Functions, derivatives and integrals refresher]]).
   Randomness enters only at measurement
   ([[06 Operators, measurement and expectation]] Postulate 4).
   Two different processes — unitary evolution and collapse —
   must not be confused.
3. **Probability is conserved.** Differentiating
   $\int|\psi|^2dx$ in time and using the equation plus its
   complex conjugate gives $0$ for any normalisable $\psi$
   vanishing at infinity: total probability stays 1.
   (The two-line calculation is Problem 6 in [[21 Problems]].)
   We never renormalise by hand mid-evolution.

## Stationary states

Seek solutions with separated time dependence $\psi(x,t)=\phi(x)e^{-iEt/\hbar}$. Since $i\hbar\partial\psi/\partial t = E\psi$, the Schrödinger equation becomes the **time-independent** equation

$$\hat H\phi = E\phi
\qquad\Longleftrightarrow\qquad
-\frac{\hbar^2}{2m}\phi''(x)+V(x)\phi(x)=E\phi(x)$$

$\phi$ is an eigenfunction of $\hat H$ (Postulate 4/[[06 Operators, measurement and expectation]]):
measuring energy on a stationary state gives $E$ with certainty, forever. Moreover

$$|\psi(x,t)|^2 = |\phi(x)|^2$$

because $|e^{-iEt/\hbar}|=1$: the probability distribution does not move, though the phase rotates. Hence "stationary".

The eigenvalues $E$ allowed by the boundary conditions are the **energy levels**. A general state is a superposition
$\psi(x,t)=\sum_n c_n\phi_n(x)e^{-iE_nt/\hbar}$; probabilities for *energy* measurement ($|c_n|^2$) are constant in time, while probabilities for *position* change as relative phases rotate.
This one formula drives [[09 Particle in a box]] and the two-level dynamics inside [[14 Qubit and Bloch sphere]].

![](figures/figure-07-stationary-superposition.png)

*Figure 7 — Stationary vs non-stationary superposition. A single energy eigenstate has a fixed probability density. A superposition of two eigenstates has a density that oscillates at frequency $(E_2-E_1)/h$. Interference is between the components, in time as in space.*

## Finite-dimensional form (for qubits)

For a two-component state the same Postulate 5 reads
$i\hbar\,d|\psi\rangle/dt=\hat H|\psi\rangle$ with a 2×2 Hermitian matrix $\hat H$. If $\hat H$ is diagonalised with energies $E_0,E_1$, the solution is
$|\psi(t)\rangle=\alpha e^{-iE_0t/\hbar}|0'\rangle +\beta e^{-iE_1t/\hbar}|1'\rangle$ in the energy basis.
Only the relative phase $e^{-i(E_1-E_0)t/\hbar}$ evolves — the seed of [[14 Qubit and Bloch sphere]] and of [[15 Quantum gates]].

## Check yourself

1. Why does $|\psi|^2$ for a stationary state not depend on $t$?
2. A state has $|c_1|^2=0.7$. Can a position measurement change that probability while no measurement occurs? No — $|c_n|^2$ for energy are constants; only relative phases move.

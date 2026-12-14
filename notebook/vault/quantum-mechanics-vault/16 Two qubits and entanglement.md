---
title: Two qubits and entanglement
tags: [qubits, entanglement, tensor-product]
prerequisites: ["[[15 Quantum gates]]", "[[14 Qubit and Bloch sphere]]"]
next: "[[17 Quantum circuits and Deutsch's algorithm]]"
---

# 16. Two qubits and entanglement

## Composite systems: the concrete tensor product

Two qubits have basis $\{|00\rangle,|01\rangle,|10\rangle,|11\rangle\}$
(first entry = first qubit; fixed convention for this vault).
A general state is a 4-component column

$$|\psi\rangle=
c_{00}|00\rangle+c_{01}|01\rangle+c_{10}|10\rangle+c_{11}|11\rangle,
\qquad \sum|c_{ij}|^2=1$$

(e.g. $\begin{pmatrix}c_{00}\\c_{01}\\c_{10}\\c_{11}\end{pmatrix}$ in that order).
Measuring both qubits in this basis: outcome $ij$ w.p. $|c_{ij}|^2$.

If qubit 1 is in state $(\alpha,\beta)^T$ and qubit 2 in
$(\gamma,\delta)^T$, the combined (independent) state is

$$(\alpha|0\rangle+\beta|1\rangle)\otimes(\gamma|0\rangle+\delta|1\rangle)
=\alpha\gamma|00\rangle+\alpha\delta|01\rangle
+\beta\gamma|10\rangle+\beta\delta|11\rangle$$

— the **tensor product**, defined here by this explicit formula.
Component vector: $(\alpha\gamma,\alpha\delta,\beta\gamma,\beta\delta)^T$.
Such states are **product states**.

## Entangled states

A state that is *not* any product state is **entangled**.
Example — a Bell state:

$$|\Phi^+\rangle=\frac{|00\rangle+|11\rangle}{\sqrt2}$$

*Proof it is not a product state:* suppose
$c_{00}=\alpha\gamma$, $c_{01}=\alpha\delta$,
$c_{10}=\beta\gamma$, $c_{11}=\beta\delta$ with
$c_{00}=c_{11}=1/\sqrt2$, $c_{01}=c_{10}=0$.
From $\alpha\gamma\neq0$, $\alpha\neq0$; from
$\alpha\delta=0$ then $\delta=0$; but then
$\beta\delta=0\neq1/\sqrt2$. Contradiction. ∎
Neither qubit *has* its own state vector — only the pair does.

## CNOT: the entangling gate

Controlled-NOT (control = first qubit): flip the second qubit
iff the first is $|1\rangle$:

$$\mathrm{CNOT}=\begin{pmatrix}
1&0&0&0\\0&1&0&0\\0&0&0&1\\0&0&1&0\end{pmatrix}
\quad\text{in order }00,01,10,11$$

It swaps $|10\rangle\leftrightarrow|11\rangle$, fixes
$|00\rangle,|01\rangle$. Apply $H$ to qubit 1, then CNOT,
starting from $|00\rangle$:

$$|00\rangle
\xrightarrow{H\otimes I}\frac{|00\rangle+|10\rangle}{\sqrt2}
\xrightarrow{\mathrm{CNOT}}\frac{|00\rangle+|11\rangle}{\sqrt2}=|\Phi^+\rangle$$

Component check: CNOT sends $(1/\sqrt2,0,1/\sqrt2,0)^T$ to
$(1/\sqrt2,0,0,1/\sqrt2)^T$. ✓ One gate creates entanglement
because it is *controlled*: what happens to qubit 2 depends on
qubit 1's basis value, and superposition spreads that dependence.

![](figures/figure-17-bell-circuit.png)

*Figure 17 — Circuit for a Bell state. Circuit notation: wires are qubits, boxes are gates, the dot-and-$\oplus$ is CNOT. $H$ then CNOT prepares $(|00\rangle+|11\rangle)/\sqrt2$ from $|00\rangle$.*

## Correlations without signalling

Measure both qubits of $|\Phi^+\rangle$: outcomes are $00$ or
$11$, each w.p. $1/2$ — perfectly correlated, individually random.
Can Alice, measuring her qubit, *send* a message to Bob?
No: her outcome is 50/50 whatever Bob does or does not do
(rotate his measurement basis, measure later, skip measuring);
only when the two records are later compared (by ordinary,
light-speed-or-slower means) does the correlation appear.
Entanglement correlates; it does not communicate. (Why this is
forced: local outcome probabilities depend only on the local
reduced state, which no operation on the distant qubit changes.
The reduced-state machinery is density matrices — quoted here,
see [[00 Home]] exclusions; the 50/50 claim is checked directly
by expanding $|\Phi^+\rangle$ in any local basis.)

Experiments (Bell-test violations, quoted) confirm correlations
stronger than any "pre-agreed hidden instructions" model allows:
the outcomes are not merely unknown in advance — no classical
common cause can reproduce the statistics. This is a theorem
about the correlations plus a mountain of experiment.

## Check yourself

1. Write the tensor-product vector for
   $|+\rangle\otimes|0\rangle$. Answer: $\frac1{\sqrt2}(1,0,1,0)^T$
   in order $00,01,10,11$.
2. Is $\frac{|01\rangle+|10\rangle}{\sqrt2}$ entangled?
   (Same proof as $|\Phi^+\rangle$.)
3. Apply CNOT to $|10\rangle$ and to $\frac{|00\rangle+|01\rangle}{\sqrt2}$.
   Answers: $|11\rangle$; unchanged (control is $|0\rangle$).
4. $n$ qubits: $2^n$ amplitudes. How many for $n=300$?
   More than atoms in the observable universe — state space is
   exponentially large, which is both quantum computing's promise
   and its simulation problem.

---
title: Quantum circuits and Deutsch's algorithm
tags: [qubits, circuits, deutsch-algorithm]
prerequisites: ["[[15 Quantum gates]]", "[[16 Two qubits and entanglement]]"]
next: "[[18 Hydrogen atom and spectra]]"
---

# 17. Quantum circuits and Deutsch's algorithm

## Circuits in one paragraph

A quantum circuit is a sequence of gates on wires (qubits),
read left to right in time; the state is a $2^n$-component vector
updated by matrix multiplication right to left
([[15 Quantum gates]]). Measurement boxes at the right end give
classical outcomes with Born-rule probabilities. Everything in
this note is 2-qubit matrix algebra you already have.

## The problem (Deutsch, 1985)

A black box holds a function $f:\{0,1\}\to\{0,1\}$. You are promised
$f$ is either **constant** ($f(0)=f(1)$) or **balanced**
($f(0)\neq f(1)$). Classically, guaranteeing the answer takes
**two** evaluations worst case (one value tells nothing:
$f(0)=0$ fits constant-$0$ and balanced). Quantumly, **one**
evaluation suffices — deterministically. Here is the complete proof.

## Setup: oracle and phase kickback

Use two qubits: $x$ (first) and $y$ (second, "target").
The oracle gate is defined by

$$U_f|x\rangle|y\rangle = |x\rangle\,|y\oplus f(x)\rangle
\qquad(\oplus = \text{XOR, addition mod 2})$$

Prepare $|0\rangle|1\rangle$, apply $H$ to both:

$$|0\rangle|1\rangle \xrightarrow{H\otimes H}
|+\rangle|-\rangle
=\tfrac12\big(|00\rangle-|01\rangle+|10\rangle-|11\rangle\big)$$

where $|-\rangle=(|0\rangle-|1\rangle)/\sqrt2$.
Apply $U_f$. The target $|-\rangle$ is special: flipping it
($y\mapsto y\oplus1$) gives *minus itself*:
$X|-\rangle=-|-\rangle$ (one-line check from [[15 Quantum gates]]).
So each term $|x\rangle|-\rangle$ picks up a phase $(-1)^{f(x)}$
and the target factors out unchanged — **phase kickback**:

$$U_f|x\rangle|-\rangle=(-1)^{f(x)}|x\rangle|-\rangle$$

The function values are now encoded as the *relative phase*
between $|0\rangle$ and $|1\rangle$ on the first qubit, without
measuring anything.

## The four cases, computed

First qubit after $U_f$: $\frac1{\sqrt2}\big[(-1)^{f(0)}|0\rangle+(-1)^{f(1)}|1\rangle\big]$.

- Constant ($f\equiv0$): $\frac{|0\rangle+|1\rangle}{\sqrt2}=|+\rangle$;
  ($f\equiv1$): $-|+\rangle$ — same physical state (global phase).
- Balanced ($f(0)=0,f(1)=1$): $\frac{|0\rangle-|1\rangle}{\sqrt2}=|-\rangle$;
  ($f(0)=1,f(1)=0$): $-|-\rangle$.

Apply $H$ to the first qubit ($H|+\rangle=|0\rangle$,
$H|-\rangle=|1\rangle$, [[15 Quantum gates]]):

$$\text{measure first qubit:}\qquad
0\ \text{if constant},\qquad 1\ \text{if balanced — with certainty.}$$

One oracle call, guaranteed answer. ∎

![](figures/figure-18-deutsch-circuit.png)

*Figure 18 — Deutsch's circuit. Prepare $|+\rangle|-\rangle$, query $U_f$ once (values return as phases), interfere with $H$, measure. Constant → 0, balanced → 1, every run.*

## What this does and does not show

- **Does:** one quantum *query* beats two classical queries for
  this promise problem, deterministically. The mechanism is
  interference: $H$ converts relative phase into a measurable
  certainty. No entanglement is even needed for this 1-bit
  version's essence (the state stays a product — check above).
- **Does not:** "try all answers in parallel and read them all out".
  Measurement returns one outcome drawn from amplitudes you
  engineered by interference. There is no step where all values
  $f(0),f(1)$ are simultaneously revealed — phase kickback hides
  them in a sign, and only the constant/balanced *comparison*
  survives interference. Popular "parallel universes compute
  everything" talk is not what was computed here.
- Generalisations (Deutsch–Jozsa, Grover, Shor) reuse exactly this
  pattern — oracle + interference — at larger scale. Their
  analyses are beyond this vault and are **not** claimed here.

## Check yourself

1. Verify $X|-\rangle=-|-\rangle$ from the matrices.
2. Run the circuit for $f(x)=x$ (balanced) by tracking all four
   components through $U_f$. Verify the result $|1\rangle|-\rangle$
   after the final $H$ (up to global phase).
3. Why does measuring the *second* qubit not help?
   (It remains $|-\rangle$ always; all information is in the first.)

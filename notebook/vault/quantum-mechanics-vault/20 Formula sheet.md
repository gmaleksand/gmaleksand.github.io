---
title: Formula sheet
tags: [reference]
prerequisites: ["[[05 State, wavefunction and probability]]", "[[06 Operators, measurement and expectation]]", "[[07 Dynamics — the Schrödinger equation]]"]
next: "[[21 Problems]]"
---

# 20. Formula sheet

Everything on one page. $[\hat A,\hat B]=\hat A\hat B-\hat B\hat A$.

## Postulates

| # | Statement | Note |
|---|---|---|
| 1 | State $\vert\psi\rangle$ (or $\psi(x,t)$), normalised $\langle\psi\vert\psi\rangle=1$ | [[05 State, wavefunction and probability]] |
| 2 | Born rule: $P=\Vert\langle k\vert\psi\rangle\Vert^2$; density $\Vert\psi(x,t)\Vert^2$ | [[05 State, wavefunction and probability]] |
| 3 | Observables = Hermitian operators; $\hat x=x$, $\hat p=-i\hbar\,d/dx$, $\hat H=\hat p^2/2m+V(\hat x)$ | [[06 Operators, measurement and expectation]] |
| 4 | Outcomes = eigenvalues; $P(a_n)=\Vert\langle a_n\vert\psi\rangle\Vert^2$; collapse to $\lvert a_n\rangle$ | [[06 Operators, measurement and expectation]] |
| 5 | $i\hbar\,\partial\psi/\partial t=\hat H\psi$ between measurements | [[07 Dynamics — the Schrödinger equation]] |

## Schrödinger equation (1D)

$$i\hbar\frac{\partial\psi}{\partial t}
=-\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2}+V(x)\psi,
\qquad
\hat H\phi=E\phi\ \text{(stationary: } \psi=\phi e^{-iEt/\hbar}\text{)}$$

General: $\psi(x,t)=\sum_n c_n\phi_n(x)e^{-iE_nt/\hbar}$,
$\sum_n|c_n|^2=1$, $\langle E\rangle=\sum_n|c_n|^2E_n$.

## Key results

- **Expectation:** $\langle A\rangle=\langle\psi|\hat A|\psi\rangle$.
- **Commutator:** $[\hat x,\hat p]=i\hbar$.
- **Uncertainty:** $\Delta x\,\Delta p\ge\hbar/2$ (theorem, quoted proof).
- **Free particle:** $E=\hbar\omega=\hbar^2k^2/2m$, $p=\hbar k$ (plane wave, idealisation).
- **Box** $[0,L]$: $E_n=n^2\pi^2\hbar^2/2mL^2$, $\phi_n=\sqrt{2/L}\sin(n\pi x/L)$.
- **Oscillator:** $E_n=(n+\tfrac12)\hbar\omega$ (spectrum quoted; $n=0,1$ verified).
- **Step/barrier tunnelling:** decay $\kappa=\sqrt{2m(V_0-E)}/\hbar$; $T\sim e^{-2\kappa a}$.
- **Spin-½:** $S_k=\frac\hbar2\sigma_k$, outcomes $\pm\hbar/2$; Pauli matrices in [[13 Spin one-half and Pauli matrices]].
- **Hydrogen (quoted):** $E_n=-13.6\,\mathrm{eV}/n^2$; $\Delta E=h\nu=hc/\lambda$.

## Qubits

$$|\psi\rangle=\alpha|0\rangle+\beta|1\rangle,\ 
|\alpha|^2+|\beta|^2=1;\qquad
|\psi\rangle=\cos\tfrac\theta2|0\rangle+e^{i\phi}\sin\tfrac\theta2|1\rangle$$

$(\langle\sigma_x\rangle,\langle\sigma_y\rangle,\langle\sigma_z\rangle)
=(\sin\theta\cos\phi,\sin\theta\sin\phi,\cos\theta)$;
$P(+_z)=\cos^2\frac\theta2$.
Gates unitary ($U^\dagger U=I$): $X,Y,Z,H,S,T$ in [[15 Quantum gates]].
Two qubits: $\sum|c_{ij}|^2=1$; product vs entangled in [[16 Two qubits and entanglement]].

## Constants

$\hbar=1.055\times10^{-34}\,\mathrm{J\,s}$ · $h=6.626\times10^{-34}\,\mathrm{J\,s}$ ·
$m_e=9.11\times10^{-31}\,\mathrm{kg}$ · $1\,\mathrm{eV}=1.602\times10^{-19}\,\mathrm{J}$ ·
$hc=1240\,\mathrm{eV\,nm}$ · $a_0\approx0.53\,\text{Å}$

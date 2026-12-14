---
title: Free particle and waves
tags: [solvable-systems, plane-wave]
prerequisites: ["[[07 Dynamics — the Schrödinger equation]]"]
next: "[[09 Particle in a box]]"
---

# 8. Free particle and waves

Take $V(x)=0$. The Schrödinger equation is
$i\hbar\,\partial\psi/\partial t=-\frac{\hbar^2}{2m}\psi''$.

## Plane-wave solutions (ansatz + check)

Try $\psi_q(x,t)=A\,e^{i(kx-\omega t)}$. Then
$\psi''=-k^2\psi$ and $\partial\psi/\partial t=-i\omega\psi$, so

$$\hbar\omega = \frac{\hbar^2k^2}{2m}
\qquad\Longleftrightarrow\qquad
E=\frac{p^2}{2m},\quad p=\hbar k,\quad E=\hbar\omega$$

with $p=\hbar k$ and $E=\hbar\omega$ (de Broglie relations).
Every $k$ works with the matching $\omega=\hbar k^2/2m$;
there is **no quantisation** for a free particle — continuous $p$ and $E$. These waves are eigenfunctions:
$\hat p\psi=p\psi$, $\hat H\psi=E\psi$, as in [[06 Operators, measurement and expectation]].

**Phase velocity vs group velocity.** Crests move at $\omega/k=\hbar k/2m=p/2m$ — half the classical $v=p/m$.
A localised packet (superposition of plane waves with nearby $k$) moves as a whole at the group velocity
$v_g=d\omega/dk=\hbar k/m=p/m$, the classical speed, while spreading slowly. So the classical particle is recovered as a *packet*, and quantum spreading is unavoidable dispersion.

## Honest caveat: plane waves are idealisations

$|\psi_q|^2=|A|^2$ everywhere: $\int_{-\infty}^{\infty}|A|^2dx$
diverges, so a plane wave is **not normalisable** and is not by itself a physical state. It is the limit of ever-wider packets.
Real free states are packets,
$\psi(x,t)=\int (\text{amplitudes})\,e^{i(kx-\omega_k t)}dk$;
the integral transform is beyond our toolkit, but no result here needs it: packets are normalisable superpositions, hence valid states by [[05 State, wavefunction and probability]], and each component evolves by the phase above.

![](figures/figure-08-plane-wave-packet.png)

*Figure 8 — Plane wave, packet, and spreading. A plane wave has one momentum but is spread over all space. A physical wave packet has a spread of momenta and a spread in position, and spreads further as it propagates.*

**Uncertainty preview.** A packet narrow in $x$ needs many $k$'s, hence a spread in $p=\hbar k$. Narrow in $p$ means wide in $x$.
Quantitative version: [[10 Uncertainty principle]].

## Worked numbers

Electron with $E=1\,\mathrm{eV}=1.602\times10^{-19}\,\mathrm{J}$:
$v=\sqrt{2E/m_e}=\sqrt{2(1.602\times10^{-19})/9.11\times10^{-31}} \approx 5.9\times10^{5}\,\mathrm{m/s}$,
$p=m_ev\approx5.4\times10^{-25}\,\mathrm{kg\,m/s}$,
$\lambda=h/p\approx1.2\,\mathrm{nm}$ — atomic scale. That is why electron waves matter inside atoms ([[18 Hydrogen atom and spectra]]) and are negligible for a thrown ball: a $0.1\,\mathrm{kg}$ ball at $10\,\mathrm{m/s}$ has $\lambda\approx7\times10^{-34}\,\mathrm{m}$.

## Check yourself

1. Verify $\hat p\psi_q=p\psi_q$ and $\hat H\psi_q=E\psi_q$.
2. Two packets, same mean $p$, different widths in $x$: which has larger $\Delta p$? The narrower in $x$.

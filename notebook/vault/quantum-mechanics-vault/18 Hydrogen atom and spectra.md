---
title: Hydrogen atom and spectra
tags: [atoms, spectra, hydrogen]
prerequisites: ["[[09 Particle in a box]]", "[[10 Uncertainty principle]]", "[[11 Harmonic oscillator]]"]
next: "[[19 Measurement problem and decoherence]]"
---

# 18. Hydrogen atom and spectra

## The honest boundary

The hydrogen atom is one electron in the potential $V(r)=-ke^2/r$ ($k=1/4\pi\varepsilon_0$) in **three** dimensions. Solving $\hat H\phi=E\phi$ there needs multivariable calculus in spherical coordinates — outside this vault's mathematics ([[00 Home]]). Therefore this note **quotes** the spectrum and explains it, instead of faking a derivation. Everything quoted below is a standard theorem of the Schrödinger equation already trusted in [[07 Dynamics — the Schrödinger equation]] — no new postulate is introduced.

## Quoted result: energy levels

$$E_n=-\frac{13.6\ \mathrm{eV}}{n^2},\qquad n=1,2,3,\dots$$

$E_\infty=0$ is a free electron at rest at infinity; $E_n<0$ are **bound states**. Ground state $E_1=-13.6\,\mathrm{eV}$ (ionisation energy of hydrogen) with characteristic size (Bohr radius) $a_0\approx0.53\,\text{Å}$ — exactly the scale our
[[10 Uncertainty principle]] minimisation estimated. Spherical symmetry gives sub-labels: angular momentum $l=0,1,\dots,n-1$ and $m=-l,\dots,l$ (orbital angular momentum, quoted), times spin $s=\frac12$ from [[13 Spin one-half and Pauli matrices]]. No further degeneracy is needed for spectra here.

## Spectra: photons measure level differences

A transition $n\to n'$ emits/absorbs a photon with

$$h\nu=E_n-E_{n'},\qquad \frac1\lambda=\frac{E_n-E_{n'}}{hc}$$

For $n'=1$ (Lyman), $2$ (Balmer, visible), $3$ (Paschen, infrared) this reproduces the observed sharp lines — Fact 3 of [[04 Why classical mechanics fails]] explained, quantitatively, from one quoted spectrum. Example: Balmer-$\alpha$, $3\to2$:
$\Delta E=13.6(\tfrac14-\tfrac19)=1.89\,\mathrm{eV}$,
$\lambda=hc/\Delta E\approx656\,\mathrm{nm}$, the red H$\alpha$ line. ✓

![](figures/figure-19-hydrogen-spectra.png)

*Figure 19 — Hydrogen levels and spectral lines. Sharp spectral lines are differences of discrete energy levels. Every jump down of one size gives one colour.*

## Why atoms are stable (the picture that survives)

Classically the electron radiates and falls in. That cannot happen because there is **no state below $E_1$** to fall into:
confinement spreads momentum ([[10 Uncertainty principle]]), so squeezing the electron raises kinetic energy faster than attraction lowers potential energy. Stability is the uncertainty principle plus a *lowest* eigenvalue — the same zero-point logic as [[09 Particle in a box]] and [[11 Harmonic oscillator]], now in the quoted 3D spectrum.

## Multi-electron atoms (boundary again)

For helium and beyond the Schrödinger equation has no closed-form spectrum (electron–electron interaction); levels are computed numerically or perturbatively — both outside this vault.
One structural fact is pure state-counting and is quoted:
no two electrons share all four quantum numbers $(n,l,m,m_s)$ (**Pauli exclusion**). This is why electron shells fill $2,8,18,\dots$ and why matter occupies volume. Its proof needs identical-particle symmetrisation (Vitanov §7-3) — excluded by design, stated here so the boundary is visible, not hidden.

## Check yourself

1. Compute the Lyman-$\alpha$ wavelength ($2\to1$).
   ($\Delta E=10.2\,\mathrm{eV}$, $\lambda\approx122\,\mathrm{nm}$, UV.)
2. Why must $E_n\to0^-$ as $n\to\infty$?
   (Larger orbits = weaker binding; at 0 the electron is free.)
3. Which note's mathematics would a full derivation need?
   (3D separation in spherical coordinates — hence "quoted".)

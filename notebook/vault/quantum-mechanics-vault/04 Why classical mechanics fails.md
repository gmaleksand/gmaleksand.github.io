---
title: Why classical mechanics fails
tags: [foundations, experiment]
prerequisites: ["[[03 Functions, derivatives and integrals refresher]]"]
next: "[[05 State, wavefunction and probability]]"
---

# 4. Why classical mechanics fails

Quantum mechanics is not a decorative rewrite of Newton. Classical mechanics — a particle with a definite position $x(t)$ and momentum $p(t)$ at every instant — makes wrong predictions. Three experiments force the new theory. We only need their *facts*, not full derivations (blackbody radiation and atomic spectra are discussed in [[18 Hydrogen atom and spectra]]).

## Fact 1: light arrives in quanta (photoelectric effect)

Shine light of frequency $\nu$ on a metal. Electrons are ejected **instantly** (no charging-up delay), each with maximum kinetic energy

$$K_{\max} = h\nu - \Phi$$

where $\Phi$ is a material constant (work function) and $h = 6.626\times10^{-34}\,\mathrm{J\,s}$. Below a threshold frequency nothing happens at any intensity; above it, $K_{\max}$ grows linearly with $\nu$ and does not depend on intensity.

A classical wave cannot do this: energy would accumulate gradually and $K_{\max}$ would grow with intensity. The fact $K_{\max}=h\nu-\Phi$ says energy is exchanged in packets $h\nu$ — photons. (Einstein, 1905.)

## Fact 2: single particles interfere with themselves (double slit)

Send electrons through two narrow slits, one at a time, onto a screen. Each electron lands at **one point**. After many electrons, the landing points form stripes — the interference pattern of waves, built up particle by particle. Close one slit: stripes vanish.

No classical particle picture explains this: a classical particle goes through one slit or the other, and the pattern would be the sum $\text{(slit 1 alone)}+\text{(slit 2 alone)}$. Instead the *cannot-determine-which-slit* pattern has extra terms — precisely the interference term $2\,\mathrm{Re}[\psi_1^*\psi_2]$ that appears when amplitudes, not probabilities, are added ([[05 State, wavefunction and probability]]).

![](figures/figure-04-double-slit.png)

*Figure 4 — Double slit, one particle at a time. Each electron lands at a single point, yet the accumulated pattern is a wave interference pattern. Probabilities do not add slit-by-slit; amplitudes do.*

## Fact 3: atoms have discrete spectra and stable sizes

Classical physics predicts an orbiting electron radiates, spirals into the nucleus, and emits all frequencies. Reality: atoms are stable, and emit/absorb only sharp frequencies ($E = h\nu$ between discrete levels). Discrete energy levels will *fall out* of the Schrödinger equation in [[09 Particle in a box]]; they are not put in by hand.

## The moral

We need a theory where:

1. the state is not $(x,p)$ but something whose *squares* give probabilities, and which can *interfere* (Fact 2);
2. energy exchange is quantised in units $h\nu$ (Fact 1);
3. allowed stationary states are discrete (Fact 3).

That theory is built in the next three notes. A fair warning: "wave" and "particle" both fail as pictures. The wavefunction is neither a water wave nor a tiny billiard ball ([[05 State, wavefunction and probability]]).

## Check yourself

1. Light of $\nu$ below threshold $\Phi/h$ hits a metal for an hour. How many electrons are ejected? None — intensity cannot compensate frequency (Fact 1).
2. In Figure 4, why can't the both-slits pattern be explained by "each electron randomly picks a slit but we don't know which"? Because that gives (b)+(c), contradicting the observed stripes.

# Figures folder

Finished figures, one PNG per figure box in the notes (Figures 1–20,
notes 01–19), named after the figure number, e.g.
`figure-09-box-states.png`. Each PNG is embedded in its note with
`![](figures/figure-09-box-states.png)`, with the caption kept as the
italic line under the image.

The matching Python script that regenerates each PNG (matplotlib +
numpy, headless) is in `src/` with the same base name, e.g.
`src/figure-09-box-states.py`. Run it from the vault root:

```
python3 figures/src/figure-09-box-states.py
```

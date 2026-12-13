# Digital Plant · 数字植物园

[Open the garden](https://hangzhouhe.com/digital-plant/) · [Grow a specimen](https://hangzhouhe.com/digital-plant/grow/?id=r0-51&seed=31) · [Gallery](https://hangzhouhe.com/digital-plant/gallery/)

An interactive exploration of generative botany, computational morphogenesis and artificial life by [Hangzhou He](https://hangzhouhe.com/). The exhibits are in Chinese. Simulations run in the browser using JavaScript and Canvas. These are abstract two-dimensional organisms with model units of time and light.

| Path | Experiment |
| --- | --- |
| [playground](playground/) | Five approaches to local growth rules |
| [morphospace](morphospace/) | A ten-parameter grammar, 288 specimens and parameter maps |
| [history](history/) | How much of a growth history can one observation reveal? |
| [evolution](evolution/) | Mutation, selection, dispersal and a four-island world |
| [grow](grow/) | A thousand equally lit forms, an editable growth room and breeding |
| [inverse](inverse/) | Reconstructing candidate programs from silhouettes and interventions |

## Run locally

Serve the repository root on localhost, for example with `python -m http.server 8000 --bind 127.0.0.1`, then open [the local site](http://localhost:8000/). No build step, external libraries or application server are required. Use a recent browser with Canvas and DecompressionStream support.

The landing page uses the 04.5 engine in [assets](assets/). Each experiment ships with its own version of the simulation and embedded example data. Full-resolution images and videos load on demand. This repository contains the public interactive edition.

## Sharing

In the growth room, click **分享这株**. A catalogue link records the accession and development settings. Edited plants include a copy of the growth program in the URL fragment. Anyone with the link can inspect the program. Personal collections live in the current browser. Export your collection before moving between devices.

## Publishing

GitHub Pages serves the repository root. Relative links support deployment below a project path. The site inherits the account's custom domain.

<p align="center">
  <a href="https://scholarhaozheng.github.io/DISCERN/">
    <img src="docs/assets/discern-banner.svg" alt="DISCERN — Discrete Choice with Embedded Representation Networks" width="1200">
  </a>
</p>

<p align="center"><strong>Discrete Choice with Embedded Representation Networks</strong><br>
Macro-to-micro calibration of route choice using observed OD flows</p>

<p align="center"><strong>Hao Zheng¹ · Han Zheng²* · George Giannopoulos³</strong><br>
<sub>¹ Tsinghua University &nbsp; ² Beijing Jiaotong University &nbsp; ³ Aristotle University of Thessaloniki (emeritus)</sub></p>

<p align="center">
  <a href="https://scholarhaozheng.github.io/DISCERN/"><img src="https://img.shields.io/badge/Research_homepage-Explore_DISCERN-173C45?style=for-the-badge" alt="Research homepage"></a>
  <a href="docs/discern-poster.pdf"><img src="https://img.shields.io/badge/Research_poster-View_PDF-A86B43?style=for-the-badge" alt="Research poster PDF"></a>
  <a href="PSEUDOCODE_GUIDE.md"><img src="https://img.shields.io/badge/Algorithms-Read_pseudocode-52645A?style=for-the-badge" alt="Read the pseudocode"></a>
</p>

<p align="center"><sub>RESEARCH IN PROGRESS · METHODOLOGY</sub></p>

<p align="center">
  <a href="#overview">Overview</a> &nbsp;·&nbsp;
  <a href="#method">Method</a> &nbsp;·&nbsp;
  <a href="#retained-choice-model">Retained model</a> &nbsp;·&nbsp;
  <a href="#research-design">Research design</a> &nbsp;·&nbsp;
  <a href="#resources">Resources</a> &nbsp;·&nbsp;
  <a href="#citation">Citation</a>
</p>

---

## Overview

**Can observed OD flows help calibrate the parameters of a route-choice model?**

DISCERN studies this question by embedding a discrete choice model (DCM) in a differentiable OD prediction framework. Path attributes become utilities, utilities become choice probabilities, and those probabilities become a structured representation of the transport network. An auxiliary predictor combines this representation with historical OD flows. Its prediction error supplies the learning signal for calibrating the choice model.

The intended outcome is a **standalone DCM with macroscopically effective parameters**: a choice model calibrated through its contribution to explaining observed demand dynamics.

### Three elements of the approach

- **Aggregate observations as a calibration signal.** Historical OD dynamics connect a system-level prediction task to the parameters of an explicit route-choice model.
- **A differentiable bridge from paths to the network.** Choice-driven Section Traversal Probability (CSTP) expresses where travelers may move, then a representation encoder compresses that information for the prediction task.
- **A retained behavioral model.** The calibrated utility specification and its parameters remain available for route-choice inference after the auxiliary prediction network is removed.

## Method

<p align="center">
  <img src="docs/assets/discern-method.svg" alt="DISCERN workflow: path attributes enter a choice model, path probabilities project to CSTP, an encoder and OD predictor produce a macro loss, and its gradient calibrates the choice model" width="1200">
</p>
<p align="center"><sub>The forward pass predicts OD flows. The backward pass updates the choice parameters through the same differentiable chain.</sub></p>

| Stage | Role in DISCERN |
| --- | --- |
| **01 · Choice** | A differentiable utility model assigns probabilities to feasible candidate paths. |
| **02 · Network projection** | Path–section incidence maps these probabilities to CSTP for each OD pair. |
| **03 · Representation** | An autoencoder first learns reconstruction; its encoder then participates in joint calibration. |
| **04 · Prediction** | A GAT–GRU combines the behavioral representation with historical OD flows. |
| **05 · Calibration** | OD prediction loss updates the choice parameters, representation encoder and forecaster. |

For a standard multinomial Logit specification, the behavioral-to-network connection is

$$
\begin{aligned}
V_r &= \sum_k\beta_kX_{rk}, \\
P_{r\mid od} &= \frac{\exp(V_r)}{\sum_{j\in C_{od}}\exp(V_j)}, \\
\mathrm{CSTP}_{od,s} &= \sum_{r\in C_{od}}P_{r\mid od}\cdot\delta_{rs}.
\end{aligned}
$$

Here, $C_{od}$ is the feasible candidate-path set and $\delta_{rs}$ indicates whether path $r$ traverses section $s$. Each CSTP entry is a section-use probability for one OD pair. Weighting these probabilities by OD volumes gives expected section flows.

[Read the method notes](docs/METHOD.md) for the architecture, method diagrams and input definitions. [Follow the pseudocode](PSEUDOCODE_GUIDE.md) for the calibration sequence and model interfaces.

## Retained choice model

Gradients of the OD prediction loss propagate through the auxiliary forecaster and encoder to update the choice parameters.

| Specification | Components retained for route-choice inference |
| --- | --- |
| **Standard MNL** | Shared coefficients, utility equation, attribute definitions and transformations, and choice-set rules |
| **Hybrid TasteNet–MNL** | Shared coefficients plus the TasteNet parameter-generating network, its context inputs and transformations, and the complete utility specification |

The auxiliary CSTP encoder and OD predictor are separate from the retained DCM. For the hybrid specification, TasteNet remains part of the choice model.

## Research design

**Testbed:** Suzhou Metro · **154 stations** · **15-minute intervals**.

The study uses a chronological 2023 data split: **March–April** for training, **May 1–10** for validation and **May 11–20** for testing. The pseudocode uses validation performance to select checkpoints and calibration cycles, followed by one final evaluation on the test partition.

The comparison design examines three trainable initializations—literature-informed, neutral and an alternative hypothesis—alongside fixed literature-informed parameters, random frozen choice parameters and a GAT–GRU without the choice module. These comparisons address the roles of the behavioral representation and its calibration.

**Proposed behavioral evaluation.** The poster extends the design with attribute-response checks and independent route-choice observations for the retained DCM. Independent section counts provide a separate network-level check. These investigations complement the OD prediction metrics with evidence about route-choice behavior.

## Resources

| Start here | What you will find |
| --- | --- |
| [Research homepage](https://scholarhaozheng.github.io/DISCERN/) | A visual introduction to the research question, architecture and materials |
| [Method notes](docs/METHOD.md) | Choice specifications, CSTP equations, data requirements and evaluation design |
| [Pseudocode guide](PSEUDOCODE_GUIDE.md) | A reading route through the three algorithm modules |
| [Choice and CSTP](pseudocode/choice_and_cstp.pseudo) | Utilities, feasible-path probabilities and network projection |
| [Calibration cycle](pseudocode/calibrate.pseudo) | Representation pretraining and joint optimization |
| [Iterative calibration](pseudocode/iterative_calibration.pseudo) | Stability criteria, validation selection and retained-model export |
| [Research poster · PDF](docs/discern-poster.pdf) | The complete methodology poster, including the proposed behavioral evaluation |

<p align="center">
  <a href="docs/discern-poster.pdf"><img src="docs/assets/poster-preview.png" alt="DISCERN research poster: framework, architecture, equations, calibration design and proposed behavioral evaluation" width="960"></a>
</p>
<p align="center"><a href="docs/discern-poster.pdf">Open the full-resolution poster</a></p>

## Citation

Hao Zheng, Han Zheng and George Giannopoulos. *DISCERN: Discrete Choice with Embedded Representation Networks*. Research methodology and pseudocode.

```bibtex
@misc{zheng_discern,
  author = {Zheng, Hao and Zheng, Han and Giannopoulos, George},
  title = {{DISCERN}: Discrete Choice with Embedded Representation Networks},
  howpublished = {Research methodology and pseudocode},
  url = {https://github.com/scholarhaozheng/DISCERN}
}
```

[Citation metadata](CITATION.cff) · **Correspondence:** [Han Zheng](mailto:han_zheng@bjtu.edu.cn).

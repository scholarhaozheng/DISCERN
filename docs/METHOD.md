# DISCERN method

[Repository overview](../README.md) · [Pseudocode guide](../PSEUDOCODE_GUIDE.md) · [Poster](discern-poster.pdf)

## Choice model and auxiliary learner

The choice model is the object of calibration. Its differentiable path probabilities pass through a network projection and representation encoder to an auxiliary OD predictor. The OD prediction loss supplies gradients for both the choice model and the auxiliary learner.

<p align="center"><img src="assets/choice-architecture.png" alt="Choice model, auxiliary spatiotemporal learner, macro loss and retained calibrated choice model" width="700"></p>

The architecture supports a standard multinomial Logit module and a hybrid TasteNet–MNL module. In standard MNL, a coefficient vector is shared across observations and estimated during calibration. In the hybrid formulation, a parameter-generating network models selected taste variation while other utility terms use shared parameters:

$$
V_{in}=\beta_n^{\mathrm{TN}}\cdot x_{in}^{\mathrm{TN}}
+f(x_{in}^{\mathrm{MNL}},z_n^{\mathrm{MNL}};\beta^{\mathrm{MNL}}),
\qquad \beta_n^{\mathrm{TN}}=g(z_n;w).
$$

The attributes and context variables follow the chosen utility specification. Individual characteristics require observations at that level; aggregate OD records supply the macro-calibration targets.

## Choice-driven Section Traversal Probability

For an OD pair and section, CSTP sums the probabilities of candidate paths containing that section. The indicator matrix specifies the physical path–section relationship. Probability normalization operates over the feasible paths of each OD pair.

$$
\mathrm{CSTP}_{od,s}=\sum_{r\in C_{od}}P_{r\mid od}\delta_{rs}.
$$

An entry lies between zero and one for binary incidence. A row may sum to more than one because a trip traverses multiple sections. Given OD volumes $q_{od}$ for a matching interval, the corresponding expected section volume is

$$
\widehat f_s=\sum_{od}q_{od}\cdot\mathrm{CSTP}_{od,s}.
$$

The representation encoder compresses CSTP. It is initialized through an autoencoder reconstruction task and then fine-tuned jointly with the choice module and the OD predictor using the macro-prediction objective. The spatiotemporal learner is a GAT–GRU.

## Data and configuration

| Input | Required structure |
| --- | --- |
| Historical OD flows | Time-indexed matrices with consistent station and OD ordering |
| OD prediction targets | Future intervals aligned with each historical input window |
| Candidate paths | Feasible path sets for each modeled OD pair, with stable identifiers |
| Path attributes | Values, units and transformations for the chosen utility specification |
| Path–section incidence | Binary indicators using the same path and section ordering |
| Station graph | Connectivity used by the spatiotemporal learner |
| Choice context | Observed context variables required by a selected hybrid utility model |

Fit preprocessing on the training partition and apply the resulting transformations to validation and test data. Candidate-path attributes and predictor inputs must be available at the prediction origin. Keep target intervals within their assigned partition.

The chronological data split is:

| Partition | Dates in 2023 | Role in the pseudocode |
| --- | --- | --- |
| Training | March 1–April 30 | Preprocessing, representation pretraining and gradient updates |
| Validation | May 1–10 | Checkpoint selection, stopping and calibration-cycle selection |
| Test | May 11–20 | Final macro-prediction evaluation |

The utility specification, initial coefficients, history and prediction lengths, encoder dimensions, optimizer settings, maximum cycles and stability tolerances are configuration inputs. Their values should accompany a concrete experiment.

## Calibration cycles

Each cycle initializes the choice module from the preceding cycle's selected parameters. Training selects the checkpoint with the best configured validation score. The outer loop checks absolute parameter changes and selected coefficient ratios; comparisons near a zero denominator require the configured guard.

The pseudocode uses validation performance for both checkpoints and cycles. The test partition is used after those choices are fixed. This rule is specified explicitly in the [iterative algorithm](../pseudocode/iterative_calibration.pseudo).

The output contains the selected choice specification and parameters. Standard MNL retains its shared coefficients. Hybrid TasteNet–MNL also retains the learned parameter function and its required context preprocessing. The auxiliary prediction system is used for the final macro evaluation and is separate from the exported choice model.

## Demand-realization motivation

<p align="center"><img src="assets/demand-realization.png" alt="Conceptual relationship between potential demand, route choices, network conditions and realized OD demand" width="760"></p>

Potential demand, travel preferences and network conditions interact in the conceptual demand-realization process. DISCERN studies whether an explicit choice representation can connect that behavioral structure to observed OD dynamics through a prediction objective.

## Proposed behavioral evaluation

The poster presents two extensions for evaluating the retained DCM:

1. **Attribute responses.** Hold the OD pair, choice set and other inputs fixed; vary an attribute included in the utility specification and inspect the resulting probabilities and trade-offs.
2. **Independent behavioral evidence.** Compare retained-model probabilities with held-out route-choice observations. Independently observed section counts support a separate, indirect check after weighting path probabilities by OD volumes.

The macro metrics assess OD prediction. Independent choice evidence addresses how the retained model describes route-choice behavior.

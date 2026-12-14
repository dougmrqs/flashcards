---
title: Machine Learning
description: How models learn: classic algorithms, neural networks and the training concepts behind them.
icon: 🧠
category: AI & Machine Learning
order: 4
---

## Supervised vs unsupervised learning
**Supervised** learning fits a mapping from inputs to known labels, such as spam or not. **Unsupervised** learning finds structure in unlabeled data, such as clusters. **Self-supervised** learning makes its own labels from the data, like predicting the next token, and is how LLMs are pretrained. **Reinforcement learning** learns from rewards for actions instead of from correct answers.

## Parameters vs hyperparameters
**Parameters** are the values training learns from data, such as the weights of a network. **Hyperparameters** are the settings you choose beforehand that control how learning happens: learning rate, batch size, number of layers, regularization strength. Parameters are fit on the training set; hyperparameters are picked by comparing runs on a validation set. "A 7-billion-parameter model" counts learned weights.

## What is a loss function?
A single number that says how wrong the model's predictions are; training is the search for parameters that make it small. **Mean squared error** is the default for regression and punishes large misses heavily. **Cross-entropy** (log loss) is the default for classification: being confidently wrong costs the most. The optimizer follows the loss's gradient, so it has to be differentiable, which is why you train on cross-entropy but report accuracy or F1.

## Gradient descent and SGD
The **gradient** of the loss points in the direction that increases it fastest, so you step the parameters the other way. Computing it over the whole dataset each step is too slow, so **stochastic gradient descent** estimates it from a **mini-batch** of tens to thousands of examples: noisier steps, but far cheaper. One pass over the dataset is an **epoch**. Nearly every neural network is trained this way.

## Learning rate and schedules
The size of each gradient step, and usually the most important hyperparameter. Too high and the loss oscillates or diverges; too low and training crawls or stalls in a poor solution. A **schedule** changes it over time: **warmup** ramps it up over the first steps so early, noisy gradients don't wreck the weights, then **decay** shrinks it so the model can settle. If a loss curve explodes to NaN, lowering the learning rate is the first thing to try.

## Regularization: L1 vs L2
Regularization adds a penalty on the size of the weights to the loss, so the model prefers simpler solutions and overfits less. **L2** (ridge, weight decay) penalizes squared weights: it shrinks all of them smoothly towards zero but rarely to exactly zero. **L1** (lasso) penalizes absolute values and drives many weights to exactly zero, which doubles as feature selection. The strength of the penalty is a hyperparameter: too much and the model underfits.

## Cross-validation
A way to estimate generalization without betting on a single held-out split. In **k-fold** cross-validation you split the data into k parts, train k times, each time holding out a different part for validation, and average the scores. The estimate is more stable, at k times the training cost. Use **stratified** folds for imbalanced classes, **grouped** folds when rows from the same user or document must stay together, and time-ordered splits for time series, or information leaks between folds.

## Feature scaling and normalization
Putting features on comparable ranges. **Standardization** subtracts the mean and divides by the standard deviation; **min-max scaling** maps to [0, 1]. It matters for anything using distances or gradients: k-NN, k-means, SVMs, PCA and neural networks, where a feature in the thousands would otherwise swamp one in fractions. Trees don't care. Fit the scaler on the training set only and reuse it everywhere else.

## Encoding categorical features
**One-hot** encoding makes a 0/1 column per category: safe, but it explodes with high-cardinality features such as user IDs. **Ordinal** encoding assigns integers, implying an order that may not exist: fine for trees, misleading for linear models. **Target encoding** uses the average label per category and leaks unless computed out-of-fold. Neural networks learn an **embedding** per category instead.

## The curse of dimensionality
As the number of features grows, the volume of the space grows exponentially, so a fixed amount of data becomes sparse. Distances lose meaning: in high dimensions the nearest and farthest neighbours are almost equally far away, which hurts k-NN and clustering. Spurious patterns also get easier to find. The remedies: fewer and better features, dimensionality reduction, or regularization.

## Training on imbalanced classes
When one class is rare, such as fraud at 0.1%, a model can minimize its loss by mostly ignoring it. Options: **class weights** that make errors on the rare class cost more, **oversampling** the minority, **undersampling** the majority, or moving the decision threshold afterwards. Resample only the training set, never validation or test. Resampling distorts predicted probabilities, so recalibrate if you need them.

## Linear vs logistic regression
**Linear regression** predicts a number as a weighted sum of features, fit by minimizing squared error. **Logistic regression**, despite the name, is a classifier: it passes that sum through a sigmoid to get a probability and is fit with cross-entropy. Both are fast and interpretable, since each weight says how a feature moves the prediction: the baseline to beat. They only capture relationships linear in the features.

## Decision trees
A model that asks a sequence of yes/no questions about features ("age > 30?") and predicts from the leaf it lands in. Training greedily picks, at each node, the split that makes the resulting groups purest, measured by Gini impurity or entropy for classification and variance for regression. Trees handle mixed feature types, need no scaling and are easy to read. A deep tree memorizes its training data, so single trees are limited by depth or pruning, and in practice they're used in ensembles.

## Bagging vs boosting
Two ways to combine many trees. **Bagging** trains them independently on bootstrap samples and averages them, which reduces variance; a **random forest** also limits each split to a random subset of features so the trees differ. **Boosting** trains trees in sequence, each fitting the errors of the ensemble so far, which reduces bias; **gradient boosting** (XGBoost, LightGBM) is the standard form. Forests are hard to get wrong. Boosting usually wins on tabular data but needs more tuning.

## k-nearest neighbours
A model with no training step: to predict for a new point, find the k closest training examples and take a majority vote, or the average for regression. Small k gives jagged, noisy decisions; large k smooths them out. It depends entirely on the distance metric, so features must be scaled, and it degrades in high dimensions. Prediction is slow because every query searches the dataset, unless you use an approximate nearest-neighbour index. Vector search in RAG is the same idea applied to embeddings.

## k-means clustering
An unsupervised algorithm that partitions data into k groups. Start with k centroids, then alternate two steps until nothing changes: assign each point to its nearest centroid, and move each centroid to the mean of its points. It's fast and simple, but you must choose k (the elbow method or silhouette score help), the result depends on initialization (k-means++ is the standard fix), and it assumes roughly round, similarly sized clusters. Scale the features first, since it relies on Euclidean distance.

## PCA and dimensionality reduction
**Principal component analysis** finds the directions in which the data varies most and projects onto the top few, giving fewer, uncorrelated features that keep most of the variance. It's linear and sensitive to feature scale, so standardize first. For plotting embeddings, **t-SNE** and **UMAP** work better, but distances and cluster sizes in their plots aren't meaningful.

## Generative vs discriminative models
A **discriminative** model learns the boundary between classes: it models P(label | input) directly, as most classifiers do. A **generative** model learns how the data is distributed, P(input) or P(input, label), so it can sample new examples. Naive Bayes is a classic; LLMs and diffusion models are modern ones. Discriminative models usually win at pure classification; generative ones can create data and use unlabeled data.

## What is a neural network?
Layers of simple units, each computing a weighted sum of its inputs and passing it through a non-linear **activation**. Stacking layers lets the network build features on top of features, so with enough units it can approximate almost any function. The weights are learned by gradient descent, with gradients computed by backpropagation. The catch: it needs lots of data and compute, and is hard to inspect.

## Activation functions
The non-linearity applied after each layer's weighted sum. Without one, any stack of layers collapses into a single linear function. **ReLU**, max(0, x), is the default for hidden layers: cheap, and its gradient doesn't shrink for positive inputs. GELU and SiLU are smoother variants used in transformers. **Sigmoid** squashes to (0, 1) and **tanh** to (−1, 1); both saturate, which is why they fell out of favour in hidden layers. **Softmax** turns a vector of scores into probabilities that sum to 1, for a classifier's output layer.

## Backpropagation
The algorithm that computes the gradient of the loss with respect to every weight in a network. A **forward pass** computes the prediction and the loss, storing intermediate values. A **backward pass** then applies the chain rule layer by layer from the output back to the input, reusing those values, so all the gradients cost roughly one more forward pass. Backprop only computes gradients; an optimizer such as SGD or Adam uses them to update the weights. Frameworks do it for you with automatic differentiation.

## Vanishing and exploding gradients
In a deep network the gradient reaching early layers is a product of per-layer factors. Mostly below 1 and it shrinks towards zero, so early layers stop learning (**vanishing**); above 1 and it blows up (**exploding**). Sigmoid activations and long RNN sequences are classic causes. Modern fixes: ReLU, careful initialization, normalization, **residual connections** that give gradients a shortcut, and gradient clipping.

## Optimizers: momentum and Adam
SGD uses one step size for every weight and zigzags in narrow valleys. **Momentum** keeps a running average of past gradients, so steps build speed in consistent directions. **Adam** adds a per-parameter step size, scaled by a running average of squared gradients, so weights with small gradients still move. It needs little tuning and is the default for transformers, as **AdamW**, which decouples weight decay.

## Dropout and early stopping
**Dropout** randomly zeroes a fraction of activations on each training step, so the network can't rely on any single unit. It's switched off at inference, and forgetting eval mode is a classic bug. **Early stopping** watches the validation loss and stops, or keeps the best checkpoint, once it stops improving while training loss keeps falling: the point where the model starts to memorize.

## Batch norm vs layer norm
Normalization layers rescale activations to a stable mean and variance, which speeds up and stabilizes training. **Batch norm** computes statistics across the examples in a mini-batch, so it behaves differently at inference, where it uses running averages, and breaks down with small batches. **Layer norm** computes them across the features of one example, independent of batch size, as transformers do.

## CNNs vs RNNs
A **convolutional network** slides small learned filters across an image, sharing the same weights at every position, so it detects a pattern wherever it appears with far fewer parameters than a dense network. A **recurrent network** reads a sequence one step at a time, carrying a hidden state; LSTMs and GRUs add gates to remember for longer. RNNs can't be parallelized across time steps and lose distant context, which is why transformers replaced them for text.

## Attention and the Transformer
**Attention** lets each position in a sequence take a weighted mix of every other position's representation, with weights computed from content, so a word can pull in context from anywhere. A **Transformer** stacks **self-attention** and feed-forward layers, plus positional information because attention alone ignores order. All positions are processed in parallel, but cost grows quadratically with sequence length.

## Pretraining, transfer learning and fine-tuning
**Pretraining** trains a model on a huge generic dataset, usually self-supervised, to learn broadly useful representations. **Transfer learning** reuses that model for another task instead of starting from random weights. **Fine-tuning** continues training on your smaller, task-specific data, updating all the weights or only some, at a fraction of the cost. Too high a learning rate overwrites what it knew (**catastrophic forgetting**).

## Hyperparameter tuning
Searching for the settings that give the best validation score. **Grid search** tries every combination and scales terribly. **Random search** samples combinations and is usually better for the same budget, because only a few hyperparameters matter and it tries more distinct values of each. **Bayesian optimization** (Optuna, for example) uses past trials to choose the next one. Tune on a validation set or with cross-validation, never on the test set, and search learning rate and regularization strength on a log scale.

## Start with a baseline
Before building anything sophisticated, measure something trivial: predicting the majority class or the mean, a hand-written rule, or logistic regression on a few obvious features. A baseline tells you whether the problem is learnable, what the fancy model actually adds and whether the pipeline works end to end. If a deep model can't beat it, the cause is usually the data, the labels or a bug, not the architecture. Many production problems, especially tabular ones, are solved well enough by a baseline or gradient boosting.

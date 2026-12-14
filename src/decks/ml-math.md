---
title: Math for ML
description: The linear algebra, calculus and probability under machine learning, with the formulas written out.
icon: 📐
category: AI & Machine Learning
order: 5
---

## Dot product and cosine similarity
The dot product $a \cdot b = \sum_i a_i b_i$ measures how much two vectors point the same way, scaled by their lengths. Dividing the lengths out leaves **cosine similarity**:

$$
\cos\theta = \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
$$

Here $\lVert a \rVert = \sqrt{a \cdot a}$ is the Euclidean norm. Cosine similarity runs from −1 to 1 and ignores magnitude. For unit-length vectors the two are the same number, which is why embeddings are usually normalized.

## Rank and null space
An $m \times n$ matrix $A$ is a linear map from $\mathbb{R}^n$ to $\mathbb{R}^m$, which is why a layer is written $h = Wx + b$. Its **rank** is the dimension of the outputs it can reach. Its **null space** is the set of inputs it sends to zero. They trade off:

$$
\operatorname{rank}(A) + \dim \operatorname{null}(A) = n
$$

A rank-deficient matrix loses information and, if square, has no inverse. Low rank is also a resource: LoRA updates a weight matrix with the product of two thin ones.

## Eigenvalues and eigenvectors
An eigenvector of a square matrix $A$ is a non-zero vector whose direction $A$ leaves alone:

$$
A v = \lambda v
$$

The eigenvalue $\lambda$ is how much $v$ is stretched or flipped. A symmetric matrix has real eigenvalues and orthogonal eigenvectors, so it factors as $A = Q \Lambda Q^\top$: rotate, scale, rotate back. In ML: principal components and the curvature of a loss.

## SVD and low-rank approximation
Every real matrix, of any shape, factors as

$$
A = U \Sigma V^\top
$$

where $U$ and $V$ have orthonormal columns and $\Sigma$ is diagonal, holding the singular values in decreasing order. That is: rotate, scale, rotate. The number of non-zero singular values is the rank. Keeping only the top $k$ gives the closest matrix of rank $k$ to $A$, which is the basis of PCA and low-rank compression.

## Covariance and positive semi-definiteness
For centred data $X$ with $n$ rows, the covariance matrix is

$$
\Sigma = \tfrac{1}{n-1} X^\top X
$$

Entry $\Sigma_{ij}$ is the covariance of features $i$ and $j$, with the variances on the diagonal. It is symmetric and **positive semi-definite**: $v^\top \Sigma v \ge 0$ for every $v$, because that quantity is the variance of the data projected onto $v$. Equivalently, no eigenvalue is negative.

## Gradient, Jacobian and Hessian
For a scalar function of $n$ inputs, the **gradient** $\nabla f$ is the vector of partial derivatives: the direction of steepest increase. For a function with $m$ outputs, the **Jacobian** is the $m \times n$ matrix

$$
J_{ij} = \frac{\partial f_i}{\partial x_j}
$$

The **Hessian** holds a scalar function's second derivatives, its curvature. With $n^2$ entries it is too big to form for a large model.

## Backpropagation as the chain rule
A network is a composition of layers, so the chain rule makes its derivative a product. Backprop applies it from the output backwards. With $\delta_k = \partial L / \partial h_k$ and $J_k$ the Jacobian of layer $k$:

$$
\delta_{k-1} = J_k^\top \, \delta_k
$$

For a linear layer this gives $\partial L / \partial W_k = \delta_k h_{k-1}^\top$. Each step is a matrix–vector product, so all the gradients cost about one extra forward pass.

## Gradient descent and step size
$$
\theta_{t+1} = \theta_t - \eta \, \nabla L(\theta_t)
$$

Each step moves against the gradient by the learning rate $\eta$. To first order, $L(\theta + \Delta) \approx L(\theta) + \nabla L^\top \Delta$, which falls fastest when $\Delta$ points along $-\nabla L$. That only holds nearby, so $\eta$ must be small relative to the curvature. If $\beta$ is the largest curvature, any $\eta \le 1/\beta$ lowers the loss at every step, while on a quadratic $\eta > 2/\beta$ diverges.

## Convexity
A function is **convex** if the chord between any two points on its graph never dips below the graph. For all $t \in [0, 1]$:

$$
f(t x + (1-t) y) \le t f(x) + (1-t) f(y)
$$

Equivalently, its Hessian is positive semi-definite everywhere. The payoff: every local minimum is a global one, so gradient descent can't get stuck in a bad one. Linear regression, logistic regression and SVMs have convex losses. Neural networks don't, so training them has no such guarantee.

## SGD as a noisy gradient estimate
SGD replaces the gradient over all the data with the average over a random mini-batch $B$:

$$
g = \frac{1}{|B|} \sum_{i \in B} \nabla \ell_i(\theta)
$$

Sampling uniformly makes it **unbiased**: $\mathbb{E}[g] = \nabla L(\theta)$. Its variance shrinks as $1/|B|$, so the noise only falls as $1/\sqrt{|B|}$. A batch 4 times larger costs 4 times the compute for half the noise.

## Momentum and Adam updates
**Momentum** steps along $u_t = \beta u_{t-1} + g_t$, a decaying sum of gradients. **Adam** tracks averages of the gradient and of its square:

$$
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1-\beta_1)\, g_t \\
v_t &= \beta_2 v_{t-1} + (1-\beta_2)\, g_t^2 \\
\theta_{t+1} &= \theta_t - \eta \, \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}
\end{aligned}
$$

The hats are bias corrections for the zero start. Dividing by $\sqrt{\hat v_t}$ gives every parameter a step of about $\eta$.

## Lagrange multipliers
To minimize $f(x)$ subject to $g(x) = 0$, fold the constraint into the objective with a multiplier $\lambda$:

$$
\mathcal{L}(x, \lambda) = f(x) + \lambda \, g(x)
$$

At a constrained optimum $\nabla f = -\lambda \nabla g$. The gradients are parallel, so $f$ can't improve without leaving the constraint. For an inequality $g(x) \le 0$ the KKT conditions add $\lambda \ge 0$ and $\lambda \, g(x) = 0$: a multiplier is non-zero only when its constraint is active. In an SVM those active constraints are the support vectors.

## Maximum likelihood estimation
Choose the parameters that make the observed data most probable. For independent examples the likelihood is a product, so take logs:

$$
\hat\theta = \arg\max_\theta \sum_i \log p(y_i \mid x_i; \theta)
$$

Minimizing the negative log-likelihood is the same thing, and most losses are exactly that: MSE assumes Gaussian noise, cross-entropy a categorical distribution. Training an LLM is MLE on the next token.

## Least squares from Gaussian noise
Assume $y = w^\top x + \varepsilon$ with Gaussian noise $\varepsilon \sim \mathcal{N}(0, \sigma^2)$. Each label's log-likelihood is

$$
\log p(y \mid x; w) = -\frac{(y - w^\top x)^2}{2\sigma^2} + \text{const}
$$

so maximizing it minimizes squared error: **MSE is MLE under Gaussian noise**. A Gaussian makes large errors very unlikely, so outliers get a huge say. Laplace noise gives the more robust absolute error.

## MAP estimation
MLE maximizes $p(D \mid \theta)$. **Maximum a posteriori** estimation maximizes the posterior, proportional to likelihood times prior:

$$
\hat\theta = \arg\max_\theta \, \big[ \log p(D \mid \theta) + \log p(\theta) \big]
$$

A zero-mean Gaussian prior adds a multiple of $-\lVert w \rVert_2^2$, an **L2 penalty**. A Laplace prior gives $-\lVert w \rVert_1$, an **L1 penalty**. So ridge and lasso are MAP estimates: the penalty strength is how firmly you believe the weights are small.

## Bias–variance decomposition
Fit a model $\hat f$ on a random training set of data $y = f(x) + \varepsilon$. Its expected squared error splits in three:

$$
\mathbb{E}\big[(y - \hat f)^2\big] = \big(\mathbb{E}[\hat f] - f\big)^2 + \operatorname{Var}(\hat f) + \sigma^2
$$

Squared **bias** is the error of the average model: underfitting. **Variance** is how much the model changes with the training sample: overfitting. The noise variance $\sigma^2$ is irreducible.

## Entropy
Entropy is the average surprise of a distribution, where an outcome with probability $p$ has surprise $-\log p$:

$$
H(p) = -\sum_x p(x) \log p(x)
$$

In base 2 the unit is bits: the shortest average code length per outcome that lossless compression can reach. A fair coin has 1 bit; one that lands heads 99% of the time has about 0.08. Entropy is highest for a uniform distribution and zero when the outcome is certain.

## Cross-entropy and KL
**Cross-entropy** is the average surprise when outcomes come from $p$ but you predict with $q$:

$$
H(p, q) = -\sum_x p(x) \log q(x)
$$

The excess over $H(p)$ is the **KL divergence**: never negative, zero only when $p = q$, and not symmetric. $H(p)$ is fixed by the data, so minimizing cross-entropy minimizes KL. With one-hot labels it is minus the log-probability of the true class.

## The multivariate Gaussian
$$
\mathcal{N}(x \mid \mu, \Sigma) = \frac{\exp\!\big(-\tfrac12 (x-\mu)^\top \Sigma^{-1} (x-\mu)\big)}{\sqrt{(2\pi)^d \, |\Sigma|}}
$$

A distribution over vectors in $d$ dimensions with mean $\mu$ and covariance $\Sigma$. The quadratic form in the exponent is the squared **Mahalanobis distance**: distance from the mean in standard deviations along the axes of $\Sigma$, so the contours are ellipsoids. Marginals, conditionals and linear maps of a Gaussian are again Gaussian.

## The normal equation and ridge
Least squares minimizes $\lVert Xw - y \rVert^2$. Setting the gradient to zero gives the **normal equation** $X^\top X w = X^\top y$, so

$$
\hat w = (X^\top X)^{-1} X^\top y
$$

The inverse doesn't exist with perfectly correlated features or more features than rows. **Ridge** adds $\lambda \lVert w \rVert^2$ to the loss, which puts $X^\top X + \lambda I$ in place of $X^\top X$ and is invertible for any $\lambda > 0$.

## Logistic regression and log-odds
The model says the **log-odds** of the positive class are linear in the features:

$$
\log \frac{p}{1-p} = w^\top x
$$

Solving for $p$ gives the sigmoid, $p = 1 / (1 + e^{-w^\top x})$. Each weight is the change in log-odds per unit of its feature. The maximum-likelihood loss is cross-entropy, with gradient $(p - y) x$ per example: the prediction error times the input.

## Softmax cross-entropy gradient
With logits $z$, softmax gives $p_i = e^{z_i} / \sum_j e^{z_j}$ and the loss for one-hot $y$ is $L = -\sum_i y_i \log p_i$. Differentiating:

$$
\frac{\partial L}{\partial z_i} = p_i - y_i
$$

The exponential and the log cancel, leaving the prediction error, so the gradient stays large when the model is confidently wrong. Frameworks fuse both into one op on logits, because a probability rounded to 0 has log −∞.

## SVM margin and hinge loss
A linear SVM seeks the separating hyperplane $f(x) = w^\top x + b = 0$ with the widest **margin**. With labels $y_i = \pm 1$ the margin is $2 / \lVert w \rVert$ wide, so the soft-margin objective is

$$
\min_{w, b} \; \tfrac12 \lVert w \rVert^2 + C \sum_i \max(0,\, 1 - y_i f(x_i))
$$

The sum is the **hinge loss**: zero for points beyond the margin, linear for the rest. Only points on or inside the margin, the support vectors, affect the solution.

## The kernel trick
Many algorithms touch the data only through dot products $x_i^\top x_j$. Replace each with a **kernel** $k(x_i, x_j) = \phi(x_i)^\top \phi(x_j)$ and the algorithm runs in the feature space of $\phi$ without ever computing $\phi$. The RBF kernel

$$
k(x, x') = \exp\!\big(-\gamma \lVert x - x' \rVert^2\big)
$$

corresponds to an infinite-dimensional $\phi$ yet costs one distance computation. The price is an $n \times n$ kernel matrix, which is why kernel methods struggle with large datasets.

## PCA as an eigenproblem
PCA seeks the unit direction $w$ that maximizes the variance of the projected data, $w^\top \Sigma w$, where $\Sigma$ is the covariance matrix. A Lagrange multiplier for $\lVert w \rVert = 1$ turns that into

$$
\Sigma w = \lambda w
$$

So the principal components are the eigenvectors of $\Sigma$, and each eigenvalue is the variance along its component. In practice you take the SVD of the centred data instead, whose right singular vectors are the same components.

## The k-means objective
k-means minimizes the squared distance from each point to its cluster's centroid:

$$
J = \sum_i \lVert x_i - \mu_{c_i} \rVert^2
$$

Lloyd's algorithm is coordinate descent on $J$. With centroids fixed, the best assignment is the nearest one. With assignments fixed, the best centroid is the mean of its points. Neither step can increase $J$, so it always converges, but only to a local minimum: hence restarts and k-means++ seeding.

## EM and the ELBO
With latent $z$, the likelihood $\log p(x) = \log \sum_z p(x, z)$ is hard to maximize. For any distribution $q(z)$, Jensen's inequality gives a lower bound, the **ELBO**:

$$
\log p(x) \ge \mathbb{E}_{q}\big[\log p(x, z)\big] + H(q)
$$

The gap is the KL divergence from $q$ to the posterior $p(z \mid x)$. **EM** alternates: the E-step sets $q$ to the posterior, closing the gap, and the M-step maximizes the bound. If the posterior is intractable, VAEs learn an approximate $q$.

## Gini impurity and information gain
With class proportions $p_k$ in a node, two measures of label impurity:

$$
\begin{aligned}
\text{Gini} &= 1 - \sum\nolimits_k p_k^2 \\
\text{Entropy} &= -\sum\nolimits_k p_k \log_2 p_k
\end{aligned}
$$

Both are zero for a pure node and highest for an even mix. A split's **gain** is the parent's impurity minus the size-weighted average of its children's. With entropy it is called **information gain**.

## Gradient boosting as gradient descent
Boosting grows a model $F(x)$ one tree at a time. Treat the predictions as the parameters: the loss falls fastest along its negative gradient,

$$
r_i = -\frac{\partial L(y_i, F(x_i))}{\partial F(x_i)}
$$

Each round fits a tree $h$ to these **pseudo-residuals** and takes a small step $F \leftarrow F + \nu h$. For squared error $\tfrac12 (y - F)^2$, $r_i$ is the ordinary residual $y_i - F(x_i)$, hence "fit the errors".

## Scaled dot-product attention
$$
\operatorname{Attn}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^\top}{\sqrt{d_k}}\right) V
$$

Each row of $Q$ is a query, scored by dot product against every key in $K$. Softmax turns each row of scores into weights that sum to 1, and the output is that weighted average of the values in $V$. Dividing by $\sqrt{d_k}$ keeps the scores' variance independent of the dimension $d_k$. Without it, large scores push softmax towards one-hot, where gradients vanish.

## Xavier and He initialization
Choose the initial weight variance so signals neither grow nor shrink from layer to layer. A unit summing $n$ independent zero-mean inputs has $\operatorname{Var}(y) = n \operatorname{Var}(w) \operatorname{Var}(x)$, so staying steady needs a weight variance of about $1/n$:

$$
\text{Xavier: } \frac{2}{n_{\text{in}} + n_{\text{out}}} \qquad \text{He: } \frac{2}{n_{\text{in}}}
$$

**Xavier** balances the forward and backward passes. **He** doubles the variance because ReLU zeroes half the activations.

## Vanishing gradients and Jacobians
The gradient reaching layer $k$ of $n$ is a product of layer Jacobians:

$$
\frac{\partial L}{\partial h_k} = J_{k+1}^\top \cdots J_n^\top \, \frac{\partial L}{\partial h_n}
$$

Singular values below 1 make it shrink exponentially with depth; above 1 it explodes. A sigmoid's derivative is at most $1/4$, so each sigmoid layer scales it down. A residual block $h + f(h)$ has Jacobian $I + \partial f / \partial h$: the identity is an unscaled path.

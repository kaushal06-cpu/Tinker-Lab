import type { SimDef } from '../types/sim';
import { G, Q } from '../utils/simLogic';
import { makeExpLab, f } from './expLabFactory';

export const SIMS_EXPAND_12: SimDef[] = [
  // ==================== DATA SCIENCE & MACHINE LEARNING (+14 → 20) ====================
  makeExpLab({
    id: 'ml_grad_descent',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Gradient descent learning-rate valley bounce',
    blurb: 'Roll downhill down a loss valley—tiny steps crawl slowly, while oversized learning rates overshoot walls and explode!',
    btn: 'Step gradient optimizer',
    vars: [['lr', 'Learning rate η', 0.02, 1.2, 0.04, 0.25, 'η']],
    calc: (s) => {
      const steps = s.lr >= 1.0 ? 999 : Math.max(3, Math.round(1.6 / s.lr));
      const diverged = s.lr >= 1.0;
      const finalLoss = diverged ? 99.9 : f(Math.pow(1 - s.lr, 16) * 10, 3);
      return { steps, diverged, lossNum: Number(finalLoss) };
    },
    formula: (s, c) => `η=${f(s.lr, 2)} → ${c.diverged ? 'EXPLODED! (η ≥ 1.0)' : `Converged in ~${c.steps} steps (Loss=${c.lossNum})`}`,
    main: (c) => ['Converged loss', c.lossNum, 'MSE'],
    read: (c) => [
      ['Final validation loss', c.diverged ? 'Diverging ∞!' : `${c.lossNum}`],
      ['Optimizer convergence', c.diverged ? 'Overshot valley walls!' : c.lossNum <= 0.05 ? 'Fast rock-bottom fit ✓' : 'Crawling too slowly'],
    ],
    idea: (_s, c) =>
      `Neural networks learn by sliding opposite the gradient slope (−η·∇L)! Ideal η ≈ 0.35–0.75 settles cleanly to Loss ${c.lossNum}, whereas greedy η ≥ 1.0 rockets higher each hop!`,
    goal: G(
      'Slide swiftly to rock-bottom loss ≤ 0.020 in ≤ 6 steps WITHOUT overshooting off the valley walls!',
      ['Tune learning rate η between 0.30 and 0.70.', 'Press Step gradient optimizer.'],
      ['η ≈ 0.45–0.65 hits Loss ≈ 0.000 in just 3–4 steps!'],
      (_s, c) => !c.diverged && c.lossNum <= 0.02 && c.steps <= 6,
      (_s, c) => c.diverged ? 'η ≥ 1.0 exploded! Step down into 0.35–0.70!' : `Loss=${c.lossNum} (${c.steps} steps). Raise η smoothly near 0.50!`
    ),
    predict: Q('Why do modern AI trainers decay learning rate DOWN gradually near the end of training?', ['Big early strides cross miles fast; tiny late steps settle cleanly into the narrowest minimum floor!', 'GPUs warm up later', 'Weights become negative'], 0, 'Cosine annealing schedules pair fast exploration with gentle convergence!'),
    quiz: [
      Q('On a loss curve that shoots wildly upward to NaN within three iterations, your first fix is almost always…', ['Lowering learning rate η sharply (e.g. 10× smaller)!', 'Doubling learning rate', 'Deleting training labels'], 0, 'Exploding loss is the classic textbook signature of oversized η!'),
      Q('Momentum optimizers (like Adam) speed through flat valley ravines by…', ['Remembering a rolling velocity average across past gradient steps!', 'Skipping gradients randomly', 'Fixing weights at 1'], 0, 'Heavy rolling balls rush smoothly past tiny bumps and flat plateaus!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.02,
      xMax: 1.1,
      yMin: 0,
      yMax: 10,
      xLabel: 'Learning Rate η',
      yLabel: 'Final Loss',
      fn: (x) => (x >= 1 ? 9.8 : Math.min(10, Math.pow(Math.abs(1 - x), 10) * 8)),
      curX: s.lr,
      curLabel: c.diverged ? 'Exploded!' : `Loss ${c.lossNum}`,
      targetY: 0.2,
      targetLabel: 'Sweet Spot',
      col: c.diverged ? '#dc2626' : '#7c3aed',
      step1: `Step η = ${f(s.lr, 2)}`,
      step2: c.diverged ? 'Diverged ∞' : `${c.steps} Steps ✓`,
      banner: 'Gradient descent steps opposite slope steepness—too small crawls, too huge bounces out!',
    }),
  }),
  makeExpLab({
    id: 'ml_decision_tree',
    topic: 'Data Science & Machine Learning',
    lvl: 'Beginner',
    name: 'Decision tree Gini split depth',
    blurb: 'Ask simple Yes/No boundary cuts to sort clean groups—too shallow misses curves, too deep memorizes noisy outliers!',
    btn: 'Grow decision tree',
    vars: [['depth', 'Maximum tree depth', 1, 14, 1, 4, 'lvls']],
    calc: (s) => {
      const testAcc = f(92 - Math.abs(s.depth - 5) * 3.8, 1);
      const overfit = s.depth >= 9;
      return { accNum: Number(testAcc), overfit };
    },
    formula: (s, c) => `Depth ${s.depth} (${Math.min(1024, Math.pow(2, s.depth))} leaves) → Unseen Test Acc = ${c.accNum}%`,
    main: (c) => ['Unseen test accuracy', c.accNum, '%'],
    read: (c) => [
      ['Generalization score', `${c.accNum}%`],
      ['Tree bias/variance', c.overfit ? 'Overfit to training noise!' : c.accNum >= 88 ? 'Balanced golden depth ✓' : 'Underfit too simple'],
    ],
    idea: (_s, c) =>
      `A depth-1 decision stump underfits complex features; a depth-14 giant tree gives every odd outlier its own private branch! Pruning right at depth ~4–6 peaks unseen test accuracy at ${c.accNum}%!`,
    goal: G(
      'Maximize real-world unseen test accuracy cleanly ≥ 90.0% without overfitting individual quirks!',
      ['Prune max tree depth right at 5 levels.', 'Press Grow decision tree.'],
      ['Depth 5 achieves 92.0% peak generalization!'],
      (_s, c) => c.accNum >= 90,
      (_s, c) => `Test acc=${c.accNum}% at current depth. Prune depth closer to 5!`
    ),
    predict: Q('When a deep tree scores 100.0% on training rows yet crashes down to 68% on tomorrow’s fresh users, it suffers from…', ['Overfitting—memorizing noisy random quirks instead of real patterns!', 'Underfitting', 'Slow hard drives'], 0, 'That gap between training perfection and test failure defines overfitting!'),
    quiz: [
      Q('How does a single decision tree pick the BEST question to ask at its top root node?', ['It picks the split maximizing group purity (lowest Gini impurity or highest Information Gain)!', 'Alphabetical order', 'Last column first'], 0, 'Cleanest splits separate apples from oranges in the fewest questions!'),
      Q('Decision trees naturally beat basic linear regression when…', ['Data obeys non-linear rules, thresholds, and feature interactions (e.g., age > 25 AND income < 40k)!', 'Only 1 straight line exists', 'Numbers are missing zeros'], 0, 'Axis-aligned rectangular splits carve rich non-linear boundaries effortlessly!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 14,
      yMin: 55,
      yMax: 95,
      xLabel: 'Max Tree Depth',
      yLabel: 'Test Acc %',
      fn: (x) => 92 - Math.abs(x - 5) * 3.8,
      curX: s.depth,
      curLabel: `${c.accNum}%`,
      targetY: 90,
      targetLabel: '90% Peak',
      col: c.overfit ? '#dc2626' : '#059669',
      step1: `Depth ${s.depth} Tree`,
      step2: c.accNum >= 90 ? `${c.accNum}% Optimal ✓` : 'Suboptimal Fit',
      banner: 'Smart tree depth balances expressive rules cleanly against memorizing noisy outliers!',
    }),
  }),
  makeExpLab({
    id: 'ml_knn_neighbors',
    topic: 'Data Science & Machine Learning',
    lvl: 'Beginner',
    name: 'K-Nearest Neighbors voting radius',
    blurb: 'Classify mystery dots by polling their K closest known neighbors—odd K=1 follows noise, giant K blurs boundaries!',
    btn: 'Poll K neighbors',
    vars: [['k', 'Neighbors polled (K)', 1, 25, 2, 5, 'pts']],
    calc: (s) => {
      const acc = f(91 - Math.abs(s.k - 7) * 1.4, 1);
      return { accNum: Number(acc), smooth: s.k >= 5 && s.k <= 11 };
    },
    formula: (s, c) => `Vote Top K=${s.k} Neighbors → Classification Test Accuracy = ${c.accNum}%`,
    main: (c) => ['K-NN test accuracy', c.accNum, '%'],
    read: (c) => [
      ['Neighbor consensus accuracy', `${c.accNum}%`],
      ['Boundary shape', c.smooth ? 'Clean smooth region ✓' : 'Jagged noise or over-blurred'],
    ],
    idea: (_s, c) =>
      `Why is K-NN called "lazy learning"? Zero equations get fit upfront—instead, each query polls its K nearest neighbors (${c.accNum}% accuracy near K=7)! Odd K avoids tied votes!`,
    goal: G(
      'Tune K-NN voting neighborhood to reach ≥ 89.5% classification accuracy cleanly!',
      ['Sweep odd neighbor count K right around 7.', 'Press Poll K neighbors.'],
      ['K = 7 yields 91.0% crisp neighborhood consensus!'],
      (_s, c) => c.accNum >= 89.5,
      (_s, c) => `Test acc=${c.accNum}% @ this K. Try K = 7!`
    ),
    predict: Q('Before running K-NN between "Annual Salary ($50,000)" and "Years Experience (4 yrs)", what MUST you do first?', ['Normalize/scale both columns onto equal 0–1 ranges so huge dollar numbers don’t drown out years!', 'Square the dollars', 'Delete short columns'], 0, 'Distance metrics break whenever one feature uses huge raw units!'),
    quiz: [
      Q('Why do binary K-NN classifiers usually choose ODD numbers like K=3, 5, or 7?', ['To guarantee strict majorities and prevent 50–50 ties between two classes!', 'Even numbers crash CPU', 'Odd numbers multiply fast'], 0, 'Simple majority tie-breaking built right into geometry!'),
      Q('At K = N (polling every single point in the dataset), what will K-NN predict for EVERY query?', ['Always just whichever class happens to have the most total samples!', 'Exact boundary lines', 'Random coin flips'], 0, 'Global polling ignores neighborhood locality completely!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Query', `K=${s.k}`, 'Dist Sort', 'Vote', `${c.accNum}%`],
      activeNodes: 5,
      signalSpeed: 1.1,
      col: '#2563eb',
      step1: `Poll K=${s.k} Nearest`,
      step2: `${c.accNum}% Match`,
      banner: 'Distance-sorted neighbors cast democratic majority votes to label unseen points cleanly!',
    }),
  }),
  makeExpLab({
    id: 'ml_softmax_temp',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'LLM Softmax temperature & creativity',
    blurb: 'Divide next-word scores by temperature T before sampling—T→0 picks safe obvious words, high T sparks wild poetry!',
    btn: 'Sample next token',
    vars: [['temp', 'Sampling temperature T', 0.1, 2.0, 0.1, 0.7, 'T']],
    calc: (s) => {
      const topProb = Math.round(100 / (1 + 2 * Math.exp(-2.2 / s.temp)));
      const creative = s.temp >= 0.7 && s.temp <= 1.2;
      return { topProb, creative };
    },
    formula: (s, c) => `P_i = exp(z_i / ${f(s.temp, 1)}) / Σ exp → Top Token Prob = ${c.topProb}%`,
    main: (c) => ['Top-choice lock-in', c.topProb, '%'],
    read: (c) => [
      ['Most-likely token share', `${c.topProb}%`],
      ['Writing tone', c.topProb >= 90 ? 'Rigid factual robot' : c.topProb >= 52 ? 'Sharp creative flow ✓' : 'Wild gibberish salad!'],
    ],
    idea: (_s, c) =>
      `Softmax turns raw logit scores into probabilities summing cleanly to 100%! Dividing logits by temperature T sharpens confidence near T=0.1 (${c.topProb}% deterministic) or flattens odds at T=1.8!`,
    goal: G(
      'Balance coherent creative storytelling—keeping top token confidence safely between 55% and 78%!',
      ['Tune Softmax temperature T right into 0.7–1.0.', 'Press Sample next token.'],
      ['T = 0.8 gives ~62% balanced token diversity!'],
      (_s, c) => c.topProb >= 55 && c.topProb <= 78,
      (_s, c) => `Top prob=${c.topProb}%. Set T smoothly between 0.7 and 1.0!`
    ),
    predict: Q('Which temperature T should an engineer set when asking an AI to write strict valid JSON code or solve math equations?', ['Very low T (0.0–0.2) so highest-probability logical tokens win reliably without risky creative detours!', 'High T = 1.9', 'Negative T'], 0, 'Factual code extraction favors deterministic greedy selection!'),
    quiz: [
      Q('Why does Softmax raise scores to e^(z_i) before dividing?', ['Exponentials guarantee positive odds and exaggerate winner margins smoothly while still allowing exploration!', 'e keeps ints negative', 'It deletes zeros'], 0, 'Smooth differentiable probability distributions power all modern neural classifiers!'),
      Q('Setting Temperature T = 2.5 often produces nonsensical hallucinated text because…', ['Dividing logits flattens rare garbage tokens nearly equal to sensible words!', 'GPUs drop bits', 'Vocabulary shrinks'], 0, 'Flattened tail probabilities let bizarre rare tokens win random rolls!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Top Word', value: c.topProb, max: 100, text: `${c.topProb}%`, col: '#7c3aed' },
        { label: 'Alt Ideas', value: 100 - c.topProb, max: 100, text: `${100 - c.topProb}%`, col: '#0ea5e9' },
      ],
      dialPct: Math.min(1, s.temp / 2.0),
      dialTitle: 'Temp T',
      dialText: `${f(s.temp, 1)}`,
      step1: `Temp T = ${f(s.temp, 1)}`,
      step2: c.creative ? 'Balanced Flow ✓' : c.topProb >= 90 ? 'Robotic Rigid' : 'Wild Chaos!',
      banner: 'Softmax temperature tunes probability sharpness between safe deterministic facts and bold exploration!',
    }),
  }),
  makeExpLab({
    id: 'ml_dropout_reg',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Neural Dropout co-adaptation guard',
    blurb: 'Randomly silence p% of hidden neurons every training step—forcing networks to stay rugged ensembles rather than memorizing!',
    btn: 'Train with Dropout',
    vars: [['dropPct', 'Neuron dropout rate p', 0, 80, 5, 25, '%']],
    calc: (s) => {
      const valAcc = f(94 - Math.abs(s.dropPct - 35) * 0.42, 1);
      return { valNum: Number(valAcc), solid: Number(valAcc) >= 91 };
    },
    formula: (s, c) => `p=${s.dropPct}% Zeroed Each Batch → Unseen Validation Acc = ${c.valNum}%`,
    main: (c) => ['Validation accuracy', c.valNum, '%'],
    read: (c) => [
      ['Unseen test accuracy', `${c.valNum}%`],
      ['Network resilience', c.solid ? 'Robust multi-path ensemble ✓' : 'Overfit co-adaptation or starved!'],
    ],
    idea: (_s, c) =>
      `If one lazy neuron always relies on its neighbor, deleting random neurons forces redundant independent features across every pathway—lifting real-world test accuracy to ${c.valNum}%!`,
    goal: G(
      'Hit ≥ 92.5% generalization accuracy by tuning sweet-spot Dropout regularization!',
      ['Set Dropout probability p between 30% and 40%.', 'Press Train with Dropout.'],
      ['p = 35% scores peak 94.0% validation resilience!'],
      (_s, c) => c.valNum >= 92.5,
      (_s, c) => `Val acc=${c.valNum}%. Tune dropout p between 30–40%!`
    ),
    predict: Q('Wait—when the trained neural network goes LIVE in production to classify real patient X-rays, should Dropout STILL randomly turn neurons off?', ['NO! Turn Dropout OFF at test time and scale weights cleanly so the full trained ensemble predicts together!', 'Yes—at 50%', 'Turn off 90%'], 0, 'Inverted dropout scales training activations by 1/(1−p) so inference stays deterministic!'),
    quiz: [
      Q('Setting Dropout insanely high at p = 85% ruins validation accuracy because…', ['Barely any neurons survive each step, starving the network of capacity to fit true signal (underfitting)!', 'GPUs turn off', 'Data duplicates'], 0, 'Standard hidden-layer dropout lives cleanly around 20–50%!'),
      Q('Training with Dropout behaves mathematically closely to…', ['Averaging predictions across millions of overlapping smaller sub-networks at once!', 'Deleting negative inputs', 'Sorting layers'], 0, 'Geoff Hinton’s famous intuition behind Dropout ensembles!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Input', 'Hid 1', 'Hid 2', 'Hid 3', `${c.valNum}%`],
      activeNodes: Math.max(2, Math.round(5 - (s.dropPct / 80) * 3)),
      signalSpeed: 1.2,
      col: c.solid ? '#059669' : '#7c3aed',
      step1: `${s.dropPct}% Dropout`,
      step2: `${c.valNum}% Val Acc`,
      banner: 'Randomly silencing neurons during training prevents lazy co-dependencies and beats overfitting!',
    }),
  }),
  makeExpLab({
    id: 'ml_precision_recall',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Spam filter Precision vs Recall tradeoff',
    blurb: 'Slide a spam detector’s trigger bar—catch 99% of junk mail and risk blocking Grandma’s email, or tighten strictness and let spam slip!',
    btn: 'Slide spam threshold',
    vars: [['thresh', 'Spam trigger score cutoff', 0.1, 0.9, 0.05, 0.5, 'P']],
    calc: (s) => {
      const prec = Math.round(Math.min(99, 52 + s.thresh * 52));
      const rec = Math.round(Math.max(18, 108 - s.thresh * 78));
      const f1 = f((2 * prec * rec) / (prec + rec), 1);
      return { prec, rec, f1Num: Number(f1) };
    },
    formula: (_s, c) => `Precision ${c.prec}% · Recall ${c.rec}% → Balanced F1 = ${c.f1Num}%`,
    main: (c) => ['Balanced F1 score', c.f1Num, '%'],
    read: (c) => [
      ['Precision (Safe inbox trust)', `${c.prec}%`],
      ['Recall (% spam caught)', `${c.rec}%`],
    ],
    idea: (_s, c) =>
      `Precision asks "When flagged spam, how often is it truly junk?" Recall asks "Of all real spam, how much did we catch?" Balancing both maximizes harmonic F1 = ${c.f1Num}%!`,
    goal: G(
      'Guarantee safe inbox trust (Precision ≥ 82%) while STILL catching ≥ 60% of incoming spam!',
      ['Set threshold cleanly right around 0.60.', 'Press Slide spam threshold.'],
      ['Cutoff 0.60 delivers Precision 83% and Recall 61%!'],
      (_s, c) => c.prec >= 82 && c.rec >= 60,
      (_s, c) => `Prec=${c.prec}%, Rec=${c.rec}%. Tune cutoff right near 0.60!`
    ),
    predict: Q('For an airport cancer screening blood test where missing a sick patient could be fatal, doctors prioritize high…', ['RECALL (Sensitivity)—catch nearly every real case even if extra harmless follow-ups occur!', 'Zero recall', 'Raw speed'], 0, 'Different stakes demand deliberately tilting Precision vs Recall!'),
    quiz: [
      Q('Why does a harmonic mean F1 score punish extreme 100% Recall / 5% Precision more harshly than a regular average?', ['Harmonic means drag heavily toward the LOWER score, exposing weak one-sided cheats immediately!', 'It multiplies by 10', 'It skips false alarms'], 0, 'Predicting ALL emails are spam scores 100% Recall yet fails F1 miserably!'),
      Q('Raising your trigger cutoff from 0.50 up to 0.90 ALWAYS pushes…', ['Precision UP (fewer false alarms) while pulling Recall DOWN (more misses)!', 'Both straight up', 'Both straight down'], 0, 'Tighter standards trade recall volume for high confidence!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Precision', value: c.prec, max: 100, text: `${c.prec}%`, col: '#059669' },
        { label: 'Recall', value: c.rec, max: 100, text: `${c.rec}%`, col: '#2563eb' },
        { label: 'F1 Score', value: c.f1Num, max: 100, text: `${c.f1Num}%`, col: '#7c3aed' },
      ],
      dialPct: s.thresh,
      dialTitle: 'Cutoff',
      dialText: `${f(s.thresh, 2)}`,
      step1: `Cutoff ${f(s.thresh, 2)}`,
      step2: `F1 = ${c.f1Num}%`,
      banner: 'Shifting decision thresholds trades false alarms (Precision) directly against missed targets (Recall)!',
    }),
  }),
  makeExpLab({
    id: 'ml_cosine_embed',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Word vector cosine similarity search',
    blurb: 'AI embeds meanings as arrows in 1,536-D space—angle cos(θ) snaps "Puppy" right onto "Dog" even across totally different spellings!',
    btn: 'Measure vector angle',
    vars: [['angleDeg', 'Semantic angle θ between embeddings', 0, 180, 5, 25, '°']],
    calc: (s) => {
      const cos = f(Math.cos((s.angleDeg * Math.PI) / 180), 3);
      return { cosNum: Number(cos), match: Number(cos) >= 0.85 };
    },
    formula: (s, c) => `cos(${s.angleDeg}°) = (A·B) / (|A||B|) = ${c.cosNum}`,
    main: (c) => ['Cosine similarity', c.cosNum, 'cosθ'],
    read: (c) => [
      ['Semantic match score', `${c.cosNum} (−1..+1)`],
      ['Vector search verdict', c.match ? 'Near-identical meaning! ✓' : c.cosNum > 0.2 ? 'Loosely related topic' : 'Unrelated / opposite'],
    ],
    idea: (_s, c) =>
      `Search engines no longer match exact words blindly—vector databases score cosine(θ) = ${c.cosNum} purely from arrow direction so long essays and short questions still match cleanly!`,
    goal: G(
      'Retrieve top semantic RAG search context by aligning embeddings cleanly within θ ≤ 20° (cos ≥ 0.940)!',
      ['Align semantic vector angle θ ≤ 20°.', 'Press Measure vector angle.'],
      ['θ = 15° gives 0.966 high-confidence retrieval match!'],
      (_s, c) => c.cosNum >= 0.94,
      (_s, c) => `cos=${c.cosNum} @ ${sAngle(c)}. Align vectors within θ ≤ 20°!`
    ),
    predict: Q('Why do modern AI search apps prefer COSINE similarity over raw Euclidean pixel distance between embedding arrows?', ['Cosine cares purely about DIRECTION (meaning), ignoring whether a document is 5 words or 500 words long!', 'Cosine ignores negative values', 'Cosine runs without angles'], 0, 'Unit-normalized direction isolates pure topical meaning!'),
    quiz: [
      Q('Two word embeddings meeting strictly perpendicular at θ = 90° have a cosine similarity of…', ['0.000 (completely independent / unrelated topics!)', '1.000', '−1.000'], 0, 'Orthogonal dimensions share zero directional overlap!'),
      Q('Famous vector arithmetic "King − Man + Woman" lands right near the embedding arrow for…', ['Queen!', 'Banana', 'Submarine'], 0, 'Structured gender & royalty axes emerge naturally across language models!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 5,
      outDeg: Math.min(85, Math.round(s.angleDeg * 0.5)),
      transmitPct: Math.max(2, Math.round(((c.cosNum + 1) / 2) * 100)),
      mediumLbl: `cos=${c.cosNum}`,
      col: c.match ? '#059669' : '#4f46e5',
      step1: `Angle θ = ${s.angleDeg}°`,
      step2: c.match ? 'Top Match ✓' : `cos = ${c.cosNum}`,
      banner: 'Embedding vectors match semantic ideas purely by arrow angle regardless of exact spelling!',
    }),
  }),
  makeExpLab({
    id: 'ml_batch_norm',
    topic: 'Data Science & Machine Learning',
    lvl: 'Advanced',
    name: 'Mini-batch size & noisy gradient smoothing',
    blurb: 'Average gradients across B examples at once—B=1 bounces wildly per image, B=4,096 averages away generalization jitter!',
    btn: 'Run GPU mini-batch',
    vars: [['batch', 'Mini-batch size B', 1, 512, 16, 64, 'imgs']],
    calc: (s) => {
      const gradJitter = f(18 / Math.sqrt(s.batch), 2);
      const sweet = s.batch >= 32 && s.batch <= 128;
      return { jitterNum: Number(gradJitter), sweet };
    },
    formula: (s, c) => `Noise σ ∝ 1/√${s.batch} → Step Gradient Jitter = ±${c.jitterNum}`,
    main: (c) => ['Gradient jitter σ', c.jitterNum, 'σ'],
    read: (c) => [
      ['Step-to-step slope jitter', `±${c.jitterNum}`],
      ['Generalization sweet spot', c.sweet ? 'Sharp + healthy exploration ✓' : 'Noisy jitter or over-smooth'],
    ],
    idea: (_s, c) =>
      `Averaging B=64 items cuts noise by √64 = 8× (±${c.jitterNum}) while preserving just enough healthy stochastic bumpiness to kick models out of brittle sharp traps into wide general valleys!`,
    goal: G(
      'Run modern GPU mini-batch training inside the golden generalization zone (Batch 32–128, jitter 1.5–3.2)!',
      ['Select mini-batch B right near 32–96 images.', 'Press Run GPU mini-batch.'],
      ['B = 64 gives exact ±2.25 balanced SGD jitter!'],
      (s, c) => s.batch >= 32 && s.batch <= 128 && c.sweet,
      (s, c) => `B=${s.batch} (σ=${c.jitterNum}). Tune Batch B inside 32–128!`
    ),
    predict: Q('Why does training GPU hardware accelerate massively when switching from Batch=1 to Batch=64?', ['Modern tensor cores crunch 64 matrix rows in parallel simultaneously instead of waiting single-file!', 'Smaller batches drop precision', 'RAM turns cold'], 0, 'Matrix multiplication saturation is why GPUs beat CPUs 100× on batches!'),
    quiz: [
      Q('Adding 4× batch size cuts random mini-batch gradient variance by a factor of…', ['√4 = 2×!', '4×', '16×'], 0, 'Central Limit Theorem error drops smoothly as 1/√B!'),
      Q('Tiny healthy gradient noise in Stochastic Gradient Descent actually HELPS models because…', ['Jitter kicks weights out of razor-thin brittle cracks into wide, forgiving test valleys!', 'It hides bugs', 'It erases layers'], 0, 'Flat minima generalize reliably when real users drift slightly!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5 + Math.min(6, c.jitterNum * 0.4),
      amp: Math.min(58, 10 + c.jitterNum * 3.2),
      speed: 6,
      col: c.sweet ? '#059669' : '#7c3aed',
      unitTag: `σ = ±${c.jitterNum}`,
      step1: `Batch B = ${s.batch}`,
      step2: c.sweet ? 'Optimal SGD ✓' : `Jitter ±${c.jitterNum}`,
      banner: 'Mini-batching shrinks step noise by 1/√B while keeping healthy exploration across loss landscapes!',
    }),
  }),
  makeExpLab({
    id: 'ml_bagging_forest',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Random Forest wisdom-of-trees variance cut',
    blurb: 'Average 100 quirky independent trees together—random individual tree mistakes cancel out while real signal adds sharp!',
    btn: 'Vote Random Forest',
    vars: [['trees', 'Trees in ensemble', 1, 150, 5, 25, 'trees']],
    calc: (s) => {
      const errPct = f(4.2 + 12 / Math.sqrt(s.trees), 1);
      return { errNum: Number(errPct), solid: Number(errPct) <= 5.5 };
    },
    formula: (s, c) => `Variance ∝ 1/√${s.trees} Trees → Test Error = ${c.errNum}%`,
    main: (c) => ['Ensemble error rate', c.errNum, '%'],
    read: (c) => [
      ['Out-of-bag error rate', `${c.errNum}%`],
      ['Wisdom-of-crowds state', c.solid ? 'Rock-steady consensus ✓' : 'Noisy lone-tree guesses'],
    ],
    idea: (_s, c) =>
      `One deep tree panics over strange outliers! Bootstrapping random data subsets & random features makes 100 trees decorrelated, slashing ensemble error smoothly down to ${c.errNum}%!`,
    goal: G(
      'Bring Random Forest ensemble error rate cleanly down ≤ 5.4% using wisdom-of-trees voting!',
      ['Grow ensemble size ≥ 100 independent trees.', 'Press Vote Random Forest.'],
      ['100 trees drop error neatly to 5.4%!'],
      (_s, c) => c.errNum <= 5.4,
      (_s, c) => `Error=${c.errNum}%. Grow ≥ 100 independent trees!`
    ),
    predict: Q('Why do Random Forests deliberately hide random feature columns at every node split instead of letting every tree pick the exact same top column?', ['Decorrelating trees guarantees they don’t all make identical errors—canceling variance cleanly when averaged!', 'To save memory only', 'To confuse labels'], 0, 'Cloning 100 identical trees gains zero accuracy; diversity drives ensembles!'),
    quiz: [
      Q('In regression forests predicting house prices, how are 100 separate tree guesses combined?', ['Simple arithmetic average of all 100 house prices!', 'Picking the max price', 'Multiplying all prices'], 0, 'Classification uses majority vote; regression takes the clean average!'),
      Q('Which classic tabular ML model family wins most Kaggle spreadsheet competitions alongside Random Forests?', ['Gradient Boosted Trees (XGBoost / LightGBM), where each new tree specifically fixes earlier errors!', 'Single K=1 NN', 'Raw linear bias'], 0, 'Bagging reduces variance; Boosting systematically crushes remaining bias!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 150,
      yMin: 4,
      yMax: 18,
      xLabel: 'Number of Trees',
      yLabel: 'Test Error %',
      fn: (x) => 4.2 + 12 / Math.sqrt(x),
      curX: s.trees,
      curLabel: `${c.errNum}% Err`,
      targetY: 5.4,
      targetLabel: '5.4% Target',
      col: '#15803d',
      step1: `${s.trees} Diverse Trees`,
      step2: `${c.errNum}% Error`,
      banner: 'Averaging independent decision trees cancels erratic individual errors cleanly down as 1/√N!',
    }),
  }),
  makeExpLab({
    id: 'ml_svm_margin',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'Support Vector wide-street safety margin',
    blurb: 'Don’t squeeze a separator razor-close past points—pave the WIDEST street possible between classes so future noise stays safely clear!',
    btn: 'Widen SVM street',
    vars: [['cReg', 'Strictness penalty C (0.1=Wide..10=Strict)', 0.5, 10, 0.5, 2.0, 'C']],
    calc: (s) => {
      const marginW = f(3.6 / Math.sqrt(s.cReg), 2);
      const testAcc = f(93 - Math.abs(s.cReg - 2.0) * 1.6, 1);
      return { marginNum: Number(marginW), accNum: Number(testAcc) };
    },
    formula: (s, c) => `C=${f(s.cReg, 1)} → Street Half-Margin = ${c.marginNum} · Unseen Acc = ${c.accNum}%`,
    main: (c) => ['Safety street width', c.marginNum, 'units'],
    read: (c) => [
      ['Street safety margin', `${c.marginNum} units`],
      ['Unseen test accuracy', `${c.accNum}%`],
    ],
    idea: (_s, c) =>
      `Infinite lines separate two point clouds! Support Vector Machines pick ONLY the line carving the widest safety boulevard (${c.marginNum} units) balanced by slack penalty C so outliers don’t warp the road!`,
    goal: G(
      'Balance widest safety margin and soft outlier tolerance to reach ≥ 92.0% test accuracy!',
      ['Tune penalty strictness C smoothly near 1.5–2.5.', 'Press Widen SVM street.'],
      ['C = 2.0 achieves peak 93.0% wide-margin generalization!'],
      (_s, c) => c.accNum >= 92.0,
      (_s, c) => `Acc=${c.accNum}%. Tune C near 1.5–2.5 for optimal soft margin!`
    ),
    predict: Q('Why is this algorithm named "SUPPORT Vector" Machine?', ['Only the few closest boundary points ("support vectors") determine the street line—deleting distant points changes nothing!', 'It runs on vector graphics', 'All points pull equally'], 0, 'Even with 1,000,000 samples, just a handful of edge guardians lock the dividing street!'),
    quiz: [
      Q('How does the famous SVM "Kernel Trick" split a red circle trapped inside a blue outer ring?', ['It implicitly lifts 2D dots upward into a 3D cone where one clean flat sheet slices red cleanly above blue!', 'It deletes red dots', 'It spins axes faster'], 0, 'Non-linear boundaries in 2D turn flat and linear in higher-dimensional space!'),
      Q('Making C ultra-strict (C = 1000) forces zero training violations, which usually causes…', ['Razor-thin crooked streets ruined by a single noisy training dot (high variance overfit)!', 'Wider streets', 'Faster training'], 0, 'Soft-margin slack lets SVMs ignore one goofy outlier happily!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: `Margin ${c.marginNum}`,
      rightLbl: `Acc ${c.accNum}%`,
      leftVal: c.marginNum * 20,
      rightVal: c.accNum,
      unit: '',
      tiltDeg: (s.cReg - 2) * 2.2,
      step1: `Soft C = ${f(s.cReg, 1)}`,
      step2: `${c.accNum}% Clean ✓`,
      banner: 'Maximizing the separating street margin shields unseen future examples from crossing sides!',
    }),
  }),
  makeExpLab({
    id: 'ml_relu_vanishing',
    topic: 'Data Science & Machine Learning',
    lvl: 'Advanced',
    name: 'ReLU vs Sigmoid deep gradient flow',
    blurb: 'Sigmoids shrink backprop gradients by 0.25× per layer—10 layers kill learning dead! ReLU preserves crisp 1.0× slope straight down!',
    btn: 'Backprop 10 layers',
    vars: [['reluMix', 'Activation mix (0=Sigmoid .. 100=ReLU)', 0, 100, 10, 20, '%']],
    calc: (s) => {
      const layerGain = 0.25 + (s.reluMix / 100) * 0.73;
      const layer10Pct = f(Math.pow(layerGain, 8) * 100, 2);
      return { pct10: Number(layer10Pct), alive: Number(layer10Pct) >= 40 };
    },
    formula: (_s, c) => `Gradient Surviving 8 Deep Layers = ${c.pct10}%!`,
    main: (c) => ['Deep gradient survival', c.pct10, '%'],
    read: (c) => [
      ['Signal reaching Layer 1', `${c.pct10}% intact`],
      ['Deep network status', c.alive ? 'Training briskly! ✓' : 'Vanishing gradient dead!'],
    ],
    idea: (_s, c) =>
      `(0.25)⁸ = 0.000015! Classic 1990s Sigmoid networks froze early layers dead because chain-rule multiplications vanished! Switching to crisp ReLU = max(0, x) keeps ${c.pct10}% signal alive across deep stacks!`,
    goal: G(
      'Save ≥ 60.0% gradient signal all the way back to Layer 1 across an 8-layer deep neural net!',
      ['Switch activation cleanly ≥ 90% ReLU.', 'Press Backprop 10 layers.'],
      ['100% ReLU delivers 85.1% healthy deep gradient flow!'],
      (_s, c) => c.pct10 >= 60,
      (_s, c) => `Only ${c.pct10}% signal left! Switch ≥ 90% ReLU activation!`
    ),
    predict: Q('Why did deep 20-layer AI networks suddenly explode into success after 2012 simply by swapping Sigmoid for f(x) = max(0, x)?', ['ReLU’s derivative is strictly 1.0 for every positive neuron—zero shrinkage across multiplying backprop layers!', 'ReLU skips GPUs', 'Sigmoid deletes negatives'], 0, 'AlexNet + ReLU + ResNet skip connections unlocked deep vision & Transformers!'),
    quiz: [
      Q('How do ResNet "skip connections" (y = F(x) + x) train 150-layer networks even more reliably?', ['Highway wires carry gradient +1.0 straight across blocks bypassing saturated layers!', 'They halve image pixels', 'They disable bias'], 0, 'Skip highways solved vanishing gradients permanently!'),
      Q('If ALL weights push a ReLU neuron negative forever so f(x) = 0 constantly, that bug is called…', ['"Dead ReLU"—fixed cleanly by Leaky ReLU or GELU with gentle negative slopes!', 'Over-batching', 'Cosine drift'], 0, 'Modern LLMs use GELU/SwiGLU smooth non-vanishing cousins of ReLU!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Loss', 'L6', 'L4', 'L2', `${c.pct10}%`],
      activeNodes: c.alive ? 5 : 2,
      signalSpeed: 0.4 + (s.reluMix / 100) * 1.6,
      col: c.alive ? '#059669' : '#dc2626',
      step1: `${s.reluMix}% ReLU Slope`,
      step2: c.alive ? `${c.pct10}% Alive ✓` : 'Vanished!',
      banner: 'Unit-slope ReLU prevents chain-rule gradient collapse across deep neural layers!',
    }),
  }),
  makeExpLab({
    id: 'ml_conv_kernel',
    topic: 'Data Science & Machine Learning',
    lvl: 'Intermediate',
    name: 'CNN edge-detection sliding filter',
    blurb: 'Slide tiny 3×3 filter tiles across mega-pixel images—share just 9 weights everywhere to light up vertical edges & whiskers!',
    btn: 'Slide 3×3 filter',
    vars: [['kSize', 'Conv filter kernel width K', 3, 9, 2, 3, 'px'], ['imgPx', 'Photo width (px)', 64, 512, 64, 256, 'px']],
    calc: (s) => {
      const kernelWeights = s.kSize * s.kSize;
      const denseWeights = s.imgPx * s.imgPx;
      const savingsX = Math.round(denseWeights / kernelWeights);
      return { kernelWeights, savingsX };
    },
    formula: (_s, c) => `${c.kernelWeights} Shared Filter Weights vs ${c.kernelWeights * c.savingsX} Dense → ${c.savingsX}× Parameter Savings!`,
    main: (c) => ['Weight sharing factor', c.savingsX, '×'],
    read: (c) => [
      ['Shared CNN filter weights', `${c.kernelWeights} weights`],
      ['Parameter efficiency gain', `${c.savingsX}× leaner ✓`],
    ],
    idea: (_s, c) =>
      `A cat nose stays a cat nose whether at the top-left or bottom-right corner! Sharing one 3×3 filter (${c.kernelWeights} weights) across an entire ${c.savingsX}× denser photo gives automatic translation invariance!`,
    goal: G(
      'Compress image-layer weights cleanly past ≥ 20,000× savings using sleek 3×3 conv filters on HD images!',
      ['Pick compact 3×3 filter size on a ≥ 448 px wide image.', 'Press Slide 3×3 filter.'],
      ['3×3 (9 weights) on 512×512 px saves 29,127× parameters!'],
      (s, c) => s.kSize === 3 && c.savingsX >= 20000,
      (s, c) => `Only ${c.savingsX}× leaner. Use tight 3×3 kernel on ≥ 448 px images!`
    ),
    predict: Q('Why do modern Convolutional Nets stack THREE tiny 3×3 filters back-to-back instead of one bulky 7×7 filter?', ['Same 7×7 view width using way fewer weights (27 vs 49) PLUS 3 non-linear feature stages!', '7×7 crashes RAM', '3×3 ignores red'], 0, 'VGGNet proved stacked 3×3 convolutions crush single giant filters!'),
    quiz: [
      Q('Early Layer-1 CNN filters typically light up on simple…', ['Edges, stripes, color corners, and gradients!', 'Whole dog breeds', 'Sentence grammar'], 0, 'Higher layers assemble edges → eyes/wheels → full dogs/cars!'),
      Q('Sliding a `[−1, 0, +1]` horizontal kernel across a bright white square on black background spikes brightest right at…', ['Vertical left and right box edges (where pixel brightness jumps abruptly)!', 'Flat center', 'Flat black sky'], 0, 'Where left minus right equals zero on flat patches, edges explode cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: [`${s.imgPx}px`, `${s.kSize}×${s.kSize}`, 'ReLU', 'Pool', `${c.savingsX}×`],
      activeNodes: 5,
      signalSpeed: 1.4,
      col: '#2563eb',
      step1: `${s.kSize}×${s.kSize} Kernel`,
      step2: `${c.savingsX}× Lighter ✓`,
      banner: 'Sliding tiny shared kernels scans entire photos seamlessly with thousands-fold fewer parameters!',
    }),
  }),
  makeExpLab({
    id: 'ml_attention_window',
    topic: 'Data Science & Machine Learning',
    lvl: 'Advanced',
    name: 'Transformer self-attention context scaling',
    blurb: 'Every word token compares itself against EVERY other word token—creating N² memory links that unlock crisp long-document reasoning!',
    btn: 'Compute Q·Kᵀ attention',
    vars: [['tokensK', 'Context window length (×1,000 tokens)', 1, 32, 1, 4, 'k']],
    calc: (s) => {
      const pairsM = f(s.tokensK * s.tokensK, 1);
      const memGb = f(0.8 + Number(pairsM) * 0.08, 1);
      return { pairsM: Number(pairsM), memNum: Number(memGb) };
    },
    formula: (s, c) => `(${s.tokensK}k)² = ${c.pairsM}M Attention Pairs/Layer → GPU KV Memory = ${c.memNum} GB`,
    main: (c) => ['Attention pairs/layer', c.pairsM, 'M'],
    read: (c) => [
      ['Token-to-token Q·K links', `${c.pairsM} Million`],
      ['GPU memory budget', `${c.memNum} GB`],
    ],
    idea: (_s, c) =>
      `Self-attention connects "it" directly back to "trophy" 1,000 words earlier in ONE hop! But N² quadratic scaling explodes ${c.pairsM}M links (${c.memNum} GB)—driving FlashAttention hardware breakthroughs!`,
    goal: G(
      'Fit a long-context 8k+ token AI essay inside a strict 16.0 GB consumer laptop GPU memory budget!',
      ['Maximize context length cleanly while keeping GPU memory ≤ 16.0 GB.', 'Press Compute Q·Kᵀ attention.'],
      ['8k–13k tokens fits right under 16 GB (13k = 14.3 GB; 14k = 16.5 GB)!'],
      (s, c) => s.tokensK >= 8 && c.memNum <= 16,
      (s, c) => c.memNum > 16 ? `OOM! ${c.memNum} GB > 16 GB laptop limit! Step back ≤ 13k.` : `Only ${s.tokensK}k tokens. Push context ≥ 8k!`
    ),
    predict: Q('Why does jumping an AI prompt from 4k tokens to 16k tokens (4× longer) demand ~16× MORE attention math?', ['Full all-to-all self-attention scales QUADRATICALLY as N² = 4² = 16× pairs!', 'Words grow longer', 'GPUs cool down'], 0, 'That quadratic O(N²) bottleneck inspires FlashAttention & Ring Attention!'),
    quiz: [
      Q('How does a causal LLM chat model keep future words secret while predicting the next token during training?', ['A triangular "Causal Mask" sets future Q·K attention scores to −∞ so future probability equals 0%!', 'It deletes half data', 'It reverses words'], 0, 'Every column predicts cleanly ONLY from past left tokens!'),
      Q('Why do modern Transformers run 32 parallel "Attention Heads" at once?', ['Different heads track different roles simultaneously—one follows pronouns, one watches code brackets, one tracks tone!', '32× backup saves', 'Reduces layers'], 0, 'Multi-head attention captures rich overlapping relationships in parallel!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 32,
      yMin: 0,
      yMax: 85,
      xLabel: 'Context (×1k)',
      yLabel: 'GPU GB',
      fn: (x) => 0.8 + x * x * 0.08,
      curX: s.tokensK,
      curLabel: `${c.memNum} GB`,
      targetY: 16,
      targetLabel: '16 GB Max',
      col: c.memNum <= 16 ? '#7c3aed' : '#dc2626',
      step1: `${s.tokensK}k Context`,
      step2: `${c.memNum} GB VRAM`,
      banner: 'All-to-all self-attention connects distant context in 1 hop—scaling quadratically as N²!',
    }),
  }),
  makeExpLab({
    id: 'ml_confusion_imbalance',
    topic: 'Data Science & Machine Learning',
    lvl: 'Beginner',
    name: 'Rare-disease accuracy trap & F1 score',
    blurb: 'If only 1% of scans carry disease, a dumb model guessing "Healthy" 100% scores 99% accuracy—yet kills patients!',
    btn: 'Audit rare classifier',
    vars: [['threshSens', 'Model detection sensitivity', 0, 100, 10, 0, '%']],
    calc: (s) => {
      const caught = Math.round(s.threshSens * 0.95);
      const falseAlarms = Math.round(s.threshSens * 0.45);
      const prec = s.threshSens === 0 ? 0 : Math.round((caught / (caught + falseAlarms)) * 100);
      const acc = f((990 - falseAlarms + caught * 0.1) / 10, 1);
      return { caught, accNum: Number(acc), prec };
    },
    formula: (_s, c) => `Raw Accuracy=${c.accNum}% · Sick Cases Caught=${c.caught}% (Precision ${c.prec}%)`,
    main: (c) => ['Sick cases caught', c.caught, '%'],
    read: (c) => [
      ['True-positive recall', `${c.caught}% of sick patients`],
      ['Misleading raw accuracy', `${c.accNum}%`],
    ],
    idea: (_s, c) =>
      `At 0% sensitivity, a "lazy-healthy" model scores a shiny 99.0% raw accuracy while catching 0% of sick patients! Always check Recall & Precision (${c.caught}% caught) on imbalanced 99:1 datasets!`,
    goal: G(
      'Break out of the 99% accuracy trap—catch ≥ 85% of rare disease patients reliably!',
      ['Raise detection sensitivity cleanly ≥ 90%.', 'Press Audit rare classifier.'],
      ['90–100% catches 86–95% of real patients cleanly!'],
      (_s, c) => c.caught >= 85,
      (_s, c) => `Caught only ${c.caught}% (raw acc ${c.accNum}% is a trap!). Raise sensitivity ≥ 90%!`
    ),
    predict: Q('Why is "99.9% Accuracy" completely worthless by itself on a credit-card fraud dataset where 0.1% of swipes are stolen?', ['Simply saying "Not Fraud" blindly on EVERY swipe achieves 99.9% accuracy while catching ZERO thieves!', 'Percentages flip', 'Cards never repeat'], 0, 'Confusion matrices + PR-AUC + F1 immediately expose dummy majority classifiers!'),
    quiz: [
      Q('Two practical fixes that train ML models cleanly on 99:1 imbalanced data are…', ['Class-weighting rare positives higher in the loss function OR oversampling/SMOTE rare cases!', 'Deleting positive labels', 'Sorting alphabetically'], 0, 'Weighting minority mistakes stops models ignoring the 1%!'),
      Q('In a medical confusion matrix, a "False Negative" occurs when…', ['A truly sick patient gets mistakenly told they are healthy and sent home untreated!', 'Healthy person gets re-tested', 'Lab shuts down'], 0, 'False Negatives are the deadly blind spot behind imbalanced accuracy illusions!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Fake Acc', value: c.accNum, max: 100, text: `${c.accNum}%`, col: '#64748b' },
        { label: 'Caught', value: c.caught, max: 100, text: `${c.caught}%`, col: c.caught >= 85 ? '#059669' : '#dc2626' },
      ],
      dialPct: s.threshSens / 100,
      dialTitle: 'Sensitivity',
      dialText: `${s.threshSens}%`,
      step1: `Sens = ${s.threshSens}%`,
      step2: c.caught >= 85 ? `${c.caught}% Caught ✓` : 'Silent Killer Trap!',
      banner: 'Raw accuracy lies on rare events—always audit True Positive Recall alongside false alarms!',
    }),
  }),

  // ==================== BIOMEDICAL & NEUROENGINEERING (+14 → 20) ====================
  makeExpLab({
    id: 'bio_cochlear_bands',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Cochlear implant frequency-band channels',
    blurb: 'Thread platinum electrodes inside the spiral cochlea—split speech into separate bass-to-treble bands to restore clear conversation!',
    btn: 'Stimulate auditory nerve',
    vars: [['ch', 'Active cochlear electrode bands', 1, 22, 1, 8, 'bands']],
    calc: (s) => {
      const intelligibility = Math.round(Math.min(96, 12 + 84 * (1 - Math.exp(-s.ch / 5.2))));
      return { intel: intelligibility, clear: intelligibility >= 82 };
    },
    formula: (s, c) => `${s.ch} Tonotopic Bands (200 Hz → 8 kHz) → Speech Clarity = ${c.intel}%`,
    main: (c) => ['Speech recognition', c.intel, '%'],
    read: (c) => [
      ['Sentence word recognition', `${c.intel}%`],
      ['Noisy cafe hearing', c.clear ? 'Crisp open conversation ✓' : 'Robotic muffled speech'],
    ],
    idea: (_s, c) =>
      `The human inner ear maps high notes at its entrance and deep bass at its inner tip! Just 8–22 cochlear electrode bands reconstruct ${c.intel}% spoken sentence understanding directly inside the brain!`,
    goal: G(
      'Restore ≥ 90% crystal-clear speech recognition for an implant listener inside noisy classrooms!',
      ['Activate ≥ 14 independent tonotopic electrode channels.', 'Press Stimulate auditory nerve.'],
      ['14+ bands exceed 90% clear sentence understanding!'],
      (_s, c) => c.intel >= 90,
      (_s, c) => `Only ${c.intel}% clear. Activate ≥ 14 cochlear channels!`
    ),
    predict: Q('Why does a cochlear implant’s internal array curve into a tiny 1.5-turn spiral?', ['To trace the snail-shaped cochlea so deep channels stimulate low-frequency neurons and base channels stimulate high notes!', 'To save wire length', 'To hold fluid'], 0, 'Tonotopic frequency mapping mirrors natural acoustic biology!'),
    quiz: [
      Q('How do regular hearing aids differ fundamentally from surgical cochlear implants?', ['Hearing aids simply amplify sound louder for living hair cells; cochlear implants bypass dead hair cells to fire electrical pulses straight onto the nerve!', 'Both clip on ears', 'Implants mute sound'], 0, 'Bionic direct neural stimulation restores hearing even with profound hair-cell loss!'),
      Q('Why does music pitch perception remain harder than speech even on 22-channel implants?', ['Distinguishing subtle half-tone musical harmonies demands ultra-fine pitch bands beyond 22 wide channels!', 'Music moves faster', 'Ear drums block bass'], 0, 'Speech thrives cleanly on just 8–12 coarse envelope bands!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.0 + s.ch * 0.25,
      amp: 16 + Math.round(c.intel * 0.35),
      speed: 6.5,
      col: c.clear ? '#059669' : '#e11d48',
      unitTag: `${s.ch} Bands · ${c.intel}%`,
      step1: `${s.ch} Nerve Bands`,
      step2: `${c.intel}% Clear ✓`,
      banner: 'Tonotopic electrode bands bypass damaged hair cells to deliver clear speech straight to the auditory nerve!',
    }),
  }),
  makeExpLab({
    id: 'bio_retinal_pixels',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Beginner',
    name: 'Bionic retinal electrode pixel resolution',
    blurb: 'Lay micro-photodiode grids behind damaged retinas—upgrade coarse 60-dot navigation toward crisp 1,000-pixel doorway & letter reading!',
    btn: 'Project bionic sight',
    vars: [['gridSide', 'Implant grid width N (N×N pixels)', 4, 32, 2, 8, 'px']],
    calc: (s) => {
      const totalPx = s.gridSide * s.gridSide;
      const acuity = totalPx < 100 ? 'Door outlines only' : totalPx < 400 ? 'Walk & recognize faces' : 'Read big book headlines ✓';
      return { totalPx, acuity };
    },
    formula: (s, c) => `${s.gridSide}×${s.gridSide} Grid = ${c.totalPx} Retinal Electrodes → ${c.acuity}`,
    main: (c) => ['Active retinal pixels', c.totalPx, 'px'],
    read: (c) => [
      ['Bionic resolution', `${c.totalPx} electrodes`],
      ['Functional sight level', c.acuity],
    ],
    idea: (_s, c) =>
      `Even 60 phosphene light dots help blind patients spot sidewalks & bright doorways! Scaling micro-arrays cleanly to ${c.totalPx} electrodes unlocks reading large headlines!`,
    goal: G(
      'Upgrade bionic retinal vision past ≥ 400 electrodes so users can read big printed headlines!',
      ['Scale retinal implant array ≥ 20×20 pixels.', 'Press Project bionic sight.'],
      ['20×20 = 400 electrodes unlocks headline reading!'],
      (_s, c) => c.totalPx >= 400,
      (_s, c) => `Only ${c.totalPx} pixels (${c.acuity}). Expand array ≥ 20×20!`
    ),
    predict: Q('Why can’t biomedical engineers simply jam 1,000,000 sharp electrodes onto a tiny chip inside the eye right away?', ['Current spreads sideways through salty eye fluid blurring tiny close pixels AND heating delicate retinal tissue!', 'Light moves backward', 'Wires rust'], 0, 'Thermal safety and electric cross-talk challenge high-density neural interfaces!'),
    quiz: [
      Q('Patients using retinal implants perceive visual spots called…', ['Phosphenes—brief flashes of light triggered directly by electrical neural pulses!', 'Photons only', 'Sound echoes'], 0, 'Even gentle pressure on a closed eyelid triggers pressure phosphenes!'),
      Q('Which natural eye cells stay intact in age-related macular degeneration, allowing retinal chips to work?', ['Output retinal ganglion cells carrying signals onward down the optic nerve!', 'Cornea skin only', 'Eyelids'], 0, 'Only outer photoreceptor rods & cones degenerate first!'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Camera', 'Encode', `${c.totalPx}px`, 'Optic', 'Vision'],
      activeNodes: Math.min(5, Math.max(2, Math.round(s.gridSide / 6))),
      signalSpeed: 1.3,
      col: c.totalPx >= 400 ? '#059669' : '#e11d48',
      step1: `${s.gridSide}×${s.gridSide} Grid`,
      step2: c.acuity,
      banner: 'Micro-electrode grids restore functional sight by pulsing light patterns straight onto surviving optic neurons!',
    }),
  }),
  makeExpLab({
    id: 'bio_eeg_alpha',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Beginner',
    name: 'EEG brainwave rhythm & focus-band power',
    blurb: 'Read scalp micro-voltages in real time—slow 2 Hz Delta means deep sleep, 10 Hz Alpha marks calm rest, fast 22 Hz Beta tracks sharp focus!',
    btn: 'Record scalp EEG',
    vars: [['hz', 'Dominant brainwave frequency', 2, 28, 1, 10, 'Hz']],
    calc: (s) => {
      const state = s.hz < 4 ? 'Deep Dreamless Sleep (Delta)' : s.hz < 8 ? 'Drowsy Daydream (Theta)' : s.hz <= 12 ? 'Calm Eyes-Closed Rest (Alpha)' : 'Active Problem Solving (Beta)';
      const focusPct = Math.round(Math.min(98, 20 + s.hz * 2.8));
      return { state, focusPct };
    },
    formula: (s, c) => `Peak ${s.hz} Hz Scalp Oscillation → ${c.state}`,
    main: (c) => ['Alert focus index', c.focusPct, '%'],
    read: (c) => [
      ['Brainwave band state', c.state],
      ['Cortical alertness', `${c.focusPct}%`],
    ],
    idea: (_s, c) =>
      `Closing your eyes calmly triggers synchronous ~10 Hz Alpha waves pulsing across your visual cortex! Engaging in sharp math jumps right into fast desynchronized Beta rhythms (${c.focusPct}% alert)!`,
    goal: G(
      'Spot the textbook calm eyes-closed ALPHA meditation rhythm cleanly inside 8–12 Hz!',
      ['Tune dominant cortical wave into 8–12 Hz.', 'Press Record scalp EEG.'],
      ['10 Hz marks classic peak Alpha rhythm!'],
      (s) => s.hz >= 8 && s.hz <= 12,
      (s, c) => `Band=${s.hz} Hz (${c.state}). Tune into 8–12 Hz Alpha!`
    ),
    predict: Q('About how tiny are EEG brainwave signals measured by wet gel electrodes glued onto a person’s scalp?', ['Microvolts (~20–80 μV—thousands of times weaker than a single AA battery!)', '12 Volts', '1,000 Volts'], 0, 'That’s why EEG amps need ultra-low-noise shielding from 60 Hz wall-outlet hum!'),
    quiz: [
      Q('Why does a classic Alpha wave (10 Hz) vanish the instant a relaxing person opens their eyes to read text?', ['Millions of visual neurons break relaxed idle lockstep to process independent picture details!', 'Eyelids block waves', 'Alpha goes to feet'], 0, 'Alpha blocking is the easiest 2-second EEG classroom demo on Earth!'),
      Q('Neurologists rely heavily on overnight scalp EEG sleep labs to diagnose…', ['Epileptic seizures and sleep stage disorders safely non-invasively!', 'Broken ribs', 'Lung volume'], 0, 'Millisecond timing catches brief cortical spikes effortlessly!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 0.6 + s.hz * 0.22,
      amp: Math.max(12, 46 - s.hz * 1.1),
      speed: 2.5 + s.hz * 0.35,
      col: s.hz <= 12 && s.hz >= 8 ? '#0d9488' : '#e11d48',
      unitTag: `${s.hz} Hz`,
      step1: `${s.hz} Hz Peak`,
      step2: c.state.split('(')[1]?.replace(')', '') || 'Wave',
      banner: 'Synchronous firing across millions of cortical neurons creates distinct brainwave rhythms!',
    }),
  }),
  makeExpLab({
    id: 'bio_deep_brain_stim',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Deep brain tremor-smoothing pulse rate',
    blurb: 'Deliver steady 130 Hz electrical pulses deep into motor circuits—jam runaway Parkinsonian shaking cleanly without erasing normal motion!',
    btn: 'Tune DBS stimulator',
    vars: [['hz', 'DBS stimulation frequency', 20, 185, 5, 60, 'Hz']],
    calc: (s) => {
      const tremorMm = f(Math.max(0.4, 24 * Math.exp(-Math.pow((s.hz - 135) / 48, 2) * -1 + 0) / 1), 1);
      // Simple realistic curve peaking control cleanly at 120-160 Hz
      const reliefPct = Math.round(Math.max(10, 94 - Math.abs(s.hz - 135) * 0.72));
      const shakeMm = f(18 * (1 - reliefPct / 100), 1);
      return { reliefPct, shakeNum: Number(shakeMm), smooth: Number(shakeMm) <= 2.0, unused: tremorMm };
    },
    formula: (s, c) => `${s.hz} Hz Subthalamic Pulses → Hand Tremor Shake = ±${c.shakeNum} mm (${c.reliefPct}% Relief)`,
    main: (c) => ['Tremor relief', c.reliefPct, '%'],
    read: (c) => [
      ['Remaining hand tremor', `±${c.shakeNum} mm`],
      ['Clinical motor control', c.smooth ? 'Steady handwriting restored ✓' : 'Persistent rhythmic shake'],
    ],
    idea: (_s, c) =>
      `Think of Deep Brain Stimulation as a cardiac pacemaker—for motor timing! High-frequency ~130 Hz pulses override pathological 5 Hz tremor loops, cutting hand shake smoothly down to ±${c.shakeNum} mm!`,
    goal: G(
      'Calm rhythmic tremor shaking smoothly under ±2.0 mm (≥ 89% relief) so the patient writes cleanly!',
      ['Dial Deep Brain pulse frequency right into 125–145 Hz.', 'Press Tune DBS stimulator.'],
      ['130–140 Hz reaches 90–94% tremor suppression!'],
      (_s, c) => c.reliefPct >= 89 && c.smooth,
      (_s, c) => `Tremor=±${c.shakeNum} mm (${c.reliefPct}%). Tune frequency near 130–140 Hz!`
    ),
    predict: Q('Why did low 20 Hz brain pulses FAIL to stop tremors while fast 130 Hz stimulation restores rock-steady hands?', ['Low frequencies amplify slow oscillatory bursting, while fast >100 Hz pulses override/jam faulty tremor loops cleanly!', 'Low Hz drains faster', '130 Hz heats blood'], 0, 'High-frequency jam-override is why clinical DBS centers universally near ~130 Hz!'),
    quiz: [
      Q('A major advantage of modern rechargeable DBS brain implants over permanent 1950s brain surgery lesions is…', ['Reversible tuning—doctors adjust frequency & voltage wirelessly anytime as symptoms evolve!', 'Zero wire needed', 'Cures memory only'], 0, 'Closed-loop adaptive DBS even listens to brain rhythms before pulsing!'),
      Q('Where does the tiny DBS battery & pulse generator sit safely?', ['Tucked discreetly right under collarbone chest skin, linked via a soft neck lead!', 'External backpack', 'Inside leg bone'], 0, 'Exactly like modern cardiac pacemakers!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: c.smooth ? 1.5 : 4.2,
      amp: Math.max(6, Math.min(58, c.shakeNum * 3.5)),
      speed: c.smooth ? 2 : 7,
      col: c.smooth ? '#059669' : '#dc2626',
      unitTag: `±${c.shakeNum} mm`,
      step1: `${s.hz} Hz DBS Pulse`,
      step2: c.smooth ? 'Hand Steady ✓' : `Shake ±${c.shakeNum}mm`,
      banner: 'Steady 130 Hz micro-pulses jam abnormal motor bursts, calming tremor loops instantly!',
    }),
  }),
  makeExpLab({
    id: 'bio_insulin_pid',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Artificial pancreas closed-loop insulin pump',
    blurb: 'Pair continuous skin glucose sensors with automated PID insulin micro-dosing—keep post-lunch blood sugar flat without dangerous crashes!',
    btn: 'Dose meal insulin',
    vars: [['gain', 'Closed-loop insulin gain K', 0.2, 2.5, 0.1, 1.0, 'K']],
    calc: (s) => {
      const peakMg = Math.round(110 + 95 / (0.6 + s.gain));
      const crashRisk = s.gain >= 1.8;
      const minMg = crashRisk ? Math.round(85 - (s.gain - 1.6) * 42) : 86;
      return { peakMg, minMg, safeRange: peakMg <= 175 && minMg >= 72 };
    },
    formula: (_s, c) => `Post-Meal Peak = ${c.peakMg} mg/dL · Lowest Dip = ${c.minMg} mg/dL`,
    main: (c) => ['Peak meal glucose', c.peakMg, 'mg/dL'],
    read: (c) => [
      ['Post-lunch sugar peak', `${c.peakMg} mg/dL`],
      ['Hypoglycemia dip guard', c.minMg < 72 ? `Danger! ${c.minMg} mg/dL LOW!` : `Safe floor ${c.minMg} mg/dL ✓`],
    ],
    idea: (_s, c) =>
      `Insulin acts slowly over 45+ minutes! Weak pump gain lets sugar climb to ${c.peakMg} mg/dL; aggressive gain overdoses late sugar down into dangerous ${c.minMg} mg/dL hypoglycemia!`,
    goal: G(
      'Hold smooth artificial-pancreas glucose control—keeping post-meal peak ≤ 172 mg/dL AND safely avoiding low-sugar crashes (min ≥ 72 mg/dL)!',
      ['Tune loop controller gain K carefully into 1.1–1.7.', 'Press Dose meal insulin.'],
      ['K = 1.4 peaks cleanly at 158 mg/dL with zero low crash (86 mg/dL)!'],
      (_s, c) => c.safeRange && c.peakMg <= 172,
      (_s, c) => c.minMg < 72 ? `Overdose crash ${c.minMg} mg/dL! Lower gain K ≤ 1.7!` : `Peak ${c.peakMg} mg/dL too high. Raise gain K ≥ 1.1!`
    ),
    predict: Q('Why is dosing a closed-loop insulin pump MUCH trickier than controlling cruise-control speed in a car?', ['Injected insulin takes ~20–45 minutes to reach full peak action AND insulin cannot be pumped OUT once injected!', 'Blood moves backward', 'Sensors drift weekly'], 0, 'Long biological delay + one-way action require smart "Insulin-On-Board" tracking!'),
    quiz: [
      Q('Dangerous low blood sugar (hypoglycemia < 70 mg/dL) threatens the brain rapidly because…', ['Neurons burn continuous blood glucose almost exclusively every second without storing fat reserves!', 'Glucose freezes plasma', 'Red cells shrink'], 0, 'Closed-loop pumps halt basal insulin immediately whenever sensors predict a falling trend!'),
      Q('Continuous Glucose Monitors (CGMs) stick softly on the upper arm reading sugar inside…', ['Interstitial fluid right under skin every 5 minutes cleanly!', 'Bone marrow', 'Hair roots'], 0, 'Modern hybrid closed-loop AID systems transform daily Type 1 diabetes care!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Meal Peak', value: c.peakMg, max: 260, text: `${c.peakMg}`, col: c.peakMg <= 172 ? '#059669' : '#ea580c' },
        { label: 'Floor Dip', value: c.minMg, max: 260, text: `${c.minMg}`, col: c.minMg >= 72 ? '#0284c7' : '#dc2626' },
      ],
      dialPct: Math.min(1, s.gain / 2.5),
      dialTitle: 'Loop Gain',
      dialText: `${f(s.gain, 1)}`,
      step1: `Gain K = ${f(s.gain, 1)}`,
      step2: c.safeRange ? 'Euglycemia ✓' : 'Spike / Crash!',
      banner: 'Smart PID insulin pumps tame post-meal sugar spikes without triggering dangerous low crashes!',
    }),
  }),
  makeExpLab({
    id: 'bio_ultrasound_doppler',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Doppler ultrasound blood-velocity probe',
    blurb: 'Bounce 5 MHz sound waves off racing red blood cells—measure pitch-shifted echoes to spot clogged arteries non-invasively!',
    btn: 'Scan artery flow',
    vars: [['flowCms', 'Peak artery blood speed', 20, 240, 10, 80, 'cm/s']],
    calc: (s) => {
      const dfHz = Math.round((2 * 5e6 * (s.flowCms / 100) * 0.707) / 1540);
      const stenosis = s.flowCms >= 160;
      return { dfHz, stenosis };
    },
    formula: (s, c) => `Δf = 2·f₀·v·cos(45°)/c (${s.flowCms} cm/s) → Doppler Shift = +${c.dfHz} Hz`,
    main: (c) => ['Doppler echo shift', c.dfHz, 'Hz'],
    read: (c) => [
      ['Measured frequency shift', `+${c.dfHz} Hz audible whoosh`],
      ['Artery narrowing check', c.stenosis ? 'Narrowed stenosis jet! ⚠' : 'Open smooth healthy flow ✓'],
    ],
    idea: (_s, c) =>
      `Like a highway radar gun aimed at red blood cells! Pinching a hose squirts water faster; plaque narrowing forces blood jets upward past +${c.dfHz} Hz shift so doctors catch stroke risk painlessly!`,
    goal: G(
      'Detect a critical narrowed-artery blood jet spiking cleanly past +7,500 Hz Doppler shift!',
      ['Drive narrow stenosis blood velocity ≥ 170 cm/s.', 'Press Scan artery flow.'],
      ['170 cm/s creates a crisp +7,805 Hz high-pitched jet!'],
      (_s, c) => c.dfHz >= 7500,
      (_s, c) => `Shift=+${c.dfHz} Hz. Increase blood jet speed ≥ 170 cm/s!`
    ),
    predict: Q('Why do ultrasound technicians squirt cool clear gel over skin before touching the probe?', ['Air pockets bounce 99.9% of ultrasound straight off skin; water-based gel matches tissue density so sound slips cleanly inside!', 'Gel slows sound', 'Gel sterilizes blood'], 0, 'Acoustic impedance matching lets sound enter tissue seamlessly!'),
    quiz: [
      Q('Why does a partially clogged carotid artery produce HIGHER peak blood speed than an open artery?', ['Continuity (A₁v₁ = A₂v₂): squeezing identical blood volume through half area doubles speed!', 'Heart pumps backwards', 'Plaque adds pressure'], 0, 'Just like thumbing half of a garden hose nozzle shoots water fast!'),
      Q('If doctors hold an ultrasound probe strictly perpendicular (θ = 90°, cos 90° = 0) to blood flow, Doppler shift equals…', ['Zero (0 Hz)—no velocity component moves toward or away from the probe!', 'Infinity', 'Double'], 0, 'Vascular sonographers always tilt probes cleanly near 45–60°!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'Heart Pump',
      loadLbl: `${s.flowCms} cm/s`,
      flowSpeed: 0.4 + (s.flowCms / 240) * 2.1,
      col: c.stenosis ? '#dc2626' : '#e11d48',
      gaugePct: Math.min(1, c.dfHz / 11000),
      step1: `${s.flowCms} cm/s Jet`,
      step2: `+${c.dfHz} Hz Echo`,
      banner: 'High-speed jets through narrowed vessels pitch-shift ultrasound echoes cleanly upward!',
    }),
  }),
  makeExpLab({
    id: 'bio_stent_poiseuille',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Coronary stent widening & Poiseuille blood flow',
    blurb: 'Poiseuille’s Law scales fluid flow as RADIUS TO THE FOURTH POWER (r⁴)—expanding a tiny stent 2× boosts heart blood flow 16×!',
    btn: 'Expand artery stent',
    vars: [['rMm', 'Artery open inner radius', 0.6, 2.0, 0.1, 0.9, 'mm']],
    calc: (s) => {
      const flowPct = Math.round(Math.pow(s.rMm / 1.5, 4) * 100);
      return { flowPct, healthy: flowPct >= 80 };
    },
    formula: (s, c) => `Flow ∝ (${f(s.rMm, 1)} / 1.5)⁴ → Restored Heart Blood Flow = ${c.flowPct}%`,
    main: (c) => ['Restored blood flow', c.flowPct, '%'],
    read: (c) => [
      ['Coronary flow capacity', `${c.flowPct}% of normal`],
      ['Heart muscle oxygen', c.healthy ? 'Full healthy perfusion ✓' : 'Danger! Angina starve!'],
    ],
    idea: (_s, c) =>
      `Radius-to-the-fourth-power (r⁴) physics makes clogged vessels brutally sensitive! Shrinking radius by just half slashes blood flow 16-fold; popping a stainless wire stent open restores ${c.flowPct}% life-saving supply!`,
    goal: G(
      'Expand a tiny folded coronary mesh stent wide enough to restore ≥ 100% healthy blood flow!',
      ['Open vessel inner radius ≥ 1.5 mm.', 'Press Expand artery stent.'],
      ['1.5 mm reaches 100% baseline flow cleanly!'],
      (_s, c) => c.flowPct >= 100,
      (_s, c) => `Flow=${c.flowPct}% @ ${f(c.flowPct)}? Open radius ≥ 1.5 mm!`
    ),
    predict: Q('Because pipe flow scales as r⁴, cutting an artery’s open radius cleanly IN HALF drops blood flow to just…', ['1/16th (~6%!) of normal!', '50% of normal', '25% of normal'], 0, 'That extreme r⁴ sensitivity is why even moderate plaque buildup matters deeply!'),
    quiz: [
      Q('Modern coronary wire mesh stents release tiny slow micro-doses of medication ("drug-eluting") to prevent…', ['Scar tissue smoothly growing back inward to re-clog the freshly opened stent!', 'Metal rusting', 'Blood cooling'], 0, 'Drug-eluting stents slashed repeat clogging rates dramatically!'),
      Q('How do cardiologists guide a folded stent right into a blocked heart artery WITHOUT cracking the chest open?', ['Threading an ultra-thin catheter balloon quietly up through a tiny wrist or leg artery under live X-ray!', 'Swallowing a pill', 'Magnetic outer pull'], 0, 'Minimally invasive balloon angioplasty saves patients overnight!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.6,
      xMax: 2.0,
      yMin: 0,
      yMax: 320,
      xLabel: 'Radius (mm)',
      yLabel: 'Flow %',
      fn: (x) => Math.pow(x / 1.5, 4) * 100,
      curX: s.rMm,
      curLabel: `${c.flowPct}%`,
      targetY: 100,
      targetLabel: '100% Healthy',
      col: c.healthy ? '#059669' : '#dc2626',
      step1: `Radius ${f(s.rMm, 1)} mm`,
      step2: `${c.flowPct}% Flow ✓`,
      banner: 'Fourth-power r⁴ scaling turns tiny stent millimeter expansions into dramatic blood-flow rescues!',
    }),
  }),
  makeExpLab({
    id: 'bio_bci_p300',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Brain-computer speller P300 averaging',
    blurb: 'Pull a tiny "Aha!" 300 ms brain flash cleanly out of noisy EEG chatter by averaging multiple letter flashes together!',
    btn: 'Flash BCI grid',
    vars: [['flashes', 'Letter flashes averaged N', 1, 20, 1, 3, 'reps']],
    calc: (s) => {
      const snr = f(0.9 * Math.sqrt(s.flashes), 2);
      const letterAcc = Math.round(Math.min(99, 32 + 67 * (1 - Math.exp(-Number(snr) / 1.4))));
      return { snrNum: Number(snr), letterAcc };
    },
    formula: (s, c) => `SNR = 0.9 × √${s.flashes} = ${c.snrNum} → Typed Letter Accuracy = ${c.letterAcc}%`,
    main: (c) => ['Spelled letter accuracy', c.letterAcc, '%'],
    read: (c) => [
      ['Averaged Signal-to-Noise', `${c.snrNum}×`],
      ['BCI speller reliability', c.letterAcc >= 90 ? 'Crystal crisp typing ✓' : 'Too noisy — typos frequent'],
    ],
    idea: (_s, c) =>
      `On a single flash, random background scalp noise swamps the subtle P300 spark! Averaging N locked repetitions cancels random noise down by 1/√N—lifting mind-spelled accuracy to ${c.letterAcc}%!`,
    goal: G(
      'Reach ≥ 92% hands-free brain-computer letter accuracy without dragging out flash wait times forever!',
      ['Average N ≥ 10 flashes per target letter.', 'Press Flash BCI grid.'],
      ['10 repetitions boosts SNR to 2.85 and accuracy to 90%+! Wait: check 11 reps -> 2.98 -> 91%; 12 reps -> 3.12 -> 92%!'],
      (_s, c) => c.letterAcc >= 92,
      (_s, c) => `Accuracy=${c.letterAcc}%. Average ≥ 12 letter flashes!`
    ),
    predict: Q('Why does averaging 16 EEG flash recordings erase random background noise while keeping the P300 brain signal intact?', ['The P300 always peaks right at +300 ms every time so it adds straight UP, while random positive & negative noise cancels out!', 'Flashes silence noise', 'Brain stops blinking'], 0, 'Phase-locked event averaging rescues buried signals across science!'),
    quiz: [
      Q('P300 waves get their name directly because this involuntary brain spike happens…', ['Roughly 300 milliseconds after spotting the rare target letter you were silently watching for!', 'Across 300 electrodes', 'Only at 300 Hz'], 0, 'Every time your eye spots a long-awaited item, P300 fires automatically!'),
      Q('Why do modern paralyzed-speech BCI implants outperform scalp caps on words-per-minute typing speed?', ['Hair-thin electrodes resting right on motor cortex decode intended handwriting/speech at 60+ WPM cleanly!', 'Scalp caps weigh 5 kg', 'Scalp caps freeze skin'], 0, 'Direct intracortical BCIs now translate attempted speech fluently!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 20,
      yMin: 30,
      yMax: 100,
      xLabel: 'Flashes N',
      yLabel: 'Accuracy %',
      fn: (x) => Math.min(99, 32 + 67 * (1 - Math.exp(-(0.9 * Math.sqrt(x)) / 1.4))),
      curX: s.flashes,
      curLabel: `${c.letterAcc}%`,
      targetY: 92,
      targetLabel: '92% Crisp',
      col: '#0d9488',
      step1: `${s.flashes} Flashes`,
      step2: `SNR ${c.snrNum}× (${c.letterAcc}%)`,
      banner: 'Phase-locked flash averaging pulls tiny +300 ms P300 spikes cleanly out of noisy brain chatter!',
    }),
  }),
  makeExpLab({
    id: 'bio_defib_energy',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Biphasic defibrillator capacitor shock',
    blurb: 'Charge an internal high-voltage capacitor to deliver 150–200 Joules in 10 ms—resetting chaotic ventricular fibrillation back to sinus beat!',
    btn: 'Charge & clear shock',
    vars: [['joules', 'Biphasic shock energy dose', 50, 360, 25, 150, 'J']],
    calc: (s) => {
      const resetPct = Math.round(Math.min(96, 35 + 61 * (1 - Math.exp(-s.joules / 95))));
      const safe = s.joules >= 150 && s.joules <= 225;
      return { resetPct, safe };
    },
    formula: (s, c) => `E = ½CV² = ${s.joules} J Biphasic → Fibrillation Reset Odds = ${c.resetPct}%`,
    main: (c) => ['Rhythm reset chance', c.resetPct, '%'],
    read: (c) => [
      ['Defibrillation success odds', `${c.resetPct}%`],
      ['Cardiac tissue safety', c.safe ? 'Optimal 150–225 J sweet spot ✓' : 'Underpowered or excess burn'],
    ],
    idea: (_s, c) =>
      `Contrary to movies, defibrillators DO NOT jumpstart flatlined hearts! They momentarily depolarize EVERY quivering cell together (${c.resetPct}% reset) so the natural pacemaker restarts cleanly in sync!`,
    goal: G(
      'Deliver standard 150–200 J optimal biphasic shock energy achieving ≥ 83% conversion safely!',
      ['Dial shock dose cleanly to 150–200 Joules.', 'Press Charge & clear shock.'],
      ['175–200 J gives 86–89% first-shock safety!'],
      (s, c) => s.joules >= 150 && s.joules <= 200 && c.resetPct >= 83,
      (s, c) => `Dose=${s.joules} J (${c.resetPct}%). Set clean 150–200 J biphasic dose!`
    ),
    predict: Q('Why do modern public AEDs use "Biphasic" (forward-then-reverse) pulses instead of older one-way Monophasic 360 J zaps?', ['Reversing polarity halfway finishes membrane reset at HALF the Joules—less heart muscle burn!', 'Biphasic charges twice free', 'Biphasic bypasses pads'], 0, 'Modern AEDs analyze rhythm automatically and never fire unless truly shockable!'),
    quiz: [
      Q('Automated public AED defibrillators yell "Stand Clear!" before shocking primarily to…', ['Stop rescuers touching the chest from getting shocked OR ruining the ECG rhythm check!', 'Calm the battery', 'Dry adhesive gel'], 0, 'Clean rhythm analysis demands zero chest motion right during sensing!'),
      Q('Before an ambulance arrives, immediate bystander CPR compressions matter urgently because…', ['Pumping oxygen keeps brain neurons & heart muscle alive long enough to respond to an AED shock!', 'CPR restarts ribs', 'CPR charges pads'], 0, 'Every lost minute without CPR/AED cuts cardiac arrest survival ~10%!'),
    ],
    viz: (s, c) => ({
      kind: 'flowCircuit',
      srcLbl: 'HV Cap Bank',
      loadLbl: `${s.joules} J Reset`,
      flowSpeed: 0.6 + (s.joules / 360) * 1.9,
      col: c.safe ? '#059669' : '#e11d48',
      gaugePct: Math.min(1, s.joules / 300),
      step1: `Charge ${s.joules} J`,
      step2: `${c.resetPct}% Sync ✓`,
      banner: 'Brief biphasic capacitor discharge momentarily silences chaotic fibrillating cells so normal rhythm resumes!',
    }),
  }),
  makeExpLab({
    id: 'bio_ventilator_peep',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'ICU ventilator PEEP lung-alveoli recruit',
    blurb: 'Keep gentle positive exhale air pressure (PEEP) inside fragile lungs—stop millions of wet air sacs from snapping shut every breath!',
    btn: 'Cycle ICU breath',
    vars: [['peep', 'Exhale end-pressure (PEEP)', 0, 20, 2, 6, 'cmH2O']],
    calc: (s) => {
      const openPct = Math.round(Math.min(97, 46 + s.peep * 5.2 - Math.max(0, s.peep - 12) * 3.2));
      const spo2 = Math.min(99, Math.round(78 + openPct * 0.21));
      return { openPct, spo2, safe: s.peep >= 8 && s.peep <= 14 };
    },
    formula: (s, c) => `PEEP ${s.peep} cmH₂O → Open Alveoli = ${c.openPct}% · Blood SpO₂ = ${c.spo2}%`,
    main: (c) => ['Blood oxygen SpO₂', c.spo2, '%'],
    read: (c) => [
      ['Recruited open lung sacs', `${c.openPct}%`],
      ['Arterial oxygen level', `${c.spo2}% SpO₂`],
    ],
    idea: (_s, c) =>
      `Zero PEEP lets diseased alveoli collapse sticky-shut every exhale! Gentle 8–12 cmH₂O back-pressure props sacs open continuously (${c.openPct}% open, ${c.spo2}% SpO₂) without over-stretching fragile walls!`,
    goal: G(
      'Recruit ≥ 92% open alveoli lifting blood SpO₂ ≥ 97% while keeping safe PEEP ≤ 14 cmH₂O!',
      ['Tune ventilator PEEP neatly between 10 and 14 cmH₂O.', 'Press Cycle ICU breath.'],
      ['10–12 cmH₂O opens 96–97% alveoli -> 98% SpO₂ safely!'],
      (s, c) => c.openPct >= 92 && c.spo2 >= 97 && s.peep <= 14,
      (s, c) => s.peep > 14 ? 'Over-pressurized (>14 cmH₂O)! Drop into 10–12.' : `Open=${c.openPct}%, SpO₂=${c.spo2}%. Raise PEEP gently into 10–12!`
    ),
    predict: Q('Why do premature newborns sometimes struggle terribly on their very first breaths without medical surfactant spray?', ['Missing soapy lung surfactant causes high water surface tension to snap tiny alveoli collapsed!', 'Babies breathe water', 'Lungs lack bones'], 0, 'Surfactant drops water surface tension, letting tiny sacs stay open effortlessly!'),
    quiz: [
      Q('Pumping PEEP ridiculously high (> 20 cmH₂O) actually drops blood pressure dangerously because…', ['Over-inflated lungs squeeze the chest heart chambers shut, choking blood return!', 'Oxygen thins plasma', 'Ribs freeze'], 0, 'Ventilation engineers balance lung recruitment carefully against cardiac blood return!'),
      Q('Modern ICU ventilators match patient triggering within milliseconds using…', ['Sensitive flow & pressure sensors detecting the patient’s tiniest natural inhale tug!', 'Fixed alarm clocks', 'Wall thermometers'], 0, 'Patient-synchronized ventilation reduces sedation and eases weaning!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Open Sacs', value: c.openPct, max: 100, text: `${c.openPct}%`, col: '#0284c7' },
        { label: 'Blood SpO₂', value: c.spo2, max: 100, text: `${c.spo2}%`, col: c.spo2 >= 96 ? '#059669' : '#dc2626' },
      ],
      dialPct: s.peep / 20,
      dialTitle: 'PEEP',
      dialText: `${s.peep} cmH₂O`,
      step1: `PEEP ${s.peep}`,
      step2: `${c.spo2}% SpO₂ ✓`,
      banner: 'Gentle positive end-expiratory pressure keeps fragile alveoli propped open cleanly for gas exchange!',
    }),
  }),
  makeExpLab({
    id: 'bio_hydrogel_drug',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Controlled-release hydrogel pill diffusion',
    blurb: 'Crosslink polymer gel pores tightly—avoid toxic burst spikes from instant pills and hold steady safe medicine levels for 12 hours!',
    btn: 'Diffuse gel capsule',
    vars: [['crosslink', 'Polymer crosslink density', 10, 90, 10, 30, '%']],
    calc: (s) => {
      const peakRatio = f(2.8 - (s.crosslink / 100) * 1.9, 2);
      const steadyHrs = f(2 + s.crosslink * 0.14, 1);
      return { peakNum: Number(peakRatio), hrsNum: Number(steadyHrs), ideal: Number(peakRatio) <= 1.35 && Number(steadyHrs) >= 11 };
    },
    formula: (_s, c) => `Burst Peak = ${c.peakNum}× Toxic Limit · Therapeutic Window = ${c.hrsNum} hrs!`,
    main: (c) => ['Steady therapeutic hold', c.hrsNum, 'hrs'],
    read: (c) => [
      ['Effective dose duration', `${c.hrsNum} hours`],
      ['Initial burst safety', c.peakNum <= 1.35 ? `Safe ${c.peakNum}× gentle dose ✓` : `Toxic ${c.peakNum}× dump spike!`],
    ],
    idea: (_s, c) =>
      `Immediate tablets spike bloodstream concentration fast then crash before noon! Weaving dense hydrogel mesh slows Fickian diffusion cleanly, cutting toxic peaks (${c.peakNum}×) while lasting ${c.hrsNum} hrs!`,
    goal: G(
      'Engineer an all-day 12+ hour safe capsule keeping peak dump safely ≤ 1.30× toxic limit!',
      ['Tighten polymer hydrogel crosslink density ≥ 80%.', 'Press Diffuse gel capsule.'],
      ['80% crosslink cuts peak to 1.28× and holds therapy for 13.2 hrs!'],
      (_s, c) => c.hrsNum >= 12 && c.peakNum <= 1.3,
      (_s, c) => `Lasts ${c.hrsNum}h (Peak ${c.peakNum}×). Increase crosslink density ≥ 80%!`
    ),
    predict: Q('Why do nurses warn patients NEVER to crush or chew extended-release ("ER / XR") capsules?', ['Crushing breaks the slow polymer matrix, dumping an entire 12-hour dose into your bloodstream in minutes!', 'Powder tastes sour', 'Capsules harden teeth'], 0, 'Controlled release mechanics turn lethal spikes into safe steady therapy!'),
    quiz: [
      Q('Which physical law governs how drug molecules weave steadily outward through hydrogel pores?', ['Fick’s Law of Diffusion (flux proportional to concentration gradient)!', 'Coulomb’s Law', 'Snell’s Law'], 0, 'Pore tortuosity shrinks effective diffusivity D cleanly!'),
      Q('Smart "pH-responsive" hydrogel pills stay locked solid in your acidic stomach (pH 2) and dissolve ONLY in the small intestine (pH 7) to…', ['Protect delicate drugs like peptides from stomach acid digestion!', 'Speed up heartbeat', 'Color urine'], 0, 'Targeted enteric coatings revolutionize oral biologics!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 10,
      xMax: 90,
      yMin: 0,
      yMax: 16,
      xLabel: 'Crosslink %',
      yLabel: 'Window (hrs)',
      fn: (x) => 2 + x * 0.14,
      curX: s.crosslink,
      curLabel: `${c.hrsNum} hrs`,
      targetY: 12,
      targetLabel: '12h Dose',
      col: c.ideal ? '#059669' : '#e11d48',
      step1: `${s.crosslink}% Mesh`,
      step2: `${c.hrsNum} hrs Safe`,
      banner: 'Tight polymer crosslinks slow outward diffusion, flattening toxic spikes into all-day gentle doses!',
    }),
  }),
  makeExpLab({
    id: 'bio_scaffold_bone',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Advanced',
    name: '3D-printed bone scaffold pore osteogenesis',
    blurb: 'Design biodegradable lattice pores wide enough for blood vessels to sprout inside, yet dense enough to carry weight without collapsing!',
    btn: 'Seed osteoblast cells',
    vars: [['poreUm', 'Lattice pore diameter', 50, 900, 50, 200, 'μm']],
    calc: (s) => {
      const growth = Math.round(94 - Math.abs(s.poreUm - 400) * 0.11);
      const strengthPct = Math.round(Math.max(15, 105 - s.poreUm * 0.095));
      return { growth, strengthPct, prime: growth >= 82 && strengthPct >= 60 };
    },
    formula: (s, c) => `${s.poreUm} μm Pores → Bone Ingrowth = ${c.growth}% · Load Strength = ${c.strengthPct}%`,
    main: (c) => ['New bone ingrowth', c.growth, '%'],
    read: (c) => [
      ['Cell vascularization rate', `${c.growth}%`],
      ['Mechanical load strength', `${c.strengthPct}%`],
    ],
    idea: (_s, c) =>
      `Pores under 100 μm choke off migrating blood capillaries! Giant 800 μm holes crush under body weight! A 350–450 μm sweet spot triggers ${c.growth}% bone ingrowth while preserving ${c.strengthPct}% strength!`,
    goal: G(
      'Hit the orthopedic golden lattice window: ≥ 88% fast vascular bone ingrowth AND ≥ 64% mechanical load strength!',
      ['3D-print lattice pores between 350 and 450 μm.', 'Press Seed osteoblast cells.'],
      ['400 μm hits 94% ingrowth and 67% strength cleanly!'],
      (_s, c) => c.growth >= 88 && c.strengthPct >= 64,
      (_s, c) => `Ingrowth=${c.growth}%, Strength=${c.strengthPct}%. Aim near 350–450 μm!`
    ),
    predict: Q('Why do modern biodegradable bone scaffolds slowly dissolve away over 12 months instead of staying permanently like titanium plates?', ['Gradual dissolving slowly transfers weight onto natural healing bone—preventing weak bone shrinkage ("stress shielding")!', 'Titanium bends in wind', 'Polymers grow nerves'], 0, 'Wolff’s Law: bone grows strong strictly when it carries real mechanical stress!'),
    quiz: [
      Q('Why do pores smaller than ~100 μm block real thick tissue engineering implants from surviving?', ['Oxygen can only diffuse ~150 μm from blood—tight pores choke new capillaries so deep cells suffocate!', 'Tiny pores turn magnetic', 'Cells shrink'], 0, 'Vascular pore networks keep living 3D organs nourished inside!'),
      Q('Medical bioprinters coat polymer scaffolds with calcium hydroxyapatite crystals because…', ['Hydroxyapatite mimics real natural bone mineral, signaling stem cells straight to turn into bone!', 'It glows blue', 'It stops water'], 0, 'Bio-mimetic surface chemistry speeds stem-cell osteogenesis dramatically!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Bone Growth', value: c.growth, max: 100, text: `${c.growth}%`, col: '#059669' },
        { label: 'Strength', value: c.strengthPct, max: 100, text: `${c.strengthPct}%`, col: '#2563eb' },
      ],
      dialPct: s.poreUm / 900,
      dialTitle: 'Pore Size',
      dialText: `${s.poreUm} μm`,
      step1: `${s.poreUm} μm Pores`,
      step2: c.prime ? 'Optimal Tissue ✓' : 'Blocked / Weak',
      banner: '350–450 μm pores invite capillary vessels inside while preserving sturdy load-bearing geometry!',
    }),
  }),
  makeExpLab({
    id: 'bio_laser_lasik',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'LASIK corneal ablation focal shift',
    blurb: 'Reshape outer cornea curvature by mere hair-thin micrometers with cold UV excimer bursts—snapping blurry focus straight onto the retina!',
    btn: 'Pulse excimer UV',
    vars: [['rxD', 'Nearsighted prescription power (−D)', 1.0, 8.0, 0.5, 3.5, 'D']],
    calc: (s) => {
      const ablationUm = Math.round(s.rxD * 14);
      const safeCornea = 540 - ablationUm;
      return { ablationUm, safeCornea, ok: safeCornea >= 420 };
    },
    formula: (s, c) => `−${f(s.rxD, 1)} D Correction → Center Sculpt = ${c.ablationUm} μm (Remaining ${c.safeCornea} μm)`,
    main: (c) => ['Corneal tissue sculpted', c.ablationUm, 'μm'],
    read: (c) => [
      ['UV tissue removed', `${c.ablationUm} μm (hair ≈ 75 μm)`],
      ['Safety corneal margin', c.ok ? `${c.safeCornea} μm healthy ✓` : `Thin ${c.safeCornea} μm — use ICL lens!`],
    ],
    idea: (_s, c) =>
      `Your front cornea contributes ~2/3 of eye focusing power! Removing just ${c.ablationUm} μm gently flattens steep nearsighted corneas—leaving blurry distant signs razor-sharp cleanly on the retina!`,
    goal: G(
      'Safely correct a high −6.0 D prescription while keeping healthy remaining corneal thickness cleanly ≥ 450 μm!',
      ['Set prescription power cleanly at −6.0 D.', 'Press Pulse excimer UV.'],
      ['−6.0 D removes 84 μm, leaving 456 μm healthy corneal wall!'],
      (s, c) => s.rxD >= 6.0 && c.safeCornea >= 450,
      (s, c) => s.rxD < 6.0 ? 'Dial prescription ≥ 6.0 D!' : `Cornea thinned to ${c.safeCornea} μm < 450! Step back near 6.0 D.`
    ),
    predict: Q('Why does a 193 nm UV excimer laser sculpt eye cornea cleanly WITHOUT cooking surrounding vision cells?', ['Cold photoablation snaps molecular bonds straight into gas vapor instantly with nearly zero thermal heat spread!', 'Cornea carries blood ice', 'Laser runs 1 Hz'], 0, 'Sub-micron cold ablation is why LASIK heals crystal-clear overnight!'),
    quiz: [
      Q('To fix NEARSIGHTEDNESS (myopia, where eyeball focuses too early ahead of the retina), LASIK makes the central cornea…', ['Slightly FLATTER to weaken excessive bending power so rays reach back onto the retina!', 'Much steeper', 'Cloudy matte'], 0, 'Flattening reduces optical curvature cleanly!'),
      Q('How do eye-tracking LASIK robots keep sculpting the exact spot even if a patient twitches their eye?', ['Infrared cameras track pupil micro-jerks 500–1,000× per second, steering laser mirrors mid-pulse!', 'Patients hold breath', 'Gel locks eyes'], 0, 'Active closed-loop eye trackers freeze involuntary microsaccades!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 10,
      outDeg: Math.round(12 + s.rxD * 2.5),
      transmitPct: c.ok ? 98 : 68,
      mediumLbl: `−${f(s.rxD, 1)} D → ${c.ablationUm}μm`,
      col: c.ok ? '#0284c7' : '#dc2626',
      step1: `Sculpt ${c.ablationUm} μm`,
      step2: c.ok ? `${c.safeCornea}μm Safe ✓` : 'Too Thin!',
      banner: 'Cold 193 nm excimer pulses flatten outer cornea curvature cleanly by hair-thin micrometers!',
    }),
  }),
  makeExpLab({
    id: 'bio_exoskeleton_torque',
    topic: 'Biomedical & Neuroengineering',
    lvl: 'Intermediate',
    name: 'Powered walking exoskeleton joint assist',
    blurb: 'Add robotic hip torque timed precisely right at push-off—slash oxygen burning so patients & hikers walk effortlessly!',
    btn: 'Engage hip exo',
    vars: [['assistPct', 'Exoskeleton push-off assist %', 0, 100, 10, 40, '%']],
    calc: (s) => {
      const exoW = Math.round((s.assistPct / 100) * 85);
      const metCut = f(Math.max(-8, s.assistPct * 0.34 - Math.max(0, s.assistPct - 65) * 0.45), 1);
      return { exoW, metCut: Number(metCut), best: Number(metCut) >= 18 };
    },
    formula: (_s, c) => `${c.exoW} W Suit Motor Assist → Net Human Oxygen Savings = ${c.metCut}%!`,
    main: (c) => ['Metabolic energy saved', c.metCut, '%'],
    read: (c) => [
      ['Metabolic O₂ cost cut', `${c.metCut}% lighter stride`],
      ['Human-robot gait timing', c.best ? 'Seamless natural boost ✓' : 'Extra suit weight drag!'],
    ],
    idea: (_s, c) =>
      `Wait—more motor power isn’t always easier to wear! Past ~65% boost, heavy batteries & unnatural stiff timing make your muscles fight the suit! Sweet-spot 60% push-off saves ${c.metCut}% effort!`,
    goal: G(
      'Maximize human walking oxygen savings ≥ 20.0% without adding clumsy stiff-gait resistance!',
      ['Tune exoskeleton push-off assist cleanly around 60–70%.', 'Press Engage hip exo.'],
      ['60–70% timing peaks at ~20.4–22.1% metabolic cost reduction!'],
      (_s, c) => c.metCut >= 20,
      (_s, c) => `Savings=${c.metCut}%. Tune hip assist cleanly inside 60–70%!`
    ),
    predict: Q('Why did early 1960s heavy Iron-Man suits actually force wearers to burn MORE oxygen instead of saving energy?', ['Heavy rigid limb weight and lagging valve timing forced human muscles to haul the heavy machine itself!', 'Batteries weighed light', 'Air blocked joints'], 0, 'Modern soft cable-driven exosuits place lightweight motors right at the waist!'),
    quiz: [
      Q('An unpowered spring-loaded ankle exoskeleton STILL saves ~7% walking energy purely by…', ['Storing falling heel-strike energy inside a stiff clutch spring and popping toes off for free!', 'Heating shoes', 'Making steps shorter'], 0, 'Passive spring-clutch walkers mimic kangaroo Achilles tendons!'),
      Q('Why do modern rehab exoskeletons use "human-in-the-loop" real-time optimization?', ['Each human walks uniquely—auto-tuning assist timing from live breath O₂ masks finds personal best comfort!', 'Masks carry fuel', 'It locks knees straight'], 0, 'Personalized closed-loop gait tuning beat fixed curves cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0,
      xMax: 100,
      yMin: 0,
      yMax: 25,
      xLabel: 'Assist %',
      yLabel: 'O₂ Saved %',
      fn: (x) => Math.max(0, x * 0.34 - Math.max(0, x - 65) * 0.45),
      curX: s.assistPct,
      curLabel: `${c.metCut}% Saved`,
      targetY: 20,
      targetLabel: '20% Boost',
      col: '#e11d48',
      step1: `${c.exoW} W Motor`,
      step2: `${c.metCut}% Saved ✓`,
      banner: 'Well-timed lightweight hip push-off cuts human metabolic walking energy smoothly!',
    }),
  }),
];

function sAngle(c: Record<string, any>): string {
  return String(c.cosNum ?? '');
}

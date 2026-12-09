import type { SimDef } from '../types/sim';
import { f, fm, makeExpLab } from './expLabFactory';
import { G, Q } from '../utils/simLogic';

export const SIMS_EXPAND_10: SimDef[] = [
  // ===== Probability, Games & AI (+12 -> 20) =====
  makeExpLab({
    id: 'prob_monty_hall',
    topic: 'Probability, Games & AI',
    lvl: 'Beginner',
    name: 'Monty Hall 3-door game show switch edge',
    blurb: 'Pick 1 of 3 mystery doors, watch host reveal a blank goat door, then ALWAYS test whether staying or switching wins 2× more!',
    btn: 'Simulate 300 shows',
    vars: [['switchDoor', 'Contestant choice (0=Stay 33%, 1=Switch 67%)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const winPct = s.switchDoor ? 66.7 : 33.3;
      const wins300 = s.switchDoor ? 200 : 100;
      return { winPct, wins300 };
    },
    formula: (s, c) => `${s.switchDoor ? 'ALWAYS SWITCH ✓' : 'ALWAYS STAY'} → Win Rate = ${f(c.winPct, 1)}% (${c.wins300}/300 cars!)`,
    main: (c) => ['Car win odds', c.winPct, '%'],
    read: (c) => [
      ['Winning probability', `${f(c.winPct, 1)}%`],
      ['Cars won out of 300', `${c.wins300} wins (${c.wins300 > 150 ? '2× Advantage ✓' : 'Half as good!'})`],
    ],
    idea: (_s, c) =>
      `Your first blind pick had only 1/3 chance—meaning 2/3 chance the prize sits in the OTHER two doors! When the knowing host exposes one empty goat, that entire 2/3 probability concentrates cleanly onto the single closed switch door (${f(c.winPct, 1)}%)!`,
    goal: G(
      'Double your game-show prize odds from 33.3% up to exact mathematical 66.7%!',
      ['Choose the winning Switch strategy (1).', 'Press Simulate 300 shows.'],
      ['Set choice = 1 (Switch)!'],
      (_s, c) => c.winPct >= 66,
      () => 'Staying wins only 33.3%! Flip strategy to Switch (1)!'
    ),
    predict: Q('Wait—on a giant 100-door Monty Hall game, you pick Door #1 and the host opens 98 empty goat doors leaving ONLY Door #73 shut. Your odds switching to #73 jump to…', ['99% (99/100)! Only if your wild initial 1/100 shot hit gold would switching lose', '50/50', '1%'], 0, 'Imaging 100 doors makes the hidden host information crystal clear instantly!'),
    quiz: [
      Q('Crucially, why would Monty Hall odds turn strictly 50/50 if the host opened a door BLINDLY by accident and happened NOT to hit the car?', ['Random ignorance removes Bayesian elimination! Deliberately avoiding the car transfers all unpicked probability onto the remaining door', 'Math breaks', 'Goats move'], 0, 'Knowing host choice vs random accident changes conditional probability cleanly!'),
      Q('Who famously defended the 2/3 Switch answer in Parade Magazine against thousands of angry PhD letters?', ['Marilyn vos Savant (1990)', 'Alan Turing', 'Carl Gauss'], 0, 'Later confirmed by millions of classroom & computer trials!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Stay Strategy', value: 33.3, max: 100, text: '33.3% (1/3)', col: '#94a3b8' },
        { label: 'Your Pick', value: c.winPct, max: 100, text: `${f(c.winPct, 1)}%`, col: s.switchDoor ? '#059669' : '#dc2626' },
      ],
      dialPct: c.winPct / 100,
      dialTitle: 'CAR WIN RATE',
      dialText: `${f(c.winPct, 0)}%`,
      step1: s.switchDoor ? 'Switch After Host Reveals' : 'Stubbornly Stay',
      step2: `${c.wins300}/300 Cars Won ✓`,
      banner: 'Switching captures BOTH unchosen doors minus the revealed goat → 2/3 victory odds!',
    }),
  }),
  makeExpLab({
    id: 'prob_qlearn_epsilon',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Reinforcement learning Q-table reward decay',
    blurb: 'Tune discount factor γ so game-playing AI values long-term checkmate strategies instead of chasing cheap immediate pawn snacks!',
    btn: 'Train RL agent',
    vars: [['gamma', 'Future reward patience γ (0=Greedy..0.95=Long-term)', 0.1, 0.95, 0.15, 0.85, 'γ']],
    calc: (s) => {
      // Long-term +100 goal 5 moves away beats quick +15 trap only when 100*gamma^5 > 15!
      const farVal = 100 * Math.pow(s.gamma, 5);
      const beatsTrap = farVal > 15;
      return { farVal, beatsTrap };
    },
    formula: (s, c) => `5-Move Checkmate Worth = 100·${f(s.gamma, 2)}⁵ = ${f(c.farVal, 1)} vs Quick +15 Bait`,
    main: (c) => ['Future 5-step val', c.farVal, 'pts'],
    read: (c) => [
      ['Discounted distant goal', `${f(c.farVal, 1)} pts (vs +15 trap)`],
      ['AI strategy horizon', c.beatsTrap ? 'Smart multi-step planning ✓' : 'Short-sighted greedy trap!'],
    ],
    idea: (_s, c) =>
      `In Bellman’s Reinforcement Learning ` + '`Q(s,a) = R + γ·max Q(s′)`' + `, patience γ decides whether AI plans ahead! Near 0.1 it grabs +15 traps; raising γ ≥ 0.70 makes 5-step +100 victories shine (${f(c.farVal, 1)} pts)!`,
    goal: G(
      'Teach your RL game bot to reject shiny +15 bait traps in favor of winning 5-move +100 checkmates (discounted value > 40)!',
      ['Boost future patience discount γ ≥ 0.85.', 'Press Train RL agent.'],
      ['100 × 0.85⁵ = 44.4 pts > +15!'],
      (_s, c) => c.farVal >= 40,
      (s, c) => `At γ=${f(s.gamma, 2)}, 5-step win=${f(c.farVal, 1)} pts. Raise patience γ ≥ 0.85!`
    ),
    predict: Q('Setting discount factor γ = 0.00 in Reinforcement Learning forces an AI agent to…', ['Care STRICTLY about the very next 1 step reward with zero foresight for future traps or wins!', 'Solve chess instantaneously', 'Never explore'], 0, 'γ → 1 plans deep horizons cleanly!'),
    quiz: [
      Q('Balancing "Exploration" (trying weird new chess moves) vs "Exploitation" (playing safe winning moves) is solved via…', ['Epsilon-Greedy / UCB decaying exploration rate smoothly over training', 'Always picking move #1', 'Zero randomness'], 0, 'Explore widely early, exploit best later!'),
      Q('DeepMind’s AlphaZero mastered Chess & Go from scratch cleanly using…', ['Self-play Reinforcement Learning + Monte Carlo Tree Search!', 'Human grandmaster logs only', 'Random guesses'], 0, 'Zero human opening books needed!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.1,
      xMax: 0.95,
      yMin: 0,
      yMax: 85,
      xLabel: 'Future Patience Discount γ',
      yLabel: 'Present Value of 5-Step +100 Win',
      fn: (g) => 100 * Math.pow(g, 5),
      curX: s.gamma,
      curLabel: `γ=${f(s.gamma, 2)}: ${f(c.farVal, 1)}`,
      targetY: 15,
      targetLabel: 'Short-Sighted +15 Trap',
      step1: `Discount γ = ${f(s.gamma, 2)}`,
      step2: c.beatsTrap ? 'Plans 5 Moves Ahead ✓' : 'Fell for Bait!',
      banner: 'Higher Bellman discount γ values long-term strategic wins over greedy short-term bait!',
    }),
  }),
  makeExpLab({
    id: 'prob_minimax_alpha',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Chess Alpha-Beta search tree pruning',
    blurb: 'Watch Alpha-Beta bounds slice away pointless hopeless branches—letting chess engines search TWICE as deep in equal CPU time!',
    btn: 'Prune game tree',
    vars: [['depth', 'Lookahead chess half-moves (ply)', 2, 10, 2, 6, 'ply']],
    calc: (s) => {
      // Branching factor b ~ 35 -> raw = 35^depth, alpha-beta optimal = 35^(depth/2)!
      const rawLog10 = s.depth * Math.log10(30);
      const abLog10 = (s.depth / 2) * Math.log10(30);
      const savedRatio = Math.pow(30, s.depth / 2);
      return { rawLog10, abLog10, savedRatio };
    },
    formula: (s, c) => `Depth ${s.depth} → Raw 10^${f(c.rawLog10, 1)} vs Alpha-Beta 10^${f(c.abLog10, 1)} (${c.savedRatio.toExponential(1)}× faster!)`,
    main: (c) => ['Exponent speedup log₁₀', c.rawLog10 - c.abLog10, 'decades'],
    read: (c) => [
      ['Unpruned brute minimax', `~10^${f(c.rawLog10, 1)} board checks`],
      ['Alpha-Beta exact speedup', `${c.savedRatio.toExponential(1)}× fewer nodes! ✓`],
    ],
    idea: (_s, c) =>
      `Why finish calculating every reply to a terrible blunder if you ALREADY spotted ONE move refuting it completely? Alpha-Beta pruning halves search exponents from 30^d cleanly down to 30^(d/2)—giving exact identical answers ${c.savedRatio.toExponential(1)}× faster!`,
    goal: G(
      'Demonstrate colossal ≥ 1,000,000× Alpha-Beta speedup cleanly looking ahead to Depth 10 ply without missing one move!',
      ['Push search horizon deep to 10 ply.', 'Press Prune game tree.'],
      ['30^(10/2) = 24,300,000× faster search!'],
      (s) => s.depth >= 10,
      (s, c) => `At depth ${s.depth}, speedup=${c.savedRatio.toExponential(1)}×. Push depth to 10!`
    ),
    predict: Q('Crucially, does Alpha-Beta Pruning change the final chosen Minimax chess move vs slow brute-force search?', ['NEVER! It returns the mathematically 100% IDENTICAL optimal move while skipping provably irrelevant branches!', 'Yes picks random moves', 'Skips Queens'], 0, 'Exact mathematical equivalence — zero loss in move quality!'),
    quiz: [
      Q('Checking your strongest candidate captures/checks FIRST maximizes Alpha-Beta pruning by establishing…', ['Tight α/β bounds immediately so junk replies cut off right away!', 'Smaller boards', 'Fewer pawns'], 0, 'Move ordering makes all the difference toward ideal b^(d/2)!'),
      Q('In a zero-sum 2-player game, "Minimax" assumes your opponent will…', ['ALWAYS play their absolute best crushing counter-move against you!', 'Make nice mistakes', 'Move randomly'], 0, 'Worst-case optimal defense strategy!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Raw Brute Log₁₀', value: c.rawLog10, max: 16, text: `10^${f(c.rawLog10, 1)}` },
        { label: 'Alpha-Beta Log₁₀', value: c.abLog10, max: 16, text: `10^${f(c.abLog10, 1)}`, col: '#15803d' },
      ],
      dialPct: s.depth / 10,
      dialTitle: 'TREE CUT',
      dialText: `${f(c.rawLog10 - c.abLog10, 1)} dec`,
      step1: `Depth ${s.depth} Half-Moves`,
      step2: `${c.savedRatio.toExponential(1)}× Fewer Boards ✓`,
      banner: 'Skipping hopeless refutation subtrees cuts game search complexity by square root b^(d/2)!',
    }),
  }),
  makeExpLab({
    id: 'prob_k_arm_softmax',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'AI LLM Softmax temperature creativity dial',
    blurb: 'Slide temperature τ down to 0.1 for laser-predictable factual picks or crank τ up toward 1.5 for wild creative variety!',
    btn: 'Sample AI token',
    vars: [['temp', 'Softmax Temperature τ (0.1=Strict..1.8=Wild)', 0.1, 1.8, 0.2, 0.7, 'τ']],
    calc: (s) => {
      // Logits [5.0, 3.2, 2.0] for ["Paris", "Lyon", "Pizza"]
      const w0 = Math.exp(5.0 / s.temp);
      const w1 = Math.exp(3.2 / s.temp);
      const w2 = Math.exp(2.0 / s.temp);
      const sum = w0 + w1 + w2;
      const topPct = (w0 / sum) * 100;
      const wildPct = (w2 / sum) * 100;
      return { topPct, wildPct };
    },
    formula: (s, c) => `Temp τ=${f(s.temp, 1)} → Top Word = ${f(c.topPct, 1)}% · Long-Tail Wild = ${f(c.wildPct, 1)}%`,
    main: (c) => ['Top token odds', c.topPct, '%'],
    read: (c) => [
      ['Best answer ("Paris") %', `${f(c.topPct, 1)}%`],
      ['Quirky surprise ("Pizza") %', `${f(c.wildPct, 1)}%`],
    ],
    idea: (s, c) =>
      `Modern AI outputs raw preference scores ("logits") converted to next-word dice odds via ` + '`exp(z / τ)`' + `! Low τ = deterministic code/math precision (${f(c.topPct, 1)}%); high τ unlocks playful storytelling (${f(c.wildPct, 1)}% surprise)!`,
    goal: G(
      'Lock an automated math-grading assistant reliably onto ≥ 99.0% top deterministic factual precision!',
      ['Turn Softmax temperature τ sharply down below 0.35.', 'Press Sample AI token.'],
      ['τ = 0.1 or 0.3 hits >99.7% precision!'],
      (_s, c) => c.topPct >= 99,
      (s, c) => `At τ=${f(s.temp, 1)}, top odds=${f(c.topPct, 1)}%. Cool temp ≤ 0.3!`
    ),
    predict: Q('Why do coding & JSON-extraction API calls set Temperature near 0.0–0.2 while poetry writers prefer ~0.8–1.0?', ['Low τ makes Softmax overwhelmingly pick the single highest-scoring reliable token every time, avoiding random syntax hallucinations!', 'Zero temp saves GPU electricity', 'High temp deletes grammar'], 0, 'Temperature tunes the precision vs diversity dial!'),
    quiz: [
      Q('Increasing Softmax Temperature τ toward infinity turns word probabilities toward…', ['Uniform equal rolling across EVERY word in the vocabulary (pure gibberish!)', '100% first word', 'Zero output'], 0, 'exp(z / ∞) → 1 for every token!'),
      Q('"Top-K" or "Nucleus Top-P" sampling trims away…', ['Absurd bottom 0.001% garbage tokens before rolling the Softmax dice cleanly', 'Top words', 'Punctuation'], 0, 'Lets models sound creative without sudden nonsense glitches!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: '#1 Best ("Paris")', value: c.topPct, max: 100, text: `${f(c.topPct, 1)}%`, col: '#15803d' },
        { label: '#3 Wild ("Pizza")', value: c.wildPct, max: 100, text: `${f(c.wildPct, 1)}%`, col: '#d97706' },
      ],
      dialPct: c.topPct / 100,
      dialTitle: `TEMP τ=${f(s.temp, 1)}`,
      dialText: `${f(c.topPct, 0)}%`,
      step1: `Temperature τ = ${f(s.temp, 1)}`,
      step2: c.topPct >= 95 ? 'Strict Factual ✓' : 'Creative Variety',
      banner: 'Dividing raw AI logits by τ before exponentiating dials precision vs creative surprise!',
    }),
  }),
  makeExpLab({
    id: 'prob_clt_dice_bell',
    topic: 'Probability, Games & AI',
    lvl: 'Beginner',
    name: 'Central Limit Theorem: Dice forming bell curves',
    blurb: 'Roll 1 flat uniform die vs summing 12 dice—watch wild jagged dice totals morph magically into nature’s smooth Gaussian Bell!',
    btn: 'Roll & average dice',
    vars: [['nDice', 'Dice summed per trial N', 1, 20, 2, 7, 'dice']],
    calc: (s) => {
      // Std dev of sum-average = 1.708 / sqrt(N)
      const mean = 3.5;
      const seAvg = 1.708 / Math.sqrt(s.nDice);
      const within1 = Math.min(99, Math.round(99 * (1 - Math.exp(-s.nDice * 0.25))));
      return { mean, seAvg, within1 };
    },
    formula: (s, c) => `${s.nDice} Dice Averaged → Mean = 3.50 · Spread σ = ±${f(c.seAvg, 2)} (${c.within1}% Bell-tight!)`,
    main: (c) => ['Average spread σ', c.seAvg, 'pts'],
    read: (c) => [
      ['Sample-mean jitter σ', `±${f(c.seAvg, 2)} around 3.50`],
      ['Gaussian Bell match', `${c.within1}%`],
    ],
    idea: (_s, c) =>
      `Even though a single flat die is 100% rectangular (NO middle peak!), averaging ${c.within1 >= 80 ? 'many' : 'several'} independent dice squeezes random luck together (` + '`σ/√N`' + ` = ±${f(c.seAvg, 2)}) into a smooth predictable Normal Bell Curve!`,
    goal: G(
      'Compress average dice roll uncertainty tightly below ±0.40 using the 1/√N Law of Large Numbers!',
      ['Sum & average at least 19 dice per trial.', 'Press Roll & average dice.'],
      ['1.708 ÷ √19 = 0.39!'],
      (_s, c) => c.seAvg <= 0.4,
      (_s, c) => `Spread σ=±${f(c.seAvg, 2)}. Increase sample size ≥ 19 dice!`
    ),
    predict: Q('To cut political-poll / scientific-survey margin of error IN HALF (2× tighter), how many TIMES more people must you sample?', ['4× more people (error shrinks as 1/√N!)', '2× more', '10× more'], 0, '√4 = 2× precision — why 1,000-person national polls already hit ±3%!'),
    quiz: [
      Q('The Central Limit Theorem explains why heights, test errors, and noise naturally form Bell Curves because…', ['Summing dozens of tiny independent genetic/environmental nudges ALWAYS converges toward Normal distributions!', 'Cells use calculators', 'Only odd numbers add'], 0, 'Most universal theorem across statistics & physics!'),
      Q('Wait—does a 1,000-person US vs 1,000-person Rhode Island random poll differ dramatically in statistical margin of error?', ['Barely! Margin depends on sample size N (~1/√1000 ≈ 3%), NOT total population size!', '100× worse in big nations', 'Only counts states'], 0, 'Provided sampling stays genuinely random and unbiased!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 6,
      yMin: 0,
      yMax: 1.2,
      xLabel: 'Sample Average Dice Roll (1.0 → 6.0)',
      yLabel: 'Probability Density',
      fn: (x) => Math.exp(-Math.pow((x - 3.5) / Math.max(0.25, c.seAvg), 2)),
      curX: 3.5,
      curLabel: `μ=3.5 ± ${f(c.seAvg, 2)}`,
      step1: `Averaging ${s.nDice} Dice`,
      step2: `σ = ±${f(c.seAvg, 2)} Bell ✓`,
      banner: 'Averaging independent rolls turns flat uniform boxes into crisp narrow Bell Curves!',
    }),
  }),
  makeExpLab({
    id: 'prob_prisoners_tit_tat',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Iterated Prisoner’s Dilemma & Tit-for-Tat trust',
    blurb: 'Watch sneaky Always-Defect bullies steal round 1 yet lose badly over 20 repeated games against nice-but-firm Tit-for-Tat!',
    btn: 'Play 20 iterated rounds',
    vars: [['rounds', 'Repeated trust games played N', 1, 20, 2, 12, 'games']],
    calc: (s) => {
      // 1-shot: Defect beats Cooperate (5 vs 0); 20-shot: Mutual TFT gets 3*N while Defect vs Defect gets 1*N!
      const coopPts = s.rounds === 1 ? 0 : 4 + (s.rounds - 1) * 3;
      const bullyPts = 5 + (s.rounds - 1) * 1;
      const niceWins = coopPts > bullyPts;
      return { coopPts, bullyPts, niceWins };
    },
    formula: (s, c) => `${s.rounds} Rounds → Tit-for-Tat Trust = ${c.coopPts} pts vs Bully = ${c.bullyPts} pts`,
    main: (c) => ['Cooperator score', c.coopPts, 'pts'],
    read: (c) => [
      ['Tit-for-Tat total', `${c.coopPts} points`],
      ['Always-Defect Bully total', `${c.bullyPts} pts (${c.niceWins ? 'Cooperation WINS! ✓' : '1-shot betray wins!'})`],
    ],
    idea: (_s, c) =>
      `In ONE anonymous encounter, betrayal wins (5 vs 0)! Across repeated human neighborhoods, Robert Axelrod’s tournament proved simple "Tit-for-Tat" (be nice first, punish betrayal once, forgive quickly) crushes greedy bullies (${c.coopPts} vs ${c.bullyPts})!`,
    goal: G(
      'Prove why trust outperforms selfishness long-term: beat the Always-Defect bully cleanly by ≥ +25 points!',
      ['Extend repeated community interactions past 15 games.', 'Press Play 20 iterated rounds.'],
      ['At 17–20 games, Tit-for-Tat outscores bullies by +28 to +37 pts!'],
      (_s, c) => c.coopPts - c.bullyPts >= 25,
      (s, c) => `After ${s.rounds} games, lead is ${c.coopPts - c.bullyPts}. Play ≥ 17 repeated games!`
    ),
    predict: Q('What 4 traits made Anatol Rapoport’s ultra-simple 4-line "Tit-for-Tat" win Robert Axelrod’s famous Game Theory tournament?', ['Nice (starts friendly), Retaliatory (punishes cheating immediately), Forgiving (cooperates back right away), and Clear/Predictable!', 'Always cheats random', 'Holds infinite grudges'], 0, 'Explains evolution of cooperation in biology, trade, and diplomacy!'),
    quiz: [
      Q('Why does holding a PERMANENT endless grudge ("Grim Trigger") often score slightly worse than forgiving Tit-for-Tat in messy real life?', ['One accidental misunderstanding locks both sides into ruinous forever-war instead of recovering 3-pt mutual trust!', 'Memory runs out', 'Lawyers interfere'], 0, 'Graceful forgiveness heals accidental noise!'),
      Q('One-shot anonymous Prisoner’s Dilemma ends in mutual (Defect, Defect) strictly because…', ['Each player sees higher individual gain betraying regardless of what the stranger picks ("Dominant Strategy")', 'Cooperation is illegal', 'Points equal zero'], 0, 'Future repeated shadow breaks the tragedy!'),
    ],
    viz: (s, c) => ({
      kind: 'balance',
      leftLbl: 'Tit-for-Tat',
      rightLbl: 'Always Bully',
      leftVal: c.coopPts,
      rightVal: c.bullyPts,
      unit: 'pt',
      tiltDeg: Math.max(-16, Math.min(16, (c.bullyPts - c.coopPts) * 0.4)),
      step1: `${s.rounds} Repeated Games`,
      step2: c.niceWins ? `Trust Wins +${c.coopPts - c.bullyPts}! ✓` : '1-Shot Betrayal!',
      banner: 'Repeated accountability makes nice, clear, forgiving cooperation outscore greedy bullies!',
    }),
  }),
  makeExpLab({
    id: 'prob_roc_f1_imbalance',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Rare-disease 99% accuracy trap (Precision vs Recall)',
    blurb: 'Why can a dumb AI predicting "ALL HEALTHY!" score 99.0% accuracy on 1%-rare cancer—yet catch ZERO sick patients?!',
    btn: 'Audit AI detector',
    vars: [['catchRate', 'Model Sensitivity (Recall % on sick)', 0, 100, 10, 80, '%']],
    calc: (s) => {
      // 1000 people -> 10 actually sick, 990 healthy; dumb model catches 0% -> 99% accuracy!
      const caught = Math.round(10 * (s.catchRate / 100));
      const f1 = s.catchRate === 0 ? 0 : Math.round((2 * 0.85 * (s.catchRate / 100) / (0.85 + s.catchRate / 100)) * 100);
      return { caught, f1 };
    },
    formula: (_s, c) => `Caught ${c.caught}/10 Sick Patients · Real F1 Score = ${c.f1}% (${c.f1 === 0 ? '99% ACCURACY SCAM!' : 'Honest Metric ✓'})`,
    main: (c) => ['True F1 Score', c.f1, '%'],
    read: (c) => [
      ['Patients saved (Recall)', `${c.caught} of 10 sick`],
      ['F1 balanced quality', `${c.f1}%`],
    ],
    idea: (_s, c) =>
      `With 99% healthy scans, blindly guessing "NO CANCER" scores 99.0% accuracy while failing 100% of real patients (F1 = 0%)! Medical & fraud AI measure Precision, Recall, and F1 (${c.f1}%) instead of blind accuracy!`,
    goal: G(
      'Catch at least 9 of 10 real sick patients cleanly pushing your balanced F1 score above 85%!',
      ['Improve real disease sensitivity / recall ≥ 90%.', 'Press Audit AI detector.'],
      ['90–100% sensitivity catches 9–10 patients and tops 87% F1!'],
      (_s, c) => c.f1 >= 85 && c.caught >= 9,
      (_s, c) => `Caught ${c.caught}/10 (F1=${c.f1}%). Push sensitivity ≥ 90%!`
    ),
    predict: Q('On credit-card fraud where ONLY 0.1% of swipes are stolen, why should you reject a developer boasting "99.9% test accuracy"?', ['Predicting "VALID" blindly for every single transaction achieves 99.9% accuracy while stopping ZERO thieves!', 'Decimals break computers', 'Cards never get stolen'], 0, 'Always demand Recall, Precision, PR-AUC, or Confusion Matrix on imbalanced datasets!'),
    quiz: [
      Q('In Cancer screening vs Spam email blocking, which error costs WORSE for medical doctors?', ['False Negative (missing a real cancer patient — prioritize high Recall!)', 'False Positive flag', 'Slow font'], 0, 'Spam filters hate False Positives (losing job offers); ER triage hates False Negatives!'),
      Q('F1-Score computes the…', ['Harmonic Mean of Precision and Recall (punishes lopsided models harshly!)', 'Simple arithmetic average', 'Max of the two'], 0, '2·P·R / (P + R)!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Sick Saved /10', value: c.caught, max: 10, text: `${c.caught}/10`, col: c.caught >= 9 ? '#059669' : '#dc2626' },
        { label: 'True F1 Score', value: c.f1, max: 100, text: `${c.f1}%`, col: '#15803d' },
      ],
      dialPct: c.f1 / 100,
      dialTitle: 'F1 HONESTY',
      dialText: `${c.f1}%`,
      step1: `Sensitivity: ${s.catchRate}%`,
      step2: c.f1 === 0 ? '99% Accuracy Fake!' : `${c.caught}/10 Saved ✓`,
      banner: 'Imbalanced datasets expose fake 99% accuracy — F1 Score demands actually catching rare cases!',
    }),
  }),
  makeExpLab({
    id: 'prob_knn_bias_var',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'K-Nearest Neighbors k: Overfit noise vs smooth border',
    blurb: 'Classify scattered red/blue dots using k=1 jittery islands vs calm smooth k=15 neighborhoods—spot the sweet Bias-Variance balance!',
    btn: 'Classify KNN point',
    vars: [['k', 'Neighbors voted (k)', 1, 29, 2, 7, 'pts']],
    calc: (s) => {
      // Low k overfits variance; huge k underfits bias; sweet spot ~ 7-11
      const testErr = Math.round(9 + Math.pow((s.k - 9) / 4.2, 2) * 3.5);
      const fit = s.k <= 3 ? 'Overfit Jagged Noise!' : s.k <= 15 ? 'Clean Smooth Sweet Spot ✓' : 'Over-blurred Underfit';
      return { testErr, fit };
    },
    formula: (s, c) => `k = ${s.k} Neighbors → Unseen Test Error = ${c.testErr}% (${c.fit})`,
    main: (c) => ['Test error %', c.testErr, '%'],
    read: (c) => [
      ['New data error rate', `${c.testErr}%`],
      ['Generalization mode', c.fit],
    ],
    idea: (s, c) =>
      `Picking k=1 memorizes every stray noisy training outlier (0% training error yet high test mistakes!); voting k=${s.k} neighbors (${c.testErr}% error) filters random flukes while keeping real group shapes crisp!`,
    goal: G(
      'Nail the optimal Bias-Variance sweet spot scoring strictly ≤ 10% error on unseen test data!',
      ['Tune neighbor count k right into the balanced midrange (7–11).', 'Press Classify KNN point.'],
      ['k = 7, 9, or 11 drops test error cleanly down to 9–10%!'],
      (_s, c) => c.testErr <= 10,
      (s, c) => `At k=${s.k}, error=${c.testErr}%. Tune k into 7–11 sweet spot!`
    ),
    predict: Q('What happens if you crank k ALL the way up equal to the ENTIRE training dataset size (k = N)?', ['Every test dot predicts the exact same majority class everywhere—ignoring all features completely (maximum Bias underfit)!', '100% perfection', 'Overfits wildly'], 0, 'k = 1 = Pure Overfit Variance; k = N = Pure Underfit Bias!'),
    quiz: [
      Q('Why do programmers typically prefer ODD values like k = 5 or 7 for binary Yes/No KNN voting?', ['Guarantees no frustrating 50/50 tie votes!', 'Odd numbers run faster', 'Even bugs JS'], 0, 'Simple tie-breaker rule!'),
      Q('Before measuring Euclidean KNN distance between "Age (20..60)" and "Salary ($20,000..$100,000)", you MUST…', ['Normalize/Scale features evenly so huge dollar units don’t dwarf Age 1,000:1!', 'Delete Age', 'Multiply by pi'], 0, 'Feature scaling makes distance fair across axes!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 29,
      yMin: 5,
      yMax: 24,
      xLabel: 'Neighbors Voted (k)',
      yLabel: 'Unseen Test Error (%)',
      fn: (kVal) => 9 + Math.pow((kVal - 9) / 4.2, 2) * 3.5,
      curX: s.k,
      curLabel: `k=${s.k}: ${c.testErr}% err`,
      targetY: 10,
      targetLabel: 'Sweet Spot Floor',
      step1: `Voting k = ${s.k} Neighbors`,
      step2: c.fit,
      banner: 'Tiny k=1 chases noisy outliers; huge k blurs borders — mid-k balances Bias vs Variance!',
    }),
  }),
  makeExpLab({
    id: 'prob_dropout_net',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Neural Net Dropout forcing team resilience',
    blurb: 'Randomly switch off 30% of AI neurons each training batch—stop lazy co-adaptation so the network thrives on brand-new inputs!',
    btn: 'Train neural layer',
    vars: [['dropPct', 'Neurons randomly muted %', 0, 80, 10, 30, '%']],
    calc: (s) => {
      // Sweet spot ~ 20-40% dropout cuts memorization gap!
      const genAcc = Math.round(93 - Math.pow((s.dropPct - 30) / 14, 2) * 3.5);
      return { genAcc };
    },
    formula: (s, c) => `${s.dropPct}% Dropout → Unseen Test Accuracy = ${c.genAcc}%`,
    main: (c) => ['Unseen test acc', c.genAcc, '%'],
    read: (c) => [
      ['Generalization score', `${c.genAcc}%`],
      ['Network behavior', c.genAcc >= 91 ? 'Robust ensemble features ✓' : c.genAcc < 84 ? 'Too crippled or memorizing!' : 'Good balance'],
    ],
    idea: (_s, c) =>
      `If one neuron relies lazily on one buddy memorizing training pixels, exams break it! Randomly dropping ~30% of hidden units forces EVERY neuron to learn independent useful features—lifting real-world test accuracy to ${c.genAcc}%!`,
    goal: G(
      'Maximize real unseen-image generalization ≥ 92% using ideal Dropout regularization!',
      ['Set random training Dropout smoothly to 20–40%.', 'Press Train neural layer.'],
      ['30% Dropout hits 93% unseen accuracy!'],
      (_s, c) => c.genAcc >= 92,
      (s, c) => `At ${s.dropPct}% dropout, acc=${c.genAcc}%. Tune near 20%–40%!`
    ),
    predict: Q('Critically, when deploying your finished AI model to serve real users, should Dropout stay ON or turn OFF?', ['Turn OFF (100% neurons active, scaled gently) so every prediction stays deterministic & full-strength!', 'Leave ON 80%', 'Delete layer 1'], 0, 'Training masks nodes to simulate averaging thousands of sub-networks; inference runs all together!'),
    quiz: [
      Q('Dropout behaves mathematically a bit like quickly training an ensemble average of…', ['Many slightly different thinned sub-architectures sharing weights!', 'One giant single lookup table', 'Linear regression'], 0, 'Srivastava & Hinton (2014)!'),
      Q('Dropping out WAY too much (e.g., 80% dead neurons during training) causes…', ['Severe underfitting because not enough network capacity survives to learn cleanly!', 'Super-human IQ', 'Zero errors'], 0, '20–50% in dense layers balances robustness vs capacity.'),
    ],
    viz: (s, c) => ({
      kind: 'neuralGrid',
      nodes: ['Pixels', 'Conv A', s.dropPct > 50 ? 'Muted' : 'Dense B', 'Head', `${c.genAcc}% Test ✓`],
      activeNodes: s.dropPct > 50 ? 3 : 5,
      signalSpeed: 1.1,
      col: c.genAcc >= 91 ? '#15803d' : '#d97706',
      step1: `Dropout: ${s.dropPct}%`,
      step2: `Unseen Acc: ${c.genAcc}%`,
      banner: 'Randomly muting nodes during training stops memorization so layers learn resilient patterns!',
    }),
  }),
  makeExpLab({
    id: 'prob_cosine_embed',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'AI Word Vectors & Cosine Similarity search',
    blurb: 'Rotate semantic meaning angles between Vector A ("Puppy") and Vector B ("Dog")—how ChatGPT & Vector Databases search meaning!',
    btn: 'Compare word vectors',
    vars: [['angleDeg', 'Semantic vector angle θ', 0, 180, 15, 30, '°']],
    calc: (s) => {
      const cosSim = Math.cos((s.angleDeg * Math.PI) / 180);
      const match = cosSim >= 0.8 ? 'Near Twin Synonyms! ✓' : cosSim >= 0.2 ? 'Related Topic' : cosSim <= -0.5 ? 'Antonyms / Opposite!' : 'Unrelated Concepts';
      return { cosSim, match };
    },
    formula: (s, c) => `Angle ${s.angleDeg}° → Cosine Sim = ${f(c.cosSim, 2)} (${c.match})`,
    main: (c) => ['Cosine similarity', c.cosSim, 'cosθ'],
    read: (c) => [
      ['Similarity (−1..+1)', `${f(c.cosSim, 2)}`],
      ['Semantic relationship', c.match],
    ],
    idea: (_s, c) =>
      `LLMs turn meanings into hundreds-dimensional arrows so "King − Man + Woman ≈ Queen"! Ignoring word frequency length and measuring strictly vector angle ` + '`cos(θ)`' + ` (${f(c.cosSim, 2)}) retrieves exact matching concepts cleanly!`,
    goal: G(
      'Demonstrate strong synonymous RAG vector retrieval matching Cosine Similarity ≥ 0.85!',
      ['Align semantic vector angle closely ≤ 30°.', 'Press Compare word vectors.'],
      ['0° = 1.00; 15° = 0.97; 30° = 0.87!'],
      (_s, c) => c.cosSim >= 0.85,
      (s, c) => `Angle ${s.angleDeg}° gives ${f(c.cosSim, 2)}. Align ≤ 30°!`
    ),
    predict: Q('Why do AI search engines use COSINE ANGLE rather than straight Euclidean point distance between long books and short tweets?', ['Cosine ignores document word-count length cleanly, judging ONLY proportional topic direction!', 'Books lack coordinates', 'Angles run slower'], 0, 'A 2-sentence summary and 50-page paper on solar cells point in the exact same vector direction!'),
    quiz: [
      Q('Two completely unrelated topic vectors ("Banana" vs "Quantum") sit roughly at what embedding angle?', ['~90° orthogonal (Cosine Similarity ≈ 0.00)', '0°', '180°'], 0, 'Orthogonal vectors share zero dot product!'),
      Q('RAG ("Retrieval-Augmented Generation") feeds matching top-K vector chunks straight into an AI prompt primarily to…', ['Ground answers in fresh verified docs and crush hallucinations!', 'Make fonts bold', 'Shrink parameters'], 0, 'Powering private docs search cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 5,
      outDeg: Math.min(85, s.angleDeg / 2),
      transmitPct: Math.max(5, Math.round(((c.cosSim + 1) / 2) * 100)),
      mediumLbl: `θ=${s.angleDeg}° · cos=${f(c.cosSim, 2)}`,
      step1: `Vector Angle ${s.angleDeg}°`,
      step2: c.match,
      banner: 'AI embeddings score meaning by vector angle cos(θ) — insensitive to long vs short texts!',
    }),
  }),
  makeExpLab({
    id: 'prob_poisson_queue',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Checkout line explosion & Queueing Theory',
    blurb: 'Watch grocery checkout wait times STAY CALM up to 75% busy—then suddenly EXPLODE toward infinity past 95% server utilization!',
    btn: 'Simulate store queue',
    vars: [['utilPct', 'Cashier busy % (λ / μ)', 20, 98, 6, 80, '%']],
    calc: (s) => {
      // M/M/1 avg people in queue L = rho / (1 - rho)
      const rho = s.utilPct / 100;
      const waitMin = (rho / (1 - rho)) * 2.0; // assuming 2 min average scan
      return { waitMin };
    },
    formula: (s, c) => `${s.utilPct}% Cashier Load → Avg Queue Wait = ${f(c.waitMin, 1)} mins!`,
    main: (c) => ['Avg checkout wait', c.waitMin, 'min'],
    read: (c) => [
      ['Expected line wait', `${f(c.waitMin, 1)} minutes`],
      ['Traffic status', c.waitMin <= 6 ? 'Brisk smooth line ✓' : 'GRIDLOCK MELTDOWN!'],
    ],
    idea: (_s, c) =>
      `Why shouldn’t hospitals, cloud servers, or highways run at 98% capacity? Because random arrivals follow ` + '`ρ / (1 − ρ)`' + `! Pushing 80% → 96% busy doesn’t add 16% wait—it EXPLODES wait lines 6× longer (${f(c.waitMin, 1)} min)!`,
    goal: G(
      'Prove why smart hospitals & cloud servers reserve idle headroom: keep average queue wait smoothly ≤ 4.0 minutes!',
      ['Keep cashier/server busy utilization comfortably ≤ 66%.', 'Press Simulate store queue.'],
      ['62–66% keeps wait cleanly ≤ 3.9 mins!'],
      (_s, c) => c.waitMin <= 4.0,
      (s, c) => `At ${s.utilPct}% busy, wait=${f(c.waitMin, 1)} min! Leave headroom ≤ 65%!`
    ),
    predict: Q('Why does a freeway bridge carrying 95% of max lane capacity gridlock horribly whenever ONE tiny tap on brakes occurs?', ['Zero slack buffer in ρ/(1−ρ) lets random arrival fluctuations snowball immediately into massive persistent queues!', 'Asphalt warms tires', 'Cars turn wider'], 0, 'Universal Little’s Law & M/M/1 queueing physics!'),
    quiz: [
      Q('Wait—is ONE shared snake line feeding 4 open cashiers faster and fairer than 4 separate parallel lines?', ['Yes! Pooled multi-server M/M/c lines NEVER trap unlucky shoppers behind one price-check stall!', 'Always slower', 'Identical'], 0, 'Why banks, airports, and Trader Joe’s use one pooled serpentine queue!'),
      Q('In Queueing Theory, pushing utilization ρ closer and closer toward 100% sends queue delay toward…', ['Infinity!', '100 minutes', 'Zero'], 0, 'Denominator (1 − ρ) hits zero!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 20,
      xMax: 98,
      yMin: 0,
      yMax: 55,
      xLabel: 'Cashier / Server Utilization (%)',
      yLabel: 'Average Queue Wait (minutes)',
      fn: (u) => Math.min(54, ((u / 100) / (1 - u / 100)) * 2.0),
      curX: s.utilPct,
      curLabel: `${s.utilPct}%: ${f(c.waitMin, 1)}m`,
      targetY: 6,
      targetLabel: 'Healthy Headroom Ceiling',
      step1: `Busy Load: ${s.utilPct}%`,
      step2: `Wait: ${f(c.waitMin, 1)} min`,
      banner: 'Packing servers or highways past 85% causes delays to explode exponentially as ρ/(1−ρ)!',
    }),
  }),
  makeExpLab({
    id: 'prob_benford_fraud',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Benford’s Law spotting faked tax spreadsheets',
    blurb: 'Why do real city sizes, river lengths, and bank balances start with digit "1" ~30% of the time—exposing sloppy fabricated human data?',
    btn: 'Audit digit #1 odds',
    vars: [['digit', 'Leading first digit d (1..9)', 1, 9, 1, 1, 'd']],
    calc: (s) => {
      // Benford P(d) = log10(1 + 1/d)
      const pct = Math.log10(1 + 1 / s.digit) * 100;
      return { pct };
    },
    formula: (s, c) => `Leading Digit "${s.digit}" → Natural Benford Share = ${f(c.pct, 1)}% (vs naive 11.1%!)`,
    main: (c) => ['Natural digit share', c.pct, '%'],
    read: (c) => [
      ['Natural dataset frequency', `${f(c.pct, 1)}%`],
      ['Random uniform guess', '11.1% (Dead giveaway if fake!)'],
    ],
    idea: (_s, c) =>
      `Real growth runs multiplicatively: going from $100 → $200 takes a full +100% doubling while $800 → $900 takes just +12%! Consequently, digit "1" dominates real ledgers at 30.1% (${f(c.pct, 1)}% for chosen digit), busting made-up fraud numbers!`,
    goal: G(
      'Inspect the sharpest extreme edge: see how TINY natural digit "9" drops (< 5.0%) vs digit "1" (30.1%)!',
      ['Check leading digit 9 across genuine natural/financial datasets.', 'Press Audit digit #1 odds.'],
      ['Digit 9 appears only log₁₀(1 + 1/9) = 4.6% of the time!'],
      (s) => s.digit === 9,
      (s, c) => `Digit ${s.digit} occurs ${f(c.pct, 1)}%. Inspect leading digit 9!`
    ),
    predict: Q('Why DO forensic IRS/accounting auditors spot human-invented fake expense sheets instantly with Benford’s Law?', ['People forging numbers blindly pick digits 1–9 evenly (~11% each) instead of 30% ones and 4.6% nines!', 'Printers fail on 9s', 'Tax only uses even digits'], 0, 'Scale-invariant logarithmic nature gives Benford’s Law global reach!'),
    quiz: [
      Q('Around what percent of street numbers, river areas, and Facebook friend counts start with digit "1"?', ['~30.1% (log₁₀ 2)', '11.1%', '5%'], 0, 'Over SIX times more frequent than leading digit "9"!'),
      Q('For which data does Benford’s Law NOT hold?', ['Strictly constrained artificial IDs/prices (e.g., uniform random lottery balls or fixed $9.99 tags)', 'Population & rivers', 'Company invoices'], 0, 'Needs data spanning multiple orders of magnitude!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 1,
      xMax: 9,
      yMin: 0,
      yMax: 34,
      xLabel: 'First Leading Digit (1 → 9)',
      yLabel: 'Expected Share (%)',
      fn: (d) => Math.log10(1 + 1 / d) * 100,
      curX: s.digit,
      curLabel: `Digit ${s.digit}: ${f(c.pct, 1)}%`,
      targetY: 11.1,
      targetLabel: 'Naive Fake Uniform (11.1%)',
      step1: `Leading Digit "${s.digit}"`,
      step2: `Natural Share ${f(c.pct, 1)}% ✓`,
      banner: 'Logarithmic growth makes leading "1"s appear 6× more often than "9"s — catching forged numbers!',
    }),
  }),
  makeExpLab({
    id: 'prob_pareto_80_20',
    topic: 'Probability, Games & AI',
    lvl: 'Beginner',
    name: 'Pareto 80/20 power-law focus leverage',
    blurb: 'See why 20% of software bugs crash 80% of users (and 20% of key vocabulary handles 80% of daily conversation)!',
    btn: 'Sort Pareto impact',
    vars: [['topPct', 'Top vital efforts fixed %', 5, 100, 5, 20, '%']],
    calc: (s) => {
      // Classic 80/20 curve: P(x) = x^(log(0.8)/log(0.2)) = x^0.1386 (or 1-(1-x)^k? Wait: 0.2^0.1386 = 0.800!)
      const impactPct = Math.min(100, Math.pow(s.topPct / 100, 0.1386) * 100);
      return { impactPct };
    },
    formula: (s, c) => `Top ${s.topPct}% Priority Causes → Solves ${f(c.impactPct, 0)}% of Total Problems!`,
    main: (c) => ['Problems solved %', c.impactPct, '%'],
    read: (c) => [
      ['Total impact achieved', `${f(c.impactPct, 0)}%`],
      ['Leverage efficiency', `${f(c.impactPct / Math.max(1, c.impactPct * 0 + 1), 0)}% solved`],
    ],
    idea: (_s, c) =>
      `Vilfredo Pareto spotted power laws everywhere: 20% of product flaws generate 80% of customer headaches, and 20% of words build 80% of speech (${f(c.impactPct, 0)}% here)! Triage vital few BEFORE trivial many!`,
    goal: G(
      'Demonstrate exact classic Pareto 80/20 power-law leverage capturing ≥ 80% impact from strictly ≤ 20% effort!',
      ['Fix ONLY the top 20% highest-leverage bugs/causes.', 'Press Sort Pareto impact.'],
      ['20% focus captures exact 80% total value!'],
      (s, c) => s.topPct <= 20 && c.impactPct >= 80,
      (s, c) => `At ${s.topPct}%, impact=${f(c.impactPct, 0)}%. Aim exactly at Top 20%!`
    ),
    predict: Q('Wait—in Microsoft’s historic bug-telemetry study, fixing the TOP 20% most-reported Windows crash bugs eliminated roughly what % of user crashes?', ['~80% of all customer crashes!', '20%', '5%'], 0, 'Real software reliability runs straight along Pareto power laws!'),
    quiz: [
      Q('For language learners trying to understand everyday Spanish/French fast, Pareto prioritization recommends mastering…', ['The top 1,000 highest-frequency core words FIRST rather than memorizing rare dictionary nouns A-to-Z!', 'Obscure poetry words', 'Only adjectives'], 0, 'Fastest fluency leverage!'),
      Q('Should engineers spend 80% of launch week polishing tiny 1%-impact trivia while top crashes remain broken?', ['No — ruthless Pareto triage knocks down massive bottlenecks first!', 'Yes always polish corners', 'Ignore telemetry'], 0, 'Ship high-value clarity first!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 5,
      xMax: 100,
      yMin: 0,
      yMax: 105,
      xLabel: 'Top Effort / Causes Tackled (%)',
      yLabel: 'Total Problems Solved (%)',
      fn: (x) => Math.pow(x / 100, 0.1386) * 100,
      curX: s.topPct,
      curLabel: `${s.topPct}% → ${f(c.impactPct, 0)}%`,
      targetY: 80,
      targetLabel: 'Classic 80% Milestone',
      step1: `Top ${s.topPct}% Focus`,
      step2: `${f(c.impactPct, 0)}% Solved ✓`,
      banner: 'Power laws concentrate massive 80% results inside the vital top 20% of causes!',
    }),
  }),
  makeExpLab({
    id: 'prob_elo_chess_odds',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Chess Elo rating gap & upset odds',
    blurb: 'Match a 1600 club player against a 2000 Master (+400 Elo)—compute exact Arpad Elo expected win probability!',
    btn: 'Play rated match',
    vars: [['eloDiff', 'Rating gap (Opponent − You)', -400, 600, 50, 200, 'Elo']],
    calc: (s) => {
      // E_you = 1 / (1 + 10^(diff/400))
      const winPct = (1 / (1 + Math.pow(10, s.eloDiff / 400))) * 100;
      return { winPct };
    },
    formula: (s, c) => `Gap ${s.eloDiff >= 0 ? '+' : ''}${s.eloDiff} Elo → Your Expected Score = ${f(c.winPct, 1)}%`,
    main: (c) => ['Your expected win %', c.winPct, '%'],
    read: (c) => [
      ['Expected match score', `${f(c.winPct, 1)}%`],
      ['If upset happens', c.winPct < 20 ? 'HUGE +Elo bonus swing! ✓' : 'Normal expected points'],
    ],
    idea: (_s, c) =>
      `Physics professor Arpad Elo created chess ratings on a base-10 logistic scale: every +400 point gap shifts odds 10:1 (` + '`1 / (1 + 10^(Δ/400))`' + ` = ${f(c.winPct, 1)}%)—powering chess, esports, and Chatbot Arena leaderboards!`,
    goal: G(
      'Check the classic 10:1 +400 Elo Master benchmark (~9.1% expected underdog score)!',
      ['Face an opponent rated exactly +400 Elo higher than you.', 'Press Play rated match.'],
      ['+400 Elo gap yields exact 1/11 = 9.09%!'],
      (s) => s.eloDiff === 400,
      (s, c) => `Gap=${s.eloDiff} (${f(c.winPct, 1)}%). Set +400 Elo gap!`
    ),
    predict: Q('If a 2800 Grandmaster draws a weak 1400 beginner by sloppy blunder, what happens to the Grandmaster’s Elo rating?', ['Drops sharply downward because Elo expected 99.97% win!', 'Goes up +1', 'Stays frozen'], 0, 'Ratings adjust strictly by (Actual − Expected)!'),
    quiz: [
      Q('How does Chatbot Arena (LMSYS) rank rival LLMs blindly without biased benchmarks?', ['Head-to-head human blind votes plugged straight into Arpad Elo logistic ladders!', 'Counting parameters', 'Alphabetical order'], 0, 'Elo turns pairwise preference votes into crisp global rankings!'),
      Q('Two equally rated 1500 vs 1500 rivals have what expected Elo match score?', ['50.0% exactly', '75%', '10%'], 0, '1 / (1 + 10⁰) = 0.50!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: -400,
      xMax: 600,
      yMin: 0,
      yMax: 100,
      xLabel: 'Opponent Rating Advantage (Elo)',
      yLabel: 'Your Expected Score (%)',
      fn: (d) => (1 / (1 + Math.pow(10, d / 400))) * 100,
      curX: s.eloDiff,
      curLabel: `${s.eloDiff >= 0 ? '+' : ''}${s.eloDiff}: ${f(c.winPct, 1)}%`,
      step1: `Elo Gap ${s.eloDiff >= 0 ? '+' : ''}${s.eloDiff}`,
      step2: `Odds ${f(c.winPct, 1)}% ✓`,
      banner: 'Every +400 Elo point edge shifts expected victory odds cleanly by 10-to-1!',
    }),
  }),
  makeExpLab({
    id: 'prob_kelly_bet',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Kelly Criterion: Optimal bet without going broke',
    blurb: 'Betting 100% on a sweet 60%-win coin eventually busts you to $0! Find the logarithmic Kelly fraction maximizing compound growth!',
    btn: 'Compound bankroll',
    vars: [['betPct', 'Fraction risked per 60%-win flip', 5, 80, 5, 20, '%']],
    calc: (s) => {
      // Kelly for even-money 60% win = 2p - 1 = 20%!
      const fBet = s.betPct / 100;
      // Expected log growth G = 0.6*ln(1+f) + 0.4*ln(1-f)
      const gStep = 0.6 * Math.log(1 + fBet) + 0.4 * Math.log(Math.max(0.01, 1 - fBet));
      const growth100 = Math.exp(gStep * 100);
      return { growth100, optimal: s.betPct === 20 };
    },
    formula: (s, c) => `Risking ${s.betPct}%/flip × 100 Flips → Bankroll Multiplier = ${c.growth100 >= 1 ? `${f(c.growth100, 1)}×` : `${f(c.growth100, 2)}× BROKE!`}`,
    main: (c) => ['100-flip wealth mult', c.growth100, '×'],
    read: (c) => [
      ['Final compounding mult', `${f(c.growth100, 2)}× start`],
      ['Risk verdict', c.growth100 >= 6 ? 'Peak Kelly Compounding! ✓' : c.growth100 < 1 ? 'OVER-BETTING BANKRUPT! ✕' : 'Suboptimal slow growth'],
    ],
    idea: (_s, c) =>
      `Even with a favorable 60% biased coin, risking 60%+ per toss shrinks bankroll downward over time because a single −70% drop needs +233% just to break even! Bell Labs’ John Kelly solved peak geometric compounding (` + '`2p − 1`' + ` = 20% → ${f(c.growth100, 1)}×)!`,
    goal: G(
      'Maximize compound bankroll growth cleanly above 7.0× across 100 flips WITHOUT recklessly over-betting!',
      ['Compute exact Kelly f* = 2(0.60) − 1 = 20% stake per toss.', 'Press Compound bankroll.'],
      ['Exactly 20% reaches ~7.57× geometric wealth peak!'],
      (_s, c) => c.growth100 >= 7.0,
      (s, c) => `At ${s.betPct}% risk, growth=${f(c.growth100, 2)}×. Dial exact Kelly 20%!`
    ),
    predict: Q('Wait—what happens mathematically if you greedily wager 100% ALL-IN every flip on a great 90%-win casino game?', ['One single inevitable 10% loss wipes your bankroll to $0.00 forever — zero recovery!', 'Wealth reaches infinity', 'Odds stay 90%'], 0, 'Compound wealth multiplies — and ANY zero destroys the whole product!'),
    quiz: [
      Q('For an even-money coin with 55% win chance, what is optimal Kelly fraction f* = 2p − 1?', ['10% of current bankroll', '55%', '100%'], 0, 'Most hedge funds even run conservative "Half-Kelly" (5%) for smoother safety!'),
      Q('Notice why Half-Kelly (risking 10% instead of full 20%) is loved by pros:', ['Captures 75% of maximum growth while slashing portfolio volatility swings cleanly in HALF!', 'Doubles risk', 'Never loses'], 0, 'Smooth compounding beats stomach-churning crashes!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 5,
      xMax: 75,
      yMin: 0,
      yMax: 8.5,
      xLabel: 'Bankroll Fraction Bet Per Toss (%)',
      yLabel: '100-Flip Wealth Multiplier (×)',
      fn: (bp) => Math.exp((0.6 * Math.log(1 + bp / 100) + 0.4 * Math.log(Math.max(0.05, 1 - bp / 100))) * 100),
      curX: s.betPct,
      curLabel: `${s.betPct}%: ${f(c.growth100, 2)}×`,
      targetY: 7.4,
      targetLabel: 'Kelly 20% Peak',
      step1: `Stake ${s.betPct}% / flip`,
      step2: `${f(c.growth100, 2)}× After 100 Flips`,
      banner: 'Over-betting even great odds shrinks compound wealth — Kelly balances gain vs ruin!',
    }),
  }),
  makeExpLab({
    id: 'prob_false_pos_base',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'AI Hallucination & Calibration Confidence',
    blurb: 'Compare confident-yet-wrong overfitted bots vs calibrated models that say "I’m 70% sure" accurately 70% of the time!',
    btn: 'Score calibration',
    vars: [['eceErr', 'Confidence over-boast bias %', 0, 40, 5, 10, '%']],
    calc: (s) => {
      const trustScore = Math.round(100 - s.eceErr * 2.1);
      return { trustScore };
    },
    formula: (s, c) => `Overconfidence Bias ${s.eceErr}% → Reliability Calibration = ${c.trustScore}/100`,
    main: (c) => ['Calibration score', c.trustScore, '/100'],
    read: (c) => [
      ['Probabilistic honesty', `${c.trustScore}/100`],
      ['Clinical/flight safety', c.trustScore >= 90 ? 'Well-calibrated trusted AI ✓' : 'Dangerously overconfident!'],
    ],
    idea: (_s, c) =>
      `Saying "99% confident!" on every shaky answer breaks human trust instantly! Calibrated models (using Platt / Temperature scaling) match stated odds to real accuracy (${c.trustScore}/100) so humans know when to double-check!`,
    goal: G(
      'Calibrate an autopilot / medical AI cleanly above 95/100 probability honesty (≤ 2% calibration bias).',
      ['Minimize overconfidence bias right down to 0%.', 'Press Score calibration.'],
      ['0% bias scores 100/100 perfect calibration!'],
      (_s, c) => c.trustScore >= 95,
      (_s, c) => `Score=${c.trustScore}/100. Trim overconfidence bias down to 0%!`
    ),
    predict: Q('When an AI medical classifier reports "90% probability" across 100 patients, how many of those 100 cases MUST truly be positive for perfect Calibration?', ['Exactly ~90 out of 100!', '100', '50'], 0, 'Calibration aligns stated confidence cleanly with empirical real-world frequency!'),
    quiz: [
      Q('Temperature Scaling fixes neural nets that blindly shout "99.99%" on ambiguous inputs without harming accuracy ranking by…', ['Dividing logits gently by scalar T > 1 fitted on validation data!', 'Deleting neurons', 'Turning outputs random'], 0, 'Guo et al. (2017) proved modern deep nets are badly overconfident until calibrated!'),
      Q('A weather forecast claiming "20% rain today" when it actually rains on 20% of such days is…', ['Perfectly calibrated & genuinely useful!', 'Wrong 20% of time', 'Broken'], 0, 'Probability communicates honest uncertainty!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Over-boast Bias', value: s.eceErr, max: 40, text: `${s.eceErr}%`, col: '#dc2626' },
        { label: 'Honest Calibration', value: c.trustScore, max: 100, text: `${c.trustScore}/100`, col: '#059669' },
      ],
      dialPct: c.trustScore / 100,
      dialTitle: 'AI HONESTY',
      dialText: `${c.trustScore}`,
      step1: `Bias Error: ${s.eceErr}%`,
      step2: `Calibration ${c.trustScore}/100 ✓`,
      banner: 'Well-calibrated AI matches predicted confidence percentages directly to real-world truth!',
    }),
  }),
  makeExpLab({
    id: 'prob_mcts_rollout',
    topic: 'Probability, Games & AI',
    lvl: 'Intermediate',
    name: 'Monte Carlo Tree Search (AlphaGo playouts)',
    blurb: 'Replace impossible chess/Go brute force with random Monte Carlo simulations balancing wins against unexplored moves!',
    btn: 'Run MCTS playouts',
    vars: [['sims', 'Random game rollouts per move', 50, 2000, 150, 800, 'sims']],
    calc: (s) => {
      // Strength scales steeply with log of MCTS playouts
      const eloBoost = Math.round(1100 + Math.log2(s.sims / 50) * 320);
      return { eloBoost };
    },
    formula: (s, c) => `${fm(s.sims)} MCTS Playouts/Move → Effective Go Strength = ${fm(c.eloBoost)} Elo!`,
    main: (c) => ['AI Elo strength', c.eloBoost, 'Elo'],
    read: (c) => [
      ['Estimated playing tier', `${fm(c.eloBoost)} Elo`],
      ['Move search focus', 'UCB1 balances Win% + Unexplored! ✓'],
    ],
    idea: (_s, c) =>
      `Ancient board game Go packs 10¹⁷⁰ positions—impossible to brute force! Monte Carlo Tree Search simulates thousands of fast random games focusing tightly on promising branches, jumping AI cleanly past ${fm(c.eloBoost)} Elo!`,
    goal: G(
      'Power your Monte Carlo Go AI cleanly past 2,700 Super-Grandmaster Elo strength!',
      ['Run at least 1,600 Monte Carlo rollouts per move.', 'Press Run MCTS playouts.'],
      ['1,700–2,000 simulations climbs past 2,728–2,803 Elo!'],
      (_s, c) => c.eloBoost >= 2700,
      (_s, c) => `Rating=${fm(c.eloBoost)} Elo. Crank simulations ≥ 1,700/move!`
    ),
    predict: Q('Why did traditional Alpha-Beta chess algorithms FAIL miserably at board game Go before Monte Carlo Tree Search?', ['Go has ~250 legal moves per turn (vs 35 in chess) AND no simple point-counting heuristic for midgame territory!', 'Computers lacked RAM', 'Go stones break'], 0, 'MCTS evaluates board control organically through playouts + neural intuition!'),
    quiz: [
      Q('In MCTS "UCB1" branch picking, why does the formula add √(ln N / n_i) bonus on top of win rate?', ['Ensures neglected low-visit moves still get tested so hidden brilliant sacrifices aren’t missed early!', 'Slows bots down', 'Randomizes board'], 0, 'Upper Confidence Bound cleanly balances Exploit + Explore!'),
      Q('The 4 classic repeating phases of Monte Carlo Tree Search are…', ['Selection → Expansion → Simulation → Backpropagation', 'Sort → Filter → Plot → Exit', 'Hash → Zip'], 0, 'Powers AlphaGo, MuZero, and game-AI planners globally!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 50,
      xMax: 2000,
      yMin: 1000,
      yMax: 3000,
      xLabel: 'Monte Carlo Rollouts Per Move',
      yLabel: 'Effective AI Playing Strength (Elo)',
      fn: (n) => 1100 + Math.log2(n / 50) * 320,
      curX: s.sims,
      curLabel: `${fm(s.sims)}: ${fm(c.eloBoost)} Elo`,
      targetY: 2700,
      targetLabel: 'Super-GM Tier',
      step1: `${fm(s.sims)} Playouts/Turn`,
      step2: `${fm(c.eloBoost)} Elo ✓`,
      banner: 'Smart Monte Carlo tree rollouts conquer 10¹⁷⁰ Go boards without brute-force checks!',
    }),
  }),

  // ===== Acoustics & Signal Processing (+14 -> 20) =====
  makeExpLab({
    id: 'acou_anc_cancel',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Beginner',
    name: 'Active noise-canceling anti-phase headphones',
    blurb: 'Invert jet engine rumble upside-down by exact 180°—watch crests meet troughs and cancel straight into serene quiet!',
    btn: 'Flip anti-noise wave',
    vars: [['phaseDeg', 'Anti-noise phase alignment (180°=Cancel)', 90, 270, 15, 180, '°']],
    calc: (s) => {
      // Net wave A_net = sqrt(1 + 1 + 2 cos theta) -> at 180° cos=-1 -> 0!
      const errRad = ((s.phaseDeg - 180) * Math.PI) / 180;
      const residPct = Math.round(Math.sin(errRad / 2) * 100);
      const cancelDb = residPct <= 1 ? -34 : Math.round(20 * Math.log10(Math.max(0.02, Math.abs(residPct) / 100)));
      return { residPct: Math.abs(residPct), cancelDb };
    },
    formula: (s, c) => `Anti-Phase ${s.phaseDeg}° → Residual Rumble = ${c.residPct}% (${c.cancelDb} dB Quiet!)`,
    main: (c) => ['Noise cut', c.cancelDb, 'dB'],
    read: (c) => [
      ['Leftover roar amplitude', `${c.residPct}%`],
      ['Destructive cancellation', `${c.cancelDb} dB`],
    ],
    idea: (_s, c) =>
      `Noise-canceling microphones listen to steady airplane rumble and instantly play an identical upside-down wave! At exact 180° opposition, crests & troughs add cleanly to ZERO (${c.cancelDb} dB)!`,
    goal: G(
      'Silence roaring jet cabin engine drone completely (≥ 25 dB reduction) with spot-on destructive phase alignment!',
      ['Align anti-noise generator strictly onto exact 180° opposite phase.', 'Press Flip anti-noise wave.'],
      ['Set phase angle = 180° → −34 dB quiet!'],
      (s) => s.phaseDeg === 180,
      (s, c) => `At ${s.phaseDeg}°, noise cut=${c.cancelDb} dB. Align cleanly to 180°!`
    ),
    predict: Q('Why do Active Noise-Canceling headphones crush low steady plane/bus rumbles easily, yet let sharp sudden human voices sneak through?', ['Slow long low-frequency waves stay predictable inside millisecond DSP circuits; fast jagged consonants change before speakers can match phase!', 'Foam hates bass', 'Microphones ignore vowels'], 0, 'Passive padded foam blocks high treble; active DSP anti-phase kills deep rumble!'),
    quiz: [
      Q('Wait—what happens if anti-noise DSP drifts all the way around to 0° (or 360°) IN-PHASE instead of 180°?', ['Constructive interference DOUBLES engine loudness (+6 dB louder)!', 'Total silence', 'Speakers burn'], 0, 'Why fast sub-millisecond timing accuracy matters!'),
      Q('Two equal waves colliding strictly 180° out of phase produce…', ['Destructive interference cancellation!', 'Higher pitch', 'Faster sound'], 0, 'Superposition: (+1) + (−1) = 0!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 2.2,
      secondWaveFreq: 2.2,
      amp: Math.max(8, (c.residPct / 100) * 58 + 6),
      speed: 5.5,
      col: c.residPct <= 5 ? '#059669' : '#be185d',
      unitTag: `${c.cancelDb} dB (${s.phaseDeg}°)`,
      step1: `Anti-Wave @ ${s.phaseDeg}°`,
      step2: c.residPct <= 5 ? 'Canceled Silent ✓' : `${c.residPct}% Leak`,
      banner: 'Flipping waves cleanly 180° upside-down adds crests into troughs for quiet travel!',
    }),
  }),
  makeExpLab({
    id: 'acou_hann_window',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'FFT Spectral Leakage & Smooth Hann Windowing',
    blurb: 'Chop an audio snippet abruptly with raw sharp edges vs tapering gently to zero—eliminate fake phantom frequency skirts!',
    btn: 'Compute audio FFT',
    vars: [['window', 'Clip tapering (0=Raw Box Chop, 1=Hann Taper ✓)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const sidelobeDb = s.window ? -32 : -13;
      const cleanMask = s.window === 1;
      return { sidelobeDb, cleanMask };
    },
    formula: (_s, c) => `Spectral Side-Lobe Junk = ${c.sidelobeDb} dB (${c.cleanMask ? 'Clean Sharp Peaks ✓' : 'Ugly Ringing Smear!'})`,
    main: (c) => ['Leakage floor', c.sidelobeDb, 'dB'],
    read: (c) => [
      ['Sidelobe phantom junk', `${c.sidelobeDb} dB`],
      ['Spectrum clarity', c.cleanMask ? 'Weak hidden harmonics visible ✓' : 'Drowned under box-edge smear!'],
    ],
    idea: (_s, c) =>
      `Chopping an audio frame sharply in half creates fake vertical step cliffs that spray noisy ringing skirts across the ENTIRE FFT spectrum (−13 dB)! Multiplying softly by a Hann bell curve sinks junk down to ${c.sidelobeDb} dB!`,
    goal: G(
      'Clean up phantom FFT edge smear cleanly below −30 dB so quiet hidden overtones pop right out!',
      ['Apply smooth Hann Taper Windowing (1) before running FFT.', 'Press Compute audio FFT.'],
      ['Set Window = 1 (Hann)!'],
      (_s, c) => c.cleanMask,
      () => 'Raw box chop leaks −13 dB junk! Switch Hann Taper Window ON (1)!'
    ),
    predict: Q('Why does a Fast Fourier Transform assume a finite sliced audio clip actually loops endlessly head-to-tail?', ['Periodic DFT math wraps end-to-start together; any abrupt mismatched step jump injects fake high-frequency clicks!', 'Computers love circles', 'Microphones loop'], 0, 'Tapering edges smoothly to 0 removes the periodic discontinuity cleanly!'),
    quiz: [
      Q('Applying a smooth Hann/Blackman bell window before FFT helps engineers spot…', ['Faint quiet neighboring tones hiding beside a huge loud carrier tone!', 'Louder bass', 'Faster clock speed'], 0, 'Critical in radar, sonar, audio analyzers, and radio spectrum tools!'),
      Q('For overlapping continuous audio spectrograms without losing sound energy in the tapered edges, DSP uses…', ['50% overlapping sliding windows!', 'Zero overlap', 'Deleting odd seconds'], 0, 'Hann weights at 50% hop sum identically to 1.00 everywhere!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 3.5,
      amp: s.window ? 46 : 56,
      speed: 5,
      col: s.window ? '#059669' : '#dc2626',
      unitTag: `Floor ${c.sidelobeDb} dB`,
      step1: s.window ? 'Hann Smooth Taper' : 'Sharp Rectangular Chop',
      step2: `Junk Floor ${c.sidelobeDb} dB`,
      banner: 'Tapering frame edges softly to zero bans abrupt step cliffs from smearing FFT spectra!',
    }),
  }),
  makeExpLab({
    id: 'acou_snr_quant_bits',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'ADC bit depth 6.02·N dB hiss-floor magic',
    blurb: 'Compare crunchy 8-bit retro gameboys vs silky 16-bit CD & 24-bit studio audio—every +1 bit cuts quantization static in HALF!',
    btn: 'Quantize studio ADC',
    vars: [['bits', 'Digital audio bit depth', 4, 24, 4, 16, 'bits']],
    calc: (s) => {
      // Dynamic range SNR = 6.02 * N + 1.76 dB
      const snrDb = 6.02 * s.bits + 1.76;
      const levels = Math.pow(2, s.bits);
      return { snrDb, levels };
    },
    formula: (s, c) => `${s.bits}-Bit ADC → ${c.levels.toLocaleString()} Voltage Steps · Dynamic Range = ${f(c.snrDb, 1)} dB!`,
    main: (c) => ['Dynamic range', c.snrDb, 'dB'],
    read: (c) => [
      ['Signal-to-noise ceiling', `${f(c.snrDb, 1)} dB`],
      ['Discrete voltage rungs', `${c.levels > 1e6 ? `${(c.levels / 1e6).toFixed(1)} Million` : c.levels.toLocaleString()} steps`],
    ],
    idea: (_s, c) =>
      `Each extra binary bit doubles vertical staircase rungs—adding exact +6.02 dB of quiet dynamic headroom! Retro 8-bit buzzes at 50 dB hiss, while 16-bit CD hits ${f(c.snrDb, 1)} dB whispering silently!`,
    goal: G(
      'Reach CD-quality crystal silence (> 95.0 dB dynamic range) without wasting gigabytes!',
      ['Select 16-bit or 24-bit digital depth.', 'Press Quantize studio ADC.'],
      ['16 bits × 6.02 + 1.76 = 98.1 dB!'],
      (_s, c) => c.snrDb >= 95,
      (s, c) => `${s.bits}-bit gives ${f(c.snrDb, 1)} dB hiss floor. Upgrade ≥ 16 bits!`
    ),
    predict: Q('Wait—why do recording studios track raw vocals at 24-bit (146 dB) BEFORE exporting finished songs to 16-bit CDs?', ['Massive 24-bit recording headroom lets singers whisper OR scream loudly without ever clipping peaks or boosting quiet hiss!', '24-bit runs faster', 'CDs lack treble'], 0, 'Huge headroom makes studio mixing forgiving; playback only needs 16 bits!'),
    quiz: [
      Q('Adding ONE single extra binary bit to any ADC/DAC raises signal-to-quantization-noise by…', ['~6.02 dB (2× voltage precision!)', '+1 dB', '+20 dB'], 0, 'Classic 6-dB-per-bit rule of thumb!'),
      Q('Mixing a tiny quiet sprinkle of random hiss ("Dither") before rounding 24-bit → 16-bit actually makes quiet fades…', ['Cleaner! Turning ugly harmonic distortion buzz into soft barely audible hiss!', 'Twice louder', 'Clipped flat'], 0, 'Genius psychoacoustic trick hiding quantization stairsteps!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Bit Depth', value: s.bits, max: 24, text: `${s.bits} bits` },
        { label: 'Dynamic SNR', value: c.snrDb, max: 150, text: `${f(c.snrDb, 1)} dB`, col: c.snrDb >= 95 ? '#059669' : '#be185d' },
      ],
      dialPct: c.snrDb / 150,
      dialTitle: 'ADC RANGE',
      dialText: `${f(c.snrDb, 0)}dB`,
      step1: `${s.bits}-Bit Quantizer`,
      step2: `${f(c.snrDb, 1)} dB Headroom ✓`,
      banner: 'Every extra bit doubles staircase smoothness, sinking quantization static by −6.02 dB!',
    }),
  }),
  makeExpLab({
    id: 'acou_fir_delay_echo',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Comb-filter mic slapback hollow phase dip',
    blurb: 'Mix a live voice with a 2 ms wall echo—watch constructive & destructive notches carve metallic robot comb filters!',
    btn: 'Test wall slapback',
    vars: [['delayMs', 'Echo reflection delay Δt', 0.5, 10.0, 0.5, 2.0, 'ms']],
    calc: (s) => {
      // First total cancellation notch occurs at f_notch = 1 / (2 * delay)
      const notchHz = Math.round(1000 / (2 * s.delayMs));
      return { notchHz };
    },
    formula: (s, c) => `Delay ${f(s.delayMs, 1)} ms → First Hollow Cancellation Notch @ ${c.notchHz} Hz!`,
    main: (c) => ['First dead notch', c.notchHz, 'Hz'],
    read: (c) => [
      ['Deepest frequency hole', `${c.notchHz} Hz (+ 3f, 5f…)`],
      ['Sound character', c.notchHz <= 400 ? 'Hollow tunnel phaser!' : 'Thin metallic rasp!'],
    ],
    idea: (_s, c) =>
      `Setting a podcast mic 34 cm off a bare desk bounces an echo 2.0 ms late! Whenever echo lag equals half a wave (` + '`1 / 2Δt`' + ` = ${c.notchHz} Hz), odd frequencies cancel hollow like talking inside a tin can!`,
    goal: G(
      'Sweep the first dead comb-filter notch right onto crisp 250 Hz vocal warmth to see why desk reflections muddy podcasts!',
      ['Tune wall echo delay Δt to 2.0 ms.', 'Press Test wall slapback.'],
      ['1000 ÷ (2 × 2.0 ms) = 250 Hz!'],
      (_s, c) => Math.abs(c.notchHz - 250) <= 15,
      (s, c) => `Delay ${f(s.delayMs, 1)} ms notches ${c.notchHz} Hz. Set Δt = 2.0 ms!`
    ),
    predict: Q('Why do studio sound engineers advise placing vocalists CLOSE to padded walls or boom-mounted close mics?', ['Eliminating nearby bare-desk reflection paths stops ugly metallic comb-filter notches cleanly!', 'Mics stay dry', 'Room air warms'], 0, 'Direct voice >> reflected bounce kills comb filtering!'),
    quiz: [
      Q('Why is this phenomenon called a "Comb Filter"?', ['Plotting its surviving frequency response looks exactly like regular teeth cut out of a hair comb!', 'Uses plastic teeth', 'Brushes cables'], 0, 'Equally spaced notches at f₀, 3f₀, 5f₀…!'),
      Q('Sweeping that millisecond comb-filter delay slowly up and down deliberately in electric guitar pedals creates…', ['Classic whooshing jet-plane Flanger / Chorus effects!', 'Total silence', 'Low-pass bass'], 0, 'Controlled comb delay turned into iconic rock music!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5 + 10 / s.delayMs,
      secondWaveFreq: 1.5 + 10 / s.delayMs,
      amp: 46,
      speed: 5,
      unitTag: `Notch ${c.notchHz} Hz`,
      step1: `Bounce Lag: ${f(s.delayMs, 1)} ms`,
      step2: `Dead Notch @ ${c.notchHz} Hz`,
      banner: 'Mixing direct sound + tiny millisecond wall bounce carves hollow comb-filter notches!',
    }),
  }),
  makeExpLab({
    id: 'acou_radar_chirp',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Bat & Radar linear chirp pulse compression',
    blurb: 'Sweep a low-to-high frequency chirp over long milliseconds, then matched-filter compress it into a razor-sharp distant blip!',
    btn: 'Fire chirp radar',
    vars: [['bwMhz', 'Chirp frequency sweep bandwidth B', 1, 50, 5, 25, 'MHz']],
    calc: (s) => {
      // Range resolution dR = c / (2 * B)
      const resM = 3e8 / (2 * s.bwMhz * 1e6);
      return { resM };
    },
    formula: (s, c) => `Chirp Sweep ${s.bwMhz} MHz → Target Range Sharpness = ${f(c.resM, 1)} meters!`,
    main: (c) => ['Radar resolution', c.resM, 'm'],
    read: (c) => [
      ['Minimum split target gap', `${f(c.resM, 1)} meters`],
      ['Physics link', 'Bat echolocation & airport radar! ✓'],
    ],
    idea: (_s, c) =>
      `Short microsecond blips carry tiny energy; long pulses blur close planes together! Sweeping a chirp pulse across wide ${c.resM <= 5 ? 'broad' : 'narrow'} bandwidth lets receivers correlate back razor-sharp ${f(c.resM, 1)} m range WITHOUT blinding giant power spikes!`,
    goal: G(
      'Separate two close drones flying just 3.5 meters apart via wide-bandwidth chirp radar compression!',
      ['Widen chirp sweep bandwidth cleanly ≥ 45 MHz.', 'Press Fire chirp radar.'],
      ['45–50 MHz resolves down to 3.0–3.3 meters!'],
      (_s, c) => c.resM <= 3.5,
      (s, c) => `Resolution=${f(c.resM, 1)} m at ${s.bwMhz} MHz. Sweep wider ≥ 45 MHz!`
    ),
    predict: Q('Wait—which mammal independently evolved wideband FM-chirp Matched Filter compression millions of years before human radar?', ['Hunting Echolocating Bats sweeping ultrasonic chirps down from 100 kHz to 30 kHz!', 'Whales only? Whales click/sweep too, bats classic textbook!', 'Dolphins'], 0, 'Bat neural cochleas correlate overlapping echoes down to millimeter moth wings!'),
    quiz: [
      Q('Radar range resolution c / (2B) sharpens primarily by increasing…', ['Swept Chirp Bandwidth B (MHz)', 'Pulse duration alone', 'Antenna paint'], 0, 'Wider frequency sweep = sharper time-correlation peak!'),
      Q('Matched Filtering finds weak radar echoes buried beneath loud radio static by…', ['Cross-correlating incoming noise cleanly against the exact known transmitted chirp fingerprint!', 'Amplifying random hiss', 'Turning receivers off'], 0, 'Mathematically optimal SNR detector in white Gaussian noise!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5 + s.bwMhz / 12,
      amp: 48,
      speed: 7,
      unitTag: `${s.bwMhz} MHz · ${f(c.resM, 1)}m`,
      step1: `Chirp Sweep ${s.bwMhz} MHz`,
      step2: `Sharpness ${f(c.resM, 1)} m ✓`,
      banner: 'Wide frequency-swept chirps pack long echo energy AND pinpoint sharp meter range!',
    }),
  }),
  makeExpLab({
    id: 'acou_beamform_array',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Smart-speaker phased-array microphone steering',
    blurb: 'Delay signals between 4 tiny table mics by microseconds—aim an invisible listening spotlight straight onto your voice across loud rooms!',
    btn: 'Steer mic array',
    vars: [['mics', 'Active phased-array microphones', 1, 8, 1, 4, 'mics']],
    calc: (s) => {
      const snrGainDb = 10 * Math.log10(s.mics);
      const beamWidth = Math.round(180 / Math.max(1, s.mics));
      return { snrGainDb, beamWidth };
    },
    formula: (s, c) => `${s.mics} Phased Mics → Voice SNR Boost +${f(c.snrGainDb, 1)} dB · Beam = ${c.beamWidth}° Narrow!`,
    main: (c) => ['Array SNR gain', c.snrGainDb, 'dB'],
    read: (c) => [
      ['Signal boost vs side noise', `+${f(c.snrGainDb, 1)} dB`],
      ['Focused pickup beam', `${c.beamWidth}° cone`],
    ],
    idea: (_s, c) =>
      `Smart speakers carry rings of 4–8 tiny mics with ZERO moving motors! Shifting each channel by exact microsecond sound arrival delays sums YOUR voice coherently (+${f(c.snrGainDb, 1)} dB) while canceling kitchen TV chatter cleanly!`,
    goal: G(
      'Focus a razor-sharp < 25° acoustic listening beam boosting clear voice by +9.0 dB across noisy living rooms!',
      ['Combine an 8-microphone phased array.', 'Press Steer mic array.'],
      ['8 mics give +9.0 dB SNR & 23° narrow beam!'],
      (_s, c) => c.snrGainDb >= 9.0,
      (s, c) => `${s.mics} mics gives +${f(c.snrGainDb, 1)} dB (${c.beamWidth}°). Enable all 8 mics!`
    ),
    predict: Q('How do 5G cell towers, Starlink dishes, AND Alexa smart speakers all steer narrow invisible beams with ZERO spinning motors?', ['Phased Array Time/Phase Shifting aligns waves constructively in ONLY one chosen direction!', 'Internal tiny fans', 'Mirrors spin inside'], 0, 'Electronic beamforming steers milliseconds cleanly across whole rooms or skies!'),
    quiz: [
      Q('Doubling the number of coherent phased-array mics/antennas increases signal-to-noise power ratio by…', ['+3.0 dB (2×)', '+10 dB', '0 dB'], 0, '10 log₁₀(2) = +3.01 dB!'),
      Q('Why do phone mics STILL sit spaced apart on top and bottom edges of your smartphone?', ['Allows spatial beamforming & echo noise suppression during calls/videos!', 'For symmetry only', 'Backup batteries'], 0, 'Multi-mic DSP isolates close speech cleanly!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 35,
      outDeg: Math.max(8, c.beamWidth / 2),
      transmitPct: Math.min(98, 25 + s.mics * 9),
      mediumLbl: `${s.mics} Mics (${c.beamWidth}°)`,
      step1: `${s.mics} Phased Mics`,
      step2: `+${f(c.snrGainDb, 1)} dB Voice Focus ✓`,
      banner: 'Microsecond channel delays aim one sharp acoustic spotlight without moving any parts!',
    }),
  }),
  makeExpLab({
    id: 'acou_doppler_radar_vel',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Fetal / weather Doppler ultrasound flow velocity',
    blurb: 'Bounce 5 MHz ultrasound safely off moving blood cells—measure artery blood speed straight from frequency shift!',
    btn: 'Scan blood Doppler',
    vars: [
      ['velCmS', 'Artery blood jet speed', 20, 180, 20, 80, 'cm/s'],
      ['angleDeg', 'Probe beam angle θ (0=Head-on, 75=Side)', 0, 75, 15, 30, '°'],
    ],
    calc: (s) => {
      // f_d = 2 * f0 * v * cos(theta) / c_blood(1540 m/s); f0 = 5 MHz
      const vMs = s.velCmS / 100;
      const shiftHz = Math.round(((2 * 5e6 * vMs * Math.cos((s.angleDeg * Math.PI) / 180)) / 1540));
      return { shiftHz };
    },
    formula: (_s, c) => `Blood Jet Doppler Shift = ${fm(c.shiftHz)} Hz (Audible whoosh!)`,
    main: (c) => ['Doppler shift Δf', c.shiftHz, 'Hz'],
    read: (c) => [
      ['Measured frequency shift', `${fm(c.shiftHz)} Hz`],
      ['Bloodstream flow', c.shiftHz > 4000 ? 'High narrowed jet velocity!' : 'Steady healthy pulse ✓'],
    ],
    idea: (_s, c) =>
      `Bouncing 5 MHz ultrasound off rushing red blood cells shifts echoes directly into audible speaker pitches (${fm(c.shiftHz)} Hz)—letting doctors spot narrowed clogged arteries instantly without cutting skin!`,
    goal: G(
      'Demonstrate strong accurate head-on Doppler sensing catching a 120 cm/s artery pulse cleanly above 7,000 Hz shift!',
      ['Set blood flow to 120 cm/s.', 'Align probe as head-on along flow as possible (0° or 15°).', 'Press Scan blood Doppler.'],
      ['120 cm/s at 0° produces ~7,792 Hz crisp Doppler shift!'],
      (s, c) => s.velCmS >= 120 && c.shiftHz >= 7000,
      (_s, c) => `Shift=${fm(c.shiftHz)} Hz. Scan 120+ cm/s aligned nearly head-on (0°–15°)!`
    ),
    predict: Q('Why does holding a Doppler ultrasound probe strictly PERPENDICULAR (90°) straight across an artery give ZERO flow reading?', ['Because cos(90°) = 0 — blood rushing sideways neither approaches nor recedes from the probe!', 'Skin blocks 90°', 'Blood freezes'], 0, 'Physicians angle probes ~30°–60° cleanly along vessels!'),
    quiz: [
      Q('Conveniently, Doppler shifts of 5 MHz medical ultrasound bouncing off human blood (~1 m/s) land right inside…', ['Human audible speaker range (~500–8,000 Hz) so nurses literally hear heartbeats!', 'X-rays', '0.1 Hz'], 0, 'That signature "whoosh-whoosh" in prenatal clinics IS raw Δf audio!'),
      Q('Weather NEXRAD Doppler radar spots swirling tornadoes inside dark rainstorms by measuring…', ['Raindrop velocity toward vs away inside spinning storm hooks!', 'Cloud brightness', 'Barometer heat'], 0, 'Saves thousands of lives with early tornado warnings!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: Math.min(7, 1.5 + c.shiftHz / 1800),
      amp: 46,
      speed: 4 + c.shiftHz / 2000,
      unitTag: `${fm(c.shiftHz)} Hz`,
      step1: `${s.velCmS} cm/s @ ${s.angleDeg}°`,
      step2: `Δf = ${fm(c.shiftHz)} Hz ✓`,
      banner: 'Ultrasound bouncing off rushing blood cells shifts MHz waves into audible pulse tones!',
    }),
  }),
  makeExpLab({
    id: 'acou_db_spl_dist',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Beginner',
    name: 'Inverse-square −6 dB outdoor concert sound drop',
    blurb: 'Step back from blazing 110 dB festival speakers—every doubling of outdoor distance drops sound cleanly by −6 dB!',
    btn: 'Walk back from stage',
    vars: [['distM', 'Distance from PA stack', 2, 128, 6, 16, 'm']],
    calc: (s) => {
      // Ref 112 dB at 2m -> L = 112 - 20 log10(d / 2)
      const spl = 112 - 20 * Math.log10(s.distM / 2);
      return { spl, earSafe: spl <= 85 };
    },
    formula: (s, c) => `At ${s.distM} m → Outdoor SPL = ${f(c.spl, 1)} dB (${c.earSafe ? 'Safe No-Earplug Zone ✓' : 'Loud — Wear Earplugs!'})`,
    main: (c) => ['Concert SPL', c.spl, 'dB'],
    read: (c) => [
      ['Sound level at ears', `${f(c.spl, 1)} dB SPL`],
      ['Ear safety', c.earSafe ? 'Safe < 85 dB ✓' : 'Over 85 dB hearing risk!'],
    ],
    idea: (_s, c) =>
      `Sound energy outdoors spreads across growing spherical areas (4πr²)! Doubling distance cuts pressure in half—dropping loudness by 6.0 dB every doubling (${f(c.spl, 1)} dB here)!`,
    goal: G(
      'Walk back calmly onto the grass lawn until blazing 112 dB festival speakers drop safely below 82 dB!',
      ['Step back outdoors past 64 meters from the speaker stack.', 'Press Walk back from stage.'],
      ['32× doubling past 2 m = 64 m → 5 doublings × −6 dB = 82 dB!'],
      (_s, c) => c.spl <= 82,
      (s, c) => `At ${s.distM} m, still ${f(c.spl, 1)} dB! Walk back ≥ 68 meters!`
    ),
    predict: Q('Outdoors, walking twice as far from a barking dog or stage speaker drops decibel level cleanly by…', ['~6 dB (inverse square power = ¼!)', 'Half (55 dB → 27 dB)', 'Zero'], 0, 'Every 2× distance = −6 dB cleanly in free air!'),
    quiz: [
      Q('Wait—why do tall curved vertical "Line Array" concert speakers keep loudness steadier farther back across stadiums than single boxes?', ['Vertical column alignment spreads sound cylindrically (~−3 dB/doubling) instead of wasteful spherical sky-ground waste (−6 dB)!', 'They boost voltage', 'Bass echoes backward'], 0, 'Cylindrical wave physics saves ears near the front rail while reaching the cheap seats!'),
      Q('In enclosed hard stone tunnels/rooms, sound stops fading at −6 dB once…', ['Echoed reverberant energy exceeds direct sound ("Critical Distance")', 'Walls absorb air', 'Speakers heat up'], 0, 'Why noisy restaurants stay deafening even across the room!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 2,
      xMax: 128,
      yMin: 70,
      yMax: 115,
      xLabel: 'Distance From Speaker Stack (meters)',
      yLabel: 'Sound Loudness (dB SPL)',
      fn: (d) => 112 - 20 * Math.log10(d / 2),
      curX: s.distM,
      curLabel: `${s.distM}m: ${f(c.spl, 0)} dB`,
      targetY: 85,
      targetLabel: '85 dB Safe Hearing Line',
      step1: `Distance: ${s.distM} meters`,
      step2: `${f(c.spl, 1)} dB SPL`,
      banner: 'Free-field sound spreads spherically, shedding −6.0 dB every doubling of distance!',
    }),
  }),
  makeExpLab({
    id: 'acou_binaural_itd',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Beginner',
    name: '3D Ear Microsecond Delay (ITD Localization)',
    blurb: 'Snap fingers off to your left—your brain measures tiny sub-millisecond timing gaps between ears to pinpoint 3D space instantly!',
    btn: 'Snap off-axis sound',
    vars: [['azimDeg', 'Sound angle from nose (0=Center..90=Left Ear)', 0, 90, 15, 60, '°']],
    calc: (s) => {
      // Max Woodworth ITD ~ 660 us at 90 deg: (r/c)*(theta + sin theta)
      const rad = (s.azimDeg * Math.PI) / 180;
      const itdUs = Math.round(((0.0875 / 343) * (rad + Math.sin(rad))) * 1e6);
      return { itdUs };
    },
    formula: (s, c) => `Angle ${s.azimDeg}° → Left-vs-Right Ear Delay = ${c.itdUs} microseconds!`,
    main: (c) => ['Interaural delay ITD', c.itdUs, 'µs'],
    read: (c) => [
      ['Arrival gap between ears', `${c.itdUs} µs (${f(c.itdUs / 1000, 2)} ms)`],
      ['Brain localization cue', c.itdUs < 50 ? 'Centered straight ahead!' : 'Panned cleanly left ✓'],
    ],
    idea: (_s, c) =>
      `Even though sound only crosses your 17.5 cm head in 660 microseconds, brainstem neurons detect timing lags as tiny as 15 microseconds (${c.itdUs} µs here) — powering immersive 3D spatial headphones!`,
    goal: G(
      'Measure the maximum ~660 microsecond horizontal timing cue by snapping directly off your left ear (90°)!',
      ['Move sound source straight off to 90° side ear.', 'Press Snap off-axis sound.'],
      ['90° hits max ITD ≈ 656 µs!'],
      (s) => s.azimDeg === 90,
      (s, c) => `At ${s.azimDeg}°, ITD=${c.itdUs} µs. Aim straight side 90°!`
    ),
    predict: Q('Why do stereo speakers/headphones sound flat inside your head while custom "Binaural 3D Audio" feels eerily behind & above you?', ['Binaural filters replicate natural ear-pinna notches + exact ~650 µs head-shadow HRTF timing cues!', 'Extra bass added', 'Louder treble'], 0, 'Head-Related Transfer Functions (HRTF) recreate true 3D room ear physics!'),
    quiz: [
      Q('For high treble whistles above ~2,000 Hz, timing lags turn ambiguous—so brains switch to measuring…', ['Interaural Level Difference (head casts an acoustic shadow dimming the far ear!)', 'Pitch drop', 'Air warmth'], 0, 'Duplex Theory: ITD timing rules low/mid bass; ILD head-shadow loudness rules high treble!'),
      Q('Who helps your brain tell whether a snap came from IN FRONT vs BEHIND you (where left/right ITD equals zero!)?', ['Your uniquely folded outer ear pinna sculpting tiny high-frequency elevation notches!', 'Eardrum size', 'Eyebrows'], 0, 'Why tiny folds on human ears exist!'),
    ],
    viz: (s, c) => ({
      kind: 'trajectory',
      mode: 'orbit',
      angleRad: (s.azimDeg * Math.PI) / 180,
      radiusPct: 0.72,
      speedScale: 1.0,
      emoji: '🎧',
      centerLabel: `ITD = ${c.itdUs} µs`,
      step1: `Azimuth Angle: ${s.azimDeg}°`,
      step2: `${c.itdUs} µs Ear Gap ✓`,
      banner: 'Brainstem circuits measure sub-millisecond gaps between ears to locate 3D sounds cleanly!',
    }),
  }),
  makeExpLab({
    id: 'acou_mach_shock_chladni',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Beginner',
    name: 'Chladni sand plate resonance geometry',
    blurb: 'Bow a square brass plate covered in fine sand—watch chaotic bouncing grains settle sharply onto silent standing-wave nodes!',
    btn: 'Vibrate Chladni plate',
    vars: [['mode', 'Harmonic resonance mode index m+n', 2, 10, 1, 5, 'mode']],
    calc: (s) => {
      const hz = Math.round(110 * s.mode * s.mode * 0.35);
      const loops = s.mode * 2;
      return { hz, loops };
    },
    formula: (s, c) => `Chladni Mode #${s.mode} (${c.hz} Hz) → ${c.loops} Silent Nodal Sand Loops!`,
    main: (c) => ['Resonance pitch', c.hz, 'Hz'],
    read: (c) => [
      ['Plate eigenfrequency', `${c.hz} Hz`],
      ['Geometric nodal lines', `${c.loops} quiet sand paths ✓`],
    ],
    idea: (_s, c) =>
      `Dancing violin-bowed metal tosses bouncing grains off vibrating antinodes straight onto ZERO-motion nodal lines—revealing stunning geometric signatures (${c.loops} loops at ${c.hz} Hz) used to voice concert violin tops!`,
    goal: G(
      'Excite an intricate high-order geometric lattice resonance past 1,800 Hz with 16+ silent nodal sand lines!',
      ['Drive harmonic plate frequency to high Mode #8 or higher.', 'Press Vibrate Chladni plate.'],
      ['Mode 8–10 fires crisp 2,400–3,850 Hz ornate geometries!'],
      (_s, c) => c.hz >= 1800,
      (s, c) => `Mode #${s.mode} rings at ${c.hz} Hz. Step up ≥ Mode #8!`
    ),
    predict: Q('Where does white sand gather cleanly across a vibrating Chladni metal plate?', ['Strictly along ZERO-vibration Nodal Lines where upward and downward standing waves cancel motionless!', 'At wildest loud peaks', 'Strictly in corners'], 0, 'Sand simply bounces off moving spots until resting in silence!'),
    quiz: [
      Q('Instrument makers (luthiers) sprinkle glitter or sweep Chladni patterns on hand-carved spruce violin/guitar bellies to…', ['Verify balanced symmetric vibrational modes for warm singing acoustic tone!', 'Dry wood glue', 'Polish varnish'], 0, 'Stradivari physics tested visually!'),
      Q('Slightly shifting frequency BETWEEN two exact Chladni modes causes sand patterns to…', ['Turn blurry and drift randomly because standing resonance fails to lock!', 'Sharpen twice crisp', 'Spin clockwise'], 0, 'Eigenmodes lock sharply ONLY at discrete resonant frequencies!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: s.mode * 0.75,
      amp: 50,
      speed: 3 + s.mode * 0.5,
      unitTag: `${c.hz} Hz · ${c.loops} Nodes`,
      step1: `Mode #${s.mode} @ ${c.hz} Hz`,
      step2: `${c.loops} Silent Node Lines ✓`,
      banner: 'Bouncing sand leaves moving metal antinodes to trace quiet standing-wave geometry!',
    }),
  }),
  makeExpLab({
    id: 'acou_jitter_pll',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Butterworth vs Chebyshev filter steep rolloff',
    blurb: 'Compare ultra-flat smooth audio filters against steep aggressive cutoffs that ripple passband slightly to crush adjacent radio static!',
    btn: 'Filter signal band',
    vars: [['order', 'Filter pole order N (1=Gentle..8=Brickwall)', 1, 8, 1, 4, 'poles']],
    calc: (s) => {
      const slopeDbOct = s.order * 6;
      const attenAt2fc = s.order * 6;
      return { slopeDbOct, attenAt2fc };
    },
    formula: (s, c) => `${s.order}-Pole Filter → Steep Cutoff = −${c.slopeDbOct} dB/octave!`,
    main: (c) => ['Stopband steepness', c.slopeDbOct, 'dB/oct'],
    read: (c) => [
      ['High-frequency cut rate', `−${c.slopeDbOct} dB per octave`],
      ['2× cutoff attenuation', `−${c.attenAt2fc} dB crushed`],
    ],
    idea: (_s, c) =>
      `A gentle 1-pole RC knob rolls static down slowly (−6 dB/oct), letting nearby interference bleed through! Cascading ${c.slopeDbOct / 6} active poles drops stopband noise cleanly by −${c.slopeDbOct} dB every octave!`,
    goal: G(
      'Build an anti-aliasing brickwall audio ADC filter crushing ultrasonic garbage cleanly ≥ −42 dB/octave!',
      ['Cascade filter complexity up to 7 or 8 poles.', 'Press Filter signal band.'],
      ['7 poles = −42 dB/oct; 8 poles = −48 dB/oct!'],
      (_s, c) => c.slopeDbOct >= 42,
      (s, c) => `${s.order}-pole gives −${c.slopeDbOct} dB/oct. Cascade ≥ 7 poles!`
    ),
    predict: Q('Why doesn’t EVERY audio track simply use 100-pole infinitely vertical brickwall filters?', ['Ultra-steep analog/IIR cutoffs introduce ugly phase distortion & time-smearing "Pre-ringing" transients!', 'Resistors run out', 'Too quiet'], 0, 'Audio engineers trade steepness cleanly against crisp time-domain phase!'),
    quiz: [
      Q('Each single capacitor or inductor pole in an analog filter steepens roll-off slope by…', ['−6 dB/octave (−20 dB per frequency decade!)', '−1 dB/oct', '−100 dB/oct'], 0, 'N poles = −6N dB/oct!'),
      Q('What distinguishes a classic "Butterworth" filter from a "Chebyshev" filter of equal pole order?', ['Butterworth stays "maximally flat" smooth in passband; Chebyshev trades tiny passband ripples for steeper initial drop!', 'Chebyshev drops slow', 'Only digital'], 0, 'Choose flat fidelity vs fast adjacent-channel rejection!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 0.5,
      xMax: 3.0,
      yMin: -55,
      yMax: 5,
      xLabel: 'Frequency Ratio (f / Cutoff f_c)',
      yLabel: 'Filter Gain (dB)',
      fn: (r) => -10 * Math.log10(1 + Math.pow(r, 2 * s.order)),
      curX: 2.0,
      curLabel: `2f_c: −${c.attenAt2fc} dB`,
      targetY: -40,
      targetLabel: 'Anti-Alias Stop Target',
      step1: `${s.order}-Pole Butterworth`,
      step2: `Slope −${c.slopeDbOct} dB/oct ✓`,
      banner: 'Each filter pole sharpens cutoff steepness by −6 dB/octave to slice out unwanted static!',
    }),
  }),
  makeExpLab({
    id: 'acou_spectrogram_pitch',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Voice formant vowel sculpting (A vs E vs O)',
    blurb: 'See why singing the SAME 150 Hz pitch says "AAH" vs "EEE"! Tongue & lip chambers tune two resonant Formant peaks!',
    btn: 'Shape vocal vowel',
    vars: [['vowel', 'Mouth shape (1="EEE", 2="AAH", 3="OOO")', 1, 3, 1, 2, 'vowel']],
    calc: (s) => {
      // Rough real adult F1/F2 formants!
      const f1 = s.vowel === 1 ? 280 : s.vowel === 2 ? 730 : 300;
      const f2 = s.vowel === 1 ? 2250 : s.vowel === 2 ? 1090 : 870;
      const lbl = s.vowel === 1 ? '"EEE" (High Front)' : s.vowel === 2 ? '"AAH" (Open Jaw)' : '"OOO" (Round Lips)';
      return { f1, f2, lbl };
    },
    formula: (_s, c) => `${c.lbl} → Formants F₁=${c.f1} Hz · F₂=${c.f2} Hz (Same Pitch, Different Vowel!)`,
    main: (c) => ['2nd Formant F₂', c.f2, 'Hz'],
    read: (c) => [
      ['Spoken vowel heard', c.lbl],
      ['Throat F₁ / Mouth F₂ peaks', `${c.f1} Hz / ${c.f2} Hz`],
    ],
    idea: (_s, c) =>
      `Vocal cords ONLY make one steady buzz—your tongue and lips act like movable acoustic EQ filters boosting two Formant hills (${c.f1} & ${c.f2} Hz for ${c.lbl}) so listeners recognize vowels at ANY pitch!`,
    goal: G(
      'Shape the wide bright front-tongue "EEE" vowel splitting Formant F₂ way high past 2,200 Hz while throat F₁ stays low!',
      ['Press tongue forward close to roof for "EEE" (1).', 'Press Shape vocal vowel.'],
      ['Set Vowel Shape = 1 ("EEE")!'],
      (s) => s.vowel === 1,
      (_s, c) => `Saying ${c.lbl} (F₂=${c.f2} Hz). Switch to "EEE" (1)!`
    ),
    predict: Q('Wait—why doesn’t whispering ("no vocal cord vibration at all!") stop friends from understanding EVERY vowel you say?', ['Whisper breath makes broad noisy static, and tongue/lips STILL carve the exact same F₁ & F₂ formant peaks!', 'Ears read lips only', 'Whispers keep pitch'], 0, 'Source-Filter Model separates pitch source cleanly from vocal tract vowel filter!'),
    quiz: [
      Q('Raising Formant F₂ high (>2,100 Hz) comes anatomically from…', ['Raising the tongue blade forward near the front hard palate (shrinking front mouth cavity!)', 'Opening jaw wide', 'Pursing tight lips'], 0, 'Front cavity resonance shoots up high cleanly!'),
      Q('Helium gas turns voices comic "Donald Duck" squeaky NOT by changing vocal-cord vibration speed, but by…', ['Sound flying 3× faster in light Helium shifts ALL vocal-tract F₁/F₂ formants dramatically higher!', 'Throat shrinks', 'Strings tighten'], 0, 'Vocal cords vibrate near normal pitch; fast Helium sound boosts high formants!'),
    ],
    viz: (s, c) => ({
      kind: 'meterBars',
      bars: [
        { label: 'Throat F₁ (Hz)', value: c.f1, max: 1000, text: `${c.f1} Hz`, col: '#be185d' },
        { label: 'Mouth F₂ (Hz)', value: c.f2, max: 2500, text: `${c.f2} Hz`, col: '#2563eb' },
      ],
      dialPct: c.f2 / 2400,
      dialTitle: s.vowel === 1 ? '"EEE"' : s.vowel === 2 ? '"AAH"' : '"OOO"',
      dialText: `${c.f2}Hz`,
      step1: `Shape: ${c.lbl}`,
      step2: `F₁ ${c.f1} · F₂ ${c.f2} Hz ✓`,
      banner: 'Tongue & lip chambers sculpt two F₁/F₂ resonant peaks turning throat buzz into vowels!',
    }),
  }),
  makeExpLab({
    id: 'acou_subwoofer_phase',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Beginner',
    name: 'Car subwoofer polarity wiring & bass boost',
    blurb: 'Wire one speaker red/black backwards by mistake—hear deep 60 Hz bass vanish mysteriously until flipping +/− polarity back aligned!',
    btn: 'Test stereo bass',
    vars: [['aligned', 'Speaker polarity (0=Flipped 180°, 1=Matched +/+ ✓)', 0, 1, 1, 1, '']],
    calc: (s) => {
      const dbOut = s.aligned ? 96 : 64;
      const wattsWasted = s.aligned ? 0 : 94;
      return { dbOut, wattsWasted };
    },
    formula: (_s, c) => `Polarity ${c.dbOut >= 90 ? 'In-Phase (+6 dB Sum ✓)' : 'Out-of-Phase Cancel!'} → Room Bass = ${c.dbOut} dB!`,
    main: (c) => ['Room bass output', c.dbOut, 'dB'],
    read: (c) => [
      ['Combined room SPL', `${c.dbOut} dB`],
      ['Acoustic verdict', c.dbOut >= 90 ? 'Rich punchy coherent bass ✓' : 'Thin hollow phase cancel!'],
    ],
    idea: (_s, c) =>
      `Long 60 Hz bass waves span 5.7 meters—wider than living rooms! If one speaker pushes air outward while its neighbor sucks inward (flipped +/− wires), they fight each other killing 94% of bass down to ${c.dbOut} dB!`,
    goal: G(
      'Recover full 96 dB chest-thumping room bass by fixing accidental backwards stereo speaker wiring!',
      ['Flip speaker wiring cleanly back to Matched +/+ polarity (1).', 'Press Test stereo bass.'],
      ['Set Polarity = 1 (+/+ aligned)!'],
      (_s, c) => c.dbOut >= 90,
      (_s, c) => `Bass weak (${c.dbOut} dB — 94% canceled!). Match +/+ polarity (1)!`
    ),
    predict: Q('When TWO identical speakers play the same 50 Hz bass note side-by-side IN PHASE (+/+), room loudness jumps by…', ['+6 dB (doubling pressure adds 20 log₁₀ 2 = +6 dB!)', '+1 dB', '−3 dB'], 0, 'Coherent pressure waves add cleanly (+3 dB from twin amps + +3 dB mutual acoustic coupling = +6 dB)!'),
    quiz: [
      Q('How can an easy 2-second "Bass Check" spot accidental reversed red/black speaker cables?', ['Pan music dead center; low drums suddenly vanish hollow until you swap ONE speaker’s leads!', 'Check screen tint', 'Touch wires'], 0, 'Classic studio monitor troubleshooting!'),
      Q('Because low 40 Hz sub-bass waves wrap smoothly around couches without sharp shadows, human ears…', ['Cannot pinpoint sub-80 Hz direction easily—letting ONE corner subwoofer blend seamlessly!', 'Hear bass strictly left', 'Need 8 subs'], 0, 'Why 2.1 speaker setups pack twin small satellites + one single floor sub!'),
    ],
    viz: (s, c) => ({
      kind: 'wave',
      freq: 1.5,
      amp: s.aligned ? 58 : 10,
      speed: 5,
      col: s.aligned ? '#059669' : '#dc2626',
      unitTag: `${c.dbOut} dB Bass`,
      step1: s.aligned ? 'Matched +/+ Polarity' : 'Swapped +/− Wires!',
      step2: `${c.dbOut} dB Room Bass ✓`,
      banner: 'Matched stereo speaker polarity adds long bass waves +6 dB; swapped wires cancel flat!',
    }),
  }),
  makeExpLab({
    id: 'acou_ultrasonic_hifu',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Focused ultrasound kidney-stone / brain surgery',
    blurb: 'Aim 60 gentle harmless beams from a dome around the body—crossing cleanly ONLY at one millimeter focal spot inside!',
    btn: 'Focus medical beams',
    vars: [['nBeams', 'Intersecting outer emitters', 4, 64, 12, 28, 'beams']],
    calc: (s) => {
      // Skin stays low (~1/N dose) while focal tumor spot receives coherent sum!
      const skinPct = Math.round(100 / s.nBeams);
      const focusPower = s.nBeams * 3;
      return { skinPct, focusPower };
    },
    formula: (s, c) => `${s.nBeams} Beams → Skin Burden Only ${c.skinPct}% · Deep Target = ${c.focusPower} W Focused!`,
    main: (c) => ['Focal target W', c.focusPower, 'W'],
    read: (c) => [
      ['Skin/skull exposure each beam', `Only ${c.skinPct}% of target!`],
      ['Non-invasive focal heat', `${c.focusPower} Watts concentrated cleanly ✓`],
    ],
    idea: (_s, c) =>
      `One intense beam burns healthy skin entering; spreading ${c.focusPower / 3} harmless beams across a skull helmet spares outer skin (${c.skinPct}% each!) while converging cleanly inside to break kidney stones or brain tremors WITHOUT scalpels!`,
    goal: G(
      'Deliver ≥ 150 W focused deep internal therapy cleanly while holding skin/skull exposure ≤ 2% per beam!',
      ['Activate full 52–64 dome ultrasonic transducers simultaneously.', 'Press Focus medical beams.'],
      ['≥ 52 beams gives ≥ 156 W at focal core and ≤ 2% skin load!'],
      (_s, c) => c.focusPower >= 150 && c.skinPct <= 2,
      (_s, c) => `Focus=${c.focusPower}W, Skin=${c.skinPct}%. Activate ≥ 52 emitters!`
    ),
    predict: Q('Why do Focused Ultrasound helmets & Gamma-Knife radiation spare healthy outer brain tissue while heating a tiny deep target?', ['Each individual outer beam stays far too weak to harm tissue—damage ONLY builds where all 60+ beams cross at one focal point!', 'Skin reflects ultrasound', 'Bones stop beams'], 0, 'Exact same geometric crossfire convergence protects healthy cells!'),
    quiz: [
      Q('Shock-wave Lithotripsy shatters painful kidney stones WITHOUT surgery by…', ['Focusing external underwater acoustic shockwaves straight onto brittle calcium stones!', 'Heating water', 'Magnets'], 0, 'Sound waves turn kidney stones into passable sand cleanly!'),
      Q('Why must clinical ultrasound probes smear wet conductive GEL onto patients’ skin first?', ['Air gaps reflect 99.9% of MHz ultrasound; wet gel matches skin acoustic impedance cleanly!', 'Cools motors', 'Numbs nerves'], 0, 'Acoustic impedance Z = ρ·c matching!'),
    ],
    viz: (s, c) => ({
      kind: 'beamOptics',
      inDeg: 35,
      outDeg: 18,
      transmitPct: Math.min(98, 25 + s.nBeams * 1.1),
      mediumLbl: `${s.nBeams} Dome Beams`,
      step1: `${s.nBeams} Emitters (Skin ${c.skinPct}%)`,
      step2: `${c.focusPower} W Deep Focus ✓`,
      banner: 'Crossing dozens of weak outer beams spares skin while heating exact deep medical targets!',
    }),
  }),
  makeExpLab({
    id: 'acou_dither_stair',
    topic: 'Acoustics & Signal Processing',
    lvl: 'Intermediate',
    name: 'Nyquist jitter timing & crystal clock clarity',
    blurb: 'Watch sloppy nanosecond sampling-clock wobble ("Jitter") smear crystal-clean audio spectra unless locked by stable quartz PLLs!',
    btn: 'Clock DAC audio',
    vars: [['jitterPs', 'DAC clock wobble jitter', 5, 500, 45, 50, 'ps']],
    calc: (s) => {
      // High-freq SNR limit from clock jitter t_j at f=20kHz: -20*log10(2*pi*f*t_j)
      const snrDb = Math.round(-20 * Math.log10(2 * Math.PI * 20000 * (s.jitterPs * 1e-12)));
      return { snrDb };
    },
    formula: (s, c) => `${s.jitterPs} ps Clock Jitter → 20 kHz Treble Clarity Ceiling = ${c.snrDb} dB`,
    main: (c) => ['20kHz DAC clarity', c.snrDb, 'dB'],
    read: (c) => [
      ['Treble jitter SNR ceiling', `${c.snrDb} dB`],
      ['Playback fidelity', c.snrDb >= 95 ? 'Studio transparent (>95 dB) ✓' : 'Audible phase timing blur!'],
    ],
    idea: (_s, c) =>
      `Even perfect 24-bit sample values smear high treble notes if played back at slightly wobbly micro-ticks ("Clock Jitter")! Low-noise quartz oscillators below 100 picoseconds lock crisp ${c.snrDb} dB high-frequency transparency!`,
    goal: G(
      'Achieve studio-master ≥ 105 dB high-frequency treble clarity by locking a low-jitter quartz DAC clock!',
      ['Eliminate sloppy timing wobble cleanly below 45 picoseconds.', 'Press Clock DAC audio.'],
      ['5–40 ps hits 106–124 dB jitter-free transparency!'],
      (_s, c) => c.snrDb >= 105,
      (s, c) => `At ${s.jitterPs} ps jitter, treble ceiling=${c.snrDb} dB. Lower jitter ≤ 40 ps!`
    ),
    predict: Q('Why does sampling-clock timing Jitter hurt blazing HIGH frequencies (20 kHz) 100× worse than slow bass (50 Hz)?', ['Fast steep high-frequency slopes turn tiny picosecond timing errors into huge vertical voltage errors!', 'Bass ignores clocks', 'Cables warm treble'], 0, 'Voltage error = (dV/dt) × Δt — steeper slope suffers proportionally hardest!'),
    quiz: [
      Q('Even modern gigabit fiber-optic & Ethernet cables prevent clock jitter distortion in DACs by…', ['Buffering incoming data chunks into local RAM and reading out strictly with a super-clean onboard femtosecond quartz clock!', 'Using silver paint', 'Slowing audio down'], 0, 'Asynchronous local clock re-timing beats jittery wires completely!'),
      Q('What precision timescale unit (`10⁻¹² seconds`) measures modern crystal audio clock stability?', ['Picoseconds (or Femtoseconds!)', 'Milliseconds', 'Seconds'], 0, '1 picosecond = light travels just 0.3 millimeters!'),
    ],
    viz: (s, c) => ({
      kind: 'curve',
      xMin: 5,
      xMax: 500,
      yMin: 75,
      yMax: 130,
      xLabel: 'Sample Clock Jitter Wobble (picoseconds)',
      yLabel: '20 kHz Audio Clarity (dB)',
      fn: (j) => -20 * Math.log10(2 * Math.PI * 20000 * (j * 1e-12)),
      curX: s.jitterPs,
      curLabel: `${s.jitterPs}ps: ${c.snrDb} dB`,
      targetY: 105,
      targetLabel: 'Studio Master Clarity',
      step1: `Clock Jitter: ${s.jitterPs} ps`,
      step2: `${c.snrDb} dB Treble SNR ✓`,
      banner: 'Picosecond-steady quartz clocks stop steep high-frequency waves from timing distortion!',
    }),
  }),
];

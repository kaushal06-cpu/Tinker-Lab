import type { SimDef } from '../types/sim';
import { SIMS_EX_1 } from './simsExisting1';
import { SIMS_EX_2 } from './simsExisting2';
import { SIMS_EX_3 } from './simsExisting3';
import { SIMS_EX_4 } from './simsExisting4';
import { SIMS_EX_5 } from './simsExisting5';
import { SIMS_EX_6 } from './simsExisting6';
import { SIMS_EX_7 } from './simsExisting7';
import { SIMS_EX_8 } from './simsExisting8';
import { SIMS_NEW_1 } from './simsNew1';
import { SIMS_NEW_2 } from './simsNew2';
import { SIMS_NEW_3 } from './simsNew3';
import { SIMS_NEW_4 } from './simsNew4';
import { SIMS_NEW_5 } from './simsNew5';
import { SIMS_NEW_6 } from './simsNew6';
import { SIMS_NEW_7 } from './simsNew7';
import { SIMS_NEW_8 } from './simsNew8';
import { SIMS_NEW_9 } from './simsNew9';
import { SIMS_NEW_10 } from './simsNew10';
import { SIMS_NEW_11 } from './simsNew11';
import { SIMS_NEW_12 } from './simsNew12';
import { SIMS_NEW_13 } from './simsNew13';
import { SIMS_NEW_14 } from './simsNew14';
import { SIMS_NEW_15 } from './simsNew15';
import { SIMS_NEW_16 } from './simsNew16';
import { SIMS_NEW_17 } from './simsNew17';
import { SIMS_NEW_18 } from './simsNew18';
import { SIMS_NEW_19 } from './simsNew19';
import { SIMS_EXPAND_1 } from './simsExpand1';
import { SIMS_EXPAND_2 } from './simsExpand2';
import { SIMS_EXPAND_3 } from './simsExpand3';
import { SIMS_EXPAND_4 } from './simsExpand4';
import { SIMS_EXPAND_5 } from './simsExpand5';
import { SIMS_EXPAND_6 } from './simsExpand6';
import { SIMS_EXPAND_7 } from './simsExpand7';
import { SIMS_EXPAND_8 } from './simsExpand8';
import { SIMS_EXPAND_9 } from './simsExpand9';
import { SIMS_EXPAND_10 } from './simsExpand10';
import { SIMS_EXPAND_11 } from './simsExpand11';
import { SIMS_EXPAND_12 } from './simsExpand12';
import { SIMS_EXPAND_13 } from './simsExpand13';
import { SIMS_EXPAND_14 } from './simsExpand14';
import { SIMS_EXPAND_15 } from './simsExpand15';
import { SIMS_EXPAND_16 } from './simsExpand16';

export const SIMS: SimDef[] = [
  ...SIMS_EX_1,
  ...SIMS_EX_2,
  ...SIMS_EX_3,
  ...SIMS_EX_4,
  ...SIMS_EX_5,
  ...SIMS_EX_6,
  ...SIMS_EX_7,
  ...SIMS_EX_8,
  ...SIMS_NEW_1,
  ...SIMS_NEW_2,
  ...SIMS_NEW_3,
  ...SIMS_NEW_4,
  ...SIMS_NEW_5,
  ...SIMS_NEW_6,
  ...SIMS_NEW_7,
  ...SIMS_NEW_8,
  ...SIMS_NEW_9,
  ...SIMS_NEW_10,
  ...SIMS_NEW_11,
  ...SIMS_NEW_12,
  ...SIMS_NEW_13,
  ...SIMS_NEW_14,
  ...SIMS_NEW_15,
  ...SIMS_NEW_16,
  ...SIMS_NEW_17,
  ...SIMS_NEW_18,
  ...SIMS_NEW_19,
  ...SIMS_EXPAND_1,
  ...SIMS_EXPAND_2,
  ...SIMS_EXPAND_3,
  ...SIMS_EXPAND_4,
  ...SIMS_EXPAND_5,
  ...SIMS_EXPAND_6,
  ...SIMS_EXPAND_7,
  ...SIMS_EXPAND_8,
  ...SIMS_EXPAND_9,
  ...SIMS_EXPAND_10,
  ...SIMS_EXPAND_11,
  ...SIMS_EXPAND_12,
  ...SIMS_EXPAND_13,
  ...SIMS_EXPAND_14,
  ...SIMS_EXPAND_15,
  ...SIMS_EXPAND_16,
];

export const SUBJECT_COLORS: Record<string, string> = {
  Mechanics: '#D95D28',
  Electricity: '#CA8A04',
  'Computer science': '#2563EB',
  Mathematics: '#7C3AED',
  Chemistry: '#059669',
  Biology: '#65A30D',
  'Waves & Light': '#0891B2',
  'Earth & Space': '#4F46E5',
  Economics: '#E11D48',
  'Human Body': '#DC2626',
  'Music & Sound': '#DB2777',
  Environment: '#16A34A',
  Geography: '#A16207',
  Technology: '#0284C7',
  'Art & Design': '#C026D3',
  'Brain & Mind': '#0D9488',
  'Sports Science': '#EA580C',
  Nutrition: '#D97706',
  'Robotics & Control': '#0F766E',
  'Cryptography & Security': '#B91C1C',
  'Astronomy & Astrophysics': '#4338CA',
  'Materials & Engineering': '#475569',
  'Quantum & Modern Physics': '#9333EA',
  'Fluid Dynamics & Aerodynamics': '#0369A1',
  'Probability, Games & AI': '#15803D',
  'Acoustics & Signal Processing': '#BE185D',
  'Thermodynamics & Heat': '#EA580C',
  'Optics, Lasers & Photonics': '#0284C7',
  'Data Science & Machine Learning': '#7C3AED',
  'Biomedical & Neuroengineering': '#E11D48',
  'Nuclear & Particle Physics': '#9333EA',
  'Architecture & Structural Design': '#B45309',
  'Renewable Energy & Smart Grids': '#15803D',
  'Aerospace & Rocketry': '#1D4ED8',
  'Oceanography & Marine Science': '#0E7490',
  'Botany & Plant Physiology': '#15803D',
  'Electronics & Microcontrollers': '#D97706',
};

export const SUBJECTS: string[] = Array.from(new Set(SIMS.map((s) => s.topic)));

export const SIM_BY_ID: Record<string, SimDef> = Object.fromEntries(SIMS.map((s) => [s.id, s]));

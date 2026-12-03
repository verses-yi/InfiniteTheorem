import { ALGEBRA_CONFIG, type AlgebraEquationId, type AlgebraUpgradeId } from './algebra-config.ts';

export type AlgebraSession = {
  solutions: number;
  solved: AlgebraEquationId[];
  claimed: AlgebraEquationId[];
  equipped: AlgebraEquationId[];
  upgrades: AlgebraUpgradeId[];
  deriveActions: number;
};
const MAX_SOLUTIONS = 1e300;
const credit = (session:AlgebraSession,gain:number)=>{session.solutions=Math.min(MAX_SOLUTIONS,session.solutions+gain);};

export function freshAlgebraSession(): AlgebraSession {
  return { solutions: 0, solved: [], claimed: [], equipped: [], upgrades: [], deriveActions: 0 };
}

/** Evaluate the equation independently of any game reward or unlock rule. */
export function solveLinearEquation(a: number, b: number, c: number): number | null {
  if (![a, b, c].every(Number.isSafeInteger) || a === 0) return null;
  const solution = (c - b) / a;
  return Number.isSafeInteger(solution) ? solution : null;
}

export function formatEquation(a: number, b: number, c: number) {
  const signed = b < 0 ? ` − ${Math.abs(b)}` : ` + ${b}`;
  return `${a}x${signed} = ${c}`;
}

export function algebraRate(session: AlgebraSession) {
  if (!session.solved.length) return 0;
  const slotLimit = session.upgrades.includes('engine-slot') ? 2 : 1;
  const equipped = session.equipped.slice(0, slotLimit);
  return equipped.reduce((rate, id) => {
    const engine = ALGEBRA_CONFIG.equations.find(e => e.id === id);
    return rate + (engine?.engineRate ?? 0) + (session.upgrades.includes('lemma-network') ? engine?.lemmaBonus ?? 0 : 0);
  }, 0);
}

export function advanceAlgebra(session: AlgebraSession, milliseconds: number) {
  if (Number.isSafeInteger(milliseconds) && milliseconds > 0) credit(session,algebraRate(session) * milliseconds / 1000);
}

export function canAttemptEquation(session: AlgebraSession, id: AlgebraEquationId) {
  const equation = ALGEBRA_CONFIG.equations.find(item => item.id === id);
  return Boolean(equation && !session.solved.includes(id) && !session.claimed.includes(id) && (equation.unlock === 'start' || session.solved.includes(equation.unlock as AlgebraEquationId)));
}

export function submitAlgebraAnswer(session: AlgebraSession, id: AlgebraEquationId, answer: number) {
  const equation = ALGEBRA_CONFIG.equations.find(item => item.id === id);
  if (!equation || !canAttemptEquation(session, id)) return { accepted: false, correct: false, solution: null };
  const solution = solveLinearEquation(equation.a, equation.b, equation.c);
  if (solution === null) return { accepted: false, correct: false, solution: null };
  if (!Number.isFinite(answer) || answer !== solution) return { accepted: true, correct: false, solution };

  session.solved.push(id);
  session.claimed.push(id);
  credit(session,equation.solveReward);
  if (!session.equipped.length) session.equipped = [id];
  return { accepted: true, correct: true, solution };
}

export function buyAlgebraUpgrade(session: AlgebraSession, id: AlgebraUpgradeId) {
  const upgrade = ALGEBRA_CONFIG.upgrades.find(item => item.id === id);
  if (!upgrade || session.upgrades.includes(id) || session.solutions < upgrade.cost) return false;
  if (id === 'engine-slot' && session.solved.length < 2) return false;
  session.solutions -= upgrade.cost;
  session.upgrades.push(id);
  return true;
}

export function equipAlgebraEngine(session: AlgebraSession, id: AlgebraEquationId) {
  if (!session.solved.includes(id)) return false;
  const slots = session.upgrades.includes('engine-slot') ? 2 : 1;
  session.equipped = [...session.equipped.filter(item => item !== id), id].slice(-slots);
  return true;
}

export function deriveAlgebra(session: AlgebraSession) {
  if (!session.upgrades.includes('exploration')) return false;
  credit(session,ALGEBRA_CONFIG.activeDeriveGain);
  session.deriveActions++;
  return true;
}

export function validateAlgebraSession(value: unknown): value is AlgebraSession {
  if (!value || typeof value !== 'object') return false;
  const session = value as AlgebraSession;
  const equationIds = ALGEBRA_CONFIG.equations.map(e => e.id);
  const upgradeIds = ALGEBRA_CONFIG.upgrades.map(u => u.id);
  const shapeValid=Number.isFinite(session.solutions) && session.solutions >= 0 && session.solutions<=MAX_SOLUTIONS &&
    Array.isArray(session.solved) && session.solved.every(id => equationIds.includes(id)) && new Set(session.solved).size === session.solved.length &&
    Array.isArray(session.claimed) && session.claimed.every(id => equationIds.includes(id) && session.solved.includes(id)) && new Set(session.claimed).size === session.claimed.length && session.claimed.length === session.solved.length &&
    Array.isArray(session.equipped) && session.equipped.every(id => session.solved.includes(id)) && new Set(session.equipped).size === session.equipped.length &&
    Array.isArray(session.upgrades) && session.upgrades.every(id => upgradeIds.includes(id)) && new Set(session.upgrades).size === session.upgrades.length &&
    Number.isSafeInteger(session.deriveActions) && session.deriveActions >= 0;
  if(!shapeValid)return false;
  if(session.solved.length>0&&session.equipped.length===0)return false;
  if(session.solved.includes('balance-two')&&!session.solved.includes('balance-one'))return false;
  if(session.upgrades.length>0&&!session.solved.length||session.upgrades.includes('engine-slot')&&session.solved.length<2)return false;
  if(session.equipped.length>(session.upgrades.includes('engine-slot')?2:1))return false;
  if(session.deriveActions>0&&!session.upgrades.includes('exploration'))return false;
  return true;
}

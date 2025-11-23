export interface DropCostBreakdown {
  baseCost: number;
  generationCostPerToken: number;
  totalTokens: number;
  totalCost: number;
  estimatedTimeMinutes: number;
}

const BASE_COST = 100;
const GENERATION_COST_PER_TOKEN = 5;
const SECONDS_PER_TOKEN = 0.5;

export const DROP_COST_CONSTANTS = {
  BASE_COST,
  GENERATION_COST_PER_TOKEN,
  SECONDS_PER_TOKEN,
};

export function calculateDropCost(stockLimit: number): DropCostBreakdown {
  const totalTokens = Math.max(0, Number.isFinite(stockLimit) ? Math.floor(stockLimit) : 0);
  const generationCost = totalTokens * GENERATION_COST_PER_TOKEN;
  const totalCost = BASE_COST + generationCost;
  const totalSeconds = totalTokens * SECONDS_PER_TOKEN;
  const estimatedTimeMinutes = totalSeconds === 0 ? 0 : Math.max(1, Math.round(totalSeconds / 60));

  return {
    baseCost: BASE_COST,
    generationCostPerToken: GENERATION_COST_PER_TOKEN,
    totalTokens,
    totalCost,
    estimatedTimeMinutes,
  };
}



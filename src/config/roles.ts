export const roles = {
  standard: 'standard_user',
  problem: 'problem_user',
  performance_glitch: 'performance_glitch_user',
} as const;

export type Role = keyof typeof roles;

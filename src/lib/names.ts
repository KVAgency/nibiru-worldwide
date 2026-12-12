// Names shown on screens. Kept apart from the engine so the browser does not download it.
export type Grade = 'winner' | 'rising' | 'steady' | 'weak' | 'new';
export const GRADE_NAME: Record<Grade, string> = { winner: 'Winner', rising: 'Rising', steady: 'Steady', weak: 'Weak', new: 'Too early' };
export const STAGES = ['found', 'contacted', 'replied', 'joined', 'posted', 'selling', 'no'] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_NAME: Record<Stage, string> = { found: 'To contact', contacted: 'Contacted', replied: 'Replied', joined: 'Joined', posted: 'Posted', selling: 'Selling', no: 'Not now' };

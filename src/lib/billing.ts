/** Cotas mensais de análises (cada análise = 1 chamada de IA = custo). Ajuste por variável de ambiente. */
export const FREE_LIMIT = Number(process.env.FREE_MONTHLY_ANALYSES ?? 5);
export const PRO_LIMIT = Number(process.env.PRO_MONTHLY_ANALYSES ?? 300);

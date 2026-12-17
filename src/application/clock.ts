/** Fonte de tempo injetável: em testes, basta passar uma data fixa. */
export type Clock = () => Date

export const systemClock: Clock = () => new Date()

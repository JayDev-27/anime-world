export const damp = (v, goal, rate, dt) => goal + (v - goal) * Math.exp(-rate * dt)

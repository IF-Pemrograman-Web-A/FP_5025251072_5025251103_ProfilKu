// lib/initials.js - "Nadia Prameswari" -> "NP" untuk avatar tanpa foto
export const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
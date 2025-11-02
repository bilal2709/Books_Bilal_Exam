export const toBool = (v: any) => v === true || v === 1 || v === "1" || v === "true";
export const toInt = (v: any) => {
const n = parseInt(String(v), 10);
return Number.isFinite(n) ? n : undefined;
};
export function steelWeight(diameter: number, length: number, count: number) {
  return ((diameter * diameter) / 162) * length * count;
}
export function tankCapacity(
  shape: "cylinder" | "rectangle",
  a: number,
  b: number,
  height: number,
) {
  return (
    (shape === "cylinder" ? Math.PI * (a / 2) ** 2 : a * b) * height * 1000
  );
}
export function budgetEstimate(
  area: number,
  rate: number,
  floors: number,
  contingency: number,
) {
  return Math.round(area * rate * floors * (1 + contingency / 100) * 100) / 100;
}
export function validInputs(values: number[]) {
  return values.every((n) => Number.isFinite(n) && n > 0 && n <= 100000);
}

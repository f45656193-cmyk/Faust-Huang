export function allowanceChanceLevel(chance: number) {
  if (chance < 0.4) return { label: "低", tone: "low" };
  if (chance < 0.7) return { label: "中", tone: "medium" };
  return { label: "高", tone: "high" };
}

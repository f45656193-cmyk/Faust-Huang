export function monthMonday(year: number, month: number, occurrence = 1) {
  const date = new Date(year, month - 1, 1, 12);
  date.setDate(1 + (8 - date.getDay()) % 7 + (occurrence - 1) * 7);
  return date;
}

const schoolExams = {
  1: { key: "final", title: "学校期末考试", cost: 2, san: -4 },
  2: { key: "baseline", title: "开学摸底考", cost: 1, san: -2 },
  4: { key: "monthly", title: "学校月考", cost: 1, san: -2 },
  5: { key: "midterm", title: "学校期中考试", cost: 1, san: -3 },
  6: { key: "monthly", title: "学校月考", cost: 1, san: -2 },
  7: { key: "final", title: "学校期末考试", cost: 2, san: -4 },
  9: { key: "baseline", title: "开学摸底考", cost: 1, san: -2 },
  10: { key: "monthly", title: "学校月考", cost: 1, san: -2 },
  11: { key: "midterm", title: "学校期中考试", cost: 1, san: -3 },
  12: { key: "monthly", title: "学校月考", cost: 1, san: -2 },
};

export function schoolExamForWeek(startYear: number, weekStart: Date) {
  const year = weekStart.getFullYear();
  const month = weekStart.getMonth() + 1;
  const exam = schoolExams[month as keyof typeof schoolExams];
  // The last weekly exam is the January final. Senior spring starts with
  // the first mock in the accelerated route, not a second baseline exam.
  if (!exam || year < startYear || (year === startYear && month < 9) ||
      year > startYear + 3 || (year === startYear + 3 && month > 1)) return undefined;
  return weekStart.getDate() === monthMonday(year, month, month === 2 ? 2 : 1).getDate()
    ? exam : undefined;
}

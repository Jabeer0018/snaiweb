export function gradePaper(bank, { ids, answers, penalty }) {
  if (
    !Array.isArray(ids) ||
    !ids.length ||
    ids.length > 50 ||
    new Set(ids).size !== ids.length ||
    ![0, 0.25, 0.5, 1].includes(penalty) ||
    !answers ||
    typeof answers !== "object"
  )
    throw Error("Invalid paper");
  const items = ids.map((id) => {
    const q = bank.find((x) => x.id === id);
    if (!q) throw Error("Unknown item");
    const value = String(answers[id] ?? "")
      .trim()
      .toLowerCase();
    const correct = [q.answer, ...(q.accepted || [])].some(
      (x) => String(x).trim().toLowerCase() === value,
    );
    return { id, correct, points: correct ? 1 : value ? -penalty : 0 };
  });
  return { items, score: items.reduce((n, x) => n + x.points, 0) };
}

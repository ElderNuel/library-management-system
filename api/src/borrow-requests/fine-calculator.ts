export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  if (
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(returnDate.getTime()) ||
    !Number.isFinite(ratePerDay) ||
    ratePerDay < 0
  ) {
    return 0;
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const dueDay = Date.UTC(
    dueDate.getFullYear(),
    dueDate.getMonth(),
    dueDate.getDate(),
  );
  const returnDay = Date.UTC(
    returnDate.getFullYear(),
    returnDate.getMonth(),
    returnDate.getDate(),
  );
  const daysLate = Math.max(0, Math.ceil((returnDay - dueDay) / millisecondsPerDay));

  return daysLate * ratePerDay;
}

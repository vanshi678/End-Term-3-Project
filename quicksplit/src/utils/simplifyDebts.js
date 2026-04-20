export function simplifyDebts(balances) {
  const creditors = [];
  const debtors = [];

  Object.keys(balances).forEach(p => {
    if (balances[p] > 0) creditors.push({ id: p, amount: balances[p] });
    if (balances[p] < 0) debtors.push({ id: p, amount: -balances[p] });
  });

  const transactions = [];
  let i = 0, j = 0;

  while (i < creditors.length && j < debtors.length) {
    const settle = Math.min(creditors[i].amount, debtors[j].amount);

    transactions.push({
      from: debtors[j].id,
      to: creditors[i].id,
      amount: Math.round(settle),
    });

    creditors[i].amount -= settle;
    debtors[j].amount -= settle;

    if (creditors[i].amount < 1) i++;
    if (debtors[j].amount < 1) j++;
  }

  return transactions;
}
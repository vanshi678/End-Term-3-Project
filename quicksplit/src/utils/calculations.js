export function calculateBalances(expenses, members) {
  const balances = {};
  members.forEach(uid => balances[uid] = 0);

  expenses.forEach(exp => {
    const share = exp.amount / exp.participants.length;
    exp.participants.forEach(uid => balances[uid] -= share);
    balances[exp.paidBy] += exp.amount;
  });

  return balances;
}
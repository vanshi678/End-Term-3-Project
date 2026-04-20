import { createContext, useContext, useCallback } from "react";
import { MOCK_USERS } from "../data/constants";

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const getUser = useCallback((uid) => {
    return MOCK_USERS.find((u) => u.id === uid) || null;
  }, []);

  /**
   * Compute per-member balance from a list of expenses.
   * Each expense: { paidBy: uid, amount: number, splitBetween: uid[] }
   * Returns { uid: netBalance } — positive = is owed, negative = owes
   */
  const computeBalances = useCallback((expenses, members) => {
    const bal = {};
    members.forEach((uid) => (bal[uid] = 0));

    expenses.forEach((exp) => {
      const { paidBy, amount, splitBetween } = exp;
      const split = splitBetween?.length ? splitBetween : members;
      const share = amount / split.length;

      if (bal[paidBy] !== undefined) bal[paidBy] += amount;
      split.forEach((uid) => {
        if (bal[uid] !== undefined) bal[uid] -= share;
      });
    });

    // Round to 2 decimals
    Object.keys(bal).forEach((uid) => {
      bal[uid] = Math.round(bal[uid] * 100) / 100;
    });

    return bal;
  }, []);

  /**
   * Greedy debt simplification — minimises number of transactions.
   * Returns [{ from, to, amount }]
   */
  const simplifyDebts = useCallback((balances) => {
    const creditors = [];
    const debtors   = [];

    Object.entries(balances).forEach(([uid, bal]) => {
      if (bal > 0.01)  creditors.push({ uid, amount: bal });
      if (bal < -0.01) debtors.push({ uid, amount: -bal });
    });

    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    const txns = [];
    let ci = 0, di = 0;

    while (ci < creditors.length && di < debtors.length) {
      const settle = Math.min(creditors[ci].amount, debtors[di].amount);
      txns.push({
        from:   debtors[di].uid,
        to:     creditors[ci].uid,
        amount: Math.round(settle * 100) / 100,
      });
      creditors[ci].amount -= settle;
      debtors[di].amount   -= settle;
      if (creditors[ci].amount < 0.01) ci++;
      if (debtors[di].amount   < 0.01) di++;
    }

    return txns;
  }, []);

  return (
    <AppContext.Provider value={{ getUser, computeBalances, simplifyDebts }}>
      {children}
    </AppContext.Provider>
  );
}
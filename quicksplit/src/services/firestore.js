import { db } from "./firebase";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc
} from "firebase/firestore";


// ================= GROUPS =================

// ➕ Create Group
export const createGroup = async (name) => {
  const docRef = await addDoc(collection(db, "groups"), {
    name,
    createdAt: new Date()
  });

  return {
    id: docRef.id,
    name
  };
};

// 📥 Get Groups
export const getGroups = async () => {
  const snapshot = await getDocs(collection(db, "groups"));

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// ❌ Delete Group
export const deleteGroup = async (groupId) => {
  await deleteDoc(doc(db, "groups", groupId));
};


// ================= EXPENSES =================

// ➕ Add Expense to Group
export const addExpense = async (groupId, expense) => {
  await addDoc(
    collection(db, "groups", groupId, "expenses"),
    {
      ...expense,
      createdAt: new Date()
    }
  );
};

// 📥 Get Expenses of Group
export const getExpenses = async (groupId) => {
  const snapshot = await getDocs(
    collection(db, "groups", groupId, "expenses")
  );

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// ❌ Delete Expense
export const deleteExpense = async (groupId, expenseId) => {
  await deleteDoc(doc(db, "groups", groupId, "expenses", expenseId));
};
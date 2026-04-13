import {
  IoFastFood,
  IoCarSport,
  IoGameController,
  IoCart,
  IoReceipt,
  IoMedkit,
  IoSchool,
  IoEllipsisHorizontal,
} from 'react-icons/io5';

const categories = [
  { name: 'Food', icon: IoFastFood, color: '#f97316', bgLight: '#fff7ed', bgDark: '#431407' },
  { name: 'Transport', icon: IoCarSport, color: '#3b82f6', bgLight: '#eff6ff', bgDark: '#172554' },
  { name: 'Entertainment', icon: IoGameController, color: '#8b5cf6', bgLight: '#f5f3ff', bgDark: '#2e1065' },
  { name: 'Shopping', icon: IoCart, color: '#ec4899', bgLight: '#fdf2f8', bgDark: '#500724' },
  { name: 'Bills', icon: IoReceipt, color: '#eab308', bgLight: '#fefce8', bgDark: '#422006' },
  { name: 'Health', icon: IoMedkit, color: '#10b981', bgLight: '#ecfdf5', bgDark: '#052e16' },
  { name: 'Education', icon: IoSchool, color: '#06b6d4', bgLight: '#ecfeff', bgDark: '#083344' },
  { name: 'Other', icon: IoEllipsisHorizontal, color: '#64748b', bgLight: '#f8fafc', bgDark: '#1e293b' },
];

export function getCategoryByName(name) {
  return categories.find((c) => c.name === name) || categories[categories.length - 1];
}

export default categories;

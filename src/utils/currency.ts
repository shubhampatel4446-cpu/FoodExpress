/**
 * Currency formatter for Indian Rupees (₹ / Rs.)
 */
export const CURRENCY_SYMBOL = '₹';

export const formatPrice = (amount: number | string | undefined | null): string => {
  if (amount === undefined || amount === null || isNaN(Number(amount))) {
    return '₹0';
  }
  const num = Number(amount);
  // Format cleanly with Indian Number system (e.g. ₹1,250)
  return '₹' + num.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
  });
};

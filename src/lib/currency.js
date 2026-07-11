// src/lib/currency.js

const CACHE_KEY = 'currency_rates';
const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

export const fetchRates = async (baseCurrency = 'USD') => {
  const cached = localStorage.getItem(CACHE_KEY);
  if (cached) {
    const { timestamp, rates, base } = JSON.parse(cached);
    if (base === baseCurrency && Date.now() - timestamp < CACHE_DURATION) {
      return rates;
    }
  }

  try {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    if (!response.ok) throw new Error('Failed to fetch rates');
    const data = await response.json();
    
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      base: baseCurrency,
      rates: data.rates,
    }));
    
    return data.rates;
  } catch (error) {
    console.error('Error fetching currency rates:', error);
    // Fallback to basic rates if offline
    return { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 150, AED: 3.67 };
  }
};

export const convertCurrency = (amount, fromCurrency, toCurrency, rates) => {
  if (fromCurrency === toCurrency) return amount;
  if (!rates || !rates[fromCurrency] || !rates[toCurrency]) return amount;
  
  // Convert to base, then to target
  const amountInBase = amount / rates[fromCurrency];
  return amountInBase * rates[toCurrency];
};

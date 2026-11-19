// src/lib/currency.js

const CACHE_KEY = 'currency_rates';
const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

export const fetchRates = async (baseCurrency = 'USD') => {
  const cached = localStorage.getItem(CACHE_KEY);
  if (cached) {
    const { timestamp, rates, base } = JSON.parse(cached);
    if (base === baseCurrency && Date.now() - timestamp < CACHE_DURATION) {
      return { ...rates, AED: 3.76 };
    }
  }

  try {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    if (!response.ok) throw new Error('Failed to fetch rates');
    const data = await response.json();
    const rates = { ...data.rates, AED: 3.76 };
    
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      base: baseCurrency,
      rates: rates,
    }));
    
    return rates;
  } catch (error) {
    console.error('Error fetching currency rates:', error);
    // Fallback to basic rates if offline (AED fixed at 3.76)
    return { USD: 1, EUR: 0.92, GBP: 0.79, JPY: 150, CAD: 1.35, AUD: 1.50, AED: 3.76 };
  }
};

export const convertCurrency = (amount, fromCurrency = 'USD', toCurrency = 'USD', rates = null) => {
  if (!amount || isNaN(amount)) return 0;
  if (fromCurrency === toCurrency) return amount;

  // Direct conversion handling for USD <-> AED fixed at 3.76
  if (fromCurrency === 'USD' && toCurrency === 'AED') return amount * 3.76;
  if (fromCurrency === 'AED' && toCurrency === 'USD') return amount / 3.76;

  const effectiveRates = { 
    USD: 1, 
    EUR: 0.92, 
    GBP: 0.79, 
    JPY: 150, 
    CAD: 1.35, 
    AUD: 1.50, 
    ...rates, 
    AED: 3.76 
  };

  if (!effectiveRates[fromCurrency] || !effectiveRates[toCurrency]) return amount;

  const amountInBase = amount / effectiveRates[fromCurrency];
  return amountInBase * effectiveRates[toCurrency];
};

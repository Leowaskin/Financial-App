import { GoogleGenAI } from '@google/genai';

export const extractTransactionsFromImage = async (base64Image, mimeType, apiKey) => {
  const rawKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY || '';
  const finalApiKey = rawKey.replace(/['"]/g, '').trim();
  
  if (!finalApiKey) {
    throw new Error('API key is required');
  }

  const ai = new GoogleGenAI({ apiKey: finalApiKey });

  const prompt = `
  You are a financial assistant. I am providing you with a document or a screenshot containing my day-to-day transactions.
  Please extract all the transactions you can find and return a JSON array. 
  For each transaction, determine:
  - description: A short description of what the transaction was for.
  - amount: The monetary value (use negative numbers for expenses/money spent, and positive numbers for income/money received).
  - currency: The currency of the transaction (e.g., USD, AED, EUR, GBP, JPY, CAD, AUD). Infer this from symbols or text.
  - category: Categorize the transaction into one of: 'food', 'transport', 'entertainment', 'bills', 'shopping', 'income', 'other'.
  - date: The date of the transaction if mentioned, otherwise omit this field. Format as YYYY-MM-DD.

  Return ONLY a valid JSON array of objects, with no markdown formatting or extra text. If no transactions are found, return [].
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
            {
                role: 'user',
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType
                        }
                    },
                    {
                        text: prompt
                    }
                ]
            }
        ]
    });

    const responseText = response.text;
    
    // Clean up the response in case it includes markdown code blocks
    const cleanedText = responseText.replace(/^```json/g, '').replace(/```$/g, '').trim();
    
    try {
      const transactions = JSON.parse(cleanedText);
      return Array.isArray(transactions) ? transactions : [];
    } catch (parseError) {
      console.error('Failed to parse JSON response:', cleanedText);
      throw new Error('The AI returned an invalid format. Please try again.');
    }
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
};

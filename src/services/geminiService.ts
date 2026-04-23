import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget, SavingsGoal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getFinancialInsights(
  transactions: Transaction[],
  budgets: Budget[],
  goals: SavingsGoal[]
) {
  try {
    const prompt = `
      You are a high-end personal finance consultant. Analyze the following financial data and provide 3-4 concise, actionable insights.
      
      Transactions: ${JSON.stringify(transactions.slice(-20))}
      Budgets: ${JSON.stringify(budgets)}
      Savings Goals: ${JSON.stringify(goals)}

      Identify spending habits, budget overruns, and progress toward goals.
      Offer specific recommendations for saving money based on their category spending.
      
      Return your response as a valid JSON array of objects with the following structure:
      [{ "title": string, "content": string, "type": "saving" | "alert" | "recommendation" }]
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating insights:", error);
    return [
      {
        title: "Tip",
        content: "Track your expenses consistently to see AI-powered suggestions here.",
        type: "recommendation"
      }
    ];
  }
}

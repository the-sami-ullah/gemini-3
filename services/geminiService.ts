
import { GoogleGenAI, Type } from "@google/genai";
import { Task, TaskStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Extracts structured tasks from raw text.
 */
export const extractTasksFromNotes = async (notes: string): Promise<Omit<Task, 'id'>[]> => {
  const currentDate = new Date().toISOString().split('T')[0];
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following meeting notes and extract actionable tasks. 
    Current Date: ${currentDate}.
    If relative dates (like "tomorrow", "next Monday") are mentioned, convert them to YYYY-MM-DD.
    Clean up grammar and misspellings.
    If no owner is found, set it to null.
    
    Notes:
    ${notes}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                task_name: { type: Type.STRING },
                owner: { type: Type.STRING, nullable: true },
                deadline: { type: Type.STRING, nullable: true },
                status: { type: Type.STRING, enum: Object.values(TaskStatus) }
              },
              required: ["task_name", "status"]
            }
          }
        },
        required: ["tasks"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{"tasks": []}');
    return data.tasks;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return [];
  }
};

/**
 * Generates a narrative summary based on a list of tasks.
 */
export const generateNarrativeSummary = async (tasks: Task[]): Promise<string> => {
  if (tasks.length === 0) return "No tasks to summarize.";

  const tasksJson = JSON.stringify(tasks, null, 2);
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a short, professional summary paragraph (3-4 sentences) summarizing these meeting decisions and tasks. 
    Mention the number of tasks, key owners, and any urgent deadlines. 
    Format the output as a clean text paragraph.
    
    Tasks:
    ${tasksJson}`
  });

  return response.text || "Summary unavailable.";
};

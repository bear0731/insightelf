
import { GoogleGenAI, Type } from "@google/genai";
// FIX: 'AnalysisType' is an enum, which is a runtime value, so it must be imported with a regular import, not 'import type'.
import { AnalysisType, type PainPoint, type MindMapNode } from '../types';

// IMPORTANT: The user mentioned OpenAI, but per core instructions, I am using the Google Gemini API.
// The user needs to set up their API_KEY in the environment variables.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getModel = () => {
  if (!API_KEY) {
    throw new Error("Gemini API key not found. Please set the API_KEY environment variable.");
  }
  return ai.models;
};

const PROMPT_TEMPLATES = {
  SUMMARY: "Summarize the key points of the following text in a concise and clear manner:",
  EMOTION: "Analyze the emotional tone of the following text. Identify key emotions (e.g., happiness, frustration, confusion) and provide specific examples from the text that support your analysis:",
  CAUSE_EFFECT: "Identify the cause-and-effect relationships described in the following text. List each cause and its corresponding effect clearly:",
  DATA_POINTS: "Extract any quantifiable data, statistics, or specific factual claims from the following text. List them as bullet points:",
  CONTRADICTIONS: "Identify any potential contradictions, inconsistencies, or points of tension within the following text. Explain why they appear to be contradictory:",
  RESEARCH_TOPICS: "Based on the following text, generate 3-5 potential research topics or questions that could be explored further. The topics should be insightful and encourage deeper investigation:",
  FOLLOW_UP_QUESTIONS: "You are an expert interviewer. Based on the following transcript and the interview goal, provide a list of 5 insightful follow-up questions. Categorize them into 'Extending Questions' (to elaborate on a topic) and 'Out-of-the-Box Questions' (to challenge assumptions or explore new angles).",
  PAIN_POINT_MAP: "Analyze the following interview transcript. Identify the user's context, needs, and pain points. Structure the output as a JSON array of objects, where each object has 'context', 'need', and 'painPoint' keys.",
  MIND_MAP: "Generate a hierarchical mind map from the following text. The output should be a JSON object representing the central theme and its branching sub-topics. The root object should have a 'topic' key for the main idea and a 'children' array for sub-nodes, which can be nested.",
};

export const generateAnalysis = async (
  type: AnalysisType,
  text: string,
  context: string = ''
): Promise<string> => {
  const models = getModel();
  let prompt = `${PROMPT_TEMPLATES[type]}\n\n`;

  if (type === AnalysisType.FOLLOW_UP_QUESTIONS) {
    prompt += `Interview Goal: ${context}\n\nTranscript:\n"""\n${text}\n"""`;
  } else {
    prompt += `Text:\n"""\n${text}\n"""`;
  }
  
  try {
    const response = await models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error(`Error generating ${type}:`, error);
    return `An error occurred while generating the analysis. Please check your API key and network connection.`;
  }
};

export const generatePainPointMap = async (text: string): Promise<PainPoint[]> => {
    const models = getModel();
    const prompt = `${PROMPT_TEMPLATES.PAIN_POINT_MAP}\n\nText:\n"""\n${text}\n"""`;

    try {
        const response = await models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            context: { type: Type.STRING, description: "The situation or context the user is in." },
                            need: { type: Type.STRING, description: "The underlying need or goal of the user." },
                            painPoint: { type: Type.STRING, description: "The specific problem or frustration the user is experiencing." },
                        },
                        required: ["context", "need", "painPoint"],
                    }
                }
            }
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error('Error generating Pain Point Map:', error);
        throw new Error('Failed to generate Pain Point Map.');
    }
};

export const generateMindMap = async (text: string): Promise<MindMapNode> => {
    const models = getModel();
    const prompt = `${PROMPT_TEMPLATES.MIND_MAP}\n\nText:\n"""\n${text}\n"""`;
    
    try {
        const response = await models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        topic: { type: Type.STRING, description: "The central topic of the mind map." },
                        children: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    topic: { type: Type.STRING },
                                    children: {
                                        type: Type.ARRAY,
                                        items: {
                                            type: Type.OBJECT,
                                            properties: {
                                                topic: { type: Type.STRING },
                                                children: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { topic: {type: Type.STRING } } } } // Allow some nesting
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    required: ["topic", "children"],
                }
            }
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error('Error generating Mind Map:', error);
        throw new Error('Failed to generate Mind Map.');
    }
};

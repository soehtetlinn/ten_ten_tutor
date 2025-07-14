"use server";

import { aiVideoScriptGeneration, type AiVideoScriptGenerationInput } from "@/ai/flows/ai-video-script-generation";

export async function generateScriptAction(input: AiVideoScriptGenerationInput) {
  try {
    const result = await aiVideoScriptGeneration(input);
    return { script: result.script, error: null };
  } catch (error) {
    console.error(error);
    return { script: null, error: "Failed to generate script. Please try again." };
  }
}

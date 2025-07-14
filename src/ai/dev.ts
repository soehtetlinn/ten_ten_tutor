import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-course-tags.ts';
import '@/ai/flows/generate-course-description.ts';
import '@/ai/flows/ai-video-script-generation.ts';
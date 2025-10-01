import { config } from 'dotenv';
config();

import '@/ai/flows/generate-quiz-questions.ts';
import '@/ai/flows/explain-answer.ts';
import '@/ai/flows/get-curriculum-flow.ts';

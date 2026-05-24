'use server';
/**
 * @fileOverview Denne filen implementerer en Genkit-flyt for å generere en personlig 75-dagers utfordringsplan på norsk.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CreateCustomAIPlanInputSchema = z.object({
  goals: z.string().describe('Brukerens primære mål (f.eks. "gå ned i vekt", "mental klarhet", "løpe 5 km").'),
  fitnessLevel: z.string().describe('Nåværende formnivå (f.eks. "nybegynner", "middels", "avansert").'),
  dietaryNeeds: z.string().optional().describe('Kostholdsrestriksjoner (f.eks. "vegetar", "glutenfri").'),
  wellnessFocus: z.string().optional().describe('Fokusområder (f.eks. "mindfulness", "søvn", "stress").'),
  otherPreferences: z.string().optional().describe('Andre preferanser.'),
});
export type CreateCustomAIPlanInput = z.infer<typeof CreateCustomAIPlanInputSchema>;

const CreateCustomAIPlanOutputSchema = z.object({
  planTitle: z.string().describe('Tittel på den tilpassede planen.'),
  planDescription: z.string().describe('Kort beskrivelse av planen.'),
  dailyPlans: z.array(
    z.object({
      dayNumber: z.number().int().describe('Dagnummer.'),
      theme: z.string().describe('Tema for dagen.'),
      tasks: z.array(z.string()).describe('Liste over daglige oppgaver/vaner.'),
    })
  ).describe('Array med daglige planer. Sikt på 75 dager.'),
});
export type CreateCustomAIPlanOutput = z.infer<typeof CreateCustomAIPlanOutputSchema>;

export async function createCustomAIPlan(input: CreateCustomAIPlanInput): Promise<CreateCustomAIPlanOutput> {
  return createCustomAIPlanFlow(input);
}

const planGenerationPrompt = ai.definePrompt({
  name: 'planGenerationPrompt',
  input: { schema: CreateCustomAIPlanInputSchema },
  output: { schema: CreateCustomAIPlanOutputSchema },
  prompt: `Du er en ekspert coach spesialisert på personlig velvære og 75-dagers utfordringer. Målet ditt er å generere en omfattende og motiverende 75-dagers plan på NORSK, tilpasset brukerens spesifikke mål.

Generer en plan for 75 dager. For hver dag, oppgi et dagnummer, et konsist tema, og en liste over spesifikke, handlingsorienterte oppgaver/vaner. Sørg for at planen er progressiv og balansert. All tekst må være på NORSK.

Brukerens mål: {{{goals}}}
Formnivå: {{{fitnessLevel}}}
{{#if dietaryNeeds}}Kosthold: {{{dietaryNeeds}}}{{/if}}
{{#if wellnessFocus}}Fokus: {{{wellnessFocus}}}{{/if}}
{{#if otherPreferences}}Andre ønsker: {{{otherPreferences}}}{{/if}}

Vennligst sørg for at utdataene følger JSON-skjemaet strengt.`,
});

const createCustomAIPlanFlow = ai.defineFlow(
  {
    name: 'createCustomAIPlanFlow',
    inputSchema: CreateCustomAIPlanInputSchema,
    outputSchema: CreateCustomAIPlanOutputSchema,
  },
  async (input) => {
    const { output } = await planGenerationPrompt(input);
    if (!output) {
      throw new Error('Kunne ikke generere en tilpasset AI-plan.');
    }
    return output;
  }
);

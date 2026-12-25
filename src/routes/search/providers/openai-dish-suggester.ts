import OpenAI from 'openai';
import { DishSuggester } from '../search.types';

const NO_DISH = 'ERROR';

const INSTRUCTIONS = `You will get a list of food ingredients, or just the name of a food. Reply with the name of one dish the user can cook with them.
The ingredients can be in any language. Always name the dish in English.
You can ignore ingredients that are not needed.
If the list contains anything that is not food, or no dish fits, reply with "${NO_DISH}".
Reply with only the dish name or ${NO_DISH}. Do not add explanations.`;

const EXAMPLES: [ingredients: string, reply: string][] = [
  ['eggs, leftover rice, scallions', 'Egg fried rice'],
  ['eggs, salt, pepper', 'Fried eggs'],
  ['samsung phone, onion, garlic', NO_DISH],
  ['How is the weather today?', NO_DISH],
];

export class OpenAIDishSuggester extends DishSuggester {
  constructor(private readonly openai: OpenAI) {
    super();
  }

  async suggest(ingredients: string): Promise<string | null> {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4',
      n: 1,
      messages: [
        { role: 'system', content: INSTRUCTIONS },
        ...EXAMPLES.flatMap(([example, reply]) => [
          { role: 'user' as const, content: example },
          { role: 'assistant' as const, content: reply },
        ]),
        { role: 'user', content: ingredients },
      ],
    });
    const reply = completion.choices[0]?.message.content ?? '';
    if (reply.includes(NO_DISH)) return null;
    return reply.trim().replace(/^["']+|["'.]+$/g, '') || null;
  }
}

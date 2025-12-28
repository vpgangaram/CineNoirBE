import OpenAI from 'openai';

const ollama = new OpenAI({
    baseURL: 'http://localhost:11434/v1',
    apiKey: 'ollama',
});

export const AIService = {
    async generateJSON(systemPrompt: string, userContent: string) {
        const completion = await ollama.chat.completions.create({
            model: "llama3", // Ensure you ran 'ollama pull llama3'
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userContent }
            ],
            temperature: 0.2,
            response_format: { type: "json_object" }
        });

        const content = completion.choices[0].message.content || "{}";
        return JSON.parse(content);
    }
};
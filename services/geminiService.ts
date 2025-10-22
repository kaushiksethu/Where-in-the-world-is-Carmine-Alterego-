import { GoogleGenAI, Type, Modality } from "@google/genai";
import { RoundData, RevealData, Clue } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const parseJsonFromResponse = (text: string) => {
    const match = text.match(/```json\n([\s\S]*?)\n```/);
    if (match && match[1]) {
        try {
            return JSON.parse(match[1]);
        } catch (e) {
            console.error("Failed to parse JSON from markdown", e);
        }
    }
    try {
        return JSON.parse(text);
    } catch(e) {
        console.error("Failed to parse JSON from text", e);
        throw new Error("Invalid JSON response from API");
    }
};

const generateImage = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        }
    }
    console.error("Image generation failed for prompt:", prompt);
    throw new Error("Image generation failed.");
};


export async function getNewRound(): Promise<RoundData> {
    // Step 1: Get location and prompts for generating clue images
    const roundSetupSchema = {
        type: Type.OBJECT,
        properties: {
            locationName: { type: Type.STRING, description: "The name of the city or country." },
            locationType: { type: Type.STRING, enum: ['CITY', 'COUNTRY'], description: "Whether the location is a 'CITY' or a 'COUNTRY'." },
            imagePrompts: {
                type: Type.ARRAY,
                description: "An array of three detailed prompts for an AI image generator, from hardest to easiest clue.",
                items: { type: Type.STRING }
            }
        },
        required: ['locationName', 'locationType', 'imagePrompts']
    };

    const setupPrompt = `You are a game master for the geography trivia game "Where in the world is Carmine Alterego?".
    1.  Randomly select a famous global location. It must be either a major CITY or a COUNTRY.
    2.  For this location, create three detailed prompts for an AI image generator. These prompts must result in images that are clues for the location, progressing from hard to easy difficulty.
        - Hard clue prompt: An obscure or highly specific cultural, historical, or architectural detail.
        - Medium clue prompt: A unique flora/fauna, local cuisine, a famous but non-global landmark, or a distinct regional custom.
        - Easy clue prompt: A globally famous, instantly recognizable landmark or national symbol.
    Return ONLY a JSON object that adheres to the provided schema. Do not include markdown formatting.`;

    const setupResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: setupPrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: roundSetupSchema,
        },
    });
    
    const setupData = parseJsonFromResponse(setupResponse.text);
    const { locationName, locationType, imagePrompts } = setupData;

    // Step 2: Generate images and then create descriptions for each clue
    const clues: Clue[] = await Promise.all(
        imagePrompts.map(async (imagePrompt: string): Promise<Clue> => {
            const imageUrl = await generateImage(imagePrompt);

            const descriptionPrompt = `Based on this image for a geography game, write a single, concise, and intriguing one-sentence clue. The clue should be like a riddle. The secret location is ${locationName}.`;
            
            // Extract base64 data for the API call
            const [header, base64Data] = imageUrl.split(',');
            const mimeType = header.match(/:(.*?);/)[1];

            const descriptionResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        { inlineData: { mimeType, data: base64Data } },
                        { text: descriptionPrompt }
                    ]
                },
            });
            const description = descriptionResponse.text.trim().replace(/^"|"$/g, '');

            return { description, image: imageUrl };
        })
    );

    return {
        locationName,
        locationType,
        clues,
    };
}

export async function validateGuess(userGuess: string, correctLocation: string): Promise<{ isCorrect: boolean }> {
    const validateGuessSchema = {
        type: Type.OBJECT,
        properties: {
            isCorrect: { type: Type.BOOLEAN, description: "Whether the user's guess is correct." }
        },
        required: ['isCorrect']
    };

    const prompt = `I am a player in a geography game. The correct answer is "${correctLocation}". My guess is "${userGuess}".
    Is my guess correct? Consider common misspellings or alternative names. For example if the answer is "United States" and the guess is "USA", it is correct.
    Respond with ONLY a JSON object with a single key "isCorrect" which is a boolean.`;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: validateGuessSchema,
        },
    });

    return parseJsonFromResponse(response.text);
}

export async function getRevealDetails(locationName: string, locationType: string): Promise<RevealData> {
    const revealDetailsSchema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING, description: "An engaging summary of the location." }
        },
        required: ['summary']
    };

    const summaryPrompt = `Provide a descriptive summary of the visual and geographic features for ${locationName}, a ${locationType}.
    The summary should be engaging and make the user feel like they are flying in to the location, like a Google Earth tour.
    It should mention key landmarks, natural features, and the overall atmosphere of the place.
    Keep it to one paragraph.
    Return the response ONLY in a valid JSON format that adheres to the provided schema. Do not include markdown formatting.`;

    const summaryResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: summaryPrompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: revealDetailsSchema,
        },
    });

    const summaryData = parseJsonFromResponse(summaryResponse.text);
    const summary = summaryData.summary;

    // Generate images for the reveal screen based on the summary
    const inspirationalImagePrompt = `Based on the following description, create a beautiful, high-quality, National Geographic-style photograph that captures the essence of ${locationName}: "${summary}". The image should be iconic, visually stunning, and focus on a key feature or atmosphere described in the text.`;
    const geographicImagePrompt = `A satellite view photograph of ${locationName}, in the style of Google Earth, clearly showing its main geographical features, topography, and layout from above.`;

    const [inspirationalImage, geographicImage] = await Promise.all([
        generateImage(inspirationalImagePrompt),
        generateImage(geographicImagePrompt),
    ]);
    
    return {
        summary,
        inspirationalImage,
        geographicImage,
    };
}
import { GoogleGenAI, Type } from "@google/genai";
import type { EnergyInsights, FirebaseSensorData } from '../types';

let ai: GoogleGenAI | null = null;
let initError: string | null = null;

try {
    // The API key is provided by the environment variable `process.env.API_KEY`.
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
} catch (error) {
    console.error("Error initializing GoogleGenAI:", error);
    const message = error instanceof Error ? error.message : "An unknown error occurred during AI initialization.";
    initError = `Failed to initialize AI service: ${message}. Ensure the API_KEY environment variable is set correctly.`;
}


const recommendationsSchema = {
    type: Type.OBJECT,
    properties: {
        immediate: {
            type: Type.STRING,
            description: "1-2 actionable recommendations for immediate energy savings based strictly on the live data. E.g., 'The lights are on but the room is bright enough'. Use bullet points if more than one. If none, state 'N/A'."
        },
        efficiency: {
            type: Type.STRING,
            description: "1-2 general efficiency tips that are relevant to the devices currently in use. E.g., 'Consider upgrading to LED lights for long-term savings'. Use bullet points. If none, state 'N/A'."
        },
        automation: {
            type: Type.STRING,
            description: "1-2 ideas for smart automation rules. E.g., 'An automation could turn off the projector if no motion is detected for 15 minutes'. Use bullet points. If none, state 'N/A'."
        },
        cost: {
            type: Type.STRING,
            description: "1-2 tips focused on direct cost reduction, without specifying currency. E.g., 'Running the AC at a higher temperature can significantly reduce your next bill.' Use bullet points. If none, state 'N/A'."
        },
        maintenance: {
            type: Type.STRING,
            description: "1-2 relevant maintenance tips for devices currently in use to improve efficiency. E.g., 'Clean the AC filter to improve airflow.' Use bullet points. If none, state 'N/A'."
        },
        upgrades: {
            type: Type.STRING,
            description: "1-2 suggestions for hardware upgrades that could provide significant long-term savings. E.g., 'Upgrading to a smart thermostat could optimize AC usage.' Use bullet points. If none, state 'N/A'."
        },
        safety: {
            type: Type.STRING,
            description: "1-2 critical safety warnings based on the data. E.g., 'Unusually high voltage detected, which could damage appliances.' If none, state 'N/A'."
        },
        environmental: {
            type: Type.STRING,
            description: "1-2 tips linking energy savings to environmental impact. E.g., 'Using the fan instead of the AC saves approximately X kg of CO2 per hour.' Use bullet points. If none, state 'N/A'."
        }
    },
    required: ["immediate", "efficiency", "automation", "cost", "maintenance", "upgrades", "safety", "environmental"]
};

const summarizeHistoricalData = (data: FirebaseSensorData[]): string => {
    if (data.length === 0) return "No historical data available.";

    const avgPower = data.reduce((sum, d) => sum + d.power, 0) / data.length;
    const peakPower = Math.max(...data.map(d => d.power));
    const avgTemp = data.reduce((sum, d) => sum + d.temperature, 0) / data.length;
    const avgOccupancy = data.reduce((sum, d) => sum + d.occupancy, 0) / data.length;
    const acOnDuration = (data.filter(d => d.acOn).length / data.length) * 100;

    return `
- Data points analyzed: ${data.length}
- Average Power: ${avgPower.toFixed(1)} W
- Peak Power: ${peakPower.toFixed(1)} W
- Average Temperature: ${avgTemp.toFixed(1)}°C
- Average Occupancy Level: ${avgOccupancy.toFixed(1)}
- A/C was active during ${acOnDuration.toFixed(0)}% of the monitored period.`;
};


export const generateEnergyInsights = async (
    latestSensorData: FirebaseSensorData,
    historicalData: FirebaseSensorData[],
    customPrompt: string
): Promise<EnergyInsights> => {
    if (initError) {
        throw new Error(initError);
    }
    if (!ai) {
        throw new Error("AI service is not available.");
    }

    const historicalSummary = summarizeHistoricalData(historicalData);

    let prompt = `
    You are an AI energy optimization assistant for an educational building.

    First, analyze the provided historical sensor data summary to understand recent trends.
    Historical Data Summary:
    ${historicalSummary}

    Based on this historical context, generate a "weeklyReport" (a 1-2 sentence summary of overall energy trends) and "alerts" for any consistent anomalies (e.g., 'High power usage detected overnight for the past three days').

    Next, analyze the following real-time sensor data, keeping the historical context in mind:
    - Temperature: ${latestSensorData.temperature}°C
    - Humidity: ${latestSensorData.humidity}%
    - Occupancy: ${latestSensorData.occupancy}
    - Light Level: ${latestSensorData.lightLevel} lx
    - Power: ${latestSensorData.power} W
    - Voltage: ${latestSensorData.voltage} V
    - Door: ${latestSensorData.doorOpen ? 'Open' : 'Closed'}
    - Devices On: Fans (${latestSensorData.fansOn}), AC (${latestSensorData.acOn}), Lights (${latestSensorData.lightsOn}), Projector (${latestSensorData.projectorOn})

    Finally, using BOTH the historical context and the live data, provide a JSON object for "recommendations".
    `;

    if (customPrompt && customPrompt.trim() !== '') {
        prompt += `\nThe user has a specific focus: "${customPrompt.trim()}". Prioritize recommendations related to this.`;
    }

    prompt += `
    Provide a single JSON object with the structure: "weeklyReport", "alerts", and "recommendations".
    For "alerts", if none, state "No anomalies detected. System operating efficiently."
    For "recommendations", if a category has no relevant advice, state "N/A".
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        weeklyReport: { type: Type.STRING },
                        alerts: { type: Type.STRING },
                        recommendations: recommendationsSchema,
                    },
                    required: ["weeklyReport", "alerts", "recommendations"]
                },
            },
        });
        
        const jsonString = response.text.trim();
        const parsedResult = JSON.parse(jsonString);

        if (!parsedResult.weeklyReport || !parsedResult.alerts || !parsedResult.recommendations) {
            throw new Error("Received incomplete or malformed insights from AI.");
        }

        return parsedResult as EnergyInsights;

    } catch (error) {
        console.error("Error generating insights with Gemini:", error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to generate insights. The AI model may be overloaded or the data is invalid. Details: ${errorMessage}`);
    }
};
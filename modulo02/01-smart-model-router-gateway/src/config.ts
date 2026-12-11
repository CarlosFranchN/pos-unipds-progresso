console.assert(
    process.env.OPENROUTER_API_KEY,
    'OPENROUTER API KEY is not set in env variables'
)

export type ModelConfig = {
    apiKey : string;
    httpReferer: string;
    xTitle: string;
    port: number;
    models: string[];
    temperature: number;
    maxTokens: number;
    systemPrompt: string;

    provider : { 
        sort : {
            by : string;
            partition: string;
        }
    };
}

export const config : ModelConfig = {
    apiKey : process.env.OPENROUTER_API_KEY!,
    httpReferer: 'http://pos-ia-carlos.com',
    xTitle: 'SmartModelRouterGateway',
    port: 3000,
    models: [
        // 
        'nvidia/nemotron-3-ultra-550b-a55b:free',
        'liquid/lfm-2.5-2.6b:free',
        'google/gemma-4-26b-a4b-it:free'
    ],
    temperature: 0.2,
    maxTokens: 50,
    systemPrompt: 'You are a helpful assistant.',

    provider : {
        sort: {
            // by: 'price',
            by : 'latency',
            partition: 'none'
        }
    }
}
import assert from "node:assert";
import { test } from "node:test";
import { createServer } from "../src/server.ts";
import { config } from "../src/config.ts";
import { type LLMResponse, OpenRouterService } from "../src/openroutrService.ts";


console.assert(
    process.env.OPENROUTER_API_KEY,
    'OPENROUTER API KEY is not set in env variables'
)

test("Routes to cheapes model by default",async () => {
    const customConfig = {
        ...config,
        provider : {
            ...config.provider,
            sort :{
                ...config.provider.sort,
                by : 'price'
            }
        }
    }
    const routerServicer = new OpenRouterService(customConfig)
    const app = createServer(routerServicer)
    const response = await app.inject({
        method: 'POST',
        url: '/chat',
        body: {
            question : "Qual é a capital do Ceara?"
        }
    })
    assert.equal(response.statusCode, 200)
    const body = response.json() as LLMResponse

    console.log()

})
test("Routes to highest throughput model by default",async () => {
    const customConfig = {
        ...config,
        provider : {
            ...config.provider,
            sort :{
                ...config.provider.sort,
                by : 'throughput'
            }
        }
    }
    const routerServicer = new OpenRouterService(customConfig)
    const app = createServer(routerServicer)
    const response = await app.inject({
        method: 'POST',
        url: '/chat',
        body: {
            question : "Qual é a capital do Ceara?"
        }
    })
    assert.equal(response.statusCode, 200)
    const body = response.json() as LLMResponse

    console.log()

})

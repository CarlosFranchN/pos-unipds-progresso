import assert from "node:assert";
import { test } from "node:test";
import { createServer } from "../src/server.ts";




test('command Upper transforms message into UPPERCASE', async() =>{
    const app = createServer()
    const msg = 'make this message UPPER please'
    const expected = msg.toUpperCase()
    const response = await app.inject({
        method: 'POST',
        url: '/chat',
        body: {
            question : msg
        }
    })
    assert.equal(response.statusCode, 200)
    assert.equal(response.body, expected)
})
test('command lower transforms message into LOWERCASE', async() =>{
    const app = createServer()
    const msg = 'make this message LOWeR please'
    const expected = msg.toLowerCase()
    const response = await app.inject({
        method: 'POST',
        url: '/chat',
        body: {
            question : msg
        }
    })
    assert.equal(response.statusCode, 200)
    assert.equal(response.body, expected)
})
test('command unknown shows fallback message', async() =>{
    const app = createServer()
    const msg = 'make this message UNKNOWN please'
    const expected = "Comando desconhecido, HOUSTON WE MAY HAVE A PROBLEM"
    const response = await app.inject({
        method: 'POST',
        url: '/chat',
        body: {
            question : msg
        }
    })
    assert.equal(response.statusCode, 200)
    assert.equal(response.body, expected)
})
// console.assert(
//     process.env.OPENROUTER_API_KEY,
//     'OPENROUTER API KEY is not set in env variables'
// )

// test("Routes to cheapes model by default",async () => {
//     const app = createServer()
//     const response = await app.inject({
//         method: 'POST',
//         url: '/chat',
//         body: {
//             question : "Qual é a capital do Ceara?"
//         }
//     })
//     assert.equal(response.statusCode, 200)


//     console.log()

// })
// test("Routes to highest throughput model by default",async () => {


//     const app = createServer()
//     const response = await app.inject({
//         method: 'POST',
//         url: '/chat',
//         body: {
//             question : "Qual é a capital do Ceara?"
//         }
//     })
//     assert.equal(response.statusCode, 200)


//     console.log()

// })

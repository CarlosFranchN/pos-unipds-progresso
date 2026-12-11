
import { createServer } from "./server.ts";



const app = createServer()

await app.listen({port: 3000, host: '0.0.0.0'})

// app.inject({
//     method: 'POST',
//     url: '/chat',
//     body: {
//         question : "Qual é a capital do Ceara?"
//     }
// }).then((response) =>{
//     console.log('Responde Status code: ' , response.statusCode)
//     console.log('Responde Body: ' , response.body)
// })
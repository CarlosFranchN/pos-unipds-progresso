import Fastify from "fastify";
import { OpenRouterService } from "./openroutrService.ts";


export const createServer = (routerService: OpenRouterService) => {
    const app = Fastify({
        logger: false
    });

    app.post("/chat", {
        schema: {
            body: {
                type: 'object',
                required : ['question'],
                properties: {
                    message: { type: 'string' , minLength: 5 }
                }
            }
        }
    } , async (request, reply)=> {
        try{
            const {question} = request.body as {question: string}
            const response = await routerService.generate(question)
            reply.send(response)
        }
        catch(e){
            console.log('Erro handling request', e)
            return reply.code(500).send({error: 'Internal Server Error'})
        }
    })
    return app
}
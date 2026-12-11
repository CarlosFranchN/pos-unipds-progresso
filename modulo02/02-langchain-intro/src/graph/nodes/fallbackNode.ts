import { AIMessage, SystemMessage } from "langchain";
import { type GraphState } from "../graph.ts";

export function fallbackNode(state: GraphState) : GraphState {
    const responseText = "Comando desconhecido, HOUSTON WE MAY HAVE A PROBLEM"
    const fallbackMessage = new AIMessage(responseText).content.toString()

    return {
        ...state,
        output: responseText,
        messages: [
            ...state.messages,
            new SystemMessage("Fallback node executed"),
            // fallbackMessage
        ]
    }
}
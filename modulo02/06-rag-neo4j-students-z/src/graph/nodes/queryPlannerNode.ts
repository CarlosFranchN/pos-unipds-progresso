import { getSystemPrompt, getUserPromptTemplate, QueryAnalysisSchema } from '../../prompts/v1/queryAnalyzer.ts';
import { OpenRouterService } from '../../services/openrouterService.ts';
import type { GraphState } from '../graph.ts';

export function createQueryPlannerNode(llmClient: OpenRouterService) {

  return async (state: GraphState): Promise<Partial<GraphState>> => {

    try {
      const systemPrompt = getSystemPrompt()
      const userPrompt = getUserPromptTemplate(state.question!)

      const {data, error} = await llmClient.generateStructured(
        systemPrompt,
        userPrompt,
        QueryAnalysisSchema
      )

      if (error){
        console.log('Falha ao analisar a query, ');
        return {
          ... state,
          error,
          isMultiStep: false,
        }
      }

      if (data?.requiresDecomposition && !!data.subQuestions?.length) {
        const subQuestionFormatted = data.subQuestions.map((q:string, i:number) => `\n ${i+1}. ${q}`).join('')
        console.log(`Complex Query - ${data.subQuestions.length} steps: ${subQuestionFormatted}`);
        
        return {
          // ...state
          
          isMultiStep:  true,
          subQuestions: data.subQuestions,
          currentStep: 0,
          subQueries: [],
          subResults: []

        }
      }
      return {
        ...state,
      };
    } catch (error: any) {
      console.error('❌ Error analyzing query:', error.message);
      return {
        ...state,
        isMultiStep: false,
      };
    }
  }
}

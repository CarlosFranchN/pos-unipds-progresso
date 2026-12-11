import { tool } from "@langchain/core/tools";
import csvtojson from 'csvtojson'
import { describe } from "node:test";
import { z } from 'zod/v3'

export function getCSVTOJSONTool() {
    return tool (
        async ({ csvText }) => {
            const result = await csvtojson().fromString(csvText)
            console.log(`[getCSVToJSONTool] conversion result finished` , result.length, "records");

            return JSON.stringify(result)
            
        },
        {
            name: "csv_to_json",
            description: "Convert CSV to JSON format",
            schema: z.object({
                csvText: z.string().describe('Csv data to be converted to JSON formart')
            })
        }
    )
}
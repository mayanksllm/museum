import { OpenRouter } from '@openrouter/sdk';
import { callModel, tool } from '@openrouter/agent';
import { z } from 'zod';

// 1. Initialize the OpenRouter client with your API key
const client = new OpenRouter({
  apiKey: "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"
});

// 2. Define a custom tool for the agent to use
const getMuseumInfoTool = tool({
  name: 'get_museum_info',
  description: 'Get details about a specific museum exhibition hall',
  inputSchema: z.object({
    hallName: z.string().describe('The name of the museum exhibition hall'),
  }),
  execute: async ({ hallName }) => {
    console.log(`\n[Agent executing tool 'get_museum_info' for hall: "${hallName}"]`);
    
    // Mock database lookup
    const info = {
      "Greek Antiquities": "Features sculptures from the classical period, including statues of Athena and Zeus.",
      "Renaissance Masterpieces": "Contains paintings from Michelangelo and Leonardo da Vinci.",
      "Modern Immersive 3D": "A cutting-edge gallery utilizing WebGL and interactive 3D visualizations."
    };

    return {
      hall: hallName,
      details: info[hallName] || "A beautiful gallery with historical artifacts."
    };
  },
});

async function main() {
  console.log("Starting OpenRouter Agent...");
  console.log("Asking agent to describe the Greek Antiquities hall...\n");

  // 3. Call the model with the tool
  // The agent will automatically recognize it needs to fetch info, run the tool, and return the final summary.
  const result = callModel(client, {
    model: 'openrouter/owl-alpha',
    input: 'Describe what exhibits are featured in the "Greek Antiquities" hall and write a short summary.',
    tools: [getMuseumInfoTool],
  });

  // Consume the text stream from the agent
  const textStream = result.getTextStream();
  for await (const chunk of textStream) {
    process.stdout.write(chunk);
  }
  console.log("\n\nAgent loop completed successfully!");
}

main().catch(console.error);

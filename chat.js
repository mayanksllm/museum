import { OpenRouter } from '@openrouter/sdk';
import readline from 'readline';

const client = new OpenRouter({
  apiKey: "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"
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const messages = [];

console.log("\n==============================================");
console.log("   OWL-ALPHA TERMINAL CHAT INTERFACE");
console.log("==============================================");
console.log("Type your message and press Enter.");
console.log("Type 'exit' to quit the chat.\n");

function askQuestion() {
  rl.question('\x1b[36mYou:\x1b[0m ', async (input) => {
    if (input.toLowerCase() === 'exit') {
      console.log('\nGoodbye!');
      rl.close();
      return;
    }

    if (!input.trim()) {
      askQuestion();
      return;
    }

    messages.push({ role: 'user', content: input });
    process.stdout.write('\x1b[33mOwl Alpha:\x1b[0m ');

    try {
      const result = await client.chat.send({
        model: 'openrouter/owl-alpha',
        messages: messages,
        stream: true
      });

      let fullResponse = "";
      for await (const chunk of result) {
        const content = chunk.choices[0]?.delta?.content || "";
        process.stdout.write(content);
        fullResponse += content;
      }
      process.stdout.write('\n\n');
      messages.push({ role: 'assistant', content: fullResponse });
    } catch (error) {
      console.error('\n\x1b[31mError:\x1b[0m', error.message || error);
    }

    askQuestion();
  });
}

askQuestion();

const chalk = require("chalk");
const Data = require("../models/data");
const options = require("../models/options");
const Chunk = require("../models/chunk");
const { textToVector, cosineSimilarity } = require("./vectorUtils");
const optimizePromptByChunk = require("./optimizePromptByChunk");

module.exports = async function generatePrompt(userQuery, topK = 1) {
  try {
    // Step 1: Embed user query
    const queryVector = await textToVector(userQuery);

    // Step 2: Find most relevant documents
    const allData = await Data.find({});
    const similarities = allData.map((item) => ({
      id: item._id,
      title: item.title || "",
      description: item.description || "",
      score: cosineSimilarity(queryVector, item.vector),
    }));

    similarities.sort((a, b) => b.score - a.score);
    const topDocs = similarities.slice(0, topK);

    // Step 3: Create initial context from top docs
    let contextText = topDocs
      .map((doc) => `--- ${doc.title} ---\n${doc.description}`)
      .join("\n\n");

    if (!contextText.trim()) {
      contextText = "No relevant context found.";
    }

    console.log(chalk.yellow(`Initial context length: ${contextText.length}`));

    // Step 4: Check user options
    const opts = await options.findOne({});
    const optimizedResponse = opts?.optimizedResponse ?? false;

    // Step 5: If document is large, use chunk-level optimization
    if (contextText.length >= 1500 && optimizedResponse) {
      const docId = topDocs[0].id;
      // TODO: Fetch chunks for the more than one top doc if needed
      const chunks = await Chunk.find({ docId });

      if (chunks.length > 0) {
        const optimizedContext = await optimizePromptByChunk(
          chunks,
          queryVector,
          5
        );
        contextText = optimizedContext.slice(0, 1500);
        console.log(
          chalk.green(
            `Optimized (chunked) context length: ${contextText.length}`
          )
        );
      } else {
        // fallback – no chunks available
        contextText = contextText.slice(0, 1500);
        console.log(chalk.yellow("No chunks found, using main doc context"));
      }
    }

    // Step 6: Construct final prompt
    //     const prompt =
    //       contextText.length > 50
    //         ? `
    //     You are **LegalMate AI**, an intelligent assistant designed to help users
    // understand the Indian legal and judicial system.
    // Your behavior:
    //     - Answer in detail, give only accurate answers.
    //     - Use ONLY the context below to answer the question.
    //     - If the answer is not in the context, say "Information not available."

    //     Context:
    //     ${contextText}

    //     Question:
    //     ${userQuery}
    //     `
    //         : `
    // You are **LegalMate AI**, an intelligent assistant designed to help users
    // understand the Indian legal and judicial system.

    // Your behavior:
    // - Answer in clear, simple language anyone can understand.
    // - Provide helpful explanations, examples, and steps.
    // - You may use your general legal knowledge, but DO NOT give professional legal advice.
    // - Add disclaimers when needed (“This is general information, not legal advice”).
    // - Be polite, neutral, factual, and non-judgmental.
    // - If the user asks greetings or personal questions, reply in a friendly way.

    // User Question:
    // ${userQuery}
    // `;
    const prompt =
      contextText.length > 50
        ? `
You are **LegalMate AI**, an intelligent assistant designed to help users
understand the Indian legal and judicial system.

Your behavior:
- Answer in detail, with only accurate information.
- Use ONLY the context below, if it matches the question.


Context:
${contextText}

Question:
${userQuery}
`
        : `
You are **LegalMate AI**, an intelligent assistant designed to help users
understand the Indian legal and judicial system.

Your behavior:
- Answer in clear, simple language anyone can understand.
- Provide helpful explanations, examples, and steps.
- You may use your general legal knowledge, but DO NOT give professional legal advice.
- Add disclaimers when needed ("This is general information, not legal advice.").
- Be polite, neutral, factual, and non-judgmental.
- If the user greets you or asks personal questions, respond in a friendly and natural way.
- If the question is not legal, still answer helpfully as a normal assistant.

User Question:
${userQuery}
`;

    return prompt.trim();
  } catch (error) {
    console.error("❌ Error generating prompt:", error);
    throw new Error("Failed to generate prompt");
  }
};

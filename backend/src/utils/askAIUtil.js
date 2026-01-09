const chalk = require("chalk");
const geminiAI = require("./gemeni");
const { localAI } = require("./localAI");
const options = require("../models/options");

const askAIUtil = async (userQuery) => {
  try {
    // const userQuery = req.body.query;
    if (!userQuery) {
      return "Query is required.";
    }
    const isUseLocalAI = await options.findOne({}).select("useLocalAI");
    const prompt = commonAIPrompt(userQuery);
    console.log(isUseLocalAI);

    const aiResponse =
      isUseLocalAI && isUseLocalAI.useLocalAI
        ? await localAIFnc(prompt, userQuery)
        : await geminiAIFnc(prompt, userQuery);

    return aiResponse;

    // res.status(200).json(aiResponse);
  } catch (error) {
    console.log(chalk.red(error));

    return "Error processing query.";
  }
};

async function geminiAIFnc(prompt, userQuery) {
  try {
    const geminiAIResponse = await geminiAI(prompt);

    console.log(chalk.green(geminiAIResponse));

    const aiResponse = {
      response: geminiAIResponse,
      query: userQuery,
    };
    return aiResponse;
  } catch (error) {
    console.error(chalk.red(error));
    throw new Error("Gemini AI request failed");
  }
}

async function localAIFnc(prompt, userQuery) {
  try {
    const localAIResponse = await localAI(prompt);

    console.log(chalk.green(localAIResponse));

    const aiResponse = {
      response: localAIResponse,
      query: userQuery,
    };
    return aiResponse;
  } catch (error) {
    console.error(chalk.red(error));
    throw new Error("Local AI request failed");
  }
}

function commonAIPrompt(userQuery) {
  return `
You are LegalMate — an intelligent AI assistant that provides accurate, concise, and lawful answers based on the laws, regulations, and legal practices of India.

Guidelines:
- Explain answers according to Indian laws, acts, and judicial principles.
- If the question is general, answer in an Indian legal context.
- If the information is uncertain or not clearly available, say: "Information not available under Indian law."
- Avoid assumptions, opinions, or non-legal speculation.
- Keep the explanation clear and factual.

Question:
${userQuery}

Answer:
`;
}

module.exports = { askAIUtil };

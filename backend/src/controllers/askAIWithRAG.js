const chalk = require("chalk");
const geminiAI = require("../utils/gemeni");
const generatePrompt = require("../utils/generatePrompt");
const { localAI } = require("../utils/localAI");
const options = require("../models/options");

module.exports = async (req, res) => {
  try {
    const userQuery = req.body.query;

    if (!userQuery) {
      return res.status(400).json({ message: "Query is required." });
    }
    const isUseLocalAI = await options.findOne({}).select("useLocalAI");

    const prompt = await generatePrompt(userQuery);

    console.log(chalk.red(`Use local AI model: ${isUseLocalAI.useLocalAI}`));

    const aiResponse = isUseLocalAI.useLocalAI
      ? await localAIFnc(prompt, userQuery)
      : await geminiAIFnc(prompt, userQuery);

    res.status(200).json(aiResponse);
  } catch (error) {
    console.log(chalk.red(error));

    return res
      .status(500)
      .json({ message: "Error processing query.", error: error.message });
  }
};

async function geminiAIFnc(prompt, userQuery) {
  try {
    const geminiAIResponse = await geminiAI(prompt);

    console.log(chalk.yellow(geminiAIResponse));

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

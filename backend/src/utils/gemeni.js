const { GoogleGenAI } = require("@google/genai");
const { geminiToken } = require("../constants");
const options = require("../models/options");
const chalk = require("chalk");

module.exports = async function geminiAI(content) {
  try {
    console.log("Content sent to Gemini AI:", content);

    const getAPIKeyOptions = await options.findOne({}).select("geminiAPIKey");
    const geminiAPIKey = getAPIKeyOptions.geminiAPIKey;
    console.log(chalk.red(geminiAPIKey));

    const ai = new GoogleGenAI({
      apiKey:
        geminiAPIKey !== null && geminiAPIKey !== ""
          ? geminiAPIKey
          : geminiToken,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: content,
    });
    console.log(response.text);
    return response.text;
  } catch (error) {
    console.error("Error occurred while communicating with Gemini AI:", error);
    throw new Error(error.message);
  }
};

const chalk = require("chalk");
let pipeline; // dynamically imported
let generator;

/**
 * Load local text-generation model
 */
async function loadModel() {
  console.log(
    chalk.yellow("Loading model... This may take a minute the first time.")
  );

  if (!pipeline) {
    // ✅ ESM → CJS bridge
    const transformers = await import("@xenova/transformers");
    pipeline = transformers.pipeline;
  }

  generator = await pipeline("text-generation", "Xenova/pythia-410m");

  // Alternative models (keep commented)
  // generator = await pipeline("text-generation", "Xenova/distil-gpt2");
  // generator = await pipeline("text-generation", "Xenova/TinyLlama-1.1B-Chat-v1.0");
  // generator = await pipeline("text-generation", "Xenova/stablelm-2-zephyr-1_6b");

  console.log(chalk.green("Local AI Model loaded successfully!"));
}
async function localAI(content) {
  try {
    console.log("Content sent to Local AI:", content);

    // const ai = new GoogleGenAI({
    //   apiKey: geminiToken,
    // });

    // const response = await ai.models.generateContent({
    //   model: "gemini-2.5-pro",
    //   contents: content,
    // });
    if (!generator) {
      throw new Error("Model not loaded");
    }

    if (!content || content.trim().length === 0) {
      throw new Error("Content is empty");
    }

    const result = await generator(content, {
      max_new_tokens: 100,
      temperature: 0.7,
    });

    // console.log("Hellloooooooo");

    // console.log(chalk.bgCyanBright(result));
    // console.log(chalk.bgCyanBright(JSON.stringify(result)));

    console.log(result[0].generated_text);
    return result[0].generated_text;
  } catch (error) {
    console.error("Error occurred while communicating with Local AI:", error);
    throw new Error("Local AI request failed");
  }
}

module.exports = { loadModel, localAI };

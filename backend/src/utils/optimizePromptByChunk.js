const { cosineSimilarity } = require("./vectorUtils");

module.exports = async function optimizePromptByChunk(
  chunks,
  queryVector,
  topChunks = 3
) {
  try {
    const similarities = [];

    for (let item of chunks) {
      const score = cosineSimilarity(queryVector, item.vector);
      similarities.push({
        text: item.text || "",
        score: score,
      });
    }

    console.warn(similarities);

    similarities.sort((a, b) => b.score - a.score);

    const finalChunks = similarities.slice(0, topChunks);

    const contextText = finalChunks
      .map((chunk, i) => `--- Context #${i + 1} ---\n${chunk.text}`)
      .join("\n\n");

    return contextText;
  } catch (error) {
    console.error("Error optimizing prompt by chunk:", error);
    throw error;
  }
};

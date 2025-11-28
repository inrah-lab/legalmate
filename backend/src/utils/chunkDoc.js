const Chunk = require("../models/chunk");
const { textToVector } = require("./vectorUtils");

function chunkText(text, maxChunkSize = 800) {
  const parts = text.split(/(?<=[.?!])\s+|\n+/);
  const chunks = [];
  let chunk = "";

  for (const part of parts) {
    if ((chunk + part).length > maxChunkSize) {
      chunks.push(chunk.trim());
      chunk = part;
    } else {
      chunk += " " + part;
    }
  }

  if (chunk.trim().length > 0) chunks.push(chunk.trim());
  return chunks;
}

async function vectorizeChunks(chunks) {
  try {
    const result = [];
    for (const chunk of chunks) {
      const vector = await textToVector(chunk);
      result.push({ text: chunk, vector });
    }
    return result;
  } catch (error) {
    console.error("Error vectorizing chunks:", error);
    throw error;
  }
}

async function insertChunksToDB(docId, chunksWithVectors) {
  try {
    // Add index and bulk insert
    const chunkDocs = chunksWithVectors.map((chunk, i) => ({
      docId,
      text: chunk.text,
      vector: chunk.vector,
      index: i,
    }));
    await Chunk.insertMany(chunkDocs);
  } catch (error) {
    console.error("Error inserting chunks to DB:", error);
    throw error;
  }
}

module.exports = async function chunkDoc(data) {
  try {
    const chunks = chunkText(data.description);
    const chunksWithVectors = await vectorizeChunks(chunks);
    await insertChunksToDB(data._id, chunksWithVectors); // ✅ use data._id
    console.log(
      `✅ Inserted ${chunksWithVectors.length} chunks for doc: ${data.title}`
    );
  } catch (error) {
    console.log("Error creating chunks:", error);
    throw error;
  }
};

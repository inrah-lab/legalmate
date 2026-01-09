const vosk = require("vosk");
const fs = require("fs");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");

vosk.setLogLevel(0);
ffmpeg.setFfmpegPath(ffmpegPath);

const MODEL_PATH =
  "/Users/faisal/projects/Inrah/legalmate/backend/src/models/vosk-model-small-en-us-0.15";

const SAMPLE_RATE = 16000;

if (!fs.existsSync(MODEL_PATH)) {
  throw new Error("❌ Vosk model folder not found");
}

const model = new vosk.Model(MODEL_PATH);

function convertToWav(input, output) {
  return new Promise((resolve, reject) => {
    ffmpeg(input)
      .audioChannels(1)
      .audioFrequency(SAMPLE_RATE)
      .audioCodec("pcm_s16le")
      .format("wav")
      .output(output)
      .on("end", resolve)
      .on("error", reject)
      .run();
  });
}

async function speechToText(inputPath) {
  const wavPath = inputPath + ".wav";

  await convertToWav(inputPath, wavPath);

  const rec = new vosk.Recognizer({
    model,
    sampleRate: SAMPLE_RATE,
  });

  const stream = fs.createReadStream(wavPath, { highWaterMark: 4096 });

  for await (const chunk of stream) {
    rec.acceptWaveform(chunk);
  }

  const result = rec.finalResult();

  rec.free();
  fs.unlinkSync(wavPath);

  return result.text || "";
}

module.exports = { speechToText };

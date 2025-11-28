const mongoose = require("mongoose");

const optionsSchema = new mongoose.Schema({
  optimizedResponse: {
    type: Boolean,
    default: true,
  },
  useLocalAI: {
    type: Boolean,
    // default: true,
    default: false,
  },
  geminiAPIKey: {
    type: String,
    default: "AIzaSyDA_sVfamtImuKDtg1z1sM6pFpl8Fv8YJs",
  },
});

module.exports = mongoose.model("Options", optionsSchema);

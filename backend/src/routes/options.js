const express = require("express");
const router = express.Router();
const getOptions = require("../controllers/getOptions");
const setOptions = require("../controllers/setOptions");
const setOptimizedResponseOption = require("../controllers/setOptimizedResponseOption");
const setUseLocalAIOption = require("../controllers/setUseLocalAIOption");
const setGeminiAPIKeyOption = require("../controllers/setGeminiAPIKeyOption");

router.get("/", getOptions);
router.post("/", setOptions);
router.post("/optimizedResponse", setOptimizedResponseOption);
router.post("/useLocalAIOption", setUseLocalAIOption);
router.post("/geminiAPIKey", setGeminiAPIKeyOption);

module.exports = router;

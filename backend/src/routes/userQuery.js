const express = require("express");
const router = express.Router();
const askAIWithRAG = require("../controllers/askAIWithRAG");
const askAI = require("../controllers/askAI");

router.post("/askAI", askAI);
router.post("/askAIWithRAG", askAIWithRAG);

module.exports = router;

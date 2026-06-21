const express = require("express");
const mongoose = require("mongoose");
// const loginRoutes = require("../.bin/login.js (route folder)");
const optionRoutes = require("./routes/options");
const dataEntryRoutes = require("./routes/dataEntry");
const userQueryRoutes = require("./routes/userQuery");
const { initEmbedder } = require("./utils/vectorUtils");
const cors = require("cors");
const { loadModel } = require("./utils/localAI");
const options = require("./models/options");
const audioCallRoutes = require("./routes/audioCall");
const os = require("os");

const app = express();
// app.use(express.json());
app.use(express.json({ limit: "10mb" }));

app.use(
  cors({
    origin: "*",
  }),
);
// const uri = "mongodb+srv://rahaman:rahaman29@cluster0.ahngmh4.mongodb.net";
const uri = "mongodb://127.0.0.1:27017/legalmate";

mongoose
  .connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected to Atlas"))
  .catch((err) => console.error("MongoDB connection error:", err));

const init = async () => {
  await initEmbedder();
  console.log("Embedder initialized");
  /// INFO: conditionally load local AI model based on user settings, this need to re run the server
  // const isUseLocalAI = await options.findOne({}).select("useLocalAI")
  //   .useLocalAI;
  // if (isUseLocalAI) {
  // await loadModel();
  // console.log("Local AI model initialized");
  // }
  await loadModel();
  console.log("Local AI model initialized");
};
init().catch((err) => console.error("Initialization error:", err));
// app.use("/api/login", loginRoutes);
app.use("/api/options", optionRoutes);
app.use("/api/data", dataEntryRoutes);
app.use("/api/query", userQueryRoutes);
app.use("/api/call", audioCallRoutes);

const PORT = process.env.PORT || 3000;
function getLocalIP() {
  const nets = os.networkInterfaces();

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        return net.address;
      }
    }
  }
  return "127.0.0.1";
}

// app.listen(PORT, "0.0.0.0", () => {
//   console.log(`Server is running on port ${PORT}`);
//   console.log(`→ Network:  http://${getLocalIP()}:${PORT}`);
// });
app.listen(3000, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`→ Network:  http://${getLocalIP()}:${PORT}`);
});

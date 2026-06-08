const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const mainRoutes = require("./routes/main-routes");

const app = express();
const port = process.env.PORT;

app.use(cors());
app.use(express.json());

// Serve tune images from the Tune/ directory
app.use("/tunes", express.static(path.join(__dirname, "Tune")));

app.use("/", mainRoutes);

app.listen(port, () => console.log("Server running on port", port));

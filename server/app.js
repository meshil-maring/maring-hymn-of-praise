const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const mainRoutes = require("./routes/main-routes");

dotenv.config();

const app = express();
const port = process.env.PORT;

app.use(cors());
app.use(express.json());

app.use("/", mainRoutes);

app.listen(port, () => console.log("Server running on port", port));

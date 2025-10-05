const express = require("express");
const cors = require("cors");
const router = require("./controllers/routes");
require("dotenv").config();
const errorHandler = require("./errors/errorHandler");
const serverless = require("serverless-http");

const app = express();
const corsOptions = {
  origin: [process.env.FRONTEND_URL],
};

const logger = (req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(logger);
app.use(router);
app.use(errorHandler);

// app.listen(process.env.PORT, () => {
//     console.log(`Server started on port ${process.env.PORT}`);
// })

module.exports.handler = serverless(app);

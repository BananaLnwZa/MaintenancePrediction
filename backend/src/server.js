require("dotenv").config();
const express = require("express");
const cors = require("cors");

const testRoutes = require("./routes/test");
const dashboardRoutes = require("./routes/dashboard.routes");
const reportRoutes = require("./routes/report.routes");
const errorHandler = require("./middlewares/errorHandler");
const predictiveRoutes = require('./routes/predictive.routes')

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/test", testRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/report", reportRoutes);
app.use('/api/predictive', predictiveRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
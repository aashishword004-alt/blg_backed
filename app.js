import express from "express";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import connectDB from "./database/db.js"
import userRoutes from "./routes/usersroute.js";


dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}));


connectDB();

app.use("/api/users", userRoutes);


const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
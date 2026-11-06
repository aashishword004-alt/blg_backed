import dotenv from 'dotenv';
dotenv.config();
import express from "express";
import bodyParser from "body-parser";
import connectDB from "./database/db.js"
import userRoutes from "./routes/usersroute.js";
import categoryRoutes from "./routes/categoryroute.js"


const app = express();


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}));
connectDB();

app.use("/api/users", userRoutes);
app.use("/api/category",categoryRoutes);


const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
import dotenv from 'dotenv';
dotenv.config();
import express from "express";
import bodyParser from "body-parser";
import cors from 'cors'
import connectDB from "./database/db.js"
import userRoutes from "./routes/usersroute.js";
import categoryRoutes from "./routes/categoryroute.js"
import postrouter from "./routes/postrouter.js"
import commentroutes  from './routes/commentroute.js'
import likerouters from './routes/likerouter.js'
import adminroutes from './routes/adminroute.js'
import savepostroutes from './routes/savepostroute.js'
const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}));
import path from "path";
app.use("/uploads", express.static(path.resolve("uploads")));
connectDB();

//users
app.use("/api/users", userRoutes);

// category
app.use("/api/category",categoryRoutes);

// post
app.use("/api/post",postrouter);

// comment
app.use("/api/comment" , commentroutes);

// like
app.use('/api/like',likerouters);

// Admin 
app.use('/api',adminroutes);

// post Route
app.use('/api',savepostroutes);


const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);});
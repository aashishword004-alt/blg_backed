import dontenv from 'dotenv'
dontenv.config()
import mongoose  from "mongoose";

const connectDB  = async () =>{
    try{
    
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connect Successfully");
    
    }
    catch(e){
       console.log('error in database connection' + e.message);

    }

}
export default connectDB;
import mongoose  from "mongoose";
const connectDB  = async () =>{
    try{
    
        await mongoose.connect("mongodb://127.0.0.1:27017/blog");
        console.log("MongoDB Connect Successfully");
    
    }
    catch(e){
       console.log('error in database connection' + e.message);

    }

}
export default connectDB;
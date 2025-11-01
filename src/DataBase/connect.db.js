import mongoose from "mongoose";

const connectDB = async () => {
    try{
        const uri = process.env.DB_URI;
        const res = await mongoose.connect(uri);
        console.log(res.models);
    }
    catch(err){
        console.log(`The Error is ${err}`);
    }
}
export default connectDB ;
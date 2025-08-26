//database connection always has some error
//db connection takes sometime


import mongoose, { connect } from "mongoose"
import {DB_NAME} from "../constants.js"

const connectDB = async ()=>{
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)

        console.log("mongo db connected");
        
    } catch (error) {
        console.log("MongoDB connection error ", error);
        process.exit(1)
    }
}

export default connectDB
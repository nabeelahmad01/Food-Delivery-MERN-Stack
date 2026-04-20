import mongoose from "mongoose";

export const connectDB= async ()=>{
    await mongoose.connect('mongodb+srv://na619277:0761071@cluster0.ouy7vyh.mongodb.net/?appName=Cluster0').then(()=>console.log('DB Connected'))
}
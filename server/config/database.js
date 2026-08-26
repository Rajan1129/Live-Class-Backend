import mongoose from 'mongoose'

const connectDb = async ()=>{
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI);
    } catch (err){
        console.error(err.message)
        process.exit(1)
    }
}

export default connectDb;


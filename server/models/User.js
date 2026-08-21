import mongoose from 'mongoose'
import bcryptjs from 'bcryptjs'


const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true, 'Please Provide name'],
        trim:true,
        maxlength:[50, "Name cannot be more than 50 Character"]
    },
    email: {
    type: String,
    required: [true, "Please provide an email"],
    trim: true,
    unique: true,
    lowercase: true,
    match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email"
    ]
},
    password:{
        type:String,
        required:[true, 'Please provide name'],
        minlength:[6, 'Password must be 6 character'],
        select:false,
    }
},{
    timestamps:true
})


//hash the passwordbefore  savong in database
userSchema.pre('save', async function(){
    if(!this.isModified('password')){
        return
    }

    const salt = await bcryptjs.genSalt(12);
    this.password = await bcryptjs.hash(this.password, salt)
})

userSchema.methods.matchPassword = async function(enteredPassword){
    return await bcryptjs.compare(enteredPassword, this.password);
}

export default mongoose.model('User', userSchema)
const mongoose = require("mongoose");
const userSchema=new mongoose.Schema({
    name:{
        type :String,
        required :true,
        minlength:[3,"name should be minimum of 3 char"],
    },
    email:{
        type:String,
        required:[true,"email is required"],
        lowercase:true,
        trim:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
        minlength:8
    },
    age:{
        type:Number,
        required:true,
        min:18
    },
    role:{
        type:String,
        default:"user"
    }
})
module.exports=mongoose.model("User",userSchema);
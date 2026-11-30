const User=require("../models/user")
const registerUser= async(req, res)=>{
    try{
        const { name, email, password, age}=req.body
        const data=new User({
            name,
            email,
            password,
            age
        })
        await data.save()
        res.status(200).json({
            succeee:true,
            message:"Data stored successfully",
            data: data
        })
    }catch(error){
        res.status(500).json({
            success: false,
            message:"Registration Failed",
            data: error
        })
    }
}
module.exports={registerUser}
const User = require("../models/user")
const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body
        if(!name || !email || !password || !age){
            return res.status(400).json({
                success: false,
                message: "all fields are required"
            })
        }
        const existinguser = await User.findOne({email})
        console.log(existinguser)
        if(existinguser){
            return res.status(409).json({
                success: false,
                message: "user already exists",
                data: email
            })
        }
        const data = new User({
            name,
            email,
            password,
            age
        })
        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })
    }catch(error){
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginUser = async(req,res) => {
    try{
        const {email, password} = req.body;

    const user = await User.findOne({email})
    if(!user){
        return res.status(400).json({
            success: false,
            message: "no user id found"
        })
    }
    if(user.password !== password){
        return res.status(400).json({
            success: false,
            message: "password is wrong"
        })
    }
    res.status(200).json({
        success: true,
        message: "login success",
        user: {
            id: user._id,
            name: user.name,
            password: user.password,
            email: user.email,
            age: user.age
        }
    })
    } catch(error){
        res.status(500).json({
            success:false,
            message: error
        })
    }
}
module.exports = {registerUser, loginUser}
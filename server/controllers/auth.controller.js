import User from "../models/user.model.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"
export const googleAuth=async (req,res)=>{
try {
    if(mongoose.connection.readyState!==1){
        return res.status(503).json({
            message:"Database is unavailable. Check MongoDB Atlas Network Access and try again."
        })
    }
    const {name,email,avatar}=req.body
    if(!email){
        return res.status(400).json({
            message:"email is required"
        })
    }
    let user=await User.findOne({email})
    if(!user){
      user=await User.create({name,email,avatar})
    }
    const token=await jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"7d"})

    res.cookie("token",token,{
        httpOnly:true,
        secure:false,
        sameSite:"strict",
        maxAge:7*24*60*60*1000
    })

    return res.status(200).json(user)
} catch (error) {
    
    return res.status(500).json({message:`google auth error ${error}`})
}
}


export const logOut=async (req,res)=>{
try {
     res.clearCookie("token",{
        httpOnly:true,
        secure:false,
        sameSite:"strict"
    })

    return res.status(200).json({message :"log out successfully"})
} catch (error) {
    return res.status(500).json({message:`log out error ${error}`})
}
}
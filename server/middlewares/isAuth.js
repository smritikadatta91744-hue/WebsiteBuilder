import jwt from "jsonwebtoken"
import User from "../models/user.model.js"
import mongoose from "mongoose"
const isAuth=async (req,res,next)=>{
try {
    const token=req.cookies.token
    if(!token){
        req.user=null
        return next()
    }
    if(mongoose.connection.readyState!==1){
        return res.status(503).json({
            message:"Database is unavailable. Check MongoDB Atlas Network Access and try again."
        })
    }
     const decoded=jwt.verify(token,process.env.JWT_SECRET)
     req.user=await User.findById(decoded.id)
     next()
} catch (error) {
    return res.status(500).json({message:"invalid token"})
}
}

export default isAuth

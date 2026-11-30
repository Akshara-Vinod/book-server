//REGISTER
const users=require('../model/userModel')
const bCrypt=require('bcrypt')
const jwt=require('jsonwebtoken')

//register
exports.registerController=async(req,res)=>{
    console.log("Inside register Controller");
    const{username,email,password}=req.body
    try{
        
        const existinguser=await users.findOne({email})
        if(existinguser){
            res.status(409).json("user already exist..please login")
        }else{
            let encryptPassword=await bCrypt.hash(password,10)
            const newUser=await users.create({
                username,email,password:encryptPassword
            })
            res.status(201).json(newUser)
        }

    }catch(err){
        res.status(405).json("error")
    }
}

//login controller



exports.loginController=async(req,res)=>{
    console.log("INSIDE LOGIN CONTROLLER");
    //req bodyku akkath email,password
    const{email,password}=req.body
    //users enna collection
    try{
        const existingUser=await users.findOne({email})
        if(existingUser){
            //bCrypt.compare for compare
            const isPasswordMatch=await bCrypt.compare(password,existingUser.password)
            if(isPasswordMatch){
                //for browser identification we use token for that generation we use jwt.sign
                //in token creation inside sign,, unique key(mail and role passed as object) and secret key
                const token=jwt.sign({userMail:email,role:existingUser.role},process.env.jwtSecret)
                //for getting inside frontend
                res.status(200).json({user:existingUser,token})
            }else{
                res.status(409).json("Invalid Password")
            }
        }else{
                res.status(409).json("Invalid Email")
            }
    }catch(err){
        res.status(405).json("error")
    }
    
}



//googleLoginController

exports.googleLoginController=async(req,res)=>{
    console.log("INSIDE GOOGLE LOGIN");
  const{email,username,password,picture}=req.body
  console.log(req.body);
  

    try{
        const existingUser=await users.findOne({email})
        if(existingUser){
             const token=jwt.sign({userMail:email,role:existingUser.role},process.env.jwtSecret)
             res.status(200).json({user:existingUser,token})
        }else{
             let encryptPassword=await bCrypt.hash(password,10)
            const newUser=await users.create({
                username,email,password:encryptPassword,profilePic:picture
            })
            const token=jwt.sign({userMail:email,role:existingUser.role},process.env.jwtSecret)
            res.status(201).json({newUser,token})
        }
    }catch(err){
        res.status(405).json("error")
    } 
}


//editUserController---for both admin and user
exports.editUserController=async(req,res)=>{
    console.log("inside edit controller");
    console.log(req.body);
    console.log(req.payload);
    console.log(req.file);
    console.log(req.params);
    const { id } =req.params
    const email =req.payload
    const { username, password, profilePic, bio, role } = req.body
    let encryptPassword=await bCrypt.hash(password,10)
    const updatePicture=req.file?req.file.filename:profilePic
    try {
        const updateUser = await users.findByIdAndUpdate({_id: id}, {username, email, password:encryptPassword, profilePic:updatePicture, bio,role},{new:true})
        res.status(200).json(updateUser)
    }
    catch(err){
        res.status(405).json("error")
    } 
}

//getAllUsersController

exports.getAllUsersController=async(req,res)=>{
    console.log("Inside get All Users controller");
    const allUsers=await users.find({role:{$ne:'admin'}})
     res.status(200).json(allUsers)

    
}
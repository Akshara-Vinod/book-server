const jwt=require('jsonwebtoken')

const adminMiddleware=(req,res,next)=>{
    console.log("Inside auth middleware");
    const token=req.headers['authorization'].split(" ")[1]
    //console.log(token);
    if(token){
        try{
            const jwtResponse=jwt.verify(token,process.env.jwtSecret)
            console.log(jwtResponse);
            req.payload=jwtResponse.userMail
            const role=jwtResponse.role
            //role based acess,admin token handling we need role
            if(role=="admin"){
                next()
            }else{
                res.status(401).json("Invalid Token")
            }
        }
        catch(err){
            res.status(401).json("Invalid Token")
        }
    } else{
        res.status(401).json("invalid authorization")
    }
    
      
}
module.exports=adminMiddleware
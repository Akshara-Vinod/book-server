const mongoose=require('mongoose')

const connectionString=process.env.dbConnection

mongoose.connect(connectionString).then(res=>{
    console.log("MongoDB Database connected to bookStore Server");
    
}).catch(error=>{
    console.log("Connection Failed",error);
    
})
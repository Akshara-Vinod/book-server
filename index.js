//import dotenv express cors
//Loads .env file contents into process.env

require('dotenv').config()
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express= require('express')
const  cors= require('cors')
const router=require('./Routes/route')
require('./config/db')


const bookServer = express()

//use cors
bookServer.use(cors())   
//.use()–Registers middleware,  cors()–Creates the CORS middleware.

//data from postman is JSON so when it comes we have to convert..so parse json
//Returns middleware that only parses json and only looks at requests where the Content-Type header matches the type option.
bookServer.use(express.json())

//use router
bookServer.use(router)

//This is a built-in middleware function in Express. It serves static files and is based on serve-static.
bookServer.use('/uploads',express.static('./uploads'))
//port
const PORT=process.env.PORT

bookServer.listen(PORT,()=>{
    console.log(`book-server started running successfully at PORT: ${PORT}`);
    
}) 

bookServer.get('/',(req,res)=>{
    res.status(200).send('<h1 style=color:blue>Book-Server started running at PORT successfully</h1>')
})
bookServer.post('/',(req,res)=>{
    res.status(200).send('POST REQUEST')
})
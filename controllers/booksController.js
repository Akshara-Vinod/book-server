const books= require('../model/bookModel')
const stripe = require('stripe')(process.env.STRIPE_SK)
const {googleGenerativeAI, GoogleGenerativeAI}=require('@google/generative-ai')
//addBookController

exports.addBookController=async(req,res)=>{
    console.log("Inside Book Controller")
    //get book details from req body
    const {title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category} = req.body
    const uploadImages = req.files.map(item=>item.filename)
    const sellerMail = req.payload
    // console.log(title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail)


        //find existingBook
        const existingBook=await books.findOne({title,sellerMail})
        
        if(existingBook){
            //if book already exist(book found-operation denied)
            res.status(409).json("book already exist..Operation failed")
        }else{
            //add book to db
            const newBook= await books.create({
                title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail
            })            
            res.status(201).json(newBook)
        }


}

//getHomeBooksController
exports.getHomebooksController=async(req,res)=>{
    console.log("Inside home books controller");

    const homeBooks = await books.find().sort({_id:-1}).limit(4)
    res.status(200).json(homeBooks)
    
}
//getBooksPageController
exports.getBooksPageController=async(req,res)=>{
    console.log("Inside get Books Page controller");

    const loginUserMail=req.payload
    const searchKey=req.query.search
    const allBooks=await books.find({sellerMail:{$ne:loginUserMail},title:{$regex:searchKey,$options:"i"}})
    res.status(200).json(allBooks)
    
}
//get userUpload Controller
exports.userUploadController=async(req,res)=>{
    console.log("Inside get userUpload books controller");

    const loginUserMail=req.payload
    const uploadBooks=await books.find({sellerMail:loginUserMail})
    res.status(200).json(uploadBooks)
    
}

//get userBought books Controller
exports.userBoughtController=async(req,res)=>{
    console.log("Inside get userBought books controller");
    const loginUserMail=req.payload
    const userPurchasedBooks=await books.find({buyerMail:loginUserMail})
    res.status(200).json(userPurchasedBooks)
    
}


//removeUserBooksController
exports.removeUserBooksController=async(req,res)=>{
    console.log("Inside get removeUserBooksController ");
    const loginUserMail=req.payload
    const {id}=req.params
    const removeBooks=await books.findByIdAndDelete({_id:id})
    res.status(200).json(removeBooks)
    
}
//getSingleBookController
exports.getSingleBookController=async(req,res)=>{
    console.log("Inside get getSingleBookController ");
    
    const {id}=req.params
    const singleBook=await books.findById({_id:id})
    res.status(200).json(singleBook)
    
}

//getAllBooksController

exports.getAllBooksController=async(req,res)=>{
    console.log("Inside get all Books Controller ");
    const allBooks=await books.find()
    res.status(200).json(allBooks)

}
//UpdateBookstatusController

exports.updateBookStatusController=async(req,res)=>{
    console.log("Inside update Book Status Controller ");
    const {id} = req.params
    const updateBooks=await books.findById({_id:id})
    updateBooks.status='approved'
    await updateBooks.save()
    res.status(200).json(updateBooks)

}


//bookPaymentController
exports.bookPaymentController=async(req,res)=>{
    console.log("Inside book payment controller");
    const buyerMail=req.payload
    const {id}=req.params
    const bookDetails=await books.findById({_id:id})
    bookDetails.status='sold'
    bookDetails.buyerMail=buyerMail
    

    //checkout session
  const line_items = [{
      price_data : {
        currency:'usd',
        product_data:{
            name:bookDetails.title,
            //description:`${bookDetails.author},${bookDetails.publisher}`,
           // images:bookDetails.uploadImages,
            // metadata:{
            //     title:bookDetails.title,author:bookDetails.author,price:bookDetails.discountPrice
            // }

        },
        unit_amount:Math.round(bookDetails.discountPrice*100)
      },
      quantity:1
      
    }]

    const session = await stripe.checkout.sessions.create({
  success_url:'https://book-app-beta-indol.vercel.app/payment-success',
  cancel_url:'https://book-app-beta-indol.vercel.app/payment-failed',
  line_items,
  mode: 'payment',
  payment_method_types:['card']
});
    session.url && await bookDetails.save()
    res.status(200).json({checkOut:session.url})
}


//get book details using gemini api
exports.generateBooksAIController=async(req,res)=>{
    console.log("Inside generate BooksAPI controller")
    const genAI= new GoogleGenerativeAI(process.env.GEMINI_AI)
    const {title}=req.body
    const model = genAI.getGenerativeModel({
        model:"gemini-3.5-flash"
    })
    const result=await model.generateContent(`give me a short abstract of the book ${title}`)
    console.log(result.response)
    const reply=result.response
    res.status(200).json({
        success:true,
        user:title,
        //reply
        content:reply.candidates[0].content.parts[0].text
    })
}
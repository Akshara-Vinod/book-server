//routing is supported by express so import express

const express = require('express')
const userController=require('../controllers/userController')
const booksController=require('../controllers/booksController')
const authMiddleware = require('../middleware/authMiddleware')
const multerMiddleware=require('../middleware/multerMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')

const router=new express.Router()
//register
router.post('/register',userController.registerController)
//login
router.post('/login',userController.loginController)
//google-login
router.post('/google-login',userController.googleLoginController)

//get-homebooks
router.get('/home-books',booksController.getHomebooksController)

//authorized user - route specific middleware
//edit-user
router.put('/edit-user/:id',authMiddleware,multerMiddleware.single('profilePic'),userController.editUserController)

//--------
//add-books
router.post('/books',authMiddleware,multerMiddleware.array('uploadImages',3),booksController.addBookController)


//all-books
router.get('/all-books',authMiddleware,booksController.getBooksPageController)

//user-books
router.get('/user-books',authMiddleware,booksController.userUploadController)
//purchased-books
router.get('/bought-books',authMiddleware,booksController.userBoughtController)
//remove-books
router.delete('/books/:id',authMiddleware,booksController.removeUserBooksController)
//view-books
router.get('/books/:id',authMiddleware,booksController.getSingleBookController)
//buy-status
router.put('/books/:id/buy',authMiddleware,booksController.bookPaymentController)
//books-AI
router.post('/books-ai',authMiddleware,booksController.generateBooksAIController)


//................Admin profile
//authorized admin - route specific middleware
//edit-user
router.put('/profile/:id',adminMiddleware,multerMiddleware.single('profilePic'),userController.editUserController)

//all-Books
router.get('/books-list',adminMiddleware,booksController.getAllBooksController)
//all-Users
router.get('/users-list',adminMiddleware,userController.getAllUsersController)
//update-status
router.put('/status/:id',adminMiddleware,booksController.updateBookStatusController)




module.exports=router



//controller->route->allapi
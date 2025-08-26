//  _id string pk
//   username string
//   watchHistory ObjectId[] videos
//   email string
//   fullName string
//   coverImage string
//   password string
//   avatar string
//   refreshToken string
//   createdAt Date 
//   updatedAtDate Date
import bcrypt from 'bcrypt'
import mongoose,{Schema} from "mongoose";
import jwt from 'jsonwebtoken'
const userSchema = new Schema(
    {//_id will be added by mongo db itself
        username:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
            index:true
        },
        email :{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true
        },
        fullname:{
            type:String,
            required:true,
            trim:true,
            index:true
        },
        avatar:{
            type:String, //cloudinary URL
            required:true,

        },
        coverImage:{
            type:String, //cloudinary URL
        },
        watchHistory:[              //watchHistory 9is an array of ObjectId with reference to video
            {
                type: Schema.Types.ObjectId,
                ref:"Video"
            }
        ],
        password:{
            type:String,
            required:[true,"password is required"]
        },
        refreshToken:{
            type:String
        }
    },
    {timestamps:true}              //automatically gives createdAt and updatedAt
)
userSchema.pre("save",async function(next){  //think of next in argument as a function to do after completing this task
    if(!this.isModified("password")) return next()
    // /- this refers to the specific user document that is about to be saved.
// - this.password accesses the password field of that document before storing it in the database.

    this.password = await bcrypt.hash(this.password, 10)

    next()
})

userSchema.methods.isPasswordCorrect = async function (password){ //Does the user’s input match the stored, hashed password?
  return await bcrypt.compare(password, this.password) 
}
// 📌 password
// This is the plain text password that the user just typed when trying to log in. It might be "123456" or "mySuperSecret"—whatever they entered in the login form.
// 📌 this.password
// This refers to the hashed password stored in the database. When a user registers, you typically hash their password using bcrypt.hash(...) and store that hashed value in MongoDB.


userSchema.methods.generateAccessToken = function(){
    //short lived access token
    return jwt.sign({
        _id:this._id,
        email:this.email,
        username:this.username,
        fullname:this.fullname
    },process.env.ACCESS_TOKEN_SECRET
    ,
{expiresIn:process.env.ACCESS_TOKEN_EXPIRY})
}

userSchema.methods.generateRefreshToken = function(){
    //long lived refresh token will create the access token once its expired w/o letting the user know about it
    return jwt.sign({
        _id:this._id,
        email:this.email,
        username:this.username,
        fullname:this.fullname
    },process.env.REFRESH_TOKEN_SECRET
    ,
{expiresIn:process.env.REFRESH_TOKEN_EXPIRY})
}

export const User = mongoose.model("User", userSchema)
//here mongoose creates a document to store the files  in the mongodb
//mongoose models a document or space to store the info from this file 
//name of this document in mongoDB will be user and it will follow the pattern of storing as in userSchema


//also,now i can import this model - user from anywhere and also all the features of mongo db will also be
//imported such as querying an element , finding an element, saving any new element
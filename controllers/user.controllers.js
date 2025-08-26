import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js"
import {User} from "../models/user.models.js"
import {uploadOnCloudinary, deleteFromCloudinary} from "../utils/cloudinary.js"
import ApiResponse from "../utils/ApiResponse.js"
import path from "path";
import jwt from "jsonwebtoken"
import express from "express";
const app = express();
const generateAccessANdRefreshToken = async (userId) =>{
    try {
        const user = await User.findById(userId)
        //create a small check if user exists
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        
     user.refreshToken = refreshToken
     await user.save({validateBeforeSave: false})
     return {accessToken , refreshToken}
 
   } catch (error) {
    throw new ApiError(500,"Something went wrong while generating access and refresh token")
   }

}

const loginUser = asyncHandler(async (req,res)=>{
    
    app.use(express.json()); // parses application/json
    app.use(express.urlencoded({ extended: true })); // parses form data
    //get data from body
    const {email,username,password} = req.body
//validation
    if(!email){
        throw new ApiError(400,"Email is required")
    }
    
    const user = await User.findOne({
    $or: [{username},{email}]
    })
    
    if(!user) throw new ApiError(404,"user not found")

    const isPasswordCorrect = await user.isPasswordCorrect(password)
    if(!isPasswordCorrect) throw new ApiError(401,"Invalid credentials")

    const {accessToken,refreshToken} = await generateAccessANdRefreshToken(user._id)

    const loggerInUser = await User.findById(user._id)
    .select("-password -refreshToken")

    const options = {
        httpOnly: true,
    }
    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(new ApiResponse(200,
        {user: loggerInUser,accessToken,refreshToken}, "User logged in successfully"))
})


const registerUser = asyncHandler(async (req ,res)=>{
    const {fullname,email,username,password} = req.body//accepting data from user
//remember avatar and cover image is not data they are files as they are uploaded
    // if(fullname.trim() === "")
    if(
        [fullname,username,email,password].some((field) => field?.trim() === "")//some will check if atleast one field fails the condition and field? checks if field is present if not field.trim() will throw error but field?.trim() will not
    )
{
    throw new ApiError(400,"All field are required")
}
const existedUser = await User.findOne({
    $or: [{username},{email}]
})

//- $or: [...] → Tells MongoDB: "match if any one of these conditions is true."
// - { username } is shorthand for { username: username }
// - { email } is shorthand for { email: email }
// - So it’s saying:
// “Find a user whose username is username OR whose email is email.”


if(existedUser){
    throw new ApiError(400, "User with email or username already exists")
}

const avatarLocalPath = req.files?.avatar?.[0]?.path
// console.log("Cover image path:", avatarLocalPath);
const coverLocalPath = path.normalize(req.files?.coverImage?.[0]?.path).replace(/\\/g, "/");
// console.log("Cover image path:", coverLocalPath);

if(!avatarLocalPath){
    throw new ApiError(400,"Avatar file is missing")
}

let avatar;
try {
    avatar = await uploadOnCloudinary(avatarLocalPath)
    console.log("Uploaded path ",avatar);
    
} catch (error) {
    console.log("error uploading avatar",error)
    throw new ApiError(500,"Failed to upload avatar")
    
}
let coverImage;
try {
    coverImage = await uploadOnCloudinary(coverLocalPath)
    console.log("Uploaded path ",coverImage);
    
} catch (error) {
    console.log("error uploading avatar",error)
    throw new ApiError(500,"Failed to upload cover image")
}

// const avatar = await uploadOnCloudinary(avatarLocalPath)
// if(coverLocalPath){
// const coverImage = await uploadOnCloudinary(coverLocalPath)
// }

try {
    
    const user = await User.create({
        fullname,        
        avatar:avatar?.url,
        coverImage:coverImage?.url || "",
        email,
        password,
        username:username.toLowerCase() 
    })
    
     const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
     )
    if(!createdUser)
        throw new ApiError(500,"Something went wrong while registering a user")
    
    return res
    .status(201)
    .json(new ApiResponse(201,createdUser,"User Registered Successfully"))
}
    catch (error) {
    console.log("user creation failed");
    if(avatar){
        await deleteFromCloudinary(avatar.publicId)
    }
    console.log("user creation failed");
    if(coverImage){
        await deleteFromCloudinary(coverImage.publicId)
    }
    throw new ApiError(500,"something went wrong while registering a user and images were deleted")
}})

const refreshAccessToken = asyncHandler(async (req,res) =>{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if(!incomingRefreshToken) {
        throw ApiError(400,"refresh token is required")
    }

    //short lived access token
    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET   //eaxh refresh token made by u has a signature of the token secret
        )//decodedToken now contains evrything we have gien while generating the refresh token using jwt.sign in user.model 
        const user = await User.findById(decodedToken?._id)  
        if(!user)
            throw new ApiError(401,"invalid refresh token")
        if(incomingRefreshToken != user?.refreshToken) {   //if this upcoming token is not equal to the refresh token of the user is not matching with the refresh token of
            throw new ApiError(401,"Invalid refresh token")
        }
        const options = {
            httpOnly:true
        }
        const {accessToken, refreshToken:newRefreshToken} = await generateAccessANdRefreshToken(user._id)
        
        return res
        .status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(new ApiResponse(200,{accessToken,refreshToken:newRefreshToken},"Access token refreshed successfully"))

    } catch (error) {
        throw new ApiError(500,"Something went wrong while refreshing access token")
    }
})


const logoutUser = asyncHandler(async (req,res)=>{
    const user = await User.findByIdAndUpdate(
        //need to comeback here after middleware
        req.user._id,
        {
            $set:{
                refreshToken: undefined,
                }
        },
        {new:true}
    )
    const options = {
        httpOnly:true
    }
    return res.status(200)
    .clearCookie("access token",options)
    .clearCookies("refreh token",options)
    .json(new ApiResponse(200,{},"User logged Out successfully"))
})


//in any func remember
//1.take the input
//2.verify it with the database
//3.have the updation
const changeCurrentPassword = asyncHandler( async (req,res)=>{
    //for changing the pasword we need old password as well
    const {oldPassword, newPassword} = req.body

    const user = await User.findById(req.user?._id)

    const isPasswordValid = await user.isPasswordCorrect(oldPassword)
    if(!isPasswordValid) throw new ApiError(400,"Old password is incorrect")

    user.password = newPassword
    await user.save({validateBeforeSave:false})

    return res.status(200).json(new ApiResponse(200,{},"Password changed successfully"))
})

const getCurrentUser = asyncHandler( async (req,res)=>{
    const user = await User.findById(req.user?._id).select("-password -refreshToken")
    return res.status(200).json(new ApiResponse(200,user,"User fetched successfully"))
})

const updateAccountDetails = asyncHandler( async (req,res)=>{
    const {fullname,email} = req.body
    if(!fullname || !email) throw new ApiError(400,"Fullname and email is required")
        if(!email) throw new ApiError(400,"Email is required")

    const user = await User.findByIdAndUpdate(req.user?._id,
        {$set:{
            fullname,
            email: email
        }},
        {new:true}
    ).select("-password -refreshToken")

    return res.status(200).json(new ApiResponse(200,user,"User details updated successfully"))
})

const updateUserAvatar = asyncHandler( async (req,res)=>{
    const avatarLocalPath = req.file?.path

    if(!avatarLocalPath) throw new ApiError(400,"Avatar is required")

    const avatar = await uploadOnCloudinary(avatarLocalPath)

    //response from the function of uploadOncloudinary is a complex object and contents various fields so to get the url we need to use the url field
    if(!avatar.url) throw new ApiError(500,"Failed to upload avatar")

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar: avatar.url
            }
        },
        {new:true}
    ).select("-password -refreshToken")

    return res.status(200).json(new ApiResponse(200,user,"User avatar updated successfully"))

})

const updateUserCoverImage = asyncHandler( async (req,res)=>{
    const coverImageLocalPath = req.file?.path
    if(!coverImageLocalPath) throw new ApiError(400,"Cover image is required")

    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    //response from the function of uploadOncloudinary is a complex object and contents various fields so to get the url we need to use the url field


    if(!coverImage.url) throw new ApiError(500,"Failed to upload cover image")

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set:{
                    coverImage: coverImage.url
                }
            },
            {new:true}
        ).select("-password -refreshToken")

        return res.status(200).json(new ApiResponse(200,user,"User cover image updated successfully"))

})

const getUserChannelProfile = asyncHandler(async (req,res)=>{
    const {username} = req.params

    if(!username) throw new ApiError(400,"Username is required")

    const channel = await User.aggregate(
        [
            {
                $match:{
                    username:username?.toLowerCase()
                }
//from the model of user in the mongoDB bring all the username(left side) and match it with the username we are getting from the params of the url(right side)
            },
            {
                $lookup:{
                    from:"subscription",
                    localField:"_id",
                    foreignField:"channel",
                    as:"subscribers"
                }//if u create a channel then it will contain ur id and if someone subscribe to ur channel then it will contain ur id
//so if u find all the channels which contain ur id then u will get all the subscribers of ur channel
//here u is the channel and channel is the user
//so if from ur local field which is the id ,we match all the ids of the subscription collection which is the channel
//and if the channel id matches with the id of the subscription collection then it will be added to the subscribers array
            },
            {
                $lookup:{
                    from:"subscription",
                    localField:"_id",
                    foreignField:"subscriber",
                    as:"subscribedTo"
                }
//this lookup is for all the channels/users ,I have subscribed to
            },
            {
                $addFields:{
                    subscriberCount : {
                        $size:"$subsribers"
                    },
                    channelsSubscribedToCount : {
                        $size : "$subscribedTo"
                    },
                    isSubscribed : {
                        $cond:{
                            if:{$in:[req.user?._id,"$subscribers.subscriber"]},
                            then:true,
                            else:false
                        },
                    }
                }
            },
            {
                //project only the necessary data
                $project:{
                    fullname:1,
                    username:1,
                    avatar:1,
                    coverImage:1,
                    subscriberCount:1,
                    channelsSubscribedToCount:1,
                    isSubscribed:1
                    
            }
        }
        ]
    )
    if(!channel?.length) throw new ApiError(404,"Channel not found")

    return res.status(200).json(new ApiResponse(200,channel[0],"Channel fetched successfully"))
})

const getWatchHistory = asyncHandler(async (req,res)=>{
    const user = await User.aggregate([
        {
            match:{
                // _id:req.user?._id we cannot do like this
                _id : new mongoose.Types.ObjectId(req.user?._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField:"watchHistory",
                foreignField:"_id",
                as:"watchHistory",     
                pipeline:[{
                    $lookup:{
                        from:"users",
                        localField:"owner",
                        foreignField:"_id",
                        as:"owner",
                        pipeline:[{
                            $project:{
                                fullname:1,
                                username:1,
                                avatar:1
                            }
                        },
                        {
                    pipeline:{
                        owner:{
                            $first:"$owner"
                        }
                       }
                    }]
                    }
                }]  
            }
        }
    ])
    return res.status(200).json(new ApiResponse(200,user[0]?.watchHistory,"watch history fetched successfully"))
})


export {registerUser,loginUser,refreshAccessToken,logoutUser,
    updateUserAvatar,updateUserCoverImage,
    changeCurrentPassword,getCurrentUser,updateAccountDetails,
    getUserChannelProfile,getWatchHistory
}
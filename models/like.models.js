// _id string pk
//   comment ObjectId comments
//   createdAt Date
//   video ObjectId videos 
//   updatedAt Date
//   likedBy ObjectId users
//   tweet ObjectId tweets 

import mongoose,{Schema} from 'mongoose'

const likeSchema = new Schema({
    comment:{
        type:Schema.Types.ObjectId,
        ref:"comment"
    },
    video:{
        type:Schema.Types.ObjectId,
        ref:"Video"
    },
    tweet:{
        type:Schema.Types.ObjectId,
        ref:"tweet"
    },
    LikedBy:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
},{timestamps:true})


export const like = mongoose.model("like",likeSchema)
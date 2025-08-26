//   _id string pk
//   name string 
//   description string
//   videos objectId[] videos
//   owner ObjectId users
//   createdAt Date
//   updatedAt Date \

import mongoose,{Schema} from 'mongoose'

const playlistSchema = new Schema({
    name:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    videos:[{
        type:Schema.Types.ObjectId,
        ref:"Video"
 }],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},
{timestamps:true})

export const playlist = mongoose.model("playlist",playlistSchema)
//   _id string pk
//   content string 
//   createdAt Date
//   updatedAt Date
//   video ObjectId videos
//   owner objectId users

import mongoose,{Schema} from 'mongoose'
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2'
const commentSchema = new Schema({
    content:{
        type:String
    },
    video:{
        type:Schema.Types.ObjectId,
        ref:"Video"
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},
{timestamps:true})

commentSchema.pluggin(mongooseAggregatePaginate)
export const comment = mongoose.model("comment", commentSchema)
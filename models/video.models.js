//   id string pk
//   thumbnail string
//   videoFile string
//   owner ObjectId users
//   title string
//   description string
//   duration number
//   views number
//   isPublished boolean
//   createdAt Date
//   updatedAtDate

import mongoose,{Schema} from 'mongoose'
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2'
const videoSchema = new Schema({
    videoFile:{
        type:String,   //cloudinary url
        required:true,
    },
    thumbnail:{
        type:String,   //cloudinary url
        required:true
    },
    title:{
        type:String,
        required:String
    },
    description:{
        type:String,
        required:true
    },
    views:{
        type:Number,
        default:0
    },
    duration:{
        type:Number,
        required:true
    },
    isPublished:{
        type:Boolean,
        default:true
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},
    {timestamps:true}
)
videoSchema.pluggin(mongooseAggregatePaginate)
export const Video = mongoose.model("Video",videoSchema)
//  _id string pk
//   subscriber ObjectId users
//   channel ObjectId users
//   createdAt Date
//   updatedAt Date 


import mongoose,{Schema} from 'mongoose'

const subscriptionSchema = new Schema({
    subscriber:{
        type:Schema.Types.ObjectId,
        ref:"User"
    },
    channel:{     //where u are subscribing is also a channel a channel also means a user
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},
{timestamps:true})

export const subscription = mongoose.model("subscription",subscriptionSchema)
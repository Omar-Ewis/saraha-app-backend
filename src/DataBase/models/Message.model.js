import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    content:{
        type:String,
        minLength:2,
        maxLength:20000,
        required:true
    },
    receiverId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
    }
},{
    timestamps:true,
});

export const messageModel = mongoose.models.Message|| mongoose.model('Message',messageSchema); 
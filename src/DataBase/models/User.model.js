import mongoose from "mongoose";
export const genderEnum = {male:'male' , female:'female'};
export const roleEnum = {user:'user' , admin: 'admin'};
export const providerEnum = {system:'system' , google:'google'};

const userSchema = new mongoose.Schema(
    {
        firstName:{
            type:String,
            minLength:2,
            maxLenght:20,
            required:true
        },
        lastName:{
            type:String,
            minLength:2,
            maxLenght:20,
            required:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true
        },
        password:{
            type:String,
            required:function(){
                return this.provider === providerEnum.system ? true : false; 
            },
        },
        phone:{
            type:String,
            required:function(){
                return this.provider === providerEnum.system ? true : false; 
            },
        },
        gender:{
            type:String,
            enum:Object.values(genderEnum) ,
            default:genderEnum.male,
        },
        role:{
            type:String,
            enum:Object.values(roleEnum),
            default:roleEnum.user,
        },
        provider:{
            type:String,
            enum:Object.values(providerEnum),
            default:providerEnum.system,
        },
        deletedAt:Date,
        deletedBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        },
        restoredAt:Date,
        restoredBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        },

        confirmEmail:Date,
        picture:String,
        confirmEmailOTP:String,
        forgotPasswordOTP:String,
    },
    {
        timestamps:true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);



userSchema.virtual('fullName')
.set(function(values){
    const [firstName,lastName] = values?.split(" ") || [];
    this.set({firstName,lastName});
})
.get(function(){
    return `${this.firstName} ${this.lastName}`;
})
userSchema.virtual('messages',{
    localField:'_id',
    foreignField:'receiverId',
    ref:"Message"
}
)
export const userModel = mongoose.models.User || mongoose.model('User',userSchema);
userModel.syncIndexes();
import { asyncHandler } from '../../utils/response.js';
import { decryptEncryption, generateEncryption} from '../../utils/security/encryption.security.js';
import { generateNewLoginCredentials } from '../../utils/security/token.security.js';
import *as DBService from '../../DataBase/db.service.js' 
import { providerEnum, roleEnum, userModel } from '../../DataBase/models/User.model.js';
import { compareHash, generateHash } from '../../utils/security/hash.security.js';
import { eventEmail } from '../../utils/events/email.event.js';
import { customAlphabet } from 'nanoid';
import { tokenModel } from '../../DataBase/models/Token.model.js';
export const profile = asyncHandler(
    async (req,res,next) =>{
        const user = await DBService.findById({
            model:userModel,
            id:req.user._id,
            populate:['messages']
        })
        user.phone = await decryptEncryption({cipherText:req.user.phone});
        res.status(200).json({message:'Profile User', data:{user}});
    }
)
export const shareProfile = asyncHandler(
    async (req,res,next) =>{
        const {userId} = req.params;
        const user = await DBService.findOne({
            model:userModel,
            filter:{
                _id:userId,
                confirmEmail:{$exists:true}
            }
        })
        return user? res.status(200).
        json({message:'Profile User', data:{user}}) 
        : next(new Error('In-Valid Account',{cause:404}))
    }
)

export const getNewLoginCredentials = asyncHandler(
    async (req,res,next) =>{
        let credentials = await generateNewLoginCredentials({user:req.user});
        res.status(200).json({message:'Done', data:{credentials}});
    }
)

export const updateBasicInfo = asyncHandler(
    async (req,res,next) =>{
        if(req.body.phone){
            req.body.phone = await generateEncryption({
                plainText:req.body.phone
            })
        }
        if (req.body.fullName) {
            const [firstName, lastName] = req.body.fullName.split(" ");
            req.body.firstName = firstName;
            req.body.lastName = lastName;
        }
        const user = await DBService.findOneAndUpdate({
            model:userModel,
            filter:{
                _id:req.user._id,
            },
            data:{
                $set:req.body,
                $inc:{__v:1},
            }
        })
        res.status(200).json({message:'Done', data:{user}});
    }
)

export const freezeAccount = asyncHandler(
    async (req,res,next) =>{
        const {userId} = req.params;
        if (req.user.deletedAt) {
            return next(new Error('Your account is frozen. You cannot perform this action.', { cause: 403 }));
        }
        if(userId && req.user.role !== roleEnum.admin){
            return next(new Error('Not Authorized',{cause:403}))
        }
        const user = await DBService.findOneAndUpdate(
            {
                model:userModel,
                filter:{
                    _id:userId || req.user._id,
                    deletedAt:{$exists:false}
                },
                data:{
                    deletedAt:Date.now(),
                    deletedBy:req.user._id
                }
            }
        )
        return user? res.status(200).
        json({message:'Profile User', data:{user}}) 
        : next(new Error('In-Valid Account',{cause:404}))
    }
)

export const updatePassword = asyncHandler(
    async (req,res,next) => {
        const {oldPassword , password } = req.body;
        if(!await compareHash({plainText:oldPassword,hashValue:req.user.password})){
            return next(new Error('In Valid Old-Password',{cause:404}))
        }
        const user = await DBService.findOneAndUpdate(
            {
                model:userModel,
                filter:{
                    _id:req.user._id,
                },
                data:{
                    password:await generateHash({plainText:password})
                }
            }
        )
        return user? res.status(200).
        json({message:'Profile User', data:{user}}) 
        : next(new Error('In-Valid Account',{cause:404}))
    }
)

export const sendForgotPassword = asyncHandler(
    async (req,res,next) =>{
        const {email} = req.body;
        const OTP = customAlphabet('0123456789',6)();
        const user = await DBService.findOneAndUpdate(
            {
                model:userModel,
                filter:{
                    email,
                    provider:providerEnum.system,
                    confirmEmail:{$exists:true},
                    deletedAt:{$exists:false}
                },
                data:{
                    forgotPasswordOTP:await generateHash({plainText:OTP})
                }
            }
        )
        if(!user){
            return next(new Error('In-Valid Account',{cause:404}))
        }
        eventEmail.emit('sendForgotPassword',email,OTP)
        return res.status(200).json({message:'OTP is Send successfully '})
    }
)
export const verifyForgotPassword = asyncHandler(
    async (req,res,next) =>{
        const {email,OTP} = req.body;
        const user = await DBService.findOne(
            {
                model:userModel,
                filter:{
                    email,
                    provider:providerEnum.system,
                    confirmEmail:{$exists:true},
                    forgotPasswordOTP:{$exists:true},
                    deletedAt:{$exists:false}
                }
            }
        )
        if(!user){
            return next(new Error('In-Valid Account',{cause:404}))
        }
        if(!await compareHash({plainText:OTP,hashValue:user.forgotPasswordOTP})){
            return next(new Error('In-valid OTP',{cause:404}))
        }
        return res.status(200).json({message:'Verify OTP '})
    }
)
export const resetPassword = asyncHandler(
    async (req,res,next) =>{
        const {email,OTP,password} = req.body;
        const user = await DBService.findOne(
            {
                model:userModel,
                filter:{
                    email,
                    provider:providerEnum.system,
                    confirmEmail:{$exists:true},
                    forgotPasswordOTP:{$exists:true},
                    deletedAt:{$exists:false}
                }
            }
        )
        if(!user){
            return next(new Error('In-Valid Account',{cause:404}))
        }
        if(!await compareHash({plainText:OTP,hashValue:user.forgotPasswordOTP})){
            return next(new Error('In-valid OTP',{cause:404}))
        }
        const updatedUser = await DBService.updateOne({
            model:userModel,
            filter:{email},
            data:{
                password:await generateHash({plainText:password}),
                $unset:{
                    forgotPasswordOTP:true
                },
                $inc:{__v:1}
            }
        })
        return updatedUser.matchedCount? 
            res.status(200).
            json({message:'Reset Password Successfully'}) :
            next(new Error('Fail to Reset Password',{cause:404}));
    }
)
export const logout = asyncHandler(
    async (req,res,next) =>{
        // revokToken
        await DBService.create(
            {
                model:tokenModel,
                data:{
                    jti: req.decoded.jti,
                    expiresIn: req.decoded.iat + Number(process.env.REFRESH_TOKEN_EXPIRES_IN) ,
                    userId: req.decoded.id,
                }
            }
        )
        res.status(200).json({message:'Logout Successfully', data:{}});
    }
)

export const profileImage = asyncHandler(
    async (req,res,next) => {
        const user = await DBService.findOneAndUpdate(
            {
                model:userModel,
                filter:{_id:req.user._id},
                data:{
                    picture:req.file.finalPath
                }
            }
        )
        res.status(201).json({messsage:'Imgae Details',data:{user}})
    }
)
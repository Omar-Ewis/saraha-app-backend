import { providerEnum, userModel } from "../../DataBase/models/User.model.js";
import { asyncHandler } from "../../utils/response.js";
import * as DBService from "../../DataBase/db.service.js";
import {compareHash, generateHash} from "../../utils/security/hash.security.js"
import { generateEncryption } from "../../utils/security/encryption.security.js";
import { generateNewLoginCredentials} from "../../utils/security/token.security.js";
import {OAuth2Client} from 'google-auth-library';
import { eventEmail } from "../../utils/events/email.event.js";
import { customAlphabet } from 'nanoid';
//===========================================================================================================================================

export const signup = asyncHandler(
    async (req,res,next) => {
        const {fullName,email,password,phone} = req.body;
        if(await DBService.findOne({model:userModel,filter:{email,provider:providerEnum.system}}) ){
            return next(new Error('Email Exits' ,{cause:409}));
        }
        const hashPassword = await generateHash({plainText:password});
        const encryptPhone = await generateEncryption({plainText:phone});
        const otp = customAlphabet('0123456789',6)();
        const confirmEmailOTP = await generateHash({plainText:otp});
        eventEmail.emit('confirmEmail',email,otp)
        const user = await DBService.create({model:userModel,
            data:{
                fullName,email,password:hashPassword,
                phone:encryptPhone,confirmEmailOTP
            }});
        return res.status(200).json({message:'Account Created Successfully',data:user});
    }
)

export const login = asyncHandler(
    async ( req,res,next ) => {
        const {email,password} = req.body;
        const user = await DBService.findOne({model:userModel,filter:{email,provider:providerEnum.system}});
        if(!user){
            return next(new Error('In-valid Login Data',{cause:404}));
        }
        if(!user.confirmEmail){
            return next('Please verify your account')
        }
        if(!await compareHash({plainText:password,hashValue:user.password})){
            return next(new Error('In-valid Email or Password'))
        }

        const credentials = await generateNewLoginCredentials({user});
        return res.status(200).json({message:'LoggedIn Successfully',
            data:{
                credentials,
                role:user.role
            }
        });
    }
)

// "payload": {
//             "iss": "https://accounts.google.com",
//             "azp": "388375950504-var6m6aa40tkkruorf0av1an6oe6g159.apps.googleusercontent.com",
//             "aud": "388375950504-var6m6aa40tkkruorf0av1an6oe6g159.apps.googleusercontent.com",
//             "sub": "112373063486186518198",
//             "email": "omar.mohamed.ewiis@gmail.com",
//             "email_verified": true,
//             "nbf": 1758750208,
//             "name": "Omar Ewis",
//             "picture": "https://lh3.googleusercontent.com/a/ACg8ocJUW18Mcf-943CNsZvGVhMbTb_kFOnO8tcWNzVIBDekV2xkaV4=s96-c",
//             "given_name": "Omar",
//             "family_name": "Ewis",
//             "iat": 1758750508,
//             "exp": 1758754108,
//             "jti": "65b841b716053092d286564e1069a1d618249e2e"
//         }

async function verifyGoogleAccount ({idToken}={}){
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience:process.env.WEB_CLIENT_IDS.split(","), 
        });
        const payload = ticket.getPayload();
        return payload;
}

export const signupWithGmail = asyncHandler(
    async ( req,res,next ) => {
        const {idToken} = req.body;
        const {email,email_verified,name,picture} = await verifyGoogleAccount({idToken});
        if(!email_verified){
            return next (new Error("Email Not Verified",{cause:400}));
        }
        const user = await DBService.findOne({model:userModel,filter:{email}});
        if(user){
            if(user.provider === providerEnum.google){
                return loginWithGmail(req,res,next);
            }
            return next(new Error("Email Exist" ,{cause:409}));
        }
        const newUser = await DBService.create(
            {
                model:userModel,
                data:{
                    fullName:name,
                    email,
                    confirmEmail:Date.now(),
                    picture,
                    provider:providerEnum.google
                }
            })
        const credentials = await generateNewLoginCredentials({user:newUser})
        return res.status(201).json({message:'Done',data:{credentials}});
    }
)

export const loginWithGmail = asyncHandler(
    async ( req,res,next ) => {
        const {idToken} = req.body;
        const {email,email_verified} = await verifyGoogleAccount({idToken});
        if(!email_verified){
            return next (new Error("Email Not Verified",{cause:400}));
        }
        const user = await DBService.findOne({model:userModel,filter:{email,provider:providerEnum.google}});
        if(!user){
            return next(new Error("In-Valid Login Data or Provider" ,{cause:404}));
        }
        const credentials = await generateNewLoginCredentials({user})
        return res.status(200).json({message:'Login with Google Successfully',data:credentials});
    }
)

export const confirmEmail = asyncHandler(
    async (req,res,next) => {
        const {email,OTP} = req.body;
        const user = await DBService.findOne({
            model:userModel,
            filter:{
                email,
                confirmEmail:{$exists:false},
                confirmEmailOTP:{$exists:true}
            }
        });
        if(!user){
            return next(new Error('In-valid account or already verified',{cause:404}));
        }
        if(!await compareHash({plainText:OTP,hashValue:user.confirmEmailOTP})){
            return next(new Error('In-valid OTP',{cause:404}));
        }
        const updatedUser = await DBService.updateOne({
            model:userModel,
            filter:{email},
            data:{
                confirmEmail:Date.now(),
                $unset:{confirmEmailOTP:true},
                $inc:{__v:1}
            }
        });
        return updatedUser.matchedCount? 
            res.status(200).
            json({message:'success to confirm user email'}) :
            next(new Error('Fail to confirm user email',{cause:404}));

    }
)

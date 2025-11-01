import { asyncHandler } from "../utils/response.js";
import {Types} from "mongoose";
import joi from "joi";
import { genderEnum } from "../DataBase/models/User.model.js";
export const generalFields = {
    fullName:joi.string().min(2).max(30),
    email:joi.string().email({minDomainSegments:2,maxDomainSegments:2,tlds:{allow:['net','com','edu']}}),
    phone:joi.string().pattern(new RegExp(/^(002|\+)?01[0125][0-9]{8}$/)),
    gender:joi.string().valid(...Object.values(genderEnum)),
    password:joi.string().pattern(new RegExp(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/)),
    confirmPassword:joi.string().valid(joi.ref('password')),
    OTP:joi.string().pattern(new RegExp(/^\d{6}$/)),
    id:joi.string().
    custom((value,helper)=>{
            return Types.ObjectId.isValid(value) || helper.message('In-Valid ObjectId')
        })
}
export const validation = (schema)=>{
    return asyncHandler(
        async (req,res,next) =>{
            const validationError = [];
            for(const key of  Object.keys(schema)){
                const validationResult = schema[key].validate(req[key],{abortEarly:false});
                if(validationResult.error){
                    validationError.push({
                        key,
                        message:validationResult.error.details.map(d => d.message)
                    })
                }
            }
            if(validationError.length){
                return res.status(400).json({Erro_Message:"validation Error",validationError})
            }
            return next();
        }
    )
} 
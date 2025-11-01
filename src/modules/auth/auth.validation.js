import joi from 'joi';
import { generalFields } from '../../middlewares/validation.middleware.js';

export const signupValidate = {
    body:joi.object().keys({
        fullName:generalFields.fullName.required(),
        email:generalFields.email.required(),
        phone:generalFields.phone.required(),
        password:generalFields.password.required(),
        confirmPassword:generalFields.confirmPassword.required(),
    }).required(),
}

export const loginValidate = {
    body:joi.object().keys({
        email:generalFields.email.required(),
        password:generalFields.password.required(),
    }).required()
}
export const confirmEmailValidate = {
    body:joi.object().keys({
        email:generalFields.email.required(),
        OTP:generalFields.OTP.required(),
    }).required()
}
export const gmailValidate = {
    body:joi.object().keys({
        idToken:joi.string().required(),
    }).required()
}
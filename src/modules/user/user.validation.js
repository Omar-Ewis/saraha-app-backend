import joi from 'joi'
import { generalFields } from '../../middlewares/validation.middleware.js'
export const shareProfileValidate = {
    params: joi.object().keys({
        userId: generalFields.id.required(),
    })
}
export const updateBasicInfoValidate = {
    body: joi.object().keys({
        fullName: generalFields.fullName,
        phone: generalFields.phone,
        gender: generalFields.gender,
    }).required()
}
export const freezeAccountValidate = {
    params: joi.object().keys({
        userId: generalFields.id
    }).required()
}
export const updatePasswordValidate = {
    body: joi.object().keys(
        {
            oldPassword: generalFields.password.required(),
            password: generalFields.password.not(joi.ref('oldPassword')).required(),
            confirmNewPassword: generalFields.confirmPassword.required()
        }
    ).required()
}
export const sendForgotPasswordValidate = {
    body: joi.object().keys({
        email: generalFields.email.required(),
    }).required()
}
export const verifyForgotPasswordValidate = {
    body: sendForgotPasswordValidate.body.append({
        OTP: generalFields.OTP.required()
    })
}
export const resetPasswordValidate = {
    body: verifyForgotPasswordValidate.body.append({
        password: generalFields.password.required(),
        confirmNewPassword: generalFields.confirmPassword.required()
    })
}
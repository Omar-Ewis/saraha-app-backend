import { EventEmitter } from "node:events";
import { sendEmail } from "../email/send.email.js";
import { verifyEmailTemplate } from "../email/templetes/verify.email.teplate.js";
export const eventEmail = new EventEmitter();

eventEmail.on('confirmEmail',async(email,otp)=>{
    await sendEmail({to:email,subject:'Confirme-Email',html:verifyEmailTemplate({otp})})
})
eventEmail.on('sendForgotPassword',async(email,otp)=>{
    await sendEmail({
        to:email,
        subject:'Forgo Password',
        html:verifyEmailTemplate(
            {
                otp,
                title:'Reset-Password'
            })
        })
})


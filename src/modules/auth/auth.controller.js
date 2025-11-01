import { Router } from "express";
import {signup,login,signupWithGmail,confirmEmail} from './auth.service.js';
import {signupValidate,loginValidate,confirmEmailValidate,gmailValidate} from './auth.validation.js'
import { validation } from "../../middlewares/validation.middleware.js";
const router = Router();
router.post(
    '/signup',
    validation(signupValidate),
    signup
);
router.post(
    '/login',
    validation(loginValidate),
    login
);
router.post(
    '/signup/gmail',
    validation(gmailValidate),
    signupWithGmail
);
router.patch(
    '/confirm-email',
    validation(confirmEmailValidate),
    confirmEmail
);
export default router;
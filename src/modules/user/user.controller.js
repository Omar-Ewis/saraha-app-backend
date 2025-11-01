import { Router } from "express";
import *as userServices from "./user.service.js";

import { 
        freezeAccountValidate,shareProfileValidate, 
        updateBasicInfoValidate,updatePasswordValidate,
        sendForgotPasswordValidate,verifyForgotPasswordValidate,resetPasswordValidate
} from "./user.validation.js";

import { authentication,auth } from "../../middlewares/authentication.middleware.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { roleEnum } from "../../DataBase/models/User.model.js";
import { validation } from "../../middlewares/validation.middleware.js";
import { fileValidation, localFileUploads } from "../../utils/multer/local.multer.js";

const router = Router({
    caseSensitive:true,
    strict:true,
});
router.get('/', auth({ accesRoles:[roleEnum.user] }), userServices.profile);

router.get(
    '/:userId',
    validation(shareProfileValidate),
    userServices.shareProfile
);
router.get(
    '/refresh-token',
    authentication({tokenType:tokenTypeEnum.refresh}),
    userServices.getNewLoginCredentials
)
router.post(
    '/logout',
    authentication(),
    userServices.logout
)
router.post(
    '/profile-image',
    authentication(),
    localFileUploads({customPath:'User',validation:fileValidation.image}).single('image'),
    userServices.profileImage
)
router.patch(
    '/',
    authentication(),
    validation(updateBasicInfoValidate),
    userServices.updateBasicInfo
)
router.patch(
    '/update-password',
    authentication(),
    validation(updatePasswordValidate),
    userServices.updatePassword
)
router.patch(
    '/send-forgot-password',
    validation(sendForgotPasswordValidate),
    userServices.sendForgotPassword
)
router.patch(
    '/verify-forgot-password',
    validation(verifyForgotPasswordValidate),
    userServices.verifyForgotPassword
)
router.patch(
    '/reset-password',
    validation(resetPasswordValidate),
    userServices.resetPassword
)
router.delete(
    '{/:userId}/freeze-account',
    authentication(),
    validation(freezeAccountValidate),
    userServices.freezeAccount
);
export default router;
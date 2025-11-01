import { Router } from "express";
import *as messageService from './message.service.js'
import {sendMessage} from './message.validation.js'
import { validation } from "../../middlewares/validation.middleware.js";
import { authentication } from "../../middlewares/authentication.middleware.js";
const router = Router();
router.post(
    '/:receiverId',
    validation(sendMessage),
    messageService.sendMessage
)
router.post(
    '/:receiverId/sender',
    authentication(),
    validation(sendMessage),
    messageService.sendMessage
)
export default router;
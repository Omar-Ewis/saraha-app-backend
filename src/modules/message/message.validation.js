import joi from 'joi';
import { generalFields } from '../../middlewares/validation.middleware.js';
export const sendMessage = {
    params: joi.object().keys({
        receiverId: generalFields.id.required()
    }).required(),

    body: joi.object().keys({
        content: joi.string().min(2).max(20000).required()
    }).required(),
}
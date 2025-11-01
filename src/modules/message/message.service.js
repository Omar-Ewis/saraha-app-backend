import { messageModel } from "../../DataBase/models/Message.model.js";
import { asyncHandler } from '../../utils/response.js';
import *as DBService from '../../DataBase/db.service.js';
import { userModel } from "../../DataBase/models/User.model.js";
export const sendMessage = asyncHandler(
    async (req, res, next) => {
        const { receiverId } = req.params;
        if (
            ! await DBService.findOne({
                model: userModel,
                filter: {
                    _id: receiverId,
                    confirmEmail: { $exists: true },
                    deletedAt: { $exists: false }
                }
            })
        ) {
            return next(new Error('In-Valid recipient Account'));
        }
        const { content } = req.body;
        const message = await DBService.create({
            model: messageModel,
            data: {
                content,
                receiverId,
                senderId: req.user?.id
            }
        })
        return res.status(201).json({ message: 'Done', data: { message } });
    }
)
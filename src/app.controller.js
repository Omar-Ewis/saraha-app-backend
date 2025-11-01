//==============================================================================
//                                 IMPORTS 
//==============================================================================
import path from 'node:path';
import *as dotenv from 'dotenv'
// start the Environment 
dotenv.config({})
import express from 'express';
import connectDB from './DataBase/connect.db.js';
import userControllers from './modules/user/user.controller.js';
import authControllers from './modules/auth/auth.controller.js';
import messageControllers from './modules/message/message.controller.js';
import { golbalErroeHandling } from './utils/response.js';
import cors from 'cors'
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from "express-rate-limit";

//==============================================================================

const bootStrap = async () => {
    const app = express();
    const port = process.env.PORT;
    app.use(cors());
    app.use(morgan('dev'))
    app.use(helmet());
    const limiter = rateLimit({
        windowMs: 60 * 60 * 1000,
        limit: 3,
        message: { error: "Too many requests Please try again later" },
        statusCode: 429,
        handler: (req, res, next, options) => {
            return res.status(options.statusCode).json(options.message);
        },
        legacyHeaders: false,
        standardHeaders: 'draft-8'
    });
    app.use('/auth', limiter);

    await connectDB();
    app.use('/uploads', express.static(path.resolve('./src/uploads')));
    app.use(express.json());
    app.get('/', (req, res, next) => { return res.status(200).json({ message: 'Welcome to Saraha App :)' }); })
    app.use('/auth', authControllers);
    app.use('/user', userControllers);
    app.use('/message', messageControllers)
    app.use(golbalErroeHandling)
    app.listen(port, () => {
        console.log(`Server is running at port ::: ${port}`);
    })
}
export default bootStrap; 
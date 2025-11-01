import jwt from "jsonwebtoken";
import *as DBService from '../../DataBase/db.service.js'
import { roleEnum, userModel } from "../../DataBase/models/User.model.js";
import { nanoid } from "nanoid";
import { tokenModel } from "../../DataBase/models/Token.model.js";
//==================================================================================
export const signaturesLevelsEnum = { bearer: 'Bearer', system: 'System' };
export const tokenTypeEnum = { access: 'access', refresh: 'refresh' };
//==================================================================================
export const generateToken = async (
    {
        payload = {},
        signature = process.env.ACCESS_USER_TOKEN_SIGNATURE,
        options = {
            expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN)
        }
    } = {}) => {
    return jwt.sign(payload, signature, options);
}
export const verifyToken = async ({ token = "", signature = process.env.ACCESS_USER_TOKEN_SIGNATURE }) => {
    return jwt.verify(token, signature);
}
export const getSignature = async ({ prefix = signaturesLevelsEnum.bearer } = {}) => {
    let signatures = {
        accessSignature: undefined,
        refreshSignature: undefined
    };
    switch (prefix) {
        case signaturesLevelsEnum.system:
            signatures.accessSignature = process.env.ACCESS_SYSTEM_TOKEN_SIGNATURE;
            signatures.refreshSignature = process.env.REFRESH_SYSTEM_TOKEN_SIGNATURE;
            break;
        default:
            signatures.accessSignature = process.env.ACCESS_USER_TOKEN_SIGNATURE;
            signatures.refreshSignature = process.env.REFRESH_USER_TOKEN_SIGNATURE;
            break;
    }
    return signatures;
}
export const decodedToken = async (
    {
        next, authorization = "",
        tokenType = tokenTypeEnum.access
    }) => {

    // console.log({authorization});
    const [bearer, token] = authorization?.split(' ') || [];
    if (!bearer || !token) {
        return next((new Error('missing token parts', { cause: 401 })));
    }
    let signatures = await getSignature({ prefix: bearer });
    const decoded = await verifyToken(
        {
            token: token,
            signature: tokenType === tokenTypeEnum.access ? signatures.accessSignature : signatures.refreshSignature
        });
    if (!(decoded?.id)) {
        return next(new Error('In-Valid Token', { cause: 400 }));
    }
    // console.log(decoded);
    if (decoded.jti && await DBService.findOne({ model: tokenModel, filter: { jti: decoded.jti } })) {
        return next(new Error('In-Valid Login Credentials', { cause: 401 }))
    }
    const user = await DBService.findById({ model: userModel, id: decoded.id })
    if (!user) {
        return next(new Error('Not register account', { cause: 404 }));
    }
    return { user, decoded };
}
export const generateNewLoginCredentials = async ({ user } = {}) => {
    let signatures = await getSignature(
        {
            prefix: user.role === roleEnum.user ?
                signaturesLevelsEnum.bearer :
                signaturesLevelsEnum.system
        }
    );
    const jwtid = nanoid();
    const access_token = await generateToken(
        {
            payload: {
                id: user.id, islogged: true
            },
            signature: signatures.accessSignature,
            options: {
                jwtid,
                expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRES_IN)
            }
        }
    )
    const refresh_token = await generateToken(
        {
            payload: {
                id: user.id, islogged: true
            },
            signature: signatures.refreshSignature,
            options: {
                jwtid,
                expiresIn: Number(process.env.REFRESH_TOKEN_EXPIRES_IN)
            }
        }
    )
    return { access_token, refresh_token };
}
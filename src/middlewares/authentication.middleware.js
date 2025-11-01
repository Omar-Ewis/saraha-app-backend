import { asyncHandler } from "../utils/response.js";
import { decodedToken, tokenTypeEnum } from "../utils/security/token.security.js";

export const authentication = ({ tokenType = tokenTypeEnum.access } = {}) => {
    return asyncHandler(
        async (req, res, next) => {
            const { user, decoded } = await decodedToken(
                {
                    next, authorization: req.headers.authorization,
                    tokenType: tokenType
                }) || {};
            req.user = user;
            req.decoded = decoded;
            return next();
        }
    )
}
export const authorization = ({ accesRoles = [] } = {}) => {
    return asyncHandler(
        async (req, res, next) => {
            // console.log({ accesRoles, currentRole: req.user.role, match: accesRoles.includes(req.user.role) });
            if (!accesRoles.includes(req.user.role)) {
                return next(new Error('Not Authorized', { cause: 403 }));
            }
            return next();
        }
    )
}
export const auth = ({ tokenType = tokenTypeEnum.access, accesRoles = [] } = {}) => {
    return asyncHandler(
        async (req, res, next) => {
            const { user, decoded } = await decodedToken(
                {
                    next, authorization: req.headers.authorization,
                    tokenType: tokenType
                }) || {};
            req.user = user;
            req.decoded = decoded;
            // console.log({ accesRoles, currentRole: req.user.role, match: accesRoles.includes(req.user.role) });
            if (!accesRoles.includes(req.user.role)) {
                return next(new Error('Not Authorized', { cause: 403 }));
            }
            return next();
        }
    )
}
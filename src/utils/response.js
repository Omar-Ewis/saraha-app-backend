export const asyncHandler = (fn) => {
    return async (req,res,next) =>{
        await fn(req,res,next).catch(error => {
            error.cause = 500;
            return next(error)
        })
    } 
}

export const golbalErroeHandling = (error,req,res,next) => {
    return res.status(error.cause || 400).json({message:error.message,error,stack: process.env.MOOD === "DEV"?error.stack : undefined})
}
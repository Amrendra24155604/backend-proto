//what happens here is that one a request comes it will return to it a function Promise 
//this will take 3 arguments the req of the requestHandler the res and the next
//now it will call requestHandler and it will check if it contains some error.if some error 
//is present it will call next function and pass it to it

//the given fnc is a higher order fnc means it will accept and return a function.

const asyncHandler = (requestHandler) => {
    return (req,res,next) =>{
        Promise.resolve(requestHandler(req, res, next)).catch((err)=>next(err))
    }
}
export {asyncHandler}
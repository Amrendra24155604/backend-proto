class ApiError extends Error {
    constructor(
        statuscode,
        message = "Something went wrong",
        errors = [],
        stack = ''
    ){
        super(message)
        this.statuscode = statuscode
        this.data = null
        this.message = message
        this.success = false
        this.errors = errors

        // if(stack){
        //     this.stack = stack
        //     }
        //     else{
        //         Error.capturesStackTrace(this,this.constructor)          //if a stack trace is provided, it will initialize stack trace and store it in if block but if not provided it will create one in else block
        //     }
    }
}

export default ApiError

//this class is meant to  be called when the api response fails or causes some error
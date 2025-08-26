class ApiResponse{
    constructor(statusCode , data, message = "Success")
    {
        this.statusCode = statusCode
        this.data = data
        this.message = message
        this.success = statusCode < 400        
    }
}


export default ApiResponse

//this class is made to be called if api responds successfully.
//it will send its statuscode its data the message like success and shows if the api call was successful.
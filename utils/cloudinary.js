import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs'
import dotenv from "dotenv"
import path from "path"

//how to upload on cloudinary
//1.configure ur cloudinary account
//2.pass the localFilePath
//3.uploader is a cloudinary function but upload is made as a multer middleware and saves the file to the local public folder
//4.use cloudinary.uploader.upload(localFilePath,resource_type:"auto")
//5.remove the local file
dotenv.config()
// Configuration of cloudinary
cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET // Click 'View API Keys' above to copy your API secret
});

const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) {
      console.log("No file path provided to uploadOnCloudinary");
      return null;
    }

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto"
    });
    console.log(localFilePath);
    

    console.log("Cloudinary upload successful:", response.url);
    
    console.log("Trying to delete:", localFilePath);
console.log("Exists:", fs.existsSync(localFilePath));
// fs.unlinkSync(localFilePath.replace(/\\/g, '/'));


    fs.unlinkSync(localFilePath); // delete local file
    return response;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath); // only delete if exists
    }
    return null;
  }
};












// const uploadOnCloudinary = async (localFilePath) => {  //whnever u will call this function to upload something,u will provide the localFilePath
//     try {
//         if(!localFilePath) return null
    
//     const response = await cloudinary.uploader.upload(    //cloudinary.uploader is a cloudinary func and upload is a func from multer.middleware.js so now whenever
//         //u call this function upload will pass the ./public/temp from the multer.middleware.js 
//         localFilePath,{
//             resource_type:"auto"//tells cloudinary to auto detect the file type .png or .text etc.
//         }
//     )
// console.log("file uploaded on cloudinary. file src "+ response.url)
// //once file is uploaded,we will delete it from the local servers
// fs.unlinkSync(localFilePath)   //after uploading delete the copy from the program or temp folder
//         return response
//     } catch (error) {
//         fs.unlinkSync(localFilePath) 
//         return null
//     }
// }

const deleteFromCloudinary = async (publicId) =>{
    try {
       const result = await cloudinary.uploader.destroy(publicId)
       console.log("Deleted from cloudinary, public id", publicId);
               
    } catch (error) {
        console.log("Error deleting from cloudinary");
        return null
        
    }
}

export {uploadOnCloudinary, deleteFromCloudinary}
import {Router} from "express"

import {changeCurrentPassword, getCurrentUser, getUserChannelProfile, getWatchHistory, loginUser,
    logoutUser,
     refreshAccessToken, 
     registerUser,
     updateAccountDetails,
     updateUserAvatar,
     updateUserCoverImage} from "../controllers/user.controllers.js"

import { upload } from "../middlewares/multer.middleware.js"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import jwt from "jsonwebtoken"

const router = Router()
router.route("/register").post(            //from app.js control comes here and /user/register becomes the main route for handling the registration part
    upload.fields([     //files such as avatar and cover image are already stored in this through upload func of multer 
        {name:"avatar" , maxCount : 1},
        {name:"coverImage", maxCount:1}
    ]),
    registerUser
) //once uploaded the control goes to the registerUser func as express passes a reference to this func through post

router.route("/login").post(loginUser)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-password").post(verifyJWT, changeCurrentPassword)
router.route("/current-user").get(verifyJWT, getCurrentUser)
router.route("/c/:username").get(verifyJWT,getUserChannelProfile)
router.route("/update-account").patch(verifyJWT, updateAccountDetails)
router.route("/avatar").patch(verifyJWT, upload.single("avatar"),updateUserAvatar)
router.route("/cover-image").patch(verifyJWT, upload.single("coverImage"),updateUserCoverImage)
router.route("/history").get(verifyJWT, getWatchHistory)

//secured routes
router.route("/logout").post(verifyJWT,logoutUser)

export default router
const express = require("express")
const router = express.Router();

const {
  getusers,
  getuserbyId,
  updateuserprofile,
  deleteUser,
  uploadProfilePhoto,
  getProfilePhoto,
  getAdminStats,
  getPublicSettings,
  getSettings,
  updateSettings
} = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadmiddleware");

router.get("/getusers",
    authmiddleware,
    authorizedrole("admin"),
    getusers
)

router.get("/getuserbyid",
    authmiddleware,
    getuserbyId
)

router.patch("/updateuser",authmiddleware,authorizedrole("admin"),updateuserprofile)

router.delete("/delete/:id", authmiddleware, authorizedrole("admin"), deleteUser);

router.get("/stats", authmiddleware, authorizedrole("admin"), getAdminStats);

router.get("/public-settings", getPublicSettings);

router.get("/settings", authmiddleware, authorizedrole("admin"), getSettings);

router.put("/settings", authmiddleware, authorizedrole("admin"), updateSettings);

router.post(
  "/upload-profile-photo",
  authmiddleware,
  upload.single("profilePhoto"),
  uploadProfilePhoto
);


router.get(
  "/get-profile-photo",
  authmiddleware,
  getProfilePhoto
);


module.exports = router
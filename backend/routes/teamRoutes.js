const express = require("express");
const router = express.Router();

const {
  getTeams,
  createTeam,
  updateTeam,
  deleteTeam
} = require("../controller/teamController");

router.get("/", getTeams);
router.post("/", createTeam);
router.patch("/:id", updateTeam);
router.delete("/:id", deleteTeam);

module.exports = router;

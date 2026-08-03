const express = require("express");
const router = express.Router();

const { createDoctor, getAllReports, verifyReport } = require("../controllers/doctorController");
const verifyToken = require("../middleware/authMiddleware");

router.post("/createdoctor", verifyToken, createDoctor);
router.get("/reports", verifyToken, getAllReports);
router.put("/reports/:id/verify", verifyToken, verifyReport);

module.exports = router;
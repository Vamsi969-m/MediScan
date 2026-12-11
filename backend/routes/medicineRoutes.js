const express = require("express");
const analyzeImages = require("../controllers/medicineController");
const upload = require("../middlewares/uploadMiddlewear");

const router = express.Router();

router.post(
    "/analyze",
    (req, res, next) => {
        upload.array("image", 5)(req, res, (error) => {
            if (!error) {
                return next();
            }

            let message = error.message;
            let statusCode = 400;

            if (error.code === "LIMIT_FILE_SIZE") {
                message = "Each image must be 8 MB or smaller";
            } else if (error.code === "LIMIT_FILE_COUNT") {
                message = "You can upload up to 5 images";
            } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
                message = 'Invalid upload field; use "image"';
            }

            return res.status(statusCode).json({
                success: false,
                identified: false,
                message
            });
        });
    },
    analyzeImages
);

module.exports = router;
require('dotenv').config();

const cloudinary = require('./config/cloudinary');

async function testUpload() {
    try {
        console.log("Testing direct Cloudinary upload...");

        const result = await cloudinary.uploader.upload(
            "D:/javascript_internship/Backend/test.png",
            {
                folder: "pulseworks",
                resource_type: "image"
            }
        );

        console.log("UPLOAD SUCCESSFUL!");
        console.log("Image URL:", result.secure_url);
        console.log("Public ID:", result.public_id);

    } catch (error) {
        console.log("UPLOAD FAILED");
        console.log("HTTP Code:", error.http_code);
        console.log("Message:", error.message);
        console.log("Full Error:", error);
    }
}

testUpload();
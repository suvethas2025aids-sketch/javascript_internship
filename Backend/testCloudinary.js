require('dotenv').config();

const cloudinary = require('./config/cloudinary');

async function testCloudinary() {
    try {
        const result = await cloudinary.api.ping();

        console.log("Cloudinary connection successful!");
        console.log(result);

    } catch (error) {
        console.log("Cloudinary connection failed:");
        console.log(error.message);
        console.log("Status:", error.http_code);
    }
}

testCloudinary();
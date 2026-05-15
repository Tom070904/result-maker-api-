const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

// We'll install streamifier next
const upload = multer({ storage: multer.memoryStorage() });

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'school-results',           // All images go here
        allowed_formats: ['jpg', 'png', 'jpeg'],
        transformation: [{ width: 500, crop: 'limit' }]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });
};

module.exports = { upload, uploadToCloudinary };
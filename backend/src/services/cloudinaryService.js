import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';

/**
 * Upload a buffer to Cloudinary and return the secure URL
 */
export async function uploadImage(buffer, folder = 'blog-thumbnails') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    Readable.from(buffer).pipe(uploadStream);
  });
}

/**
 * Delete an image from Cloudinary by URL
 */
export async function deleteImage(url) {
  if (!url) return;
  // Extract public_id from URL
  const parts = url.split('/');
  const filename = parts[parts.length - 1].split('.')[0];
  const folder = parts[parts.length - 2];
  const publicId = `${folder}/${filename}`;
  await cloudinary.uploader.destroy(publicId);
}

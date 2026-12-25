import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";

export const uploadTypes = ["image/jpeg", "image/png", "image/webp"];
export const uploadLimit = 5 * 1024 * 1024;

function matchesImageType(buffer, type) {
  if (type === "image/jpeg")
    return buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (type === "image/png")
    return buffer.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  return (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

export async function uploadImage(req, res) {
  const type = req.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (!uploadTypes.includes(type))
    return res
      .status(415)
      .json({ error: "Choose a JPEG, PNG, or WebP image." });
  if (!Buffer.isBuffer(req.body) || !req.body.length)
    return res.status(400).json({ error: "Choose an image to upload." });

  let image;
  try {
    if (!matchesImageType(req.body, type))
      throw new Error("Invalid image signature.");
    const pipeline = sharp(req.body, {
      limitInputPixels: 16_000_000,
      failOn: "warning",
    });
    const { format, pages, width, height } = await pipeline.metadata();
    if (type !== "image/" + format || pages > 1 || !width || !height)
      throw new Error("Invalid image.");
    image = await pipeline
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp()
      .toBuffer();
  } catch {
    return res
      .status(422)
      .json({ error: "Use a valid, still image with up to 16 megapixels." });
  }

  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret)
    return res.status(503).json({ error: "Image storage is unavailable." });
  try {
    const asset = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: "image",
          folder: "portfolio",
          allowed_formats: ["webp"],
          overwrite: false,
          timeout: 15000,
        },
        (error, result) => (error ? reject(error) : resolve(result)),
      );
      stream.on("error", reject);
      stream.end(image);
    });
    res.status(201).json({ url: asset.secure_url, publicId: asset.public_id });
  } catch {
    res
      .status(502)
      .json({ error: "Image storage could not accept the upload." });
  }
}

import { objectStorageClient } from "./objectStorage";
import { readFileSync } from "fs";
import path from "path";

async function setupBucketAndUploadImage() {
  // Use the existing bucket from environment
  const bucketName = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "replit-objstore-2de6101d-196a-42c2-8323-30c86c4b1438";
  const fileName = "ReLens_thumbnail.png";
  const filePath = path.join(process.cwd(), "attached_assets", "ReLens_thumnail_1760595063030.png");

  try {
    console.log("Using bucket:", bucketName);
    
    // Upload to existing bucket
    const bucket = objectStorageClient.bucket(bucketName);
    const fileBuffer = readFileSync(filePath);
    
    const file = bucket.file(fileName);
    await file.save(fileBuffer, {
      metadata: {
        contentType: "image/png",
      },
    });

    console.log(`File ${fileName} uploaded successfully to bucket ${bucketName}`);
    console.log(`\nImage URL: /public-objects/${fileName}`);
    
  } catch (error: any) {
    console.error("Error uploading file:", error);
    throw error;
  }
}

setupBucketAndUploadImage();

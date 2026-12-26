// Uploads an image file to ImgBB and returns the hosted URL.
export async function uploadImageToImgBB(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) {
    throw new Error("Image upload is not configured (missing ImgBB API key).");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.success || !data?.data?.url) {
    if (data?.error?.code === 103) {
      throw new Error(
        "ImgBB rejected the API key. Check NEXT_PUBLIC_IMGBB_API_KEY and restart the client."
      );
    }
    throw new Error(data?.error?.message || "Image upload failed. Please try again.");
  }
  return data.data.url as string;
}

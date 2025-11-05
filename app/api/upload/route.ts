import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const uploadDir = path.join(process.cwd(), "public/uploads");

function ensureUploadDir() {
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
}

function getUniqueFilename(originalName: string) {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  let filename = originalName;
  let counter = 1;

  while (fs.existsSync(path.join(uploadDir, filename))) {
    filename = `${base}(${counter})${ext}`;
    counter++;
  }

  return filename;
}

export async function POST(req: Request) {
  try {
    ensureUploadDir(); // ✅ ensure folder exists at runtime

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const filename = getUniqueFilename(file.name);
    const filepath = path.join(uploadDir, filename);

    fs.writeFileSync(filepath, buffer);

    const fileData = {
      name: filename,
      url: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/uploads/${filename}`,
      type: file.type || "application/octet-stream",
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };

    return NextResponse.json(fileData);
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Failed to upload" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    ensureUploadDir(); // ✅ make sure dir exists even on delete

    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: "Missing file URL" }, { status: 400 });
    }

    const filename = path.basename(url);
    const filepath = path.join(uploadDir, filename);

    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
  } catch (err) {
    console.error("Delete error:", err);
    return NextResponse.json({ error: "Failed to delete file" }, { status: 500 });
  }
}

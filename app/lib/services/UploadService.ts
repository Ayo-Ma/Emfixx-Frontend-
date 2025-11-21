"use client";

export interface UploadResponse {
  fileName: string;
  url: string;
  size: number;
  type: string;
}

export interface UploadProgressEvent {
  progress: number;
}

export class UploadService {
  private static API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

  /**
   * Upload file to API or mock storage
   */
  static async uploadFile(
    file: File,
    onProgress?: (event: UploadProgressEvent) => void,
    mode: "api" | "test" = "api"
  ): Promise<UploadResponse> {
    if (mode === "test") {
      // Mock delay for UI testing
      return new Promise((resolve) => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          onProgress?.({ progress });
          if (progress >= 100) {
            clearInterval(interval);
            resolve({
              fileName: file.name,
              url: URL.createObjectURL(file),
              size: file.size,
              type: file.type,
            });
          }
        }, 100);
      });
    }

    // Real upload to API
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${this.API_BASE}/uploads`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Failed to upload file");

    const data = await res.json();

    return {
      fileName: data.fileName || file.name,
      url: data.url || "",
      size: file.size,
      type: file.type,
    };
  }
}

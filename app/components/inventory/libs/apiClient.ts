// components/inventory/apiClient.ts
import { AssetDto, PartDto } from "./types";

/**
 * apiClient - simple fetch wrapper with hybrid testMode support.
 * Set TEST_MODE = true to use mock data (useful during dev).
 */

const TEST_MODE = false;

const ENDPOINTS = {
  assets: (page = 1, limit = 20) => `/api/mock/assets?page=${page}&limit=${limit}`,
  asset: (id: string | number) => `/api/mock/assets/${id}`,
  parts: (page = 1, limit = 20) => `/api/mock/parts?page=${page}&limit=${limit}`,
  part: (id: string | number) => `/api/mock/parts/${id}`,
  upload: () => `/api/uploads`,
};

async function safeJson(res: Response) {
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `HTTP ${res.status}`);
  }
  return res.json();
}

export const apiClient = {
  // Assets
  listAssets: async (page = 1, limit = 20): Promise<{ data: AssetDto[]; nextPage: boolean }> => {
    if (TEST_MODE) {
      const data = Array.from({ length: limit }, (_, i) => {
        const id = `A-${(page - 1) * limit + i + 1}`;
        return {
          id,
          assetId: id,
          name: `Pneumatic Test Unit ${id}`,
          status: i % 3 === 0 ? "Inactive" : "Active",
          type: "Equipment",
          facility: "Accugas - Uquo",
          location: "Hot Oil",
          manufacturer: "Hydraton",
          modelNo: "HY-VT-10000",
          serial: String(76000000 + (i + 1)),
          documents: ["Manual.pdf", "Datasheet.pdf"],
          parts: ["Booster Pump Repair Kit"],
          specs: [
            { id: "s1", type: "Power rating", value: "1000", unit: "Watt" },
            { id: "s2", type: "Voltage", value: "220 - 240", unit: "Volt" },
          ],
        } as AssetDto;
      });
      return { data, nextPage: page < 5 };
    }
    const res = await fetch(ENDPOINTS.assets(page, limit));
    return safeJson(res);
  },

  createAsset: async (payload: Partial<AssetDto>) => {
    if (TEST_MODE) return { ...(payload as AssetDto), id: `A-${Date.now()}` };
    const res = await fetch("/api/assets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    return safeJson(res);
  },

  updateAsset: async (id: string | number, payload: Partial<AssetDto>) => {
    if (TEST_MODE) return { ...(payload as AssetDto), id };
    const res = await fetch(`/api/assets/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    return safeJson(res);
  },

  deleteAsset: async (id: string | number) => {
    if (TEST_MODE) return { ok: true };
    const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
    return safeJson(res);
  },

  // Parts
  listParts: async (page = 1, limit = 20): Promise<{ data: PartDto[]; nextPage: boolean }> => {
    if (TEST_MODE) {
      const data = Array.from({ length: limit }, (_, i) => {
        const id = `P-${(page - 1) * limit + i + 1}`;
        return {
          id,
          name: `Gas Booster ${id}`,
          partNumber: `GB-${(page - 1) * limit + i + 1}`,
          stockQty: Math.floor(Math.random() * 100),
          unit: "pcs",
          status: "In Stock",
          linkedAssets: ["Pneumatic Test Unit - A"],
          documents: ["Manual.pdf", "Datasheet.pdf"],
          specs: [{ id: "ps1", type: "Discharge Pressure", value: "5", unit: "bar" }],
        } as PartDto;
      });
      return { data, nextPage: page < 4 };
    }
    const res = await fetch(ENDPOINTS.parts(page, limit));
    return safeJson(res);
  },

  createPart: async (payload: Partial<PartDto>) => {
    if (TEST_MODE) return { ...(payload as PartDto), id: `P-${Date.now()}` };
    const res = await fetch("/api/parts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    return safeJson(res);
  },

  updatePart: async (id: string | number, payload: Partial<PartDto>) => {
    if (TEST_MODE) return { ...(payload as PartDto), id };
    const res = await fetch(`/api/parts/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    return safeJson(res);
  },

  deletePart: async (id: string | number) => {
    if (TEST_MODE) return { ok: true };
    const res = await fetch(`/api/parts/${id}`, { method: "DELETE" });
    return safeJson(res);
  },

  // File uploads
  uploadFile: async (file: File) => {
    if (TEST_MODE) {
      return { url: "/uploads/demo-upload.pdf" };
    }
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(ENDPOINTS.upload(), { method: "POST", body: fd });
    return safeJson(res);
  },
};




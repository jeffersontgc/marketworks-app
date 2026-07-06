import { API_URL } from "./config";

export interface UploadAsset {
  uri: string;
  name: string;
  /** mimeType, ej. "image/jpeg" | "application/pdf". */
  type: string;
}

/**
 * Sube un archivo a S3 vía el endpoint público del backend
 * (POST /files/uploadFile) y devuelve la URL pública. Port RN del `uploadFile`
 * web: en RN el FormData recibe { uri, name, type }.
 */
export async function uploadFile(asset: UploadAsset): Promise<string> {
  const formData = new FormData();
  // @ts-expect-error: el FormData de RN acepta { uri, name, type }
  formData.append("file", {
    uri: asset.uri,
    name: asset.name,
    type: asset.type,
  });

  const res = await fetch(`${API_URL}/files/uploadFile`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error("No se pudo subir el archivo. Intentá de nuevo.");
  }

  const data = (await res.json()) as { public_url?: string };
  if (!data.public_url) {
    throw new Error("La respuesta de subida no incluyó la URL del archivo.");
  }
  return data.public_url;
}

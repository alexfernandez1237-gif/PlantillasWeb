/**
 * Almacenamiento de archivos (fotos de progreso privadas, logo y fotos del sitio).
 *  - Local (predeterminado): carpeta .data/storage, fuera de /public. Nadie accede por URL directa.
 *  - S3 compatible (AWS S3, Cloudflare R2, Supabase Storage, MinIO): con S3_BUCKET y credenciales.
 *    El bucket debe ser PRIVADO: la app sirve cada archivo después de verificar permisos.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export interface StoredFile {
  data: Buffer;
  contentType: string;
}

export interface StorageDriver {
  name: "local" | "s3";
  put(key: string, data: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<StoredFile | null>;
  remove(key: string): Promise<void>;
}

function safeKey(key: string): string {
  if (!/^[a-z0-9/_.-]+$/i.test(key) || key.includes("..")) throw new Error("Clave de archivo inválida");
  return key;
}

function localDriver(): StorageDriver {
  const root = process.env.STORAGE_DIR || path.join(process.cwd(), ".data", "storage");
  const full = (key: string) => path.join(root, safeKey(key));
  return {
    name: "local",
    async put(key, data, contentType) {
      const file = full(key);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, data);
      await writeFile(`${file}.type`, contentType);
    },
    async get(key) {
      try {
        const file = full(key);
        const [data, type] = await Promise.all([readFile(file), readFile(`${file}.type`, "utf8").catch(() => "application/octet-stream")]);
        return { data, contentType: type };
      } catch {
        return null;
      }
    },
    async remove(key) {
      const file = full(key);
      await rm(file, { force: true });
      await rm(`${file}.type`, { force: true });
    },
  };
}

function s3Driver(): StorageDriver {
  const bucket = process.env.S3_BUCKET!;
  const clientPromise = import("@aws-sdk/client-s3").then(
    ({ S3Client }) =>
      new S3Client({
        region: process.env.S3_REGION || "auto",
        endpoint: process.env.S3_ENDPOINT || undefined,
        forcePathStyle: !!process.env.S3_ENDPOINT,
        credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID || "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "" },
      }),
  );
  return {
    name: "s3",
    async put(key, data, contentType) {
      const { PutObjectCommand } = await import("@aws-sdk/client-s3");
      await (await clientPromise).send(new PutObjectCommand({ Bucket: bucket, Key: safeKey(key), Body: data, ContentType: contentType, ServerSideEncryption: process.env.S3_ENDPOINT ? undefined : "AES256" }));
    },
    async get(key) {
      const { GetObjectCommand } = await import("@aws-sdk/client-s3");
      try {
        const res = await (await clientPromise).send(new GetObjectCommand({ Bucket: bucket, Key: safeKey(key) }));
        const bytes = await res.Body?.transformToByteArray();
        return bytes ? { data: Buffer.from(bytes), contentType: res.ContentType || "application/octet-stream" } : null;
      } catch {
        return null;
      }
    },
    async remove(key) {
      const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
      await (await clientPromise).send(new DeleteObjectCommand({ Bucket: bucket, Key: safeKey(key) }));
    },
  };
}

let driver: StorageDriver | null = null;
export function storage(): StorageDriver {
  driver ??= process.env.S3_BUCKET ? s3Driver() : localDriver();
  return driver;
}

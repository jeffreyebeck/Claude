import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

interface Store {
  put(key: string, body: Buffer): Promise<unknown>;
  get(key: string): Promise<Buffer>;
  del(key: string): Promise<unknown>;
}

function disk(dir: string): Store {
  const file = (key: string) => path.join(/* turbopackIgnore: true */ dir, key);
  return {
    async put(key, body) {
      await mkdir(dir, { recursive: true });
      await writeFile(file(key), body);
    },
    get: (key) => readFile(file(key)),
    del: (key) => rm(file(key), { force: true }),
  };
}

function spaces(Bucket: string): Store {
  const env = process.env;
  const s3 = new S3Client({
    endpoint: env.SPACES_ENDPOINT,
    region: env.SPACES_REGION || "us-east-1",
    credentials: { accessKeyId: env.SPACES_KEY ?? "", secretAccessKey: env.SPACES_SECRET ?? "" },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return {
    put: (Key, Body) => s3.send(new PutObjectCommand({ Bucket, Key, Body, ContentType: "image/jpeg", ACL: "private" })),
    get: async (Key) => Buffer.from(await (await s3.send(new GetObjectCommand({ Bucket, Key }))).Body!.transformToByteArray()),
    del: (Key) => s3.send(new DeleteObjectCommand({ Bucket, Key })),
  };
}

let store: Store | undefined;

export function storage() {
  if (store) return store;
  const { SPACES_BUCKET, PHOTO_DIR } = process.env;
  if (SPACES_BUCKET) store = spaces(SPACES_BUCKET);
  // No silent fallback: most hosts wipe local disk on every deploy.
  else if (PHOTO_DIR) store = disk(path.resolve(/* turbopackIgnore: true */ PHOTO_DIR));
  else throw new Error("Set SPACES_BUCKET or PHOTO_DIR so photos have somewhere to live");
  return store;
}

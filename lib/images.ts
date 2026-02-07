import sharp from "sharp";

export type JpegVariants = {
  originalJpeg: Buffer;
  thumbJpeg: Buffer;
  a4Jpeg: Buffer;
  width: number;
  height: number;
};

export type MakeA4JpegOptions = {
  allowUpscale?: boolean;
  marginPx?: number;
};

export type MakeJpegVariantsOptions = {
  a4?: MakeA4JpegOptions;
};

export async function makeJpegVariants(
  inputImage: Buffer,
  options: MakeJpegVariantsOptions = {},
): Promise<JpegVariants> {
  const originalSharp = sharp(inputImage).jpeg({ quality: 92, mozjpeg: true });
  const meta = await originalSharp.metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  const originalJpeg = await originalSharp.toBuffer();

  const thumbJpeg = await sharp(originalJpeg)
    .resize({ width: 420, withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();

  const a4Jpeg = await makeA4Jpeg(originalJpeg, options.a4);

  return { originalJpeg, thumbJpeg, a4Jpeg, width, height };
}

export async function makeA4Jpeg(
  originalJpeg: Buffer,
  options: MakeA4JpegOptions = {},
): Promise<Buffer> {
  const a4Width = 2480;
  const a4Height = 3508;
  const margin = Math.max(0, Math.floor(options.marginPx ?? 120));
  const maxWidth = a4Width - margin * 2;
  const maxHeight = a4Height - margin * 2;

  const allowUpscale = options.allowUpscale ?? false;

  const resized = sharp(originalJpeg).resize({
    width: maxWidth,
    height: maxHeight,
    fit: "inside",
    withoutEnlargement: !allowUpscale,
  });

  const resizedBuffer = await resized.toBuffer();
  const resizedMeta = await sharp(resizedBuffer).metadata();
  const w = resizedMeta.width ?? maxWidth;
  const h = resizedMeta.height ?? maxHeight;

  const left = Math.floor((a4Width - w) / 2);
  const top = Math.floor((a4Height - h) / 2);

  return sharp({
    create: {
      width: a4Width,
      height: a4Height,
      channels: 3,
      background: { r: 255, g: 255, b: 255 },
    },
  })
    .composite([{ input: resizedBuffer, left, top }])
    .withMetadata({ density: 300 })
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}

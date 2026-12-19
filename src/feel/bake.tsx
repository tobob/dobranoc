import { useEffect, useState, type ReactElement } from 'react';
import { PixelRatio } from 'react-native';
import { drawAsPicture, FilterMode, Image, MipmapMode, Skia, type SkImage, type SkRect } from 'react-native-skia';

/**
 * A static layer drawn once into an image and then only blitted.
 *
 * The hills of the evening scene are big paths softened with a BlurMask; on the Galaxy Tab S6 Lite's Mali GPU that
 * blur, repeated on every frame for three full-width layers, was what held the scene at 21-24 fps (the same scene
 * without the three blurs ran at ≈ 34 fps; the CPU side was never the limit). Their picture does not change while the
 * night rests, so it is rendered once per window size and night step (at the device's pixel ratio, so it is as sharp
 * as the live drawing) and drawn as an image; a layer is drawn live while there is no image yet or `night` is moving.
 */
export async function bake(element: ReactElement, r: SkRect, scale: number): Promise<SkImage> {
  const picture = await drawAsPicture(element, r);
  const w = Math.max(1, Math.ceil(r.width * scale));
  const h = Math.max(1, Math.ceil(r.height * scale));
  const surface = Skia.Surface.MakeOffscreen(w, h);
  const canvas = surface.getCanvas();
  canvas.scale(scale, scale);
  canvas.translate(-r.x, -r.y);
  canvas.drawPicture(picture);
  surface.flush();
  const snap = surface.makeImageSnapshot();
  const raster = await snap.makeRasterImage();
  snap.dispose();
  surface.dispose();
  picture.dispose();
  return raster;
}

/** `r` grown by `pad` on every side, on whole pixels */
export function grow(r: SkRect, pad: number): SkRect {
  const x = Math.floor(r.x - pad);
  const y = Math.floor(r.y - pad);
  return { x, y, width: Math.ceil(r.x + r.width + pad) - x, height: Math.ceil(r.y + r.height + pad) - y };
}

/** the image of `element` over `rect` (null until it is ready, and while `element` is null); `key` says when it is stale */
export function useBaked(element: ReactElement | null, rect: SkRect, key: string): SkImage | null {
  const [image, setImage] = useState<{ key: string; img: SkImage } | null>(null);
  useEffect(() => {
    if (!element) return;
    let live = true;
    let made: SkImage | null = null;
    bake(element, rect, PixelRatio.get())
      .then((img) => {
        if (!live) return img.dispose();
        made = img;
        setImage({ key, img });
      })
      .catch(() => {
        // no image: the layer stays drawn live
      });
    return () => {
      live = false;
      const old = made;
      // the view may still be showing it for a frame
      if (old) setTimeout(() => old.dispose(), 1000);
    };
    // `key` carries everything the element and the rectangle depend on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [element ? key : null]);
  return element && image?.key === key ? image.img : null;
}

export function BakedImage({ image, rect }: { image: SkImage; rect: SkRect }) {
  return <Image image={image} x={rect.x} y={rect.y} width={rect.width} height={rect.height} fit="fill" sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.None }} />;
}

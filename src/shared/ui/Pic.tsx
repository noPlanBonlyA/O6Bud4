import NextImage, { type ImageProps } from "next/image";
import { IMAGES } from "@/shared/assets/images";

/** next/image, который понимает пути вида "/img/szn.jpg" и подставляет статический импорт */
export default function Pic({ src, alt, ...rest }: ImageProps) {
  const resolved = typeof src === "string" && IMAGES[src] ? IMAGES[src] : src;
  return <NextImage src={resolved} alt={alt} {...rest} />;
}

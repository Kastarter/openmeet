// next/image for the demo: a plain <img>.

import { forwardRef, type ImgHTMLAttributes } from "react";

interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  fill?: boolean;
  priority?: boolean;
  quality?: number;
  src: string | { src: string };
  unoptimized?: boolean;
}

const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  { fill, priority: _priority, quality: _quality, src, style, unoptimized: _unoptimized, ...rest },
  ref,
) {
  return (
    <img
      {...rest}
      ref={ref}
      src={typeof src === "string" ? src : src.src}
      style={fill ? { height: "100%", inset: 0, position: "absolute", width: "100%", ...style } : style}
    />
  );
});

export default Image;

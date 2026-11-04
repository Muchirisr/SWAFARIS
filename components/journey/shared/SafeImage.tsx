"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/** next/image that renders nothing when its file is missing, so the gradient behind it shows instead of a broken icon. */
export function SafeImage(props: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  if (failedSrc === props.src) return null;
  return (
    <Image
      {...props}
      onError={(e) => {
        setFailedSrc(props.src);
        props.onError?.(e);
      }}
    />
  );
}
"use client";

import { useState } from "react";
import { DEFAULT_NEWS_IMAGE } from "@/lib/portal-data";

export default function NewsCoverImage({
  src,
  alt,
  variant = "card",
}: {
  src?: string | null;
  alt: string;
  variant?: "card" | "detail";
}) {
  const initialSrc = src && src.trim() ? src.trim() : DEFAULT_NEWS_IMAGE;
  const [imgSrc, setImgSrc] = useState(initialSrc);

  return (
    <div
      className={
        variant === "detail" ? "news-detail-hero" : "news-card-media-wrap"
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt={alt}
        className={
          variant === "detail" ? "news-detail-hero-img" : "news-card-media"
        }
        loading={variant === "detail" ? "eager" : "lazy"}
        onError={() => {
          if (imgSrc !== DEFAULT_NEWS_IMAGE) {
            setImgSrc(DEFAULT_NEWS_IMAGE);
          }
        }}
      />
    </div>
  );
}

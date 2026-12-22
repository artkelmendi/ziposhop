import { useEffect, useRef, useState } from "react";
import Skeleton from "./Skeleton";
import { imageUrl } from "../lib/backend";

export default function Media({
  src,
  alt = "",
  className = "",
  eager = false,
  skeleton = false,
  onReady,
  ...props
}) {
  // Keying the frame resets loading and failure state for each product variant.
  return (
    <MediaFrame
      key={src}
      src={src}
      alt={alt}
      className={className}
      eager={eager}
      skeleton={skeleton}
      onReady={onReady}
      {...props}
    />
  );
}
function MediaFrame({ src, alt, className, eager, skeleton, onReady, style, ...props }) {
  const image = useRef(null);
  const ready = useRef(onReady);
  ready.current = onReady;
  const [state, setState] = useState("loading");
  const [showSkeleton, setShowSkeleton] = useState(false);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active && skeleton) setShowSkeleton(true);
    }, 200);
    const element = image.current;
    async function loaded() {
      try {
        await element.decode();
      } catch {
        /* onerror handles unavailable images. */
      }
      if (active) {
        clearTimeout(timer);
        setState(element.naturalWidth ? "ready" : "error");
        if (element.naturalWidth) ready.current?.(element);
      }
    }
    function failed() {
      clearTimeout(timer);
      if (active) setState("error");
    }
    element.addEventListener("load", loaded);
    element.addEventListener("error", failed);
    if (element.complete) element.naturalWidth ? loaded() : failed();
    return () => {
      active = false;
      clearTimeout(timer);
      element.removeEventListener("load", loaded);
      element.removeEventListener("error", failed);
    };
  }, []);
  return (
    <div
      className={[
        "media-frame",
        className,
        state === "ready" && showSkeleton ? "media-revealed" : "",
      ].join(" ")}
      aria-busy={state === "loading"}
      data-media-state={state}
      style={style}
    >
      <img
        ref={image}
        src={imageUrl(src)}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        {...props}
      />
      {showSkeleton && state !== "error" && (
        <Skeleton className={state === "ready" ? "skeleton-dismiss" : ""} />
      )}
      {state === "error" && (
        <span className="media-failure">Foto e padisponueshme</span>
      )}
    </div>
  );
}

import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";

const shape = {
  src: field(z.string(), ""),
  alt: field(z.string(), ""),
  ratio: field(z.enum(["square", "video", "wide"]), "wide" as const),
};

const ratioClass: Record<string, string> = {
  square: "aspect-square",
  video: "aspect-video",
  wide: "aspect-[21/9]",
};

function ImageComponent({ node }: RuntimeComponentProps) {
  const { src, alt, ratio } = node.props;
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center rounded-md border border-dashed border-ink-line bg-ink-soft text-xs text-slate-500 ${ratioClass[ratio]}`}>
        {src ? "Image failed to load" : "No image source"}
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element -- src is arbitrary, runtime-supplied
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={`w-full rounded-md object-cover ${ratioClass[ratio]}`} />;
}

export const imageDefinition: ComponentDefinition = {
  type: "image",
  category: "primitive",
  label: "Image",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => normalizeProps(shape, raw, ctx, path),
  Component: ImageComponent,
};

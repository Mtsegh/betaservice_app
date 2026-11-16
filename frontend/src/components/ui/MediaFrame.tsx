import { useState, type ReactNode } from "react";
import { ImageOff } from "lucide-react";

type Aspect = "4/3" | "3/2" | "16/9" | "1/1";
type Offset = "br" | "bl" | "tr" | "tl" | "none";

type MediaFrameProps = {
    src: string;
    alt: string;
    /** One badge, maximum. Sits on the frame edge to give the photo depth. */
    badge?: ReactNode;
    aspect?: Aspect;
    /** The solid block that sits behind the frame. */
    offset?: Offset;
    className?: string;
    imageClassName?: string;
    eager?: boolean;
};

const ASPECT: Record<Aspect, string> = {
    "4/3": "aspect-4/3",
    "3/2": "aspect-3/2",
    "16/9": "aspect-video",
    "1/1": "aspect-square",
};

const OFFSET: Record<Offset, string> = {
    br: "translate-x-3 translate-y-3",
    bl: "-translate-x-3 translate-y-3",
    tr: "translate-x-3 -translate-y-3",
    tl: "-translate-x-3 -translate-y-3",
    none: "",
};

/**
 * Photography is a designed component here, not an `<img>` dropped next to
 * text: one 2rem frame, one solid block offset behind it, one floating badge.
 */
export default function MediaFrame({
    src,
    alt,
    badge,
    aspect = "4/3",
    offset = "br",
    className = "",
    imageClassName = "",
    eager = false,
}: MediaFrameProps) {
    const [failed, setFailed] = useState(false);

    return (
        <div className={`relative ${className}`}>
            <div
                className={`absolute inset-0 rounded-4xl bg-primary/15 ${OFFSET[offset]}`}
                aria-hidden="true"
            />

            <div className={`relative overflow-hidden rounded-4xl bg-base-200 ${ASPECT[aspect]}`}>
                {failed ? (
                    <div
                        role="img"
                        aria-label={alt}
                        className="flex size-full items-center justify-center bg-base-200"
                    >
                        <ImageOff className="size-8 text-base-content/20" aria-hidden="true" />
                    </div>
                ) : (
                    <img
                        src={src}
                        alt={alt}
                        loading={eager ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority={eager ? "high" : undefined}
                        onError={() => setFailed(true)}
                        className={`size-full object-cover ${imageClassName}`}
                    />
                )}
            </div>

            {badge ? <div className="absolute bottom-5 left-5 sm:-left-5">{badge}</div> : null}
        </div>
    );
}

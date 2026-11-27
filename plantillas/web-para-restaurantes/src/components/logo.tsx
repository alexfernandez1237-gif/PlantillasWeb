import { cn } from "@/lib/format";

export interface LogoProps {
  name: string;
  descriptor?: string;
  image?: { src: string; width: number; height: number };
  size?: "sm" | "lg";
  className?: string;
}

/** Logo de texto (nombre + descriptor) o imagen, según restaurant.config.ts. */
export function Logo({ name, descriptor, image, size = "sm", className }: LogoProps) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image.src} width={image.width} height={image.height} alt={name} className={cn("h-auto", className)} />;
  }
  return (
    <span className={cn("flex flex-col items-start leading-none", className)}>
      <span className={cn("font-display tracking-[0.34em]", size === "lg" ? "text-4xl" : "text-[1.45rem]")} style={{ marginRight: "-0.34em" }}>
        {name}
      </span>
      {descriptor && (
        <span className={cn("mt-1.5 flex w-full items-center gap-2 text-accent uppercase", size === "lg" ? "text-[11px] tracking-[0.42em]" : "text-[8.5px] tracking-[0.46em]")}>
          <span className="h-px flex-1 bg-accent/60" aria-hidden />
          {descriptor}
          <span className="h-px flex-1 bg-accent/60" aria-hidden />
        </span>
      )}
    </span>
  );
}

/* Demo-only fonts: loaded on /demo/* routes, never on the store. All SIL OFL licensed. */
import "@fontsource/bricolage-grotesque/600";
import "@fontsource/fraunces/400";
import "@fontsource/fraunces/400-italic";
import "@fontsource/manrope/400";
import "@fontsource/manrope/500";
import "@fontsource/manrope/600";
import "@fontsource/space-grotesk/600";
import "@fontsource/unbounded/500";
import "@fontsource/bebas-neue/400";
import "@fontsource/cormorant-garamond/500";
import "@fontsource/cormorant-garamond/500-italic";
import "@fontsource/big-shoulders-display/800";
import "@fontsource/dm-serif-display/400";
import "@fontsource/newsreader/400";
import "@fontsource/newsreader/400-italic";
import "@fontsource/anton/400";
import "@fontsource/bodoni-moda/500";
import "@fontsource/bodoni-moda/500-italic";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

import Image from "next/image";

// Two maps from the team report, copied from images/ in the
// ncg613-dublin-car-commuting repo (fig6_choropleth.png and
// fig10_lisa_cluster.png). width and height are the files' own pixel size, so
// the browser reserves the right space before they load (no layout shift);
// next/image loads them lazily by default. The descriptions follow what the
// report says each map shows (Figures 6 and 10). The LISA map has no legend of
// its own, so its alt text names the colours.
const FIGURES = [
  {
    src: "/projects/dublin-bus-stops-car-commuting/bus-stops-and-car-share.png",
    width: 2425,
    height: 1825,
    figureClass: "",
    sizes: "(min-width: 768px) 720px, calc(100vw - 48px)",
    alt:
      "Two maps of Dublin's Census Small Areas in 2022, side by side. Left, bus stop density in stops per square kilometre: the stops sit almost entirely in the inner city and along a few corridors, and nearly all of outer Fingal and South Dublin has none. Right, the share of workers commuting by car: lowest in the city centre and highest across the outer suburbs, an almost exact mirror image of the bus stop map.",
  },
  {
    src: "/projects/dublin-bus-stops-car-commuting/lisa-car-share-clusters.png",
    width: 1139,
    height: 1779,
    figureClass: "mx-auto w-full max-w-sm",
    sizes: "(min-width: 448px) 384px, calc(100vw - 48px)",
    alt:
      "LISA cluster map of car commuting share across Dublin's Census Small Areas in 2022. Red areas, where high car commuting is surrounded by more high car commuting, form a continuous belt across outer Fingal and South Dublin. The city centre and inner suburbs form a separate light blue cluster of low car commuting. A few small dark blue and orange areas are local exceptions, and grey areas are not statistically significant.",
  },
];

export default function DublinCommuteFigures() {
  return (
    <div className="flex flex-col gap-8">
      {FIGURES.map((f) => (
        <figure key={f.src} className={f.figureClass}>
          <Image
            src={f.src}
            alt={f.alt}
            width={f.width}
            height={f.height}
            sizes={f.sizes}
            className="h-auto w-full rounded-md border border-border bg-white"
          />
          <figcaption className="mt-2 font-mono text-xs text-muted">Figure from the team report</figcaption>
        </figure>
      ))}
    </div>
  );
}

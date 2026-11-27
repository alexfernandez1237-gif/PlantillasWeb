import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { IconArrowRight } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/tag";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "Plinto es un estudio independiente de plantillas web: diseñamos webs listas para lanzar para cada rubro y las mantenemos como productos.",
  alternates: { canonical: "/nosotros" },
};

const principles = [
  { t: "Pocas plantillas, muy bien hechas", x: "Preferimos mantener un catálogo chico de plantillas excelentes antes que publicar cientos del montón. Cada lanzamiento pasa por la misma lista de control de calidad." },
  { t: "Pensadas desde el negocio", x: "Arrancamos por cómo un restaurante toma reservas o cómo una inmobiliaria muestra propiedades, y después diseñamos. Las funcionalidades son parte del producto." },
  { t: "Claras desde el principio", x: "Licencias simples, historial de cambios visible, requisitos reales y lo que cuesta mantener la web, antes de que compres." },
  { t: "Hechas para entregar", x: "Muchos de quienes nos compran hacen webs para clientes. Las variables, las guías y el kit de entrega hacen que el último paso sea tan fácil como el primero." },
];

export default function NosotrosPage() {
  return (
    <>
      <section className="container-x pt-14 md:pt-20">
        <Eyebrow dot>Sobre {site.name}</Eyebrow>
        <h1 className="mt-6 max-w-[16ch] text-display font-semibold">
          La base sobre la que <span className="serif-accent">crece tu negocio.</span>
        </h1>
        <div className="mt-14 grid gap-10 md:grid-cols-12">
          <p className="text-[19px] leading-relaxed md:col-span-6">
            Un <em>plinto</em> es el pedestal que levanta una escultura: la base que hace que la obra luzca como corresponde. Eso es lo que queremos
            que sean nuestras plantillas para los negocios que las usan.
          </p>
          <p className="leading-relaxed text-muted md:col-span-5 md:col-start-8">
            {site.name} es un estudio independiente de plantillas web con base en {site.location}. Diseñamos webs listas para lanzar para rubros
            concretos —restaurantes, inmobiliarias, estudios, barberías, fotógrafos, marcas— y las mantenemos como productos, con actualizaciones,
            soporte y documentación en español.
          </p>
        </div>
      </section>

      <section className="container-x mt-24 md:mt-36">
        <div className="grid gap-px overflow-hidden rounded-[22px] bg-line ring-1 ring-line md:grid-cols-2">
          {principles.map((p, i) => (
            <div key={p.t} className="bg-paper p-8 md:p-12">
              <span className="font-mono text-[12px] text-muted">0{i + 1}</span>
              <h2 className="mt-10 text-title font-semibold">{p.t}</h2>
              <p className="mt-4 max-w-md leading-relaxed text-muted">{p.x}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x mt-24 grid gap-10 md:mt-36 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow dot>Cómo vendemos</Eyebrow>
          <h2 className="mt-5 text-headline font-semibold">Productos digitales, <span className="serif-accent">al instante.</span></h2>
        </div>
        <div className="space-y-5 leading-relaxed text-muted md:col-span-6 md:col-start-7">
          <p>
            Pagás en pesos con {site.paymentProvider}: tarjeta de crédito o débito, cuotas según tu tarjeta o dinero en cuenta. Todos los precios
            son finales y emitimos factura por cada compra.
          </p>
          <p>
            La entrega es automática: las plantillas de Framer llegan como un link que duplica el proyecto en tu cuenta; los temas de tienda llegan
            como un archivo para instalar. Todas incluyen guía, videos y actualizaciones gratis.
          </p>
          <ButtonLink href="/plantillas" className="mt-4">
            Ver el catálogo <IconArrowRight size={16} />
          </ButtonLink>
        </div>
      </section>
    </>
  );
}

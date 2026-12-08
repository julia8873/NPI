import { urlPortada, type Libro } from "../../data/biblioteca";

/** Portada real en 3D, girada para que se vea el canto. El tamaño lo da `--portada-alto`. */
export function PortadaLibro({ libro }: { libro: Libro }) {
  return (
    <span className="biblio-portada">
      <span className="biblio-portada-canto" style={{ backgroundColor: libro.color }} aria-hidden="true" />
      <img src={urlPortada(libro)} alt={libro.titulo} />
    </span>
  );
}

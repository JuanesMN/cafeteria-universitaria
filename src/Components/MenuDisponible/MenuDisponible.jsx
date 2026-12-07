import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../Firebase/config.js";

const pesos = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(valor);

function MenuDisponible({ platoElegido, onSeleccionar }) {
  const [platos, setPlatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    const consultarMenu = async () => {
      setCargando(true);
      setError("");

      try {
        const snapshot = await getDocs(collection(db, "menu_dia"));
        const lista = snapshot.docs.map((documento) => ({
          ...documento.data(),
          id: documento.id,
        }));

        if (activo) setPlatos(lista);
      } catch (fallo) {
        console.error(fallo);
        if (activo) {
          setError(
            fallo.code === "permission-denied"
              ? "Firebase no permite consultar menu_dia. Revisa las reglas del proyecto."
              : "No se pudo consultar el menú. Revisa tu conexión e inténtalo de nuevo."
          );
        }
      } finally {
        if (activo) setCargando(false);
      }
    };

    consultarMenu();
    return () => { activo = false; };
  }, [recarga]);

  const actualizar = () => {
    onSeleccionar(null);
    setRecarga((anterior) => anterior + 1);
  };

  const disponibles = platos.filter((item) => item.disponible === true).length;

  return (
    <section className="panel menu" aria-labelledby="titulo-menu">
      <div className="titulo-panel">
        <div>
          <p className="paso">01 / Elige</p>
          <h2 id="titulo-menu">¿Qué vas a almorzar?</h2>
        </div>
        <button className="boton-texto" onClick={actualizar} disabled={cargando}>
          Actualizar menú
        </button>
      </div>

      {cargando ? (
        <p className="estado" role="status">Consultando el menú del día…</p>
      ) : error ? (
        <p className="aviso error" role="alert">{error}</p>
      ) : platos.length === 0 ? (
        <p className="estado">
          Aún no hay platos publicados en el menú del día.
        </p>
      ) : (
        <>
          <p className="resumen-menu">
            {disponibles} de {platos.length} platos disponibles. Elige uno para continuar.
          </p>
          <div className="lista-platos">
            {platos.map((item, indice) => {
              const datosValidos =
                typeof item.plato === "string" && item.plato.trim() !== "" &&
                typeof item.precio === "number" &&
                Number.isFinite(item.precio) && item.precio >= 0;
              const disponible = item.disponible === true && datosValidos;
              const seleccionado = platoElegido?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`plato ${seleccionado ? "seleccionado" : ""}`}
                  disabled={!disponible}
                  aria-pressed={seleccionado}
                  onClick={() => onSeleccionar(item)}
                >
                  <span className="numero-plato">
                    Plato {String(indice + 1).padStart(2, "0")}
                  </span>
                  <span className="nombre-plato">
                    {typeof item.plato === "string" ? item.plato : "Plato sin nombre"}
                  </span>
                  <span className="detalle-plato">
                    <span className="precio">
                      {datosValidos ? pesos(item.precio) : "Datos por revisar"}
                    </span>
                    <span className="disponibilidad">
                      {seleccionado ? "Elegido ✓" : disponible ? "Disponible" : "No disponible"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export default MenuDisponible;

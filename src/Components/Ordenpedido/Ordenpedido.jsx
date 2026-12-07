import { useState } from "react";
import { addDoc, collection, doc, getDoc } from "firebase/firestore";
import { db } from "../../Firebase/config.js";

const pesos = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(valor);

function Ordenpedido({ platoElegido, onPedidoCreado }) {
  const [cliente, setCliente] = useState("");
  const [cantidad, setCantidad] = useState("1");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [confirmacion, setConfirmacion] = useState(null);

  const unidades = Number(cantidad);
  const cantidadValida = Number.isSafeInteger(unidades) && unidades > 0;
  const total = platoElegido && cantidadValida
    ? Math.round(platoElegido.precio * unidades * 100) / 100
    : 0;

  const confirmarPedido = async (evento) => {
    evento.preventDefault();
    setError("");
    setConfirmacion(null);

    if (!platoElegido) {
      setError("Elige un plato del menú antes de confirmar.");
      return;
    }
    if (!cliente.trim()) {
      setError("Escribe el nombre del estudiante.");
      return;
    }
    if (!cantidadValida || !Number.isFinite(total)) {
      setError("La cantidad debe ser un número entero mayor que cero.");
      return;
    }

    setGuardando(true);

    try {
      // Comprueba disponibilidad y precio antes de registrar el pedido.
      const documento = await getDoc(doc(db, "menu_dia", platoElegido.id));
      const actual = documento.data();
      if (!documento.exists() || actual.disponible !== true) {
        setError("Ese plato ya no está disponible. Actualiza el menú y elige otro.");
        return;
      }
      if (actual.precio !== platoElegido.precio || actual.plato !== platoElegido.plato) {
        setError("El plato cambió. Actualiza el menú para revisar su precio y selección.");
        return;
      }

      const pedido = {
        "platos seleccionados": platoElegido.plato,
        precio: platoElegido.precio,
        cliente: cliente.trim(),
        cantidad: unidades,
        total,
      };

      const referencia = await addDoc(collection(db, "pedidos"), pedido);
      setConfirmacion({ id: referencia.id, ...pedido });
      setCliente("");
      setCantidad("1");
      onPedidoCreado();
    } catch (fallo) {
      console.error(fallo);
      setError(
        fallo.code === "permission-denied"
          ? "Firebase rechazó la operación. Revisa el permiso de lectura de menu_dia y de creación de pedidos."
          : "No se pudo confirmar el pedido. Revisa la conexión e inténtalo otra vez."
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="panel orden" aria-labelledby="titulo-pedido">
      <p className="paso">02 / Confirma</p>
      <h2 id="titulo-pedido">Tu pedido</h2>

      {confirmacion && (
        <div className="aviso exito" role="status">
          <strong>Pedido registrado.</strong>
          <p>{confirmacion.cantidad} × {confirmacion["platos seleccionados"]}</p>
          <p>Total: {pesos(confirmacion.total)}</p>
          <small>Referencia: {confirmacion.id}</small>
        </div>
      )}

      <div className="plato-elegido">
        <span>Plato seleccionado</span>
        <strong>{platoElegido ? platoElegido.plato : "Elige un plato del menú"}</strong>
        {platoElegido && <span>{pesos(platoElegido.precio)} por almuerzo</span>}
      </div>

      <form onSubmit={confirmarPedido}>
        <fieldset disabled={guardando}>
          <label htmlFor="cliente">Nombre del estudiante</label>
          <input
            id="cliente"
            name="cliente"
            type="text"
            autoComplete="name"
            placeholder="Escribe tu nombre"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            required
          />

          <label htmlFor="cantidad">Cantidad de almuerzos</label>
          <input
            id="cantidad"
            name="cantidad"
            type="number"
            min="1"
            step="1"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            required
          />

          <div className="total" aria-live="polite">
            <span>Total a pagar</span>
            <strong>{pesos(total)}</strong>
          </div>
          <p className="ayuda">Precio del plato × cantidad de almuerzos.</p>

          {error && <p className="aviso error" role="alert">{error}</p>}

          <button className="boton-principal" disabled={guardando || !platoElegido}>
            {guardando ? "Confirmando…" : "Confirmar pedido"}
          </button>
        </fieldset>
      </form>
    </section>
  );
}

export default Ordenpedido;

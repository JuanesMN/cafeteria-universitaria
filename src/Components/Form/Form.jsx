import { useEffect, useState } from "react";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";

import { db } from "../../Firebase/config.js";
import "./Form.css";

const vacio = {
  nombres: "",
  apellidos: "",
  email: "",
  sexo: "",
  edad: "",
};

function FormStudents() {
  const [form, setForm] = useState(vacio);
  const [estudiantes, setEstudiantes] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const estudiantesRef = collection(db, "Estudiante");

  const cargarEstudiantes = async () => {
    setCargando(true);

    try {
      const snapshot = await getDocs(estudiantesRef);

      const lista = snapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
      }));

      setEstudiantes(lista);
    } catch (error) {
      console.error(error);
      setMensaje("No se pudo cargar la lista. Revisa Firebase.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEstudiantes();
  }, []);

  const cambiarCampo = (e) => {
    const { name, value } = e.target;

    setForm((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  const guardar = async (e) => {
    e.preventDefault();

    const edad = Number(form.edad);

    if (
      !form.nombres.trim() ||
      !form.apellidos.trim() ||
      !form.email.trim() ||
      !form.sexo ||
      form.edad === "" ||
      !Number.isInteger(edad) ||
      edad < 1 ||
      edad > 120
    ) {
      setMensaje(
        "Completa todos los campos y escribe una edad entre 1 y 120."
      );
      return;
    }

    const datos = {
      nombres: form.nombres.trim(),
      apellidos: form.apellidos.trim(),
      email: form.email.trim(),
      sexo: form.sexo,
      edad,
    };

    setGuardando(true);
    setMensaje("");

    try {
      if (editandoId) {
        const referencia = doc(db, "Estudiante", editandoId);

        await updateDoc(referencia, datos);

        setMensaje("Estudiante actualizado.");
      } else {
        await addDoc(estudiantesRef, datos);

        setMensaje("Estudiante creado.");
      }

      setForm(vacio);
      setEditandoId(null);

      await cargarEstudiantes();
    } catch (error) {
      console.error(error);

      setMensaje(
        "No se pudo guardar. Revisa los permisos y la conexión."
      );
    } finally {
      setGuardando(false);
    }
  };

  const editar = (item) => {
    setEditandoId(item.id);

    setForm({
      nombres: item.nombres ?? "",
      apellidos: item.apellidos ?? "",
      email: item.email ?? "",
      sexo: typeof item.sexo === "string" ? item.sexo : "",
      edad: item.edad ?? "",
    });

    setMensaje("Modifica los datos y pulsa Actualizar.");
  };

  const cancelarEdicion = () => {
    setForm(vacio);
    setEditandoId(null);
    setMensaje("");
  };

  const eliminar = async (id) => {
    const confirmado = window.confirm(
      "¿Deseas eliminar este estudiante?"
    );

    if (!confirmado) {
      return;
    }

    setMensaje("");

    try {
      const referencia = doc(db, "Estudiante", id);

      await deleteDoc(referencia);

      if (id === editandoId) {
        cancelarEdicion();
      }

      setMensaje("Estudiante eliminado.");

      await cargarEstudiantes();
    } catch (error) {
      console.error(error);

      setMensaje(
        "No se pudo eliminar. Revisa los permisos y la conexión."
      );
    }
  };

  return (
    <section>
      <form className="formulario" onSubmit={guardar}>
        <label>
          Nombres

          <input
            type="text"
            name="nombres"
            value={form.nombres}
            onChange={cambiarCampo}
            required
          />
        </label>

        <label>
          Apellidos

          <input
            type="text"
            name="apellidos"
            value={form.apellidos}
            onChange={cambiarCampo}
            required
          />
        </label>

        <label>
          Correo

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={cambiarCampo}
            required
          />
        </label>

        <label>
          Sexo

          <select
            name="sexo"
            value={form.sexo}
            onChange={cambiarCampo}
            required
          >
            <option value="">Selecciona una opción</option>
            <option value="Femenino">Femenino</option>
            <option value="Masculino">Masculino</option>
            <option value="Otro">Otro</option>
          </select>
        </label>

        <label>
          Edad

          <input
            type="number"
            name="edad"
            value={form.edad}
            onChange={cambiarCampo}
            min="1"
            max="120"
            required
          />
        </label>

        <div className="acciones">
          <button type="submit" disabled={guardando}>
            {guardando
              ? "Guardando..."
              : editandoId
                ? "Actualizar"
                : "Crear"}
          </button>

          {editandoId && (
            <button type="button" onClick={cancelarEdicion}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {mensaje && <p role="status">{mensaje}</p>}

      <h2>Estudiantes registrados</h2>

      {cargando ? (
        <p>Cargando...</p>
      ) : estudiantes.length === 0 ? (
        <p>No hay estudiantes.</p>
      ) : (
        estudiantes.map((item) => (
          <article className="estudiante" key={item.id}>
            <p>
              <strong>
                {item.nombres} {item.apellidos}
              </strong>
            </p>

            <p>Correo: {item.email}</p>
            <p>Sexo: {String(item.sexo ?? "Sin dato")}</p>
            <p>Edad: {item.edad}</p>

            <div className="acciones">
              <button
                type="button"
                onClick={() => editar(item)}
              >
                Editar
              </button>

              <button
                type="button"
                onClick={() => eliminar(item.id)}
              >
                Eliminar
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}

export default FormStudents;
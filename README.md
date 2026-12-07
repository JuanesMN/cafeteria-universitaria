# Cafetería universitaria

Actividad de Programación Web con React, Vite y Firebase Cloud Firestore. Permite consultar el menú del día, seleccionar un plato y crear un pedido de almuerzos.

## Ejecutar el proyecto

Con Node.js y npm instalados, abre una terminal en la carpeta del repositorio:

```bash
npm ci
npm run dev
```

Abre la dirección local que muestra Vite. Para generar la versión de producción:

```bash
npm run build
```

## Componentes

- `src/App.jsx`: guarda el plato elegido con `useState` y comunica los componentes mediante props.
- `src/Components/MenuDisponible/MenuDisponible.jsx`: consulta `menu_dia` con `getDocs` dentro de `useEffect` y permite seleccionar los platos disponibles.
- `src/Components/Ordenpedido/Ordenpedido.jsx`: toma el nombre y la cantidad, calcula el total y registra el pedido con `addDoc`.
- `src/Firebase/config.js`: conexión de la aplicación web con su proyecto Firebase.

`src/Components/Form` conserva el formulario de estudiantes de la práctica anterior; no se renderiza en la aplicación de cafetería.

## Datos de Firestore

La colección `menu_dia` debe contener platos precargados con `plato` (string), `precio` (number) y `disponible` (boolean). `menu-ejemplo.json` incluye cuatro ejemplos para agregarlos desde Firebase Console; no se cargan automáticamente.

El formulario crea documentos en `pedidos` con estos campos:

| Campo | Tipo |
| --- | --- |
| `platos seleccionados` | string |
| `precio` | number |
| `cliente` | string |
| `cantidad` | number entero |
| `total` | number |

El campo `platos seleccionados` conserva el nombre con espacio usado en el enunciado. Guarda el nombre de un solo plato elegido. El total se calcula como precio por cantidad.

Los documentos y las reglas de la base se administran en Firebase; subir este repositorio no los crea ni modifica. `firestore-practica.rules` es una propuesta para una práctica temporal con datos ficticios: permite consultar el menú y crear pedidos sin autenticación hasta el 10 de diciembre de 2026 a las 00:00 UTC. Debe revisarse antes de publicarla y retirarse o sustituirse por reglas apropiadas al finalizar la actividad.

## Configuración

La configuración web existente de Firebase está en `src/Firebase/config.js`. Si utilizas otro proyecto, reemplázala por la configuración de su aplicación web. No agregues claves privadas de cuentas de servicio ni credenciales de administrador.

Si aparece `Missing or insufficient permissions`, revisa las reglas de `menu_dia` y `pedidos` en el proyecto Firebase correspondiente.

## Referencia del curso

[Clases de Programación Web del profesor Wilmer Patiño](https://github.com/WilmerProfesor/Web_2026-II_G2).

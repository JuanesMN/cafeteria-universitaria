import { useState } from "react";
import MenuDisponible from "./Components/MenuDisponible/MenuDisponible.jsx";
import Ordenpedido from "./Components/Ordenpedido/Ordenpedido.jsx";
import "./App.css";

function App() {
  const [platoElegido, setPlatoElegido] = useState(null);

  return (
    <main className="cafeteria">
      <header className="encabezado">
        <div>
          <p className="marca">Cafetería universitaria</p>
          <h1>Tu almuerzo, sin tanta fila.</h1>
          <p className="descripcion">
            Consulta el menú del día y confirma tu pedido para recoger en caja.
          </p>
        </div>
        <span className="etiqueta">Menú del día</span>
      </header>

      <div className="distribucion">
        <MenuDisponible
          platoElegido={platoElegido}
          onSeleccionar={setPlatoElegido}
        />
        <Ordenpedido
          platoElegido={platoElegido}
          onPedidoCreado={() => setPlatoElegido(null)}
        />
      </div>

      <footer className="pie">
        Elige tu plato · Indica la cantidad · Confirma tu pedido
      </footer>
    </main>
  );
}

export default App;

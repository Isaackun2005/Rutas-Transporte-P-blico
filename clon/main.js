const formRuta = document.getElementById("form-ruta");
const selectOrigen = document.getElementById("origen");
const selectDestino = document.getElementById("destino");
const selectSalida = document.getElementById("salida");
const btnInvertir = document.getElementById("btn-invertir");

const pantallas = {
    buscar: document.getElementById("pantalla-buscar"),
    rutas: document.getElementById("pantalla-rutas"),
    detalle: document.getElementById("pantalla-detalle"),
};

const navButtons = document.querySelectorAll("[data-nav]");
const listaRutas = document.getElementById("lista-rutas");
const tituloTrayecto = document.getElementById("titulo-trayecto");
const badgeHorario = document.getElementById("badge-horario");

const detalleLinea = document.getElementById("detalle-linea");
const detalleTitulo = document.getElementById("detalle-titulo");
const detalleResumen = document.getElementById("detalle-resumen");
const detalleParadas = document.getElementById("detalle-paradas");

let opcionesActuales = [];

function mostrarPantalla(nombre) {
    Object.entries(pantallas).forEach(([clave, el]) => {
        el.classList.toggle("hidden", clave !== nombre);
    });

    navButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.nav === nombre);
    });
}

function generarOpciones(origen, destino) {
    return [
        {
            id: "opt-1",
            linea: "Línea L2 → L1 (Metro + Enlace)",
            duracion: "20 min",
            frecuencia: "Cada 6 min",
            paradas: [
                `Salida desde ${origen}`,
                "Estación de transferencia Capuchinos",
                "Correspondencia directa hacia centro",
                `Llegada a ${destino}`,
            ],
        },
        {
            id: "opt-2",
            linea: "Ruta Urbana 204 (Superficie)",
            duracion: "28 min",
            frecuencia: "Cada 10 min",
            paradas: [
                `Parada principal ${origen}`,
                "Avenida San Martín — Tramo Oeste",
                "Redoma / Terminal intermedio",
                `Parada final ${destino}`,
            ],
        },
    ];
}

function renderizarRutas(origen, destino, salida) {
    tituloTrayecto.textContent = `${origen} → ${destino}`;
    badgeHorario.textContent = salida;
    opcionesActuales = generarOpciones(origen, destino);

    listaRutas.innerHTML = opcionesActuales
        .map(
            (ruta, index) => `
      <article class="route-item">
        <div>
          <strong>${ruta.linea}</strong>
          <p class="route-meta">${ruta.duracion} · Frecuencia: ${ruta.frecuencia}</p>
        </div>
        <button type="button" class="btn-primary" data-detalle="${index}">
          Ver recorrido
        </button>
      </article>
    `
        )
        .join("");
}

function renderizarDetalle(indice) {
    const ruta = opcionesActuales[indice];
    if (!ruta) return;

    detalleLinea.textContent = ruta.linea;
    detalleTitulo.textContent = tituloTrayecto.textContent;
    detalleResumen.textContent = `Tiempo estimado: ${ruta.duracion} · ${ruta.frecuencia} · ${badgeHorario.textContent}`;

    detalleParadas.innerHTML = ruta.paradas
        .map((parada) => `<li><strong>${parada}</strong></li>`)
        .join("");

    mostrarPantalla("detalle");
}

btnInvertir.addEventListener("click", () => {
    const temp = selectOrigen.value;
    selectOrigen.value = selectDestino.value;
    selectDestino.value = temp;
});

formRuta.addEventListener("submit", (e) => {
    e.preventDefault();
    renderizarRutas(selectOrigen.value, selectDestino.value, selectSalida.value);
    mostrarPantalla("rutas");
});

listaRutas.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-detalle]");
    if (!btn) return;
    renderizarDetalle(Number(btn.dataset.detalle));
});

navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        if (btn.dataset.nav === "rutas" && opcionesActuales.length === 0) {
            renderizarRutas(selectOrigen.value, selectDestino.value, selectSalida.value);
        }
        if (btn.dataset.nav === "detalle" && opcionesActuales.length === 0) {
            renderizarRutas(selectOrigen.value, selectDestino.value, selectSalida.value);
            renderizarDetalle(0);
            return;
        }
        mostrarPantalla(btn.dataset.nav);
    });
});

// Inicializa con resultados precargados para vista de escritorio
renderizarRutas(selectOrigen.value, selectDestino.value, selectSalida.value);

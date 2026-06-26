let ordenInvertido = true; 

function inicializarHistorial() {
    mostrarPartidos(procesarOrden(partidosActuales));

    const buscador = document.getElementById("buscador");
    if (buscador) {
        buscador.addEventListener("keyup", (evento) => {
            const texto = evento.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            document.querySelectorAll('.btn-filtro').forEach(btn => btn.classList.remove('activo'));
            
            partidosActuales = partidos.filter(p => {
                const rivalNormalizado = p.rival.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                const dtNormalizado = p.dt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                return rivalNormalizado.includes(texto) || dtNormalizado.includes(texto);
            });
            mostrarPartidos(procesarOrden(partidosActuales));
        });
    }
}

function mostrarPartidos(lista) {
    const contenedor = document.getElementById("lista-partidos");
    if (!contenedor) return;
    contenedor.innerHTML = ""; 

    const contador = document.getElementById("contador-partidos");
    if (contador) {
        if (lista.length === 1) {
            contador.innerHTML = `Total: <strong>1</strong> partido`;
        } else {
            contador.innerHTML = `Total: <strong>${lista.length}</strong> partidos`;
        }
    }

    if (lista.length === 0) {
        contenedor.innerHTML = `
            <div class="mensaje-vacio">
                <strong>No se encontraron resultados.</strong><br>
                Nombre mal escrito o rival no visto.
            </div>
        `;
        return; 
    }

    lista.forEach(partido => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-partido";
        
        if (partido.linkResumen) {
            tarjeta.onclick = () => window.open(partido.linkResumen, '_blank');
        }

        tarjeta.innerHTML = `
            <h3>
                <div class="equipo-titulo">
                    ${partido.escudo ? `<img src="${partido.escudo}" class="escudo" alt="${partido.rival}">` : ''}
                    ${partido.rival}
                </div>
                <span class="badge ${partido.condicion}">${partido.condicion}</span>
            </h3>
            <p style="margin: 5px 0;"><strong>Fecha:</strong> ${partido.fecha} | <strong>Resultado:</strong> ${partido.resultado}</p>
            <div class="detalles-extras">
                <strong>DT:</strong> ${partido.dt} <br>
                ${partido.goles ? `<strong>Goles:</strong> ${partido.goles}` : '<em>Sin goles a favor</em>'}
            </div>
        `;
        contenedor.appendChild(tarjeta);
    });
}

function procesarOrden(lista) {
    return ordenInvertido ? [...lista].reverse() : [...lista];
}

function cambiarOrden(boton) {
    ordenInvertido = !ordenInvertido;
    boton.innerHTML = ordenInvertido ? "Recientes ▾" : "Antigüos ▴";
    mostrarPartidos(procesarOrden(partidosActuales));
}

function filtrarRapido(tipo, botonClickeado) {
    document.querySelectorAll('.btn-filtro').forEach(btn => btn.classList.remove('activo'));
    
    if (botonClickeado) {
        const dropdownPadre = botonClickeado.closest('.dropdown');
        if (dropdownPadre) {
            dropdownPadre.querySelector('.btn-filtro').classList.add('activo');
        } else {
            botonClickeado.classList.add('activo');
        }
    }
    
    if (tipo === 'todos') {
        partidosActuales = partidos;
    } else if (tipo === 'clasicos') {
        const clasicos = ['Racing', 'Boca', 'River', 'San Lorenzo'];
        partidosActuales = partidos.filter(p => clasicos.includes(p.rival));
    } else if (tipo === 'victorias') {
        partidosActuales = partidos.filter(p => p.condicion === 'V');
    } else if (tipo === 'empates') {
        partidosActuales = partidos.filter(p => p.condicion === 'E');
    } else if (tipo === 'derrotas') {
        partidosActuales = partidos.filter(p => p.condicion === 'D');
    } else if (tipo === 'goleadas') {
        partidosActuales = partidos.filter(p => p.condicion === 'V' && (p.pt + p.st) >= 3);
    }
    
    const buscador = document.getElementById("buscador");
    if (buscador) buscador.value = ""; 
    
    mostrarPartidos(procesarOrden(partidosActuales));
}
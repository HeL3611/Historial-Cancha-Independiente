let partidosActuales = [];

function cambiarPestaña(idSeccion, botonClickeado) {
    document.querySelectorAll('.seccion').forEach(sec => sec.classList.remove('activa'));
    document.querySelectorAll('.tab-btn:not(.btn-tema)').forEach(btn => btn.classList.remove('activo'));
    
    document.getElementById(idSeccion).classList.add('activa');
    if (botonClickeado && !botonClickeado.classList.contains('btn-tema')) {
        botonClickeado.classList.add('activo');
    }
}

// ESTA ES LA FUNCIÓN QUE HACE FUNCIONAR EL BOTÓN CLARO/OSCURO
function alternarTema() {
    const body = document.body;
    body.classList.toggle('tema-claro');
    
    const esClaro = body.classList.contains('tema-claro');
    const botonTema = document.getElementById('btn-tema');
    
    // Cambiamos el texto y el ícono manteniendo la nueva estructura flotante
    botonTema.innerHTML = esClaro ? '<i class="fas fa-moon"></i> Tema Oscuro' : '<i class="fas fa-sun"></i> Tema Claro';
    
    if (typeof actualizarColoresGraficos === 'function') {
        actualizarColoresGraficos(esClaro);
    }
}

// Arranque inicial coordinado
window.addEventListener('DOMContentLoaded', () => {
    if (typeof partidos !== 'undefined') {
        partidosActuales = partidos;
        
        if (typeof inicializarHistorial === 'function') inicializarHistorial();
        if (typeof inicializarEstadisticas === 'function') inicializarEstadisticas();
        if (typeof inicializarGaleria === 'function') inicializarGaleria();
    }
});

// === LÓGICA DEL ESCUDO DINÁMICO Y BARRA STICKY ===

// Acá ponés los nombres de las imágenes de los escudos que hayas descargado
const escudosHistoricos = [
    'images/CAI_escudos/1905.png', // El IFC azul
    'images/CAI_escudos/1912.png',
    'images/CAI_escudos/1914.png',
    'images/CAI_escudos/1925.png',
    'images/CAI_escudos/1970.png',
    'images/CAI_escudos/1972.png',
    'images/CAI_escudos/1984.png',
    'images/CAI_escudos/1995.png',
    'images/CAI_escudos/diablo.png',
    'images/CAI_escudos/2002.png',
    'images/CAI_escudos/2011-12.png',
    'images/CAI_escudos/2021.png',
    'images/CAI_escudos/actual.png' // El actual
];
let indiceEscudo = 0;

// Detectamos cuando el usuario hace scroll hacia abajo
window.addEventListener('scroll', () => {
    // 1. El escudito de la barra de navegación que ya tenías
    const escudito = document.getElementById('escudito-nav');
    if (escudito) {
        if (window.scrollY > 250) escudito.classList.remove('escudo-oculto');
        else escudito.classList.add('escudo-oculto');
    }

    // 2. ¡NUEVO! El escudo histórico lateral
    const escudoLateral = document.getElementById('escudo-lateral');
    if (escudoLateral) {
        // Aparece recién cuando bajas 350 píxeles para no pisarse con el escudo principal gigante
        if (window.scrollY > 350) escudoLateral.classList.add('visible');
        else escudoLateral.classList.remove('visible');
    }
});

// Cambiar escudo al hacer clic (Sin volver arriba)
function cambiarEscudo() {
    const escudito = document.getElementById('escudito-nav');

    // Avanzamos al siguiente
    indiceEscudo++;
    if (indiceEscudo >= escudosHistoricos.length) {
        indiceEscudo = 0; 
    }
    
    // Cambiamos la ruta de la imagen
    escudito.src = escudosHistoricos[indiceEscudo];

    // Animación de click
    escudito.style.transform = 'scale(1.3) rotate(10deg)';
    setTimeout(() => { escudito.style.transform = ''; }, 200);
}

// === LÓGICA DEL ESCUDO LATERAL HISTÓRICO ===

// Array con el recorrido temporal. (Armá tus PNGs y ponelos en esta lista)
const escudosLineaTiempo = [
    'images/CAI_escudos/1905.png', // El IFC azul
    'images/CAI_escudos/1912.png',
    'images/CAI_escudos/1914.png',
    'images/CAI_escudos/1925.png',
    'images/CAI_escudos/1970.png',
    'images/CAI_escudos/1972.png',
    'images/CAI_escudos/1984.png',
    'images/CAI_escudos/1995.png',
    'images/CAI_escudos/diablo.png',
    'images/CAI_escudos/2002.png',
    'images/CAI_escudos/2011-12.png',
    'images/CAI_escudos/2021.png',
    'images/CAI_escudos/actual.png' // El actual
];

let indiceLateral = escudosLineaTiempo.length - 1; // Arranca mostrando el escudo actual

// La función ahora recibe dirección: 1 (Siguiente) o -1 (Anterior)
function cambiarEscudoLateral(direccion) {
    const img = document.getElementById('img-escudo-lateral');
    
    // Sumamos o restamos según la flecha que se tocó
    indiceLateral += direccion;
    
    // Lógica de bucle infinito (Carrusel)
    if (indiceLateral >= escudosLineaTiempo.length) {
        indiceLateral = 0; // Si pasa del último, vuelve al primero
    } else if (indiceLateral < 0) {
        indiceLateral = escudosLineaTiempo.length - 1; // Si retrocede del primero, va al último
    }
    
    // Efecto visual: Achicamos y desvanecemos el escudo
    img.style.transform = 'scale(0.5)';
    img.style.opacity = '0';
    
    // Esperamos 200ms para hacer el cambio invisible, y lo volvemos a agrandar
    setTimeout(() => {
        img.src = escudosLineaTiempo[indiceLateral];
        img.style.transform = 'scale(1)';
        img.style.opacity = '1';
    }, 200); 
}

// === BASE DE DATOS DE TROFEOS ===
// Nota: Renombrá tus imágenes de trofeos para que sea fácil llamarlas (ej: libertadores.png, sudamericana.png)
// === BASE DE DATOS DE TROFEOS ===
const trofeosInternacionales = [
    { src: 'images/trofeos/lib01.png', anio: '1964', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/lib01.png', anio: '1965', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/lib02.png', anio: '1972', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/interam.png', anio: '1972', nombre: 'Copa Interamericana' },
    { src: 'images/trofeos/lib02.png', anio: '1973', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/interc.png', anio: '1974', nombre: 'Copa Intercontinental' },
    { src: 'images/trofeos/interam.png', anio: '1974', nombre: 'Copa Interamericana' },
    { src: 'images/trofeos/lib02.png', anio: '1974', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/lib02.png', anio: '1975', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/interam.png', anio: '1975', nombre: 'Copa Interamericana' },
    { src: 'images/trofeos/lib03.png', anio: '1984', nombre: 'Copa Libertadores' },
    { src: 'images/trofeos/interc.png', anio: '1984', nombre: 'Copa Intercontinental' },
    { src: 'images/trofeos/superlib.png', anio: '1994', nombre: 'Supercopa Sudamericana' },
    { src: 'images/trofeos/superlib.png', anio: '1995', nombre: 'Supercopa Sudamericana' },
    { src: 'images/trofeos/resud.png', anio: '1995', nombre: 'Recopa Sudamericana' },
    { src: 'images/trofeos/sud.png', anio: '2010', nombre: 'Copa Sudamericana' },
    { src: 'images/trofeos/sud.png', anio: '2017', nombre: 'Copa Sudamericana' },
    { src: 'images/trofeos/surug.png', anio: '2018', nombre: 'Copa Suruga Bank' }  
];

const trofeosNacionales = [
    { src: 'images/trofeos/amat.png', anio: '1914', nombre: 'Copa Competencia La Nación' },
    { src: 'images/trofeos/copa03.png', anio: '1917', nombre: 'Copa Competencia Jockey Club' },
    { src: 'images/trofeos/copa04.png', anio: '1918', nombre: 'Copa de Honor' },
    { src: 'images/trofeos/prim01.png', anio: '1922', nombre: 'Primera División (AAmF)' },
    { src: 'images/trofeos/amat.png', anio: '1924', nombre: 'Copa de Competencia' },
    { src: 'images/trofeos/amat.png', anio: '1925', nombre: 'Copa de Competencia' },
    { src: 'images/trofeos/amat.png', anio: '1926', nombre: 'Copa Ibarguren' },
    { src: 'images/trofeos/prim01.png', anio: '1926', nombre: 'Primera División (AAmF)' },
    { src: 'images/trofeos/prim02.png', anio: '1938', nombre: 'Primera División' },
    { src: 'images/trofeos/copa01.png', anio: '1938', nombre: 'Copa Ibarguren' },
    { src: 'images/trofeos/laplata.png', anio: '1938', nombre: 'Copa Aldao' },
    { src: 'images/trofeos/prim02.png', anio: '1939', nombre: 'Primera División' },
    { src: 'images/trofeos/copa01.png', anio: '1939', nombre: 'Copa Ibarguren' },
    { src: 'images/trofeos/copa02.png', anio: '1939', nombre: 'Copa Adrián C. Escobar' },
    { src: 'images/trofeos/laplata.png', anio: '1939', nombre: 'Copa Aldao' },
    { src: 'images/trofeos/prim02.png', anio: '1948', nombre: 'Primera División' },
    { src: 'images/trofeos/prim02.png', anio: '1960', nombre: 'Primera División' },
    { src: 'images/trofeos/prim02.png', anio: '1963', nombre: 'Primera División' },
    { src: 'images/trofeos/prim02.png', anio: '1967', nombre: 'Campeonato Nacional' },
    { src: 'images/trofeos/prim03.png', anio: '1970', nombre: 'Campeonato Metropolitano' },
    { src: 'images/trofeos/prim03.png', anio: '1971', nombre: 'Campeonato Metropolitano' },
    { src: 'images/trofeos/prim03.png', anio: '1977', nombre: 'Campeonato Nacional' },
    { src: 'images/trofeos/prim03.png', anio: '1978', nombre: 'Campeonato Nacional' },
    { src: 'images/trofeos/prim03.png', anio: '1983', nombre: 'Campeonato Metropolitano' },
    { src: 'images/trofeos/prim04.png', anio: '1989', nombre: 'Primera División' },
    { src: 'images/trofeos/clau.png', anio: '1994', nombre: 'Torneo Clausura' },
    { src: 'images/trofeos/apert.png', anio: '2002', nombre: 'Torneo Apertura' }
];
//// Función para inyectar las imágenes en el HTML cuando cargue la página
function cargarVitrina() {
    const gridInt = document.getElementById('grid-internacionales');
    const gridNac = document.getElementById('grid-nacionales');

    gridInt.innerHTML = '';
    gridNac.innerHTML = '';

    // Mapeamos los internacionales
    trofeosInternacionales.forEach(trofeo => {
        gridInt.innerHTML += `
            <div class="item-trofeo">
                <img src="${trofeo.src}" alt="${trofeo.nombre}">
                <span>${trofeo.anio}</span>
                <div class="tooltip-trofeo">${trofeo.nombre}</div>
            </div>
        `;
    });

    // Mapeamos los nacionales
    trofeosNacionales.forEach(trofeo => {
        gridNac.innerHTML += `
            <div class="item-trofeo">
                <img src="${trofeo.src}" alt="${trofeo.nombre}">
                <span>${trofeo.anio}</span>
                <div class="tooltip-trofeo">${trofeo.nombre}</div>
            </div>
        `;
    });
}
// Ejecutamos la carga al iniciar
document.addEventListener('DOMContentLoaded', cargarVitrina);

// Controladores del Modal
function abrirVitrina() {
    document.getElementById('modal-vitrina').classList.add('activo');
}

function cerrarVitrina(event) {
    // Si no pasamos evento (clic en la X), o si el clic fue en el fondo oscuro
    if (!event || event.target.classList.contains('modal-overlay')) {
        document.getElementById('modal-vitrina').classList.remove('activo');
    }
}
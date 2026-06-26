// Variables globales para gráficos y almacenamiento de partidos en rachas
let chartResultados, chartAnos, chartAnosBarras, chartDonaGoles, chartHistMinutos, chartDTs;
let viendoLineaAnos = true;
let partidosRachaPositiva = [];
let partidosRachaNegativa = [];

function inicializarEstadisticas() {
    if (typeof partidos === 'undefined' || !document.getElementById('graficoResultados')) return;

    if (chartResultados) chartResultados.destroy();
    if (chartAnos) chartAnos.destroy();
    if (chartAnosBarras) chartAnosBarras.destroy();
    if (chartDonaGoles) chartDonaGoles.destroy();
    if (chartHistMinutos) chartHistMinutos.destroy();
    if (chartDTs) chartDTs.destroy();

    const totalPartidos = partidos.length;
    const victorias = partidos.filter(p => p.condicion === "V").length;
    const empates = partidos.filter(p => p.condicion === "E").length;
    const derrotas = partidos.filter(p => p.condicion === "D").length;

    const esClaro = document.body.classList.contains('tema-claro');
    const colorTexto = esClaro ? '#333333' : '#ffffff';
    const colorGrilla = esClaro ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';

    const golesFavor = partidos.reduce((total, p) => total + p.pt + p.st, 0);
    const efectividad = (((victorias * 3 + empates) / (totalPartidos * 3)) * 100).toFixed(1) + '%';

    // --- ALGORITMO DETALLADO DE RACHAS CRONOLÓGICAS ---
    let rachaPosActual = [];
    let rachaNegActual = [];
    partidosRachaPositiva = [];
    partidosRachaNegativa = [];

    // Ordenamos de manera ascendente por ID para evaluar la línea de tiempo real
    const partidosCronologicos = [...partidos].sort((a, b) => a.id - b.id);

    partidosCronologicos.forEach(p => {
        // Racha Positiva: Partidos seguidos sin perder (V o E)
        if (p.condicion === 'V' || p.condicion === 'E') {
            rachaPosActual.push(p);
            if (rachaPosActual.length > partidosRachaPositiva.length) {
                partidosRachaPositiva = [...rachaPosActual];
            }
        } else {
            rachaPosActual = [];
        }

        // Racha Negativa: Partidos seguidos sin ganar (D o E)
        if (p.condicion === 'D' || p.condicion === 'E') {
            rachaNegActual.push(p);
            if (rachaNegActual.length > partidosRachaNegativa.length) {
                partidosRachaNegativa = [...rachaNegActual];
            }
        } else {
            rachaNegActual = [];
        }
    });

    // Inyección de métricas en el DOM
    document.getElementById('kpi-goles').innerText = golesFavor;
    document.getElementById('kpi-efectividad').innerText = efectividad;
    document.getElementById('kpi-racha-pos').innerHTML = `${partidosRachaPositiva.length} <span style="font-size: 14px; font-weight: normal; color: #aaa;">partidos</span>`;
    document.getElementById('kpi-racha-neg').innerHTML = `${partidosRachaNegativa.length} <span style="font-size: 14px; font-weight: normal; color: #aaa;">partidos</span>`;

    const tituloTorta = document.getElementById('graficoResultados').previousElementSibling;
    if (tituloTorta) tituloTorta.innerHTML = `Partidos vistos: ${totalPartidos}`;

    const dibujarPorcentajesPlugin = {
        id: 'dibujarPorcentajes',
        afterDraw: (chart) => {
            const ctx = chart.ctx;
            if(chart.config.type !== 'pie' && chart.config.type !== 'doughnut') return;
            chart.data.datasets.forEach((dataset, i) => {
                chart.getDatasetMeta(i).data.forEach((datapoint, index) => {
                    const valor = dataset.data[index];
                    if (valor > 0) { 
                        const total = dataset.data.reduce((a,b)=>a+b,0);
                        const porcentaje = ((valor / total) * 100).toFixed(1) + '%';
                        const { x, y } = datapoint.tooltipPosition();
                        ctx.fillStyle = 'white'; 
                        ctx.font = 'bold 14px "Segoe UI", Arial, sans-serif';
                        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'; ctx.shadowBlur = 4;
                        ctx.fillText(porcentaje, x, y);
                        ctx.shadowBlur = 0;
                    }
                });
            });
        }
    };

    // 1. GRAFICO TORTA RESULTADOS
    chartResultados = new Chart(document.getElementById('graficoResultados').getContext('2d'), {
        type: 'pie',
        data: {
            labels: [`Victorias: ${victorias}`, `Empates: ${empates}`, `Derrotas: ${derrotas}`],
            datasets: [{ data: [victorias, empates, derrotas], backgroundColor: ['#00B347', '#FFD700', '#E2001A'], borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: colorTexto, font: { size: 13 }, padding: 15 } }, tooltip: { enabled: false } } },
        plugins: [dibujarPorcentajesPlugin]
    });

    // 2A. GRAFICO LÍNEA AÑOS
    const statsAnos = {};
    partidos.forEach(p => {
        const ano = p.fecha.split('/')[2];
        if(ano && ano.length === 4) {
            if(!statsAnos[ano]) statsAnos[ano] = { total: 0, V: 0, E: 0, D: 0 };
            statsAnos[ano].total++;
            statsAnos[ano][p.condicion]++;
        }
    });
    const labelsAnos = Object.keys(statsAnos).sort();
    chartAnos = new Chart(document.getElementById('graficoAnos').getContext('2d'), {
        type: 'line',
        data: {
            labels: labelsAnos,
            datasets: [{ label: 'Partidos presenciados', data: labelsAnos.map(a => statsAnos[a].total), borderColor: '#E2001A', backgroundColor: 'rgba(226, 0, 26, 0.3)', borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#ffffff', pointRadius: 4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { color: colorTexto, stepSize: 1 }, grid: { color: colorGrilla } }, x: { ticks: { color: colorTexto }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });

    // 2B. GRAFICO BARRAS APILADAS AÑOS
    chartAnosBarras = new Chart(document.getElementById('graficoAnosBarras').getContext('2d'), {
        type: 'bar',
        data: {
            labels: labelsAnos,
            datasets: [
                { label: 'Victorias', data: labelsAnos.map(a => statsAnos[a].V), backgroundColor: '#00B347' },
                { label: 'Empates', data: labelsAnos.map(a => statsAnos[a].E), backgroundColor: '#FFD700' },
                { label: 'Derrotas', data: labelsAnos.map(a => statsAnos[a].D), backgroundColor: '#E2001A' }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true, ticks: { color: colorTexto }, grid: { display: false } }, y: { stacked: true, beginAtZero: true, ticks: { color: colorTexto, stepSize: 1 }, grid: { color: colorGrilla } } }, plugins: { legend: { position: 'bottom', labels: { color: colorTexto } } } }
    });

    // 3. GRAFICO DONA GOLES (PT vs ST)
    const golesPT = partidos.reduce((total, p) => total + p.pt, 0);
    const golesST = partidos.reduce((total, p) => total + p.st, 0);
    chartDonaGoles = new Chart(document.getElementById('graficoDonaGoles').getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['Primer Tiempo', 'Segundo Tiempo'],
            datasets: [{ data: [golesPT, golesST], backgroundColor: ['#E2001A', '#777777'], borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }]
        },
        options: { responsive: true, maintainAspectRatio: false, circumference: 180, rotation: 270, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { color: colorTexto, padding: 15 } }, tooltip: { enabled: false } } },
        plugins: [dibujarPorcentajesPlugin]
    });

    // 4. GRAFICO HISTOGRAMA (CADA 10 MINUTOS)
    const binsMinutos = new Array(10).fill(0);
    partidos.forEach(p => {
        if (p.minutos && p.minutos.length > 0) {
            p.minutos.forEach(m => {
                if (m <= 10) binsMinutos[0]++;
                else if (m <= 20) binsMinutos[1]++;
                else if (m <= 30) binsMinutos[2]++;
                else if (m <= 40) binsMinutos[3]++;
                else if (m <= 45) binsMinutos[4]++;
                else if (m <= 55) binsMinutos[5]++;
                else if (m <= 65) binsMinutos[6]++;
                else if (m <= 75) binsMinutos[7]++;
                else if (m <= 85) binsMinutos[8]++;
                else binsMinutos[9]++;
            });
        }
    });
    chartHistMinutos = new Chart(document.getElementById('graficoHistMinutos').getContext('2d'), {
        type: 'bar',
        data: {
            labels: ["0-10'", "11-20'", "21-30'", "31-40'", "41-45'+", "46-55'", "56-65'", "66-75'", "76-85'", "86-90'+"],
            datasets: [{ label: 'Goles a Favor', data: binsMinutos, backgroundColor: '#E2001A', borderRadius: 4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { color: colorTexto, stepSize: 1 }, grid: { color: colorGrilla } }, x: { ticks: { color: colorTexto, font: {size: 11} }, grid: { display: false } } }, plugins: { legend: { display: false } } }
    });

    // 5. GRAFICO TÉCNICOS
    const statsDT = {};
    partidos.forEach(p => {
        if (!statsDT[p.dt]) statsDT[p.dt] = { V: 0, E: 0, D: 0, jugados: 0 };
        statsDT[p.dt][p.condicion]++;
        statsDT[p.dt].jugados++;
    });
    const listaDT = Object.keys(statsDT).map(dt => ({ dt, ...statsDT[dt] }));
    listaDT.sort((a, b) => b.jugados - a.jugados);

    chartDTs = new Chart(document.getElementById('graficoDTs').getContext('2d'), {
        type: 'bar', 
        data: {
            labels: listaDT.map(item => `${item.dt} (${item.jugados} PJ)`),
            datasets: [
                { label: 'Victorias', data: listaDT.map(item => item.V), backgroundColor: '#00B347' },
                { label: 'Empates', data: listaDT.map(item => item.E), backgroundColor: '#FFD700' },
                { label: 'Derrotas', data: listaDT.map(item => item.D), backgroundColor: '#E2001A' }
            ]
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true, ticks: { color: colorTexto, stepSize: 1 }, grid: { color: colorGrilla } }, y: { stacked: true, ticks: { color: colorTexto, font: { size: 13 } }, grid: { display: false } } }, plugins: { legend: { position: 'bottom', labels: { color: colorTexto } } } }
    });


    // === LÓGICA DEL MAPA DEL ESTADIO ===
    const conteoSectores = {};
    
    // Contamos las visitas leyendo el array
    partidos.forEach(p => {
        if (p.sector) {
            conteoSectores[p.sector] = (conteoSectores[p.sector] || 0) + 1;
        }
    });

    // Seleccionamos todas las gradas dibujadas en el HTML
    const elementosSectores = document.querySelectorAll('.sub-sector, .garganta');
    
    elementosSectores.forEach(el => {
        const nombreSector = el.getAttribute('data-sector');
        const cantidad = conteoSectores[nombreSector] || 0;
        const tooltip = el.querySelector('.tooltip');
        if (tooltip) {
            tooltip.innerHTML = `<strong style="color:var(--rojo-caí)">${nombreSector}</strong><br>${cantidad} partido/s`;
        }

        if (cantidad > 0) {
            let intensidad = Math.min(0.2 + (cantidad * 0.05), 0.7);
            el.style.backgroundColor = `rgba(226, 0, 26, ${intensidad})`;
            el.style.color = '#ffffff';
        }
    });
}

// --- CONTROL DE LA VENTANA EMERGENTE (MODAL) ---
function mostrarModalRacha(tipo) {
    const modal = document.getElementById('modal-racha');
    const titulo = document.getElementById('modal-titulo');
    const lista = document.getElementById('modal-lista-partidos');
    
    lista.innerHTML = ''; 
    const listaPartidos = tipo === 'positiva' ? partidosRachaPositiva : partidosRachaNegativa;
    
    titulo.innerText = tipo === 'positiva' 
        ? `Mejor Racha: ${listaPartidos.length} Partidos Invicto` 
        : `Peor Racha: ${listaPartidos.length} Partidos Sin Ganar`;
        
    listaPartidos.forEach(p => {
        const item = document.createElement('div');
        item.className = 'tarjeta-partido';
        item.style.cursor = 'default';
        item.style.transform = 'none';
        
        item.innerHTML = `
            <h3>
                <span class="equipo-titulo">
                    <img src="${p.escudo}" class="escudo" onerror="this.style.display='none'">
                    vs ${p.rival}
                </span>
                <span class="badge ${p.condicion}">${p.resultado}</span>
            </h3>
            <p style="margin: 5px 0 0 0; font-size: 14px; color: var(--texto-secundario);">Fecha: ${p.fecha} | DT: ${p.dt}</p>
        `;
        lista.appendChild(item);
    });
    
    modal.classList.add('activo');
}

function cerrarModalRacha(event) {
    if (event.target.classList.contains('modal-overlay') || event.target.classList.contains('modal-cerrar')) {
        document.getElementById('modal-racha').classList.remove('activo');
    }
}

function alternarVistaAnos() {
    viendoLineaAnos = !viendoLineaAnos;
    document.getElementById('graficoAnos').style.display = viendoLineaAnos ? 'block' : 'none';
    document.getElementById('graficoAnosBarras').style.display = viendoLineaAnos ? 'none' : 'block';
    document.getElementById('titulo-grafico-anos').innerText = viendoLineaAnos ? 'Partidos por Año (Evolución)' : 'Resultados por Año (Detalle)';
    const btn = document.querySelector('.btn-toggle-grafico');
    btn.innerHTML = viendoLineaAnos ? '<i class="fas fa-exchange-alt"></i> Gráfico 1 / 2' : '<i class="fas fa-exchange-alt"></i> Gráfico 2 / 2';
}

function actualizarColoresGraficos(esClaro) {
    const colorTexto = esClaro ? '#333333' : '#ffffff';
    const colorGrilla = esClaro ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.1)';
    const graficos = [chartResultados, chartAnos, chartAnosBarras, chartDonaGoles, chartHistMinutos, chartDTs];
    graficos.forEach(chart => {
        if (!chart) return;
        if (chart.options.plugins.legend) chart.options.plugins.legend.labels.color = colorTexto;
        if (chart.options.scales) {
            if (chart.options.scales.x) { chart.options.scales.x.ticks.color = colorTexto; chart.options.scales.x.grid.color = colorGrilla; }
            if (chart.options.scales.y) { chart.options.scales.y.ticks.color = colorTexto; chart.options.scales.y.grid.color = colorGrilla; }
        }
        chart.update();
    });
}


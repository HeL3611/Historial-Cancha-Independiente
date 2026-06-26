// --- CONTROL DE LA VENTANA EMERGENTE PARA MAPA DE SECTORES ---
function mostrarModalSector(elemento) {
    const nombreSector = elemento.getAttribute('data-sector');
    
    // Filtramos los partidos que tengan exactamente este sector
    const partidosEnSector = partidos.filter(p => p.sector === nombreSector);

    const modal = document.getElementById('modal-racha'); 
    const titulo = document.getElementById('modal-titulo');
    const lista = document.getElementById('modal-lista-partidos');
    
    lista.innerHTML = ''; // Limpiamos la lista anterior
    titulo.innerText = `Partidos en ${nombreSector} (${partidosEnSector.length})`;
    
    if (partidosEnSector.length === 0) {
        lista.innerHTML = `<p class="mensaje-vacio">Aún no vi el partido acá.</p>`;
    } else {
        // Generamos las tarjetas para cada partido en ese sector
        partidosEnSector.forEach(p => {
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
    }
    
    modal.classList.add('activo');
}
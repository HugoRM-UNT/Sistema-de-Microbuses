/**
 * Registros.js - Módulo de control de salidas y entradas
 * 
 * Este archivo implementa la estructura de datos COLA (FIFO):
 * - First In, First Out (Primero en Entrar, Primero en Salir)
 * - Operaciones: encolar (push al final), desencolar (shift del frente)
 * 
 * Funcionalidades:
 * - Cola de espera de micros
 * - Registro de salidas
 * - Registro de entradas
 * - Historial completo
 */

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos iniciales
    cargarSelectores();
    cargarColaEspera();
    cargarMicrosEnRuta();
    cargarHistorial();
    
    // Configurar formulario de encolar
    configurarFormularioEncolar();
    
    // Configurar menú móvil
    configurarMenuMovil();
});

// ============================================================
// FUNCIONES DE CARGA DE SELECTORES
// ============================================================

/**
 * Carga los selectores de micro, chofer y ruta
 * Los datos vienen de los arrays en api.js
 */
async function cargarSelectores() {
    try {
        // Cargar micros activos
        const micros = await API.getMicros();
        const selectMicro = document.getElementById('selectMicro');
        selectMicro.innerHTML = '<option value="">Seleccione un micro</option>';
        
        // Filtrar micros activos y agregar al select
        micros
            .filter(m => m.estado === 'activo')
            .forEach(micro => {
                const option = document.createElement('option');
                option.value = micro.id;
                option.textContent = `${micro.placa} (${micro.capacidad} pas.)`;
                selectMicro.appendChild(option);
            });
        
        // Cargar choferes
        const choferes = await API.getChoferes();
        const selectChofer = document.getElementById('selectChofer');
        selectChofer.innerHTML = '<option value="">Seleccione un chofer</option>';
        
        choferes.forEach(chofer => {
            const option = document.createElement('option');
            option.value = chofer.id;
            option.textContent = `${chofer.nombre} (${chofer.dni})`;
            selectChofer.appendChild(option);
        });
        
        // Cargar rutas
        const rutas = await API.getRutas();
        const selectRuta = document.getElementById('selectRuta');
        selectRuta.innerHTML = '<option value="">Seleccione una ruta</option>';
        
        rutas.forEach(ruta => {
            const option = document.createElement('option');
            option.value = ruta.id;
            option.textContent = `${ruta.codigo} - ${ruta.nombre}`;
            selectRuta.appendChild(option);
        });
        
    } catch (error) {
        console.error('Error al cargar selectores:', error);
        mostrarAlerta('Error al cargar los datos', 'error');
    }
}

// ============================================================
// FUNCIONES DE COLA DE ESPERA (FIFO)
// ============================================================

/**
 * Carga y visualiza la cola de espera
 * La cola es un array donde:
 * - Se agregan elementos al final (push/encolar)
 * - Se remueven elementos del frente (shift/desencolar)
 */
async function cargarColaEspera() {
    try {
        const cola = await API.getColaEspera();
        renderizarCola(cola);
    } catch (error) {
        console.error('Error al cargar cola:', error);
    }
}

/**
 * Renderiza la visualización de la cola
 * @param {Array} cola - Array de elementos en la cola
 */
async function renderizarCola(cola) {
    const container = document.getElementById('queueItems');
    const countBadge = document.getElementById('colaCount');
    const btnSalida = document.getElementById('btnSalida');
    
    // Actualizar contador
    countBadge.textContent = cola.length;
    
    // Habilitar/deshabilitar botón de salida
    btnSalida.disabled = cola.length === 0;
    
    // Limpiar contenedor
    container.innerHTML = '';
    
    // Si la cola está vacía
    if (cola.length === 0) {
        container.innerHTML = `
            <div class="queue-empty">
                <i class='bx bx-time-five'></i>
                <p>La cola de espera está vacía</p>
                <small>Agregue micros usando el formulario superior</small>
            </div>
        `;
        return;
    }
    
    // Renderizar cada elemento de la cola
    // El índice 0 es el frente de la cola (el próximo en salir)
    for (let index = 0; index < cola.length; index++) {
        const item = cola[index];
        const queueItem = document.createElement('div');
        queueItem.className = `queue-item fade-in ${index === 0 ? 'first' : ''}`;
        
        // Obtener información con await
        const microPlaca = await API.getMicroPlaca(item.microId);
        const choferNombre = await API.getChoferNombre(item.choferId);
        const rutaNombre = await API.getRutaNombre(item.rutaId);
        
        queueItem.innerHTML = `
            <span class="position">${index + 1}</span>
            <div class="micro-placa">${microPlaca}</div>
            <div class="chofer-name">${choferNombre}</div>
            <div class="ruta-name">${rutaNombre}</div>
            ${index === 0 ? '<small style="color: #059669; margin-top: 5px;">→ Próximo en salir</small>' : ''}
        `;
        
        container.appendChild(queueItem);
    }
}

/**
 * Configura el formulario para encolar micros
 */
function configurarFormularioEncolar() {
    const form = document.getElementById('encolarForm');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const microId = document.getElementById('selectMicro').value;
        const choferId = document.getElementById('selectChofer').value;
        const rutaId = document.getElementById('selectRuta').value;
        
        if (!microId || !choferId || !rutaId) {
            mostrarAlerta('Debe seleccionar micro, chofer y ruta', 'warning');
            return;
        }
        
        try {
            // Encolar - agrega al final del array (operación FIFO)
            await API.encolarMicro({
                microId: parseInt(microId),
                choferId: parseInt(choferId),
                rutaId: parseInt(rutaId)
            });
            
            mostrarAlerta('Micro agregado a la cola de espera', 'success');
            
            // Recargar cola y limpiar formulario
            cargarColaEspera();
            form.reset();
            
        } catch (error) {
            mostrarAlerta(error.message, 'error');
        }
    });
}

/**
 * Procesa la salida del micro al frente de la cola
 * Operación DESENCOLAR - remueve del frente (FIFO)
 */
async function procesarSalida() {
    try {
        // Desencolar - remueve del frente del array (operación FIFO)
        const registro = await API.registrarSalida();
        
        const microPlaca = await API.getMicroPlaca(registro.microId);
        const rutaNombre = await API.getRutaNombre(registro.rutaId);
        
        mostrarAlerta(
            `Salida registrada: ${microPlaca} - ${rutaNombre}`,
            'success'
        );
        
        // Recargar todas las vistas
        cargarColaEspera();
        cargarMicrosEnRuta();
        cargarHistorial();
        
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
}

// ============================================================
// FUNCIONES DE MICROS EN RUTA
// ============================================================

/**
 * Carga y muestra los micros que están actualmente en ruta
 */
async function cargarMicrosEnRuta() {
    try {
        const registros = await API.getRegistros();
        
        // Filtrar solo los que están en ruta (Array.filter)
        const enRuta = registros.filter(r => r.estado === 'en_ruta');
        
        renderizarMicrosEnRuta(enRuta);
    } catch (error) {
        console.error('Error al cargar micros en ruta:', error);
    }
}

/**
 * Renderiza la tabla de micros en ruta
 * @param {Array} registros - Registros de micros en ruta
 */
async function renderizarMicrosEnRuta(registros) {
    const tbody = document.getElementById('enRutaTableBody');
    const emptyMsg = document.getElementById('emptyEnRuta');
    
    tbody.innerHTML = '';
    
    if (registros.length === 0) {
        emptyMsg.style.display = 'block';
        return;
    }
    
    emptyMsg.style.display = 'none';
    
    for (const registro of registros) {
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        
        const microPlaca = await API.getMicroPlaca(registro.microId);
        const choferNombre = await API.getChoferNombre(registro.choferId);
        const rutaNombre = await API.getRutaNombre(registro.rutaId);
        
        tr.innerHTML = `
            <td>${registro.id}</td>
            <td><strong>${microPlaca}</strong></td>
            <td>${choferNombre}</td>
            <td>${rutaNombre}</td>
            <td>${formatearHora(registro.horaSalida)}</td>
            <td>
                <button class="btn btn-success btn-sm" onclick="registrarEntrada(${registro.id})">
                    <i class='bx bx-log-in'></i> Registrar Entrada
                </button>
            </td>
        `;
        
        tbody.appendChild(tr);
    }
}

/**
 * Registra la entrada de un micro que estaba en ruta
 * @param {number} registroId - ID del registro
 */
async function registrarEntrada(registroId) {
    try {
        const registro = await API.registrarEntrada(registroId);
        
        const microPlaca = await API.getMicroPlaca(registro.microId);
        
        mostrarAlerta(
            `Entrada registrada: ${microPlaca}`,
            'success'
        );
        
        // Recargar vistas
        cargarMicrosEnRuta();
        cargarHistorial();
        
    } catch (error) {
        mostrarAlerta(error.message, 'error');
    }
}

// ============================================================
// FUNCIONES DE HISTORIAL
// ============================================================

/**
 * Carga y muestra el historial completo de registros
 */
async function cargarHistorial() {
    try {
        const registros = await API.getRegistros();
        renderizarHistorial(registros);
        
        document.getElementById('totalRegistros').textContent = 
            `Total: ${registros.length} registros`;
    } catch (error) {
        console.error('Error al cargar historial:', error);
    }
}

/**
 * Renderiza la tabla del historial
 * @param {Array} registros - Todos los registros
 */
async function renderizarHistorial(registros) {
    const tbody = document.getElementById('historialTableBody');
    const emptyMsg = document.getElementById('emptyHistorial');
    
    tbody.innerHTML = '';
    
    if (registros.length === 0) {
        emptyMsg.style.display = 'block';
        return;
    }
    
    emptyMsg.style.display = 'none';
    
    // Mostrar en orden inverso (más recientes primero)
    // Usamos Array.slice() para crear copia y reverse() para invertir
    const registrosOrdenados = registros.slice().reverse();
    
    for (const registro of registrosOrdenados) {
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        
        // Generar badge de estado
        const estadoBadge = registro.estado === 'en_ruta' ?
            '<span class="badge badge-warning">En Ruta</span>' :
            '<span class="badge badge-success">Completado</span>';
        
        const microPlaca = await API.getMicroPlaca(registro.microId);
        const choferNombre = await API.getChoferNombre(registro.choferId);
        const rutaNombre = await API.getRutaNombre(registro.rutaId);
        
        tr.innerHTML = `
            <td>${registro.id}</td>
            <td>${microPlaca}</td>
            <td>${choferNombre}</td>
            <td>${rutaNombre}</td>
            <td>${formatearHora(registro.horaSalida)}</td>
            <td>${registro.horaEntrada ? formatearHora(registro.horaEntrada) : '-'}</td>
            <td>${estadoBadge}</td>
        `;
        
        tbody.appendChild(tr);
    }
}

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

/**
 * Formatea una fecha ISO a formato legible
 * @param {string} isoString - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatearHora(isoString) {
    if (!isoString) return '-';
    
    const fecha = new Date(isoString);
    
    return fecha.toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Muestra una alerta temporal
 */
function mostrarAlerta(mensaje, tipo) {
    const container = document.getElementById('alertContainer');
    
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo} fade-in`;
    
    const iconos = {
        'success': 'bx-check-circle',
        'error': 'bx-error-circle',
        'warning': 'bx-error',
        'info': 'bx-info-circle'
    };
    
    alerta.innerHTML = `
        <i class='bx ${iconos[tipo]}'></i>
        <span>${mensaje}</span>
    `;
    
    container.innerHTML = '';
    container.appendChild(alerta);
    
    setTimeout(() => {
        alerta.remove();
    }, 4000);
}

/**
 * Configura el toggle del menú móvil
 */
function configurarMenuMovil() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');

    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', function() {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    });
}

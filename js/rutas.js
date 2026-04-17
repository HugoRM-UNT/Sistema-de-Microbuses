/**
 * Rutas.js - Módulo de gestión de rutas
 * 
 * Este archivo maneja toda la lógica de la interfaz para:
 * - Listar rutas
 * - Crear nuevas rutas con paraderos
 * - Editar rutas existentes
 * - Eliminar rutas
 * - Gestionar paraderos usando Arrays
 */

// ============================================================
// VARIABLES GLOBALES
// ============================================================
let rutaEditando = null; // ID de la ruta en edición
let paraderosTemp = []; // Array temporal para paraderos del formulario

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    // Cargar lista de rutas al iniciar
    cargarRutas();
    
    // Cargar paraderos para búsqueda de ruta óptima
    cargarParaderos();
    
    // Configurar formulario
    configurarFormulario();
    
    // Configurar menú móvil
    configurarMenuMovil();
    
    // Configurar enter en input de paradero
    document.getElementById('nuevoParadero').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            agregarParadero();
        }
    });
});

// ============================================================
// FUNCIONES DE CARGA DE DATOS
// ============================================================

/**
 * Carga y muestra la lista de rutas desde la API
 */
async function cargarRutas() {
    try {
        const rutas = await API.getRutas();
        renderizarTablaRutas(rutas);
        actualizarContador(rutas.length);
    } catch (error) {
        mostrarAlerta('Error al cargar las rutas: ' + error.message, 'error');
    }
}

/**
 * Renderiza la tabla de rutas en el DOM
 * @param {Array} rutas - Lista de rutas
 */
function renderizarTablaRutas(rutas) {
    const tbody = document.getElementById('rutasTableBody');
    const emptyMessage = document.getElementById('emptyMessage');
    
    // Limpiar tabla
    tbody.innerHTML = '';
    
    // Mostrar mensaje vacío o tabla
    if (rutas.length === 0) {
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    
    // Generar filas de la tabla
    rutas.forEach(ruta => {
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        
        // Mostrar primeros 3 paraderos como preview
        const previewParaderos = ruta.paraderos.slice(0, 3).join(' → ');
        const masParaderos = ruta.paraderos.length > 3 ? 
            ` (+${ruta.paraderos.length - 3} más)` : '';
        
        tr.innerHTML = `
            <td>${ruta.id}</td>
            <td><span class="badge badge-info">${ruta.codigo}</span></td>
            <td><strong>${ruta.nombre}</strong></td>
            <td>
                <div style="font-size: 0.9rem;">
                    ${previewParaderos}${masParaderos}
                </div>
                <button class="btn btn-sm" style="margin-top: 5px; padding: 4px 8px; font-size: 0.75rem;" 
                        onclick="verRecorrido(${ruta.id})">
                    <i class='bx bx-show'></i> Ver recorrido completo
                </button>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-sm btn-icon" 
                            onclick="editarRuta(${ruta.id})" 
                            title="Editar">
                        <i class='bx bx-edit'></i>
                    </button>
                    <button class="btn btn-danger btn-sm btn-icon" 
                            onclick="confirmarEliminar(${ruta.id}, '${ruta.nombre}')" 
                            title="Eliminar">
                        <i class='bx bx-trash'></i>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

/**
 * Actualiza el contador de rutas
 * @param {number} total - Total de rutas
 */
function actualizarContador(total) {
    document.getElementById('totalRutas').textContent = `Total: ${total} rutas`;
}

// ============================================================
// FUNCIONES DE PARADEROS (Array manipulation)
// ============================================================

/**
 * Agrega un paradero al array temporal
 * Demuestra uso de Array.push()
 */
function agregarParadero() {
    const input = document.getElementById('nuevoParadero');
    const nombre = input.value.trim();
    
    if (!nombre) {
        mostrarAlerta('Ingresa el nombre del paradero', 'warning');
        input.focus();
        return;
    }
    
    // Verificar duplicado usando Array.includes() o Array.some()
    if (paraderosTemp.some(p => p.toLowerCase() === nombre.toLowerCase())) {
        mostrarAlerta('Este paradero ya está en la lista', 'warning');
        return;
    }
    
    // Agregar al array usando push() - Estructura LIFO pero lo usamos como lista ordenada
    paraderosTemp.push(nombre);
    
    // Actualizar visualización
    renderizarParaderos();
    
    // Limpiar input
    input.value = '';
    input.focus();
}

/**
 * Elimina un paradero del array temporal
 * Demuestra uso de Array.splice()
 * @param {number} index - Índice del paradero a eliminar
 */
function eliminarParadero(index) {
    // Eliminar usando splice()
    paraderosTemp.splice(index, 1);
    renderizarParaderos();
}

/**
 * Mueve un paradero hacia arriba en el array
 * @param {number} index - Índice del paradero
 */
function moverParaderoArriba(index) {
    if (index === 0) return; // Ya está al principio
    
    // Intercambiar posiciones
    [paraderosTemp[index], paraderosTemp[index - 1]] = 
    [paraderosTemp[index - 1], paraderosTemp[index]];
    
    renderizarParaderos();
}

/**
 * Mueve un paradero hacia abajo en el array
 * @param {number} index - Índice del paradero
 */
function moverParaderoAbajo(index) {
    if (index === paraderosTemp.length - 1) return; // Ya está al final
    
    // Intercambiar posiciones
    [paraderosTemp[index], paraderosTemp[index + 1]] = 
    [paraderosTemp[index + 1], paraderosTemp[index]];
    
    renderizarParaderos();
}

/**
 * Renderiza la lista de paraderos en el formulario
 */
function renderizarParaderos() {
    const container = document.getElementById('paraderosList');
    const contador = document.getElementById('contadorParaderos');
    
    container.innerHTML = '';
    
    if (paraderosTemp.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 20px; color: #6b7280;">
                <i class='bx bx-map-pin' style="font-size: 2rem;"></i>
                <p style="margin-top: 10px;">No hay paraderos agregados</p>
            </div>
        `;
        contador.textContent = 'Total: 0 paraderos';
        return;
    }
    
    // Iterar sobre el array usando forEach (también se podría usar for...of)
    paraderosTemp.forEach((paradero, index) => {
        const item = document.createElement('div');
        item.className = 'paradero-item fade-in';
        
        item.innerHTML = `
            <span class="number">${index + 1}</span>
            <span class="name">${paradero}</span>
            <div style="display: flex; gap: 5px;">
                <button type="button" class="btn btn-sm btn-icon" 
                        onclick="moverParaderoArriba(${index})" 
                        title="Mover arriba"
                        ${index === 0 ? 'disabled style="opacity: 0.5;"' : ''}>
                    <i class='bx bx-chevron-up'></i>
                </button>
                <button type="button" class="btn btn-sm btn-icon" 
                        onclick="moverParaderoAbajo(${index})" 
                        title="Mover abajo"
                        ${index === paraderosTemp.length - 1 ? 'disabled style="opacity: 0.5;"' : ''}>
                    <i class='bx bx-chevron-down'></i>
                </button>
                <button type="button" class="remove-btn" onclick="eliminarParadero(${index})" title="Eliminar">
                    <i class='bx bx-x'></i>
                </button>
            </div>
        `;
        
        container.appendChild(item);
    });
    
    // Actualizar contador usando Array.length
    contador.textContent = `Total: ${paraderosTemp.length} paraderos`;
}

// ============================================================
// FUNCIONES DE FORMULARIO
// ============================================================

/**
 * Configura los eventos del formulario
 */
function configurarFormulario() {
    const form = document.getElementById('rutaForm');
    const btnCancelar = document.getElementById('btnCancelar');
    
    // Evento submit del formulario
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Limpiar errores previos
        limpiarErrores();
        
        // Validar formulario
        if (!validarFormulario()) {
            return;
        }
        
        // Obtener datos del formulario
        const datos = {
            nombre: document.getElementById('nombre').value.trim(),
            codigo: document.getElementById('codigo').value.toUpperCase().trim(),
            paraderos: [...paraderosTemp] // Crear copia del array
        };
        
        try {
            if (rutaEditando) {
                // Modo edición
                await API.updateRuta(rutaEditando, datos);
                mostrarAlerta('Ruta actualizada correctamente', 'success');
            } else {
                // Modo creación
                await API.createRuta(datos);
                mostrarAlerta('Ruta registrada correctamente', 'success');
            }
            
            // Recargar tabla y limpiar formulario
            cargarRutas();
            limpiarFormulario();
            
        } catch (error) {
            mostrarAlerta(error.message, 'error');
        }
    });
    
    // Evento botón cancelar
    btnCancelar.addEventListener('click', function() {
        limpiarFormulario();
    });
}

/**
 * Valida el formulario antes de enviar
 * @returns {boolean} true si es válido
 */
function validarFormulario() {
    let esValido = true;
    
    const nombre = document.getElementById('nombre').value.trim();
    const codigo = document.getElementById('codigo').value.trim();
    
    // Validar nombre
    if (!nombre) {
        mostrarError('nombre', 'El nombre de la ruta es requerido');
        esValido = false;
    } else if (nombre.length < 5) {
        mostrarError('nombre', 'El nombre debe tener al menos 5 caracteres');
        esValido = false;
    }
    
    // Validar código
    if (!codigo) {
        mostrarError('codigo', 'El código de ruta es requerido');
        esValido = false;
    }
    
    // Validar paraderos (mínimo 2)
    if (paraderosTemp.length < 2) {
        mostrarAlerta('La ruta debe tener al menos 2 paraderos (origen y destino)', 'warning');
        esValido = false;
    }
    
    return esValido;
}

/**
 * Muestra un mensaje de error en un campo
 */
function mostrarError(campo, mensaje) {
    const input = document.getElementById(campo);
    const errorSpan = document.getElementById(campo + 'Error');
    
    input.classList.add('error');
    if (errorSpan) {
        errorSpan.textContent = mensaje;
    }
}

/**
 * Limpia todos los mensajes de error
 */
function limpiarErrores() {
    const inputs = document.querySelectorAll('input.error, select.error');
    const errorSpans = document.querySelectorAll('.error-message');
    
    inputs.forEach(input => input.classList.remove('error'));
    errorSpans.forEach(span => span.textContent = '');
}

/**
 * Limpia el formulario y restablece el modo creación
 */
function limpiarFormulario() {
    const form = document.getElementById('rutaForm');
    const formTitle = document.getElementById('formTitle');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnCancelar = document.getElementById('btnCancelar');
    
    form.reset();
    rutaEditando = null;
    paraderosTemp = []; // Limpiar array de paraderos
    
    formTitle.textContent = 'Registrar Nueva Ruta';
    btnSubmit.innerHTML = '<i class="bx bx-save"></i> Guardar Ruta';
    btnCancelar.style.display = 'none';
    
    renderizarParaderos();
    limpiarErrores();
}

// ============================================================
// FUNCIONES DE EDICIÓN
// ============================================================

/**
 * Carga los datos de una ruta para editar
 * @param {number} id - ID de la ruta
 */
async function editarRuta(id) {
    try {
        const ruta = await API.getRutaById(id);
        
        if (!ruta) {
            mostrarAlerta('No se encontró la ruta', 'error');
            return;
        }
        
        // Llenar formulario con datos de la ruta
        document.getElementById('rutaId').value = ruta.id;
        document.getElementById('nombre').value = ruta.nombre;
        document.getElementById('codigo').value = ruta.codigo;
        
        // Cargar paraderos al array temporal (crear copia con spread operator)
        paraderosTemp = [...ruta.paraderos];
        renderizarParaderos();
        
        // Cambiar a modo edición
        rutaEditando = id;
        document.getElementById('formTitle').textContent = 'Editar Ruta';
        document.getElementById('btnSubmit').innerHTML = '<i class="bx bx-check"></i> Actualizar Ruta';
        document.getElementById('btnCancelar').style.display = 'inline-flex';
        
        // Scroll al formulario
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        mostrarAlerta('Error al cargar la ruta: ' + error.message, 'error');
    }
}

// ============================================================
// FUNCIONES DE VISUALIZACIÓN DE RECORRIDO
// ============================================================

/**
 * Muestra el modal con el recorrido completo de una ruta
 * @param {number} id - ID de la ruta
 */
async function verRecorrido(id) {
    try {
        const ruta = await API.getRutaById(id);
        
        if (!ruta) {
            mostrarAlerta('No se encontró la ruta', 'error');
            return;
        }
        
        // Llenar modal
        document.getElementById('modalRutaNombre').textContent = 
            `${ruta.codigo} - ${ruta.nombre}`;
        
        const container = document.getElementById('modalParaderosList');
        container.innerHTML = '';
        
        // Mostrar todos los paraderos
        ruta.paraderos.forEach((paradero, index) => {
            const item = document.createElement('div');
            item.className = 'paradero-item';
            
            // Marcar origen y destino
            let etiqueta = '';
            if (index === 0) {
                etiqueta = '<span class="badge badge-success" style="margin-left: 10px;">Origen</span>';
            } else if (index === ruta.paraderos.length - 1) {
                etiqueta = '<span class="badge badge-danger" style="margin-left: 10px;">Destino</span>';
            }
            
            item.innerHTML = `
                <span class="number">${index + 1}</span>
                <span class="name">${paradero}${etiqueta}</span>
            `;
            
            container.appendChild(item);
        });
        
        // Mostrar modal
        document.getElementById('modalRecorrido').classList.add('active');
        
    } catch (error) {
        mostrarAlerta('Error al cargar el recorrido: ' + error.message, 'error');
    }
}

/**
 * Cierra el modal de recorrido
 */
function cerrarModalRecorrido() {
    document.getElementById('modalRecorrido').classList.remove('active');
}

// ============================================================
// FUNCIONES DE ELIMINACIÓN
// ============================================================

let rutaAEliminar = null;

/**
 * Muestra el modal de confirmación de eliminación
 */
function confirmarEliminar(id, nombre) {
    rutaAEliminar = id;
    document.getElementById('rutaEliminar').textContent = nombre;
    document.getElementById('modalConfirm').classList.add('active');
    
    document.getElementById('btnConfirmDelete').onclick = eliminarRuta;
}

/**
 * Elimina la ruta seleccionada
 */
async function eliminarRuta() {
    try {
        await API.deleteRuta(rutaAEliminar);
        mostrarAlerta('Ruta eliminada correctamente', 'success');
        cargarRutas();
        cerrarModal();
    } catch (error) {
        mostrarAlerta('Error al eliminar: ' + error.message, 'error');
    }
}

/**
 * Cierra el modal de confirmación
 */
function cerrarModal() {
    document.getElementById('modalConfirm').classList.remove('active');
    rutaAEliminar = null;
}

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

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

// ============================================================
// FUNCIONES DE RUTA ÓPTIMA (GRAFO + DIJKSTRA)
// ============================================================

/**
 * Carga los paraderos disponibles en los selectores
 */
async function cargarParaderos() {
    try {
        const paraderos = await API.getParaderos();
        
        const selectOrigen = document.getElementById('paraderoOrigen');
        const selectDestino = document.getElementById('paraderoDestino');
        
        // Limpiar opciones existentes
        selectOrigen.innerHTML = '<option value="">Selecciona un paradero</option>';
        selectDestino.innerHTML = '<option value="">Selecciona un paradero</option>';
        
        // Agregar paraderos a ambos selectores
        paraderos.forEach(paradero => {
            const optionOrigen = document.createElement('option');
            optionOrigen.value = paradero;
            optionOrigen.textContent = paradero;
            selectOrigen.appendChild(optionOrigen);
            
            const optionDestino = document.createElement('option');
            optionDestino.value = paradero;
            optionDestino.textContent = paradero;
            selectDestino.appendChild(optionDestino);
        });
        
        console.log(`[Rutas] ${paraderos.length} paraderos cargados`);
    } catch (error) {
        console.error('Error al cargar paraderos:', error);
        mostrarAlerta('Error al cargar los paraderos: ' + error.message, 'error');
    }
}

/**
 * Busca la ruta óptima entre dos paraderos usando Dijkstra
 */
async function buscarRutaOptima() {
    const origen = document.getElementById('paraderoOrigen').value;
    const destino = document.getElementById('paraderoDestino').value;
    
    const resultadoDiv = document.getElementById('resultadoRutaOptima');
    const errorDiv = document.getElementById('errorRutaOptima');
    
    // Ocultar resultados previos
    resultadoDiv.style.display = 'none';
    errorDiv.style.display = 'none';
    
    // Validar selección
    if (!origen || !destino) {
        mostrarAlerta('Por favor selecciona tanto el origen como el destino', 'warning');
        return;
    }
    
    if (origen === destino) {
        mostrarAlerta('El origen y destino deben ser diferentes', 'warning');
        return;
    }
    
    try {
        console.log(`[Rutas] Buscando ruta óptima de ${origen} a ${destino}`);
        
        const resultado = await API.getRutaOptima(origen, destino);
        
        if (!resultado || !resultado.camino || resultado.camino.length === 0) {
            // No se encontró ruta
            errorDiv.style.display = 'block';
            document.getElementById('mensajeError').textContent = 
                `No existe un camino entre "${origen}" y "${destino}". Verifica que ambos paraderos estén conectados.`;
            return;
        }
        
        // Mostrar resultado exitoso
        resultadoDiv.style.display = 'block';
        
        // Formatear el camino con flechas
        const caminoHTML = resultado.camino
            .map((paradero, index) => {
                if (index === 0) {
                    return `<span style="color: #16a34a; font-weight: bold;">${paradero}</span>`;
                } else if (index === resultado.camino.length - 1) {
                    return `<span style="color: #dc2626; font-weight: bold;">${paradero}</span>`;
                } else {
                    return `<span>${paradero}</span>`;
                }
            })
            .join(' <i class="bx bx-right-arrow-alt" style="color: #6b7280;"></i> ');
        
        document.getElementById('caminoOptimo').innerHTML = caminoHTML;
        document.getElementById('distanciaOptima').textContent = `${resultado.distanciaTotal.toFixed(2)} km`;
        
        mostrarAlerta('¡Ruta óptima encontrada exitosamente!', 'success');
        
        console.log('[Rutas] Ruta óptima:', resultado);
        
    } catch (error) {
        console.error('Error al buscar ruta óptima:', error);
        errorDiv.style.display = 'block';
        document.getElementById('mensajeError').textContent = 
            'Error al calcular la ruta óptima: ' + error.message;
    }
}

/**
 * Cierra el resultado exitoso de la búsqueda de ruta óptima
 */
function cerrarResultadoOptimo() {
    const resultadoDiv = document.getElementById('resultadoRutaOptima');
    resultadoDiv.style.display = 'none';
    // Limpiar selección de los selects
    document.getElementById('paraderoOrigen').value = '';
    document.getElementById('paraderoDestino').value = '';
}

/**
 * Cierra el mensaje de error de la búsqueda de ruta óptima
 */
function cerrarErrorOptimo() {
    const errorDiv = document.getElementById('errorRutaOptima');
    errorDiv.style.display = 'none';
    // Limpiar selección de los selects
    document.getElementById('paraderoOrigen').value = '';
    document.getElementById('paraderoDestino').value = '';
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

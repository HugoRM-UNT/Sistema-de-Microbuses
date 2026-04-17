/**
 * Micros.js - Módulo de gestión de micros
 * 
 * Este archivo maneja toda la lógica de la interfaz para:
 * - Listar micros
 * - Crear nuevos micros
 * - Editar micros existentes
 * - Eliminar micros
 * - Validaciones de formulario
 */

// ============================================================
// VARIABLES GLOBALES
// ============================================================
let microEditando = null; // Almacena el ID del micro en edición

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    // Cargar lista de micros al iniciar
    cargarMicros();
    
    // Configurar formulario
    configurarFormulario();
    
    // Configurar buscador por placa (Árbol BST)
    configurarBuscador();
    
    // Configurar menú móvil
    configurarMenuMovil();
    
    // Formatear input de placa automáticamente
    configurarInputPlaca();
});

// ============================================================
// FUNCIONES DE CARGA DE DATOS
// ============================================================

/**
 * Carga y muestra la lista de micros desde la API
 */
async function cargarMicros() {
    try {
        const micros = await API.getMicros();
        renderizarTablaMicros(micros);
        actualizarContador(micros.length);
    } catch (error) {
        mostrarAlerta('Error al cargar los micros: ' + error.message, 'error');
    }
}

/**
 * Renderiza la tabla de micros en el DOM
 * @param {Array} micros - Lista de micros
 */
function renderizarTablaMicros(micros) {
    const tbody = document.getElementById('microsTableBody');
    const emptyMessage = document.getElementById('emptyMessage');
    
    // Limpiar tabla
    tbody.innerHTML = '';
    
    // Mostrar mensaje vacío o tabla
    if (micros.length === 0) {
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    
    // Generar filas de la tabla
    micros.forEach(micro => {
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        
        tr.innerHTML = `
            <td>${micro.id}</td>
            <td><strong>${micro.placa}</strong></td>
            <td>${micro.capacidad} pasajeros</td>
            <td>${generarBadgeEstado(micro.estado)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-sm btn-icon" 
                            onclick="editarMicro(${micro.id})" 
                            title="Editar">
                        <i class='bx bx-edit'></i>
                    </button>
                    <button class="btn btn-danger btn-sm btn-icon" 
                            onclick="confirmarEliminar(${micro.id}, '${micro.placa}')" 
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
 * Genera el badge HTML según el estado
 * @param {string} estado - Estado del micro
 * @returns {string} HTML del badge
 */
function generarBadgeEstado(estado) {
    const badges = {
        'activo': '<span class="badge badge-success">Activo</span>',
        'mantenimiento': '<span class="badge badge-warning">En Mantenimiento</span>',
        'inactivo': '<span class="badge badge-danger">Inactivo</span>'
    };
    return badges[estado] || '<span class="badge badge-info">Desconocido</span>';
}

/**
 * Actualiza el contador de micros
 * @param {number} total - Total de micros
 */
function actualizarContador(total) {
    document.getElementById('totalMicros').textContent = `Total: ${total} micros`;
}

// ============================================================
// FUNCIONES DE FORMULARIO
// ============================================================

/**
 * Configura los eventos del formulario
 */
function configurarFormulario() {
    const form = document.getElementById('microForm');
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
            placa: document.getElementById('placa').value.toUpperCase(),
            capacidad: document.getElementById('capacidad').value,
            estado: document.getElementById('estado').value
        };
        
        try {
            if (microEditando) {
                // Modo edición
                await API.updateMicro(microEditando, datos);
                mostrarAlerta('Micro actualizado correctamente', 'success');
            } else {
                // Modo creación
                await API.createMicro(datos);
                mostrarAlerta('Micro registrado correctamente', 'success');
            }
            
            // Recargar tabla y limpiar formulario
            cargarMicros();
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
    
    const placa = document.getElementById('placa').value.trim();
    const capacidad = document.getElementById('capacidad').value;
    
    // Validar placa
    const regexPlaca = /^[A-Za-z]{3}-[0-9]{3}$/;
    if (!placa) {
        mostrarError('placa', 'La placa es requerida');
        esValido = false;
    } else if (!regexPlaca.test(placa)) {
        mostrarError('placa', 'Formato inválido. Use: ABC-123');
        esValido = false;
    }
    
    // Validar capacidad
    if (!capacidad) {
        mostrarError('capacidad', 'La capacidad es requerida');
        esValido = false;
    } else if (capacidad < 10 || capacidad > 100) {
        mostrarError('capacidad', 'La capacidad debe estar entre 10 y 100');
        esValido = false;
    }
    
    return esValido;
}

/**
 * Muestra un mensaje de error en un campo
 * @param {string} campo - Nombre del campo
 * @param {string} mensaje - Mensaje de error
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
    const form = document.getElementById('microForm');
    const formTitle = document.getElementById('formTitle');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnCancelar = document.getElementById('btnCancelar');
    
    form.reset();
    microEditando = null;
    
    formTitle.textContent = 'Registrar Nuevo Micro';
    btnSubmit.innerHTML = '<i class="bx bx-save"></i> Guardar Micro';
    btnCancelar.style.display = 'none';
    
    limpiarErrores();
}

// ============================================================
// FUNCIONES DE EDICIÓN
// ============================================================

/**
 * Carga los datos de un micro para editar
 * @param {number} id - ID del micro
 */
async function editarMicro(id) {
    try {
        const micro = await API.getMicroById(id);
        
        if (!micro) {
            mostrarAlerta('No se encontró el micro', 'error');
            return;
        }
        
        // Llenar formulario con datos del micro
        document.getElementById('microId').value = micro.id;
        document.getElementById('placa').value = micro.placa;
        document.getElementById('capacidad').value = micro.capacidad;
        document.getElementById('estado').value = micro.estado;
        
        // Cambiar a modo edición
        microEditando = id;
        document.getElementById('formTitle').textContent = 'Editar Micro';
        document.getElementById('btnSubmit').innerHTML = '<i class="bx bx-check"></i> Actualizar Micro';
        document.getElementById('btnCancelar').style.display = 'inline-flex';
        
        // Scroll al formulario
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        mostrarAlerta('Error al cargar el micro: ' + error.message, 'error');
    }
}

// ============================================================
// FUNCIONES DE ELIMINACIÓN
// ============================================================

let microAEliminar = null;

/**
 * Muestra el modal de confirmación de eliminación
 * @param {number} id - ID del micro
 * @param {string} placa - Placa del micro
 */
function confirmarEliminar(id, placa) {
    microAEliminar = id;
    document.getElementById('placaEliminar').textContent = placa;
    document.getElementById('modalConfirm').classList.add('active');
    
    // Configurar botón de confirmación
    document.getElementById('btnConfirmDelete').onclick = eliminarMicro;
}

/**
 * Elimina el micro seleccionado
 */
async function eliminarMicro() {
    try {
        await API.deleteMicro(microAEliminar);
        mostrarAlerta('Micro eliminado correctamente', 'success');
        cargarMicros();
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
    microAEliminar = null;
}

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

/**
 * Muestra una alerta temporal
 * @param {string} mensaje - Mensaje a mostrar
 * @param {string} tipo - Tipo: 'success', 'error', 'warning', 'info'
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
    
    // Auto-ocultar después de 4 segundos
    setTimeout(() => {
        alerta.remove();
    }, 4000);
}

/**
 * Configura el input de placa para formateo automático
 */
function configurarInputPlaca() {
    const inputPlaca = document.getElementById('placa');
    
    inputPlaca.addEventListener('input', function(e) {
        let valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        
        // Insertar guión automáticamente después de 3 caracteres
        if (valor.length > 3) {
            valor = valor.substring(0, 3) + '-' + valor.substring(3, 6);
        }
        
        e.target.value = valor;
    });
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

// ============================================================
// FUNCIONES DE BÚSQUEDA (ÁRBOL BST)
// ============================================================

/**
 * Configura el formulario de búsqueda por placa
 * Esta búsqueda utiliza el Árbol BST en el backend
 * para una búsqueda eficiente O(log n)
 */
function configurarBuscador() {
    const form = document.getElementById('buscarForm');
    const btnLimpiar = document.getElementById('btnLimpiarBusqueda');
    const inputPlaca = document.getElementById('placaBuscar');
    
    // Formatear input de placa
    inputPlaca.addEventListener('input', function(e) {
        let valor = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (valor.length > 3) {
            valor = valor.substring(0, 3) + '-' + valor.substring(3, 6);
        }
        e.target.value = valor;
    });
    
    // Evento submit del buscador
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const placa = inputPlaca.value.trim().toUpperCase();
        
        if (!placa) {
            mostrarAlerta('Ingrese una placa para buscar', 'warning');
            return;
        }
        
        await buscarPorPlaca(placa);
    });
    
    // Evento limpiar búsqueda
    btnLimpiar.addEventListener('click', function() {
        limpiarBusqueda();
    });
}

/**
 * Busca un micro por placa usando el Árbol BST del backend
 * @param {string} placa - Placa a buscar
 */
async function buscarPorPlaca(placa) {
    const resultadoDiv = document.getElementById('resultadoBusqueda');
    const btnLimpiar = document.getElementById('btnLimpiarBusqueda');
    
    resultadoDiv.style.display = 'block';
    resultadoDiv.innerHTML = '<p style="color: #6b7280;"><i class="bx bx-loader-alt bx-spin"></i> Buscando...</p>';
    
    try {
        // Llamada al endpoint que usa el ÁRBOL BST
        const micro = await API.buscarMicroPorPlaca(placa);
        
        if (micro) {
            // Micro encontrado
            resultadoDiv.innerHTML = `
                <div style="background: #ecfdf5; border: 1px solid #10b981; border-radius: 8px; padding: 15px;">
                    <h4 style="color: #059669; margin-bottom: 10px;">
                        <i class='bx bx-check-circle'></i> ¡Micro encontrado!
                    </h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px;">
                        <div>
                            <small style="color: #6b7280;">ID</small>
                            <p style="font-weight: bold; margin: 0;">${micro.id}</p>
                        </div>
                        <div>
                            <small style="color: #6b7280;">Placa</small>
                            <p style="font-weight: bold; margin: 0;">${micro.placa}</p>
                        </div>
                        <div>
                            <small style="color: #6b7280;">Capacidad</small>
                            <p style="font-weight: bold; margin: 0;">${micro.capacidad} pasajeros</p>
                        </div>
                        <div>
                            <small style="color: #6b7280;">Estado</small>
                            <p style="margin: 0;">${generarBadgeEstado(micro.estado)}</p>
                        </div>
                    </div>
                    <div style="margin-top: 15px;">
                        <button class="btn btn-warning btn-sm" onclick="editarMicro(${micro.id})">
                            <i class='bx bx-edit'></i> Editar
                        </button>
                    </div>
                </div>
            `;
            btnLimpiar.style.display = 'inline-flex';
        } else {
            // Micro no encontrado
            resultadoDiv.innerHTML = `
                <div style="background: #fef2f2; border: 1px solid #ef4444; border-radius: 8px; padding: 15px;">
                    <p style="color: #dc2626; margin: 0;">
                        <i class='bx bx-x-circle'></i> No se encontró ningún micro con la placa <strong>${placa}</strong>
                    </p>
                </div>
            `;
            btnLimpiar.style.display = 'inline-flex';
        }
    } catch (error) {
        resultadoDiv.innerHTML = `
            <div style="background: #fef2f2; border: 1px solid #ef4444; border-radius: 8px; padding: 15px;">
                <p style="color: #dc2626; margin: 0;">
                    <i class='bx bx-error'></i> Error al buscar: ${error.message}
                </p>
            </div>
        `;
        btnLimpiar.style.display = 'inline-flex';
    }
}

/**
 * Limpia los resultados de búsqueda
 */
function limpiarBusqueda() {
    document.getElementById('placaBuscar').value = '';
    document.getElementById('resultadoBusqueda').style.display = 'none';
    document.getElementById('resultadoBusqueda').innerHTML = '';
    document.getElementById('btnLimpiarBusqueda').style.display = 'none';
}

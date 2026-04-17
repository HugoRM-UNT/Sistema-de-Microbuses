/**
 * Choferes.js - Módulo de gestión de choferes
 * 
 * Este archivo maneja toda la lógica de la interfaz para:
 * - Listar choferes
 * - Crear nuevos choferes
 * - Editar choferes existentes
 * - Eliminar choferes
 * - Asignación dinámica de micros (select poblado desde array)
 */

// ============================================================
// VARIABLES GLOBALES
// ============================================================
let choferEditando = null; // ID del chofer en edición
let microsDisponibles = []; // Array de micros para el select

// ============================================================
// INICIALIZACIÓN
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos iniciales
    cargarMicrosParaSelect();
    cargarChoferes();
    
    // Configurar formulario
    configurarFormulario();
    
    // Configurar menú móvil
    configurarMenuMovil();
    
    // Formatear input de DNI
    configurarInputDNI();
});

// ============================================================
// FUNCIONES DE CARGA DE DATOS
// ============================================================

/**
 * Carga los micros disponibles para el select dinámico
 * Demuestra cómo poblar un select desde un array de objetos
 */
async function cargarMicrosParaSelect() {
    try {
        const micros = await API.getMicros();
        
        // Filtrar solo micros activos usando Array.filter()
        microsDisponibles = micros.filter(micro => micro.estado === 'activo');
        
        // Poblar el select
        const select = document.getElementById('microAsignado');
        
        // Mantener la opción por defecto
        select.innerHTML = '<option value="">Sin asignar</option>';
        
        // Agregar opciones usando forEach
        microsDisponibles.forEach(micro => {
            const option = document.createElement('option');
            option.value = micro.id;
            option.textContent = `${micro.placa} (${micro.capacidad} pasajeros)`;
            select.appendChild(option);
        });
        
    } catch (error) {
        console.error('Error al cargar micros:', error);
    }
}

/**
 * Carga y muestra la lista de choferes desde la API
 */
async function cargarChoferes() {
    try {
        const choferes = await API.getChoferes();
        renderizarTablaChoferes(choferes);
        actualizarContador(choferes.length);
    } catch (error) {
        mostrarAlerta('Error al cargar los choferes: ' + error.message, 'error');
    }
}

/**
 * Renderiza la tabla de choferes en el DOM
 * @param {Array} choferes - Lista de choferes
 */
async function renderizarTablaChoferes(choferes) {
    const tbody = document.getElementById('choferesTableBody');
    const emptyMessage = document.getElementById('emptyMessage');
    
    // Limpiar tabla
    tbody.innerHTML = '';
    
    // Mostrar mensaje vacío o tabla
    if (choferes.length === 0) {
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    
    // Generar filas de la tabla
    for (const chofer of choferes) {
        const tr = document.createElement('tr');
        tr.className = 'fade-in';
        
        // Obtener placa del micro asignado usando await
        let microInfo;
        if (chofer.microId) {
            const placa = await API.getMicroPlaca(chofer.microId);
            microInfo = `<span class="badge badge-success">${placa}</span>`;
        } else {
            microInfo = '<span class="badge badge-warning">Sin asignar</span>';
        }
        
        tr.innerHTML = `
            <td>${chofer.id}</td>
            <td><strong>${chofer.nombre}</strong></td>
            <td>${chofer.dni}</td>
            <td>${chofer.telefono || '-'}</td>
            <td>${microInfo}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-sm btn-icon" 
                            onclick="editarChofer(${chofer.id})" 
                            title="Editar">
                        <i class='bx bx-edit'></i>
                    </button>
                    <button class="btn btn-danger btn-sm btn-icon" 
                            onclick="confirmarEliminar(${chofer.id}, '${chofer.nombre}')" 
                            title="Eliminar">
                        <i class='bx bx-trash'></i>
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    }
}

/**
 * Actualiza el contador de choferes
 * @param {number} total - Total de choferes
 */
function actualizarContador(total) {
    document.getElementById('totalChoferes').textContent = `Total: ${total} choferes`;
}

// ============================================================
// FUNCIONES DE FORMULARIO
// ============================================================

/**
 * Configura los eventos del formulario
 */
function configurarFormulario() {
    const form = document.getElementById('choferForm');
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
        const microAsignado = document.getElementById('microAsignado').value;
        const datos = {
            nombre: document.getElementById('nombre').value.trim(),
            dni: document.getElementById('dni').value.trim(),
            telefono: document.getElementById('telefono').value.trim(),
            microId: microAsignado ? parseInt(microAsignado) : null
        };
        
        try {
            if (choferEditando) {
                // Modo edición
                await API.updateChofer(choferEditando, datos);
                mostrarAlerta('Chofer actualizado correctamente', 'success');
            } else {
                // Modo creación
                await API.createChofer(datos);
                mostrarAlerta('Chofer registrado correctamente', 'success');
            }
            
            // Recargar tabla y limpiar formulario
            cargarChoferes();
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
    const dni = document.getElementById('dni').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    
    // Validar nombre
    if (!nombre) {
        mostrarError('nombre', 'El nombre es requerido');
        esValido = false;
    } else if (nombre.length < 5) {
        mostrarError('nombre', 'El nombre debe tener al menos 5 caracteres');
        esValido = false;
    }
    
    // Validar DNI
    const regexDNI = /^[0-9]{8}$/;
    if (!dni) {
        mostrarError('dni', 'El DNI es requerido');
        esValido = false;
    } else if (!regexDNI.test(dni)) {
        mostrarError('dni', 'El DNI debe tener 8 dígitos');
        esValido = false;
    }
    
    // Validar teléfono (opcional pero si se ingresa debe ser válido)
    if (telefono) {
        const regexTel = /^[0-9]{9}$/;
        if (!regexTel.test(telefono)) {
            mostrarError('telefono', 'El teléfono debe tener 9 dígitos');
            esValido = false;
        }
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
    const form = document.getElementById('choferForm');
    const formTitle = document.getElementById('formTitle');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnCancelar = document.getElementById('btnCancelar');
    
    form.reset();
    choferEditando = null;
    
    formTitle.textContent = 'Registrar Nuevo Chofer';
    btnSubmit.innerHTML = '<i class="bx bx-save"></i> Guardar Chofer';
    btnCancelar.style.display = 'none';
    
    limpiarErrores();
}

// ============================================================
// FUNCIONES DE EDICIÓN
// ============================================================

/**
 * Carga los datos de un chofer para editar
 * @param {number} id - ID del chofer
 */
async function editarChofer(id) {
    try {
        const chofer = await API.getChoferById(id);
        
        if (!chofer) {
            mostrarAlerta('No se encontró el chofer', 'error');
            return;
        }
        
        // Llenar formulario con datos del chofer
        document.getElementById('choferId').value = chofer.id;
        document.getElementById('nombre').value = chofer.nombre;
        document.getElementById('dni').value = chofer.dni;
        document.getElementById('telefono').value = chofer.telefono || '';
        document.getElementById('microAsignado').value = chofer.microId || '';
        
        // Cambiar a modo edición
        choferEditando = id;
        document.getElementById('formTitle').textContent = 'Editar Chofer';
        document.getElementById('btnSubmit').innerHTML = '<i class="bx bx-check"></i> Actualizar Chofer';
        document.getElementById('btnCancelar').style.display = 'inline-flex';
        
        // Scroll al formulario
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        mostrarAlerta('Error al cargar el chofer: ' + error.message, 'error');
    }
}

// ============================================================
// FUNCIONES DE ELIMINACIÓN
// ============================================================

let choferAEliminar = null;

/**
 * Muestra el modal de confirmación de eliminación
 */
function confirmarEliminar(id, nombre) {
    choferAEliminar = id;
    document.getElementById('choferEliminar').textContent = nombre;
    document.getElementById('modalConfirm').classList.add('active');
    
    document.getElementById('btnConfirmDelete').onclick = eliminarChofer;
}

/**
 * Elimina el chofer seleccionado
 */
async function eliminarChofer() {
    try {
        await API.deleteChofer(choferAEliminar);
        mostrarAlerta('Chofer eliminado correctamente', 'success');
        cargarChoferes();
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
    choferAEliminar = null;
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

/**
 * Configura el input de DNI para solo aceptar números
 */
function configurarInputDNI() {
    const inputDNI = document.getElementById('dni');
    const inputTelefono = document.getElementById('telefono');
    
    // Solo permitir números en DNI
    inputDNI.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/[^0-9]/g, '').substring(0, 8);
    });
    
    // Solo permitir números en teléfono
    inputTelefono.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/[^0-9]/g, '').substring(0, 9);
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

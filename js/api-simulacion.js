/**
 * API.js - Módulo de simulación de llamadas al backend
 * 
 * Este archivo simula las llamadas a un backend REST.
 * Cuando se integre con Spring Boot, solo se necesitará:
 * 1. Cambiar las funciones para que hagan fetch() real a los endpoints
 * 2. Ejemplo: return fetch('/api/micros').then(res => res.json())
 * 
 * Estructura preparada para endpoints REST:
 * - GET /api/micros         -> getMicros()
 * - POST /api/micros        -> createMicro()
 * - PUT /api/micros/:id     -> updateMicro()
 * - DELETE /api/micros/:id  -> deleteMicro()
 * - GET /api/rutas          -> getRutas()
 * - POST /api/rutas         -> createRuta()
 * - GET /api/choferes       -> getChoferes()
 * - POST /api/choferes      -> createChofer()
 * - POST /api/registros     -> registrarSalida() / registrarEntrada()
 */

// ============================================================
// ESTRUCTURAS DE DATOS EN MEMORIA (Simulación de Base de Datos)
// ============================================================

// Array de micros - Estructura similar a una tabla de BD
let micros = [
    { id: 1, placa: 'ABC-123', capacidad: 40, estado: 'activo' },
    { id: 2, placa: 'DEF-456', capacidad: 35, estado: 'activo' },
    { id: 3, placa: 'GHI-789', capacidad: 45, estado: 'mantenimiento' }
];

// Array de rutas con paraderos (estructura anidada)
let rutas = [
    { 
        id: 1, 
        nombre: 'Ruta Norte-Sur', 
        codigo: 'R-001',
        paraderos: ['Terminal Norte', 'Plaza Central', 'Av. Universidad', 'Mercado Sur', 'Terminal Sur']
    },
    { 
        id: 2, 
        nombre: 'Ruta Este-Oeste', 
        codigo: 'R-002',
        paraderos: ['Terminal Este', 'Parque Industrial', 'Centro Comercial', 'Hospital General', 'Terminal Oeste']
    }
];

// Array de choferes con asignación de micro
let choferes = [
    { id: 1, nombre: 'Juan Pérez', dni: '12345678', telefono: '987654321', microId: 1 },
    { id: 2, nombre: 'Carlos López', dni: '87654321', telefono: '912345678', microId: 2 }
];

// Cola FIFO para registros de salidas/entradas
// La cola simula el orden de llegada de los micros
let registros = [];

// Cola de espera (FIFO) - Micros esperando salir
let colaEspera = [];

// Contadores para IDs autoincrementales
let nextMicroId = 4;
let nextRutaId = 3;
let nextChoferId = 3;
let nextRegistroId = 1;

// ============================================================
// FUNCIONES API - MICROS
// ============================================================

/**
 * Obtiene todos los micros
 * @returns {Promise<Array>} Lista de micros
 * 
 * Para backend Java: 
 * return fetch('/api/micros').then(res => res.json());
 */
function getMicros() {
    return new Promise((resolve) => {
        setTimeout(() => resolve([...micros]), 100);
    });
}

/**
 * Obtiene un micro por ID
 * @param {number} id - ID del micro
 * @returns {Promise<Object|null>} Micro encontrado o null
 */
function getMicroById(id) {
    return new Promise((resolve) => {
        const micro = micros.find(m => m.id === id);
        setTimeout(() => resolve(micro || null), 100);
    });
}

/**
 * Crea un nuevo micro
 * @param {Object} data - Datos del micro {placa, capacidad, estado}
 * @returns {Promise<Object>} Micro creado
 * 
 * Para backend Java:
 * return fetch('/api/micros', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(data)
 * }).then(res => res.json());
 */
function createMicro(data) {
    return new Promise((resolve, reject) => {
        // Validaciones
        if (!data.placa || !data.capacidad) {
            reject(new Error('Placa y capacidad son requeridos'));
            return;
        }
        
        // Verificar placa única
        if (micros.some(m => m.placa === data.placa)) {
            reject(new Error('La placa ya existe'));
            return;
        }

        const nuevoMicro = {
            id: nextMicroId++,
            placa: data.placa.toUpperCase(),
            capacidad: parseInt(data.capacidad),
            estado: data.estado || 'activo'
        };
        
        micros.push(nuevoMicro);
        setTimeout(() => resolve(nuevoMicro), 100);
    });
}

/**
 * Actualiza un micro existente
 * @param {number} id - ID del micro
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Micro actualizado
 */
function updateMicro(id, data) {
    return new Promise((resolve, reject) => {
        const index = micros.findIndex(m => m.id === id);
        
        if (index === -1) {
            reject(new Error('Micro no encontrado'));
            return;
        }

        // Verificar placa única (excluyendo el actual)
        if (data.placa && micros.some(m => m.placa === data.placa && m.id !== id)) {
            reject(new Error('La placa ya existe'));
            return;
        }

        micros[index] = {
            ...micros[index],
            placa: data.placa ? data.placa.toUpperCase() : micros[index].placa,
            capacidad: data.capacidad ? parseInt(data.capacidad) : micros[index].capacidad,
            estado: data.estado || micros[index].estado
        };

        setTimeout(() => resolve(micros[index]), 100);
    });
}

/**
 * Elimina un micro
 * @param {number} id - ID del micro
 * @returns {Promise<boolean>} true si se eliminó
 */
function deleteMicro(id) {
    return new Promise((resolve, reject) => {
        const index = micros.findIndex(m => m.id === id);
        
        if (index === -1) {
            reject(new Error('Micro no encontrado'));
            return;
        }

        micros.splice(index, 1);
        setTimeout(() => resolve(true), 100);
    });
}

// ============================================================
// FUNCIONES API - RUTAS
// ============================================================

/**
 * Obtiene todas las rutas
 * @returns {Promise<Array>} Lista de rutas
 */
function getRutas() {
    return new Promise((resolve) => {
        setTimeout(() => resolve([...rutas]), 100);
    });
}

/**
 * Obtiene una ruta por ID
 * @param {number} id - ID de la ruta
 * @returns {Promise<Object|null>} Ruta encontrada o null
 */
function getRutaById(id) {
    return new Promise((resolve) => {
        const ruta = rutas.find(r => r.id === id);
        setTimeout(() => resolve(ruta || null), 100);
    });
}

/**
 * Crea una nueva ruta
 * @param {Object} data - Datos de la ruta {nombre, codigo, paraderos}
 * @returns {Promise<Object>} Ruta creada
 */
function createRuta(data) {
    return new Promise((resolve, reject) => {
        if (!data.nombre || !data.codigo) {
            reject(new Error('Nombre y código son requeridos'));
            return;
        }

        if (rutas.some(r => r.codigo === data.codigo)) {
            reject(new Error('El código de ruta ya existe'));
            return;
        }

        const nuevaRuta = {
            id: nextRutaId++,
            nombre: data.nombre,
            codigo: data.codigo.toUpperCase(),
            paraderos: data.paraderos || []
        };

        rutas.push(nuevaRuta);
        setTimeout(() => resolve(nuevaRuta), 100);
    });
}

/**
 * Actualiza una ruta existente
 * @param {number} id - ID de la ruta
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Ruta actualizada
 */
function updateRuta(id, data) {
    return new Promise((resolve, reject) => {
        const index = rutas.findIndex(r => r.id === id);
        
        if (index === -1) {
            reject(new Error('Ruta no encontrada'));
            return;
        }

        rutas[index] = {
            ...rutas[index],
            nombre: data.nombre || rutas[index].nombre,
            codigo: data.codigo ? data.codigo.toUpperCase() : rutas[index].codigo,
            paraderos: data.paraderos || rutas[index].paraderos
        };

        setTimeout(() => resolve(rutas[index]), 100);
    });
}

/**
 * Elimina una ruta
 * @param {number} id - ID de la ruta
 * @returns {Promise<boolean>} true si se eliminó
 */
function deleteRuta(id) {
    return new Promise((resolve, reject) => {
        const index = rutas.findIndex(r => r.id === id);
        
        if (index === -1) {
            reject(new Error('Ruta no encontrada'));
            return;
        }

        rutas.splice(index, 1);
        setTimeout(() => resolve(true), 100);
    });
}

// ============================================================
// FUNCIONES API - CHOFERES
// ============================================================

/**
 * Obtiene todos los choferes
 * @returns {Promise<Array>} Lista de choferes
 */
function getChoferes() {
    return new Promise((resolve) => {
        setTimeout(() => resolve([...choferes]), 100);
    });
}

/**
 * Obtiene un chofer por ID
 * @param {number} id - ID del chofer
 * @returns {Promise<Object|null>} Chofer encontrado o null
 */
function getChoferById(id) {
    return new Promise((resolve) => {
        const chofer = choferes.find(c => c.id === id);
        setTimeout(() => resolve(chofer || null), 100);
    });
}

/**
 * Crea un nuevo chofer
 * @param {Object} data - Datos del chofer {nombre, dni, telefono, microId}
 * @returns {Promise<Object>} Chofer creado
 */
function createChofer(data) {
    return new Promise((resolve, reject) => {
        if (!data.nombre || !data.dni) {
            reject(new Error('Nombre y DNI son requeridos'));
            return;
        }

        if (choferes.some(c => c.dni === data.dni)) {
            reject(new Error('El DNI ya está registrado'));
            return;
        }

        const nuevoChofer = {
            id: nextChoferId++,
            nombre: data.nombre,
            dni: data.dni,
            telefono: data.telefono || '',
            microId: data.microId ? parseInt(data.microId) : null
        };

        choferes.push(nuevoChofer);
        setTimeout(() => resolve(nuevoChofer), 100);
    });
}

/**
 * Actualiza un chofer existente
 * @param {number} id - ID del chofer
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Chofer actualizado
 */
function updateChofer(id, data) {
    return new Promise((resolve, reject) => {
        const index = choferes.findIndex(c => c.id === id);
        
        if (index === -1) {
            reject(new Error('Chofer no encontrado'));
            return;
        }

        if (data.dni && choferes.some(c => c.dni === data.dni && c.id !== id)) {
            reject(new Error('El DNI ya está registrado'));
            return;
        }

        choferes[index] = {
            ...choferes[index],
            nombre: data.nombre || choferes[index].nombre,
            dni: data.dni || choferes[index].dni,
            telefono: data.telefono !== undefined ? data.telefono : choferes[index].telefono,
            microId: data.microId !== undefined ? (data.microId ? parseInt(data.microId) : null) : choferes[index].microId
        };

        setTimeout(() => resolve(choferes[index]), 100);
    });
}

/**
 * Elimina un chofer
 * @param {number} id - ID del chofer
 * @returns {Promise<boolean>} true si se eliminó
 */
function deleteChofer(id) {
    return new Promise((resolve, reject) => {
        const index = choferes.findIndex(c => c.id === id);
        
        if (index === -1) {
            reject(new Error('Chofer no encontrado'));
            return;
        }

        choferes.splice(index, 1);
        setTimeout(() => resolve(true), 100);
    });
}

// ============================================================
// FUNCIONES API - REGISTROS (COLA FIFO)
// ============================================================

/**
 * Obtiene todos los registros de salidas/entradas
 * @returns {Promise<Array>} Lista de registros
 */
function getRegistros() {
    return new Promise((resolve) => {
        setTimeout(() => resolve([...registros]), 100);
    });
}

/**
 * Obtiene la cola de espera actual
 * @returns {Promise<Array>} Cola de micros esperando
 */
function getColaEspera() {
    return new Promise((resolve) => {
        setTimeout(() => resolve([...colaEspera]), 100);
    });
}

/**
 * Agrega un micro a la cola de espera (FIFO - encolar)
 * @param {Object} data - Datos {microId, choferId, rutaId}
 * @returns {Promise<Object>} Elemento encolado
 */
function encolarMicro(data) {
    return new Promise((resolve, reject) => {
        if (!data.microId || !data.choferId || !data.rutaId) {
            reject(new Error('Micro, chofer y ruta son requeridos'));
            return;
        }

        // Verificar que el micro no esté ya en cola
        if (colaEspera.some(item => item.microId === data.microId)) {
            reject(new Error('El micro ya está en la cola de espera'));
            return;
        }

        const elemento = {
            microId: parseInt(data.microId),
            choferId: parseInt(data.choferId),
            rutaId: parseInt(data.rutaId),
            horaEncolado: new Date().toISOString()
        };

        // Encolar al final (FIFO)
        colaEspera.push(elemento);
        setTimeout(() => resolve(elemento), 100);
    });
}

/**
 * Registra la salida de un micro (desencolar - FIFO)
 * @returns {Promise<Object>} Registro de salida creado
 */
function registrarSalida() {
    return new Promise((resolve, reject) => {
        if (colaEspera.length === 0) {
            reject(new Error('No hay micros en la cola de espera'));
            return;
        }

        // Desencolar del frente (FIFO)
        const elemento = colaEspera.shift();
        
        const registro = {
            id: nextRegistroId++,
            microId: elemento.microId,
            choferId: elemento.choferId,
            rutaId: elemento.rutaId,
            horaSalida: new Date().toISOString(),
            horaEntrada: null,
            estado: 'en_ruta'
        };

        registros.push(registro);
        setTimeout(() => resolve(registro), 100);
    });
}

/**
 * Registra la entrada de un micro
 * @param {number} registroId - ID del registro de salida
 * @returns {Promise<Object>} Registro actualizado
 */
function registrarEntrada(registroId) {
    return new Promise((resolve, reject) => {
        const index = registros.findIndex(r => r.id === registroId && r.estado === 'en_ruta');
        
        if (index === -1) {
            reject(new Error('Registro no encontrado o micro no está en ruta'));
            return;
        }

        registros[index].horaEntrada = new Date().toISOString();
        registros[index].estado = 'completado';

        setTimeout(() => resolve(registros[index]), 100);
    });
}

// ============================================================
// FUNCIONES API - DASHBOARD (ESTADÍSTICAS)
// ============================================================

/**
 * Obtiene estadísticas generales para el dashboard
 * @returns {Promise<Object>} Estadísticas
 */
function getEstadisticas() {
    return new Promise((resolve) => {
        const hoy = new Date().toISOString().split('T')[0];
        const salidasHoy = registros.filter(r => 
            r.horaSalida && r.horaSalida.split('T')[0] === hoy
        ).length;

        const stats = {
            totalMicros: micros.length,
            totalRutas: rutas.length,
            totalChoferes: choferes.length,
            salidasHoy: salidasHoy,
            microsActivos: micros.filter(m => m.estado === 'activo').length,
            microsEnRuta: registros.filter(r => r.estado === 'en_ruta').length,
            microsEnCola: colaEspera.length
        };

        setTimeout(() => resolve(stats), 100);
    });
}

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

/**
 * Obtiene el nombre del micro por ID
 * @param {number} id - ID del micro
 * @returns {string} Placa del micro o 'N/A'
 */
function getMicroPlaca(id) {
    const micro = micros.find(m => m.id === id);
    return micro ? micro.placa : 'N/A';
}

/**
 * Obtiene el nombre del chofer por ID
 * @param {number} id - ID del chofer
 * @returns {string} Nombre del chofer o 'N/A'
 */
function getChoferNombre(id) {
    const chofer = choferes.find(c => c.id === id);
    return chofer ? chofer.nombre : 'N/A';
}

/**
 * Obtiene el nombre de la ruta por ID
 * @param {number} id - ID de la ruta
 * @returns {string} Nombre de la ruta o 'N/A'
 */
function getRutaNombre(id) {
    const ruta = rutas.find(r => r.id === id);
    return ruta ? ruta.nombre : 'N/A';
}

// ============================================================
// EXPORTACIÓN DE FUNCIONES (Para uso global)
// ============================================================
// En un proyecto con módulos ES6, se usaría export
// Para integración con Spring Boot, estas funciones se reemplazarían
// por llamadas fetch() a los endpoints REST correspondientes

window.API = {
    // Micros
    getMicros,
    getMicroById,
    createMicro,
    updateMicro,
    deleteMicro,
    
    // Rutas
    getRutas,
    getRutaById,
    createRuta,
    updateRuta,
    deleteRuta,
    
    // Choferes
    getChoferes,
    getChoferById,
    createChofer,
    updateChofer,
    deleteChofer,
    
    // Registros y Cola
    getRegistros,
    getColaEspera,
    encolarMicro,
    registrarSalida,
    registrarEntrada,
    
    // Dashboard
    getEstadisticas,
    
    // Auxiliares
    getMicroPlaca,
    getChoferNombre,
    getRutaNombre
};

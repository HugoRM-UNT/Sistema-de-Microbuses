/**
 * ============================================================================
 * API.js - Módulo de conexión con el Backend Java
 * ============================================================================
 * 
 * Este archivo conecta el frontend con el backend Java SE.
 * Todas las llamadas son peticiones HTTP reales al servidor.
 * 
 * BACKEND: http://localhost:8080
 * 
 * ESTRUCTURAS DE DATOS EN EL BACKEND:
 * - LISTA (ArrayList): Almacenamiento de micros, rutas, choferes
 * - ÁRBOL BST: Búsqueda eficiente de micros por placa
 * - COLA FIFO: Control de orden de salidas
 * - GRAFO + Dijkstra: Cálculo de rutas óptimas
 */

// URL base del servidor Java
const API_BASE_URL = 'http://localhost:8080';

// ============================================================
// FUNCIONES API - MICROS
// ============================================================

/**
 * Obtiene todos los micros
 * Endpoint: GET /micros
 * Estructura: LISTA (ArrayList)
 * @returns {Promise<Array>} Lista de micros
 */
function getMicros() {
    return fetch(`${API_BASE_URL}/micros`)
        .then(res => {
            if (!res.ok) throw new Error('Error al obtener micros');
            return res.json();
        });
}

/**
 * Obtiene un micro por ID
 * @param {number} id - ID del micro
 * @returns {Promise<Object|null>} Micro encontrado o null
 */
function getMicroById(id) {
    return fetch(`${API_BASE_URL}/micros/${id}`)
        .then(res => {
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Error al obtener micro');
            return res.json();
        });
}

/**
 * Crea un nuevo micro
 * Endpoint: POST /micros
 * Estructuras: Se agrega a LISTA y ÁRBOL BST
 * @param {Object} data - Datos del micro {placa, capacidad, estado}
 * @returns {Promise<Object>} Micro creado
 */
function createMicro(data) {
    return fetch(`${API_BASE_URL}/micros`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Actualiza un micro existente
 * @param {number} id - ID del micro
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Micro actualizado
 */
function updateMicro(id, data) {
    return fetch(`${API_BASE_URL}/micros/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Elimina un micro
 * @param {number} id - ID del micro
 * @returns {Promise<boolean>} true si se eliminó
 */
function deleteMicro(id) {
    return fetch(`${API_BASE_URL}/micros/${id}`, {
        method: 'DELETE'
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return true;
    });
}

/**
 * Busca un micro por placa usando el ÁRBOL BST
 * Endpoint: GET /micros/buscar?placa=XXX
 * Estructura: ÁRBOL BINARIO DE BÚSQUEDA (complejidad O(log n))
 * @param {string} placa - Placa a buscar
 * @returns {Promise<Object|null>} Micro encontrado o null
 */
function buscarMicroPorPlaca(placa) {
    return fetch(`${API_BASE_URL}/micros/buscar?placa=${encodeURIComponent(placa)}`)
        .then(res => {
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Error en búsqueda');
            return res.json();
        });
}

// ============================================================
// FUNCIONES API - RUTAS
// ============================================================

/**
 * Obtiene todas las rutas
 * Endpoint: GET /rutas
 * @returns {Promise<Array>} Lista de rutas
 */
function getRutas() {
    return fetch(`${API_BASE_URL}/rutas`)
        .then(res => {
            if (!res.ok) throw new Error('Error al obtener rutas');
            return res.json();
        });
}

/**
 * Obtiene una ruta por ID
 * @param {number} id - ID de la ruta
 * @returns {Promise<Object|null>} Ruta encontrada o null
 */
function getRutaById(id) {
    return fetch(`${API_BASE_URL}/rutas/${id}`)
        .then(res => {
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Error al obtener ruta');
            return res.json();
        });
}

/**
 * Crea una nueva ruta
 * Endpoint: POST /rutas
 * Los paraderos se agregan al GRAFO
 * @param {Object} data - Datos de la ruta {nombre, codigo, paraderos}
 * @returns {Promise<Object>} Ruta creada
 */
function createRuta(data) {
    return fetch(`${API_BASE_URL}/rutas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Actualiza una ruta existente
 * @param {number} id - ID de la ruta
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Ruta actualizada
 */
function updateRuta(id, data) {
    return fetch(`${API_BASE_URL}/rutas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Elimina una ruta
 * @param {number} id - ID de la ruta
 * @returns {Promise<boolean>} true si se eliminó
 */
function deleteRuta(id) {
    return fetch(`${API_BASE_URL}/rutas/${id}`, {
        method: 'DELETE'
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return true;
    });
}

/**
 * Obtiene la ruta óptima entre dos paraderos usando DIJKSTRA
 * Endpoint: GET /rutas/optima?origen=A&destino=B
 * Estructura: GRAFO con Lista de Adyacencia
 * Algoritmo: Dijkstra (complejidad O((V+E) log V))
 * @param {string} origen - Paradero de origen
 * @param {string} destino - Paradero de destino
 * @returns {Promise<Object>} Resultado con camino y distancia
 */
function getRutaOptima(origen, destino) {
    const url = `${API_BASE_URL}/rutas/optima?origen=${encodeURIComponent(origen)}&destino=${encodeURIComponent(destino)}`;
    return fetch(url)
        .then(res => {
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Error al calcular ruta óptima');
            return res.json();
        });
}

/**
 * Obtiene la lista de paraderos disponibles (vértices del grafo)
 * @returns {Promise<Array>} Lista de paraderos
 */
function getParaderos() {
    return fetch(`${API_BASE_URL}/rutas/paraderos`)
        .then(res => {
            if (!res.ok) throw new Error('Error al obtener paraderos');
            return res.json();
        });
}

// ============================================================
// FUNCIONES API - CHOFERES
// ============================================================

/**
 * Obtiene todos los choferes
 * Endpoint: GET /choferes
 * Estructura: LISTA (ArrayList)
 * @returns {Promise<Array>} Lista de choferes
 */
function getChoferes() {
    return fetch(`${API_BASE_URL}/choferes`)
        .then(res => {
            if (!res.ok) throw new Error('Error al obtener choferes');
            return res.json();
        });
}

/**
 * Obtiene un chofer por ID
 * @param {number} id - ID del chofer
 * @returns {Promise<Object|null>} Chofer encontrado o null
 */
function getChoferById(id) {
    return fetch(`${API_BASE_URL}/choferes/${id}`)
        .then(res => {
            if (res.status === 404) return null;
            if (!res.ok) throw new Error('Error al obtener chofer');
            return res.json();
        });
}

/**
 * Crea un nuevo chofer
 * Endpoint: POST /choferes
 * Estructura: Se agrega a la LISTA
 * @param {Object} data - Datos del chofer {nombre, dni, telefono, microId}
 * @returns {Promise<Object>} Chofer creado
 */
function createChofer(data) {
    return fetch(`${API_BASE_URL}/choferes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Actualiza un chofer existente
 * @param {number} id - ID del chofer
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Chofer actualizado
 */
function updateChofer(id, data) {
    return fetch(`${API_BASE_URL}/choferes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Elimina un chofer
 * @param {number} id - ID del chofer
 * @returns {Promise<boolean>} true si se eliminó
 */
function deleteChofer(id) {
    return fetch(`${API_BASE_URL}/choferes/${id}`, {
        method: 'DELETE'
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return true;
    });
}

// ============================================================
// FUNCIONES API - REGISTROS Y COLA (FIFO)
// ============================================================

/**
 * Obtiene todos los registros de salidas/entradas
 * Endpoint: GET /registros
 * @returns {Promise<Array>} Lista de registros
 */
function getRegistros() {
    return fetch(`${API_BASE_URL}/registros`)
        .then(res => {
            if (!res.ok) throw new Error('Error al obtener registros');
            return res.json();
        });
}

/**
 * Obtiene la cola de espera actual
 * Endpoint: GET /cola
 * Estructura: COLA (FIFO - First In, First Out)
 * @returns {Promise<Object>} Estado de la cola
 */
function getColaEspera() {
    return fetch(`${API_BASE_URL}/cola`)
        .then(res => {
            if (!res.ok) throw new Error('Error al obtener cola');
            return res.json();
        })
        .then(data => data.elementos || []);
}

/**
 * Encola un micro en la cola de espera (FIFO - agregar al final)
 * Endpoint: POST /encolar
 * Operación: ENCOLAR (agregar al final de la cola)
 * Complejidad: O(1)
 * @param {Object} data - Datos {microId, choferId, rutaId}
 * @returns {Promise<Object>} Elemento encolado
 */
function encolarMicro(data) {
    return fetch(`${API_BASE_URL}/encolar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Registra la salida de un micro (FIFO - desencolar del frente)
 * Endpoint: POST /salidas
 * Operación: DESENCOLAR (remover del frente de la cola)
 * Complejidad: O(1)
 * @returns {Promise<Object>} Registro de salida creado
 */
function registrarSalida() {
    return fetch(`${API_BASE_URL}/salidas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

/**
 * Registra la entrada de un micro
 * Endpoint: POST /entradas
 * @param {number} registroId - ID del registro de salida
 * @returns {Promise<Object>} Registro actualizado
 */
function registrarEntrada(registroId) {
    return fetch(`${API_BASE_URL}/entradas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registroId: registroId })
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => { throw new Error(err.error); });
        }
        return res.json();
    });
}

// ============================================================
// FUNCIONES API - ESTADÍSTICAS
// ============================================================

/**
 * Obtiene estadísticas generales del sistema
 * @returns {Promise<Object>} Estadísticas
 */
async function getEstadisticas() {
    try {
        // Obtener datos de todos los endpoints en paralelo
        const [micros, rutas, choferes, statsRes] = await Promise.all([
            fetch(`${API_BASE_URL}/micros`).then(res => res.ok ? res.json() : []),
            fetch(`${API_BASE_URL}/rutas`).then(res => res.ok ? res.json() : []),
            fetch(`${API_BASE_URL}/choferes`).then(res => res.ok ? res.json() : []),
            fetch(`${API_BASE_URL}/estadisticas`).then(res => res.ok ? res.json() : {})
        ]);

        // Calcular micros activos
        const microsActivos = micros.filter(m => m.estado === 'activo').length;

        return {
            totalMicros: micros.length,
            totalRutas: rutas.length,
            totalChoferes: choferes.length,
            salidasHoy: statsRes.salidasHoy || 0,
            microsActivos: microsActivos,
            microsEnRuta: statsRes.microsEnRuta || 0,
            microsEnCola: statsRes.microsEnCola || 0
        };
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        return {
            totalMicros: 0,
            totalRutas: 0,
            totalChoferes: 0,
            salidasHoy: 0,
            microsActivos: 0,
            microsEnRuta: 0,
            microsEnCola: 0
        };
    }
}

// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

/**
 * Obtiene el nombre del micro por ID
 * @param {number} id - ID del micro
 * @returns {Promise<string>} Placa del micro o 'N/A'
 */
async function getMicroPlaca(id) {
    try {
        const micro = await getMicroById(id);
        return micro ? micro.placa : 'N/A';
    } catch {
        return 'N/A';
    }
}

/**
 * Obtiene el nombre del chofer por ID
 * @param {number} id - ID del chofer
 * @returns {Promise<string>} Nombre del chofer o 'N/A'
 */
async function getChoferNombre(id) {
    try {
        const chofer = await getChoferById(id);
        return chofer ? chofer.nombre : 'N/A';
    } catch {
        return 'N/A';
    }
}

/**
 * Obtiene el nombre de la ruta por ID
 * @param {number} id - ID de la ruta
 * @returns {Promise<string>} Nombre de la ruta o 'N/A'
 */
async function getRutaNombre(id) {
    try {
        const ruta = await getRutaById(id);
        return ruta ? ruta.nombre : 'N/A';
    } catch {
        return 'N/A';
    }
}

// ============================================================
// EXPORTACIÓN DE FUNCIONES (Para uso global)
// ============================================================

window.API = {
    // Micros
    getMicros,
    getMicroById,
    createMicro,
    updateMicro,
    deleteMicro,
    buscarMicroPorPlaca,
    
    // Rutas
    getRutas,
    getRutaById,
    createRuta,
    updateRuta,
    deleteRuta,
    getRutaOptima,
    getParaderos,
    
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

// Mensaje de inicio
console.log('🚌 API conectada al backend Java SE en:', API_BASE_URL);
console.log('📊 Estructuras de datos en backend:');
console.log('   - LISTA (ArrayList): Micros, Rutas, Choferes');
console.log('   - ÁRBOL BST: Búsqueda de micros por placa');
console.log('   - COLA FIFO: Control de salidas');
console.log('   - GRAFO + Dijkstra: Rutas óptimas');

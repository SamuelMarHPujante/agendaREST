const axios = require('axios');

const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: { 'Content-Type': 'application/json' },
    validateStatus: () => true // Permite inspeccionar respuestas 404 y 500 sin lanzar excepción
});

function generarRecinto(i) {
    return {
        nombre: `Recinto Prueba ${i}`,
        direccion: `Calle Mayor número ${10 + i}`,
        localidad: i % 2 === 0 ? 'Alicante' : 'Valencia',
        aforoMaximo: 500 + i * 100
    };
}

async function testCrearRecinto(recinto) {
    const res = await api.post('/recintos', recinto);
    if (res.status === 201 && res.data.ok === true && res.data.resultado?._id) {
        console.log('OK - POST /recintos:', res.data.resultado._id);
        return res.data.resultado;
    }
    console.log('ERROR - POST /recintos:', res.status, res.data);
    return null;
}

async function testListarRecintos() {
    const res = await api.get('/recintos');
    if (res.status === 200 && res.data.ok === true && Array.isArray(res.data.resultado)) {
        console.log(`OK - GET /recintos (${res.data.resultado.length} recintos)`);
        return res.data.resultado;
    }
    console.log('ERROR/VACÍO - GET /recintos:', res.status, res.data);
    return [];
}

async function testObtenerRecintoPorId(id) {
    const res = await api.get(`/recintos/${id}`);
    if (res.status === 200 && res.data.ok === true && res.data.resultado?._id === id) {
        console.log('OK - GET /recintos/:id:', res.data.resultado.nombre);
    } else {
        console.log('ERROR - GET /recintos/:id:', res.status, res.data);
    }
}

async function testRecintosPorLocalidad(localidad) {
    const res = await api.get(`/recintos/localidad/${encodeURIComponent(localidad)}`);
    if (res.status === 200 && res.data.ok === true && res.data.resultado.length > 0) {
        console.log(`OK - GET /recintos/localidad/${localidad} (${res.data.resultado.length} encontrados)`);
    } else {
        console.log(`FALLO/404 - GET /recintos/localidad/${localidad}:`, res.status, res.data);
    }
}

async function testEliminarRecinto(id) {
    const res = await api.delete(`/recintos/${id}`);
    if (res.status === 200 && res.data.ok === true) {
        console.log('OK - DELETE /recintos/:id:', id);
    } else {
        console.log('ERROR - DELETE /recintos/:id:', res.status, res.data);
    }
}

async function testErroresRecintos() {
    // ID inexistente -> 404
    const resId = await api.get('/recintos/000000000000000000000000');
    console.log(resId.status === 404 && resId.data.ok === false
        ? 'OK - 404 en recinto inexistente'
        : 'ERROR - Esperaba 404 en recinto inexistente:', resId.status);

    // Localidad inexistente -> 404
    const resLoc = await api.get('/recintos/localidad/LocalidadInventadaXYZ');
    console.log(resLoc.status === 404 && resLoc.data.ok === false
        ? 'OK - 404 en localidad sin recintos'
        : 'ERROR - Esperaba 404 en localidad sin recintos:', resLoc.status);

    // POST inválido (nombre corto) -> 500
    const resPost = await api.post('/recintos', { nombre: 'abc' });
    console.log(resPost.status === 500 && resPost.data.ok === false
        ? 'OK - 500 en POST /recintos con datos inválidos'
        : 'ERROR - Esperaba 500 en POST inválido:', resPost.status);
}

async function ejecutarPruebasRecintos() {
    console.log('=== INICIANDO TESTS DE RECINTOS ===');

    const creados = [];
    for (let i = 1; i <= 3; i++) {
        const creado = await testCrearRecinto(generarRecinto(i));
        if (creado) creados.push(creado);
    }

    await testListarRecintos();

    if (creados[0]) {
        await testObtenerRecintoPorId(creados[0]._id);
    }

    await testRecintosPorLocalidad('Alicante');
    await testErroresRecintos();

    for (const r of creados) {
        await testEliminarRecinto(r._id);
    }

    console.log('=== FIN TESTS DE RECINTOS ===');
}

ejecutarPruebasRecintos();
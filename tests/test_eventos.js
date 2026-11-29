const axios = require('axios');

const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: { 'Content-Type': 'application/json' },
    validateStatus: () => true
});

function generarEvento(recintoId, i = 1) {
    // Fecha futura (dentro de 30 días)
    const fechaFutura = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 * i);
    return {
        nombre: `Concierto Prueba ${i}`,
        fecha: fechaFutura.toISOString(),
        recinto: recintoId,
        entradas: [
            { tipo: 'General', precio: 25, disponibles: 50 },
            { tipo: 'VIP', precio: 80, disponibles: 10 }
        ]
    };
}

async function crearRecintoAuxiliar() {
    const res = await api.post('/recintos', {
        nombre: 'Auditorio Test Central',
        direccion: 'Avenida de la Música 123',
        localidad: 'Alicante',
        aforoMaximo: 1200
    });
    return res.data?.resultado?._id || null;
}

async function borrarRecintoAuxiliar(id) {
    if (id) await api.delete(`/recintos/${id}`);
}

async function testCrearEvento(evento) {
    const res = await api.post('/eventos', evento);
    if (res.status === 201 && res.data.ok === true && res.data.resultado?._id) {
        console.log('OK - POST /eventos:', res.data.resultado._id);
        return res.data.resultado;
    }
    console.log('ERROR - POST /eventos:', res.status, res.data);
    return null;
}

async function testListarEventos() {
    const res = await api.get('/eventos');
    if (res.status === 200 && res.data.ok === true && Array.isArray(res.data.resultado)) {
        const tienePopulate = typeof res.data.resultado[0]?.recinto === 'object';
        console.log(`OK - GET /eventos (${res.data.resultado.length} eventos | populate recinto: ${tienePopulate})`);
        return res.data.resultado;
    }
    console.log('ERROR/VACÍO - GET /eventos:', res.status, res.data);
    return [];
}

async function testObtenerEventoPorId(id) {
    const res = await api.get(`/eventos/${id}`);
    if (res.status === 200 && res.data.ok === true && res.data.resultado?._id === id) {
        console.log('OK - GET /eventos/:id:', res.data.resultado.nombre);
    } else {
        console.log('ERROR - GET /eventos/:id:', res.status, res.data);
    }
}

async function testEventosPorLocalidad(localidad) {
    const res = await api.get(`/eventos/localidad/${encodeURIComponent(localidad)}`);
    if (res.status === 200 && res.data.ok === true && res.data.resultado.length > 0) {
        console.log(`OK - GET /eventos/localidad/${localidad} (${res.data.resultado.length} eventos futuros)`);
    } else {
        console.log(`FALLO/404 - GET /eventos/localidad/${localidad}:`, res.status, res.data);
    }
}

async function testActualizarEvento(id, recintoId) {
    const res = await api.put(`/eventos/${id}`, {
        nombre: 'Concierto Actualizado 2026',
        fecha: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
        recinto: recintoId,
        entradas: [
            { tipo: 'General', precio: 30, disponibles: 40 },
            { tipo: 'VIP', precio: 95, disponibles: 8 }
        ]
    });
    if (res.status === 200 && res.data.ok === true && res.data.resultado?.nombre === 'Concierto Actualizado 2026') {
        console.log('OK - PUT /eventos/:id');
    } else {
        console.log('ERROR - PUT /eventos/:id:', res.status, res.data);
    }
}

async function testConsultarEntrada(idEvento, tipoEntrada) {
    const res = await api.get(`/eventos/entradas/${idEvento}/${encodeURIComponent(tipoEntrada)}`);
    const { precio, disponibles } = res.data?.resultado || {};
    if (res.status === 200 && res.data.ok === true && typeof precio === 'number' && typeof disponibles === 'number') {
        console.log(`OK - GET /eventos/entradas/${idEvento}/${tipoEntrada} -> precio: ${precio}, disponibles: ${disponibles}`);
    } else {
        console.log('ERROR - GET /eventos/entradas/...:', res.status, res.data);
    }
}

async function testRestarEntradas(idEvento, tipoEntrada, cantidad) {
    const res = await api.put(`/eventos/entradas/${idEvento}/${encodeURIComponent(tipoEntrada)}/${cantidad}`);
    if (res.status === 200 && res.data.ok === true) {
        const ent = res.data.resultado.entradas.find(e => e.tipo === tipoEntrada);
        console.log(`OK - PUT /eventos/entradas/${idEvento}/${tipoEntrada}/${cantidad} -> restantes: ${ent?.disponibles}`);
    } else {
        console.log('ERROR - PUT /eventos/entradas/...:', res.status, res.data);
    }
}

async function testEliminarEvento(id) {
    const res = await api.delete(`/eventos/${id}`);
    if (res.status === 200 && res.data.ok === true) {
        console.log('OK - DELETE /eventos/:id:', id);
    } else {
        console.log('ERROR - DELETE /eventos/:id:', res.status, res.data);
    }
}

async function testErroresEventos(idEventoValido) {
    const resNoExiste = await api.get('/eventos/000000000000000000000000');
    console.log(resNoExiste.status === 404 && resNoExiste.data.ok === false
        ? 'OK - 404 en evento inexistente'
        : 'ERROR - Esperaba 404 en evento inexistente:', resNoExiste.status);

    // Restar más entradas de las disponibles -> 404
    const resExceso = await api.put(`/eventos/entradas/${idEventoValido}/VIP/9999`);
    console.log(resExceso.status === 404 && resExceso.data.ok === false
        ? 'OK - 404 al restar más entradas de las disponibles'
        : 'ERROR - Esperaba 404 al exceder disponibles:', resExceso.status);
}

async function ejecutarPruebasEventos() {
    console.log('=== INICIANDO TESTS DE EVENTOS Y ENTRADAS ===');

    const recintoId = await crearRecintoAuxiliar();
    if (!recintoId) {
        console.log('ERROR - No se pudo crear el recinto auxiliar para probar eventos.');
        return;
    }

    const evento = await testCrearEvento(generarEvento(recintoId, 1));
    await testListarEventos();

    if (evento) {
        await testObtenerEventoPorId(evento._id);
        await testEventosPorLocalidad('Alicante');
        await testActualizarEvento(evento._id, recintoId);
        await testConsultarEntrada(evento._id, 'VIP');
        await testRestarEntradas(evento._id, 'VIP', 3);
        await testConsultarEntrada(evento._id, 'VIP');
        await testErroresEventos(evento._id);
        await testEliminarEvento(evento._id);
    }

    await borrarRecintoAuxiliar(recintoId);
    console.log('=== FIN TESTS DE EVENTOS Y ENTRADAS ===');
}

ejecutarPruebasEventos();
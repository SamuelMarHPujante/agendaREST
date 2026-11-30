const axios = require('axios');

const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: { 'Content-Type': 'application/json' },
    validateStatus: () => true
});

async function testEventosPorNombre(nombre) {
    const res = await api.get(`/eventos/nombre/${encodeURIComponent(nombre)}`);
    if (res.status === 200 && res.data.ok === true && res.data.resultado.length > 0) {
        console.log(`OK - GET /eventos/nombre/${nombre} (${res.data.resultado.length} encontrados)`);
    } else {
        console.log(`FALLO/404 - GET /eventos/nombre/${nombre}:`, res.status, res.data);
    }
}

async function borrarRecintos(id) {
    if (id) await api.delete(`/recintos/${id}`);
}

async function ejecutarPruebas() {
    console.log('=== INICIANDO TESTS DE EXTRAORDINARIOS ===');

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

    await testEventosPorNombre('Summer');
    await borrarRecintos(recintoId);
    console.log('=== FIN TESTS DE EVENTOS Y ENTRADAS ===');
}

ejecutarPruebas();
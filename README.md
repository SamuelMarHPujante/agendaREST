## Iniciar MongoDB
".\mongod.exe --dbpath=mongo-data" en el bin de Mongo

## Crear base de datos e insertar algunos
"node ./seed.js"

## Conectar con localhost
"npm start" ó "npm.cmd start" en caso de que no funcione el primero

## Ejecutar tests
"npm run ..." ó "npm.cmd run ..." con:
"test:recintos" para ejecutar "node tests/test_recintos.js"
"test:eventos" para ejecutar "node tests/test_eventos.js",
"test" para ejecutar ambos uno después de otro
import http from 'k6/http';
import { check, sleep } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';
import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

// Importa a função de cadastro modularizada
import cadastrarUsuario from '../helpers/requests/cadastrar-usuario.js';

// URL da API
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Métricas personalizadas
const cadastroUsuarioDuration = new Trend('cadastro_usuario_duration');
const contadorCadastro = new Counter('contador_cadastro');
const cadastroUsuarioFailed = new Rate('cadastro_usuario_failed');
const cadastroUsuarioBodyLength = new Gauge('cadastro_usuario_body_length');

// Leitura dos dados externos
const usuarios = new SharedArray('usuarios', function () {
    return JSON.parse(open('../data/usuarios.json'));
});

// Configuração do teste - Modelo de Carga Fechado
export const options = {
    stages: [
        { duration: '10s', target: 10 },
        { duration: '20s', target: 10 },
        { duration: '10s', target: 0 },
    ],

    thresholds: {
        http_req_duration: ['p(95)<400'],
        http_req_failed: ['rate<0.01'],
    },
};

// Execução do teste
export default function () {

    // Seleciona um usuário da massa de dados
    const usuario = usuarios[Math.floor(Math.random() * usuarios.length)];

    // Gera um e-mail único para cada cadastro
    const emailUnico = `${usuario.emailPrefix}_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}@teste.com`;

    // Dados enviados no cadastro
    const payload = {
        name: usuario.name,
        email: emailUnico,
        password: usuario.password,
    };

    // Cabeçalho da requisição
    const headers = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    // Executa o cadastro utilizando a função modularizada
    const response = cadastrarUsuario(BASE_URL, payload, headers);

    // Trend: registra o tempo de resposta
    cadastroUsuarioDuration.add(response.timings.duration);

    // Counter: contabiliza a quantidade de cadastros
    contadorCadastro.add(1);

    // Rate: registra se o cadastro falhou
    cadastroUsuarioFailed.add(response.status !== 201);

    // Gauge: registra o tamanho do body da resposta
    cadastroUsuarioBodyLength.add(response.body.length);

    // Validação do cadastro
    check(response, {
        'Cadastro retornou HTTP 201': (r) => r.status === 201,
    });

    console.log(`Usuário cadastrado: ${emailUnico}`);

    // Think Time: aguarda 1 segundo antes da próxima iteração
    sleep(1);
}
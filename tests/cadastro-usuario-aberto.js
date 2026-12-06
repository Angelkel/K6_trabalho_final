import http from 'k6/http';
import { check } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';

// URL base da API
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Importa os usuários do arquivo JSON
const usuarios = new SharedArray('usuarios', function () {
    return JSON.parse(open('../data/usuarios.json'));
});

 // MODELO DE CARGA ABERTO (OPEN WORKLOAD MODEL)
 // Mantém uma taxa de 5 iterações por segundo durante 40 segundos.
export const options = {
    scenarios: {
        cadastro_aberto: {
            executor: 'constant-arrival-rate',
            rate: 5,
            timeUnit: '1s',
            duration: '40s',
            preAllocatedVUs: 2,
            maxVUs: 5,
        },
    },
    thresholds: {
        http_req_duration: ['p(95)<400'],
        http_req_failed: ['rate<0.01'],
    },
};

// Função principal
export default function () {

    // Seleciona um usuário aleatório do arquivo JSON
    const indice = Math.floor(Math.random() * usuarios.length);
    const usuario = usuarios[indice];

    // Gera um e-mail diferente para cada execução    
    const email = `${usuario.emailPrefix}_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}@teste.com`;

    // Dados que serão enviados para a API
    const payload = {
        name: usuario.name,
        email: email,
        password: usuario.password
    };

    // Cabeçalho da requisição
    const headers = {
        headers: {
            'Content-Type': 'application/json'
        }
    };

    // Realiza o cadastro
    const response = http.post(
        `${BASE_URL}/auth/register`,
        JSON.stringify(payload),
        headers
    );

    // Valida o resultado
    check(response, {
        'Cadastro retornou HTTP 201': (r) => r.status === 201,
    });

    // Exibe o e-mail utilizado
    console.log(`E-mail cadastrado: ${email}`);
}

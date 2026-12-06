
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
    vus: 1,
    iterations: 1,
};

// Executa o login uma única vez antes do teste
export function setup() {

    const payload = {
        email: 'admin@ecommerce.local',
        password: '123456'
    };

    const headers = {
        headers: {
            'Content-Type': 'application/json'
        }
    };

    const loginResponse = http.post(
        `${BASE_URL}/auth/login`,
        JSON.stringify(payload),
        headers
    );

    check(loginResponse, {
        'Login retornou HTTP 200': (r) => r.status === 200,
    });

    const token = loginResponse.json('token');

    check(token, {
        'Token foi gerado': (t) => t !== undefined && t !== null && t !== '',
    });

    if (!token) {
        throw new Error('Não foi possível obter o token de autenticação');
    }

    // Retorna o token para a função principal
    return { token: token };
}

// Recebe os dados retornados pelo setup
export default function(data) {

    const token = data.token;

    sleep(0.5);

    const authHeaders = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    const userResponse = http.get(
        `${BASE_URL}/auth/me`,
        authHeaders
    );

    check(userResponse, {
        'Consulta do usuário retornou HTTP 200': (r) => r.status === 200,
        'Usuário autenticado é o administrador': (r) => r.json('user.email') === 'admin@ecommerce.local',
    });
}

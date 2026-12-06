
import http from 'k6/http';
import { check } from 'k6';

// Recebe a URL da variável de ambiente.
// Se ela não for informada, utiliza o endereço padrão.
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Configurações do teste
export const options = {
    vus: 1,
    iterations: 1,
};

// Função principal do teste
export default function () {

    // Realiza uma requisição GET para a API
    const response = http.get(`${BASE_URL}/status`);

    // Verifica se a resposta foi HTTP 200
    check(response, {
        'Status da API é 200': (r) => r.status === 200,
    });

}

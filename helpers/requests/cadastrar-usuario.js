import http from 'k6/http';

// Função responsável por realizar o cadastro do usuário
export default function cadastrarUsuario(baseUrl, payload, headers) {
    const response = http.post(
        `${baseUrl}/auth/register`,
        JSON.stringify(payload),
        headers
    );

    return response;
}
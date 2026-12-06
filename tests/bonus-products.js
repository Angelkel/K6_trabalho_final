
import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
    scenarios: {
        products_load: {
            executor: 'ramping-arrival-rate',
            startRate: 10,
            timeUnit: '1s',

            stages: [
                { duration: '15s', target: 10 },
                { duration: '15s', target: 35 },
                { duration: '30s', target: 65 },
            ],

            preAllocatedVUs: 20,
            maxVUs: 100,
        },
    },

    thresholds: {
        http_req_duration: ['avg<400'],
        http_req_failed: ['rate<0.01'],
    },
};

export default function () {
    const response = http.get(
        `${BASE_URL}/products?page=1&limit=20`
    );

    check(response, {
        'GET /products retorna HTTP 200': (r) => r.status === 200,
    });
}

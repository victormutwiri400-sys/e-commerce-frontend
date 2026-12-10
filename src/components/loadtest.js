import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '20s', target: 10 }, // ramp up to 10 concurrent users
    { duration: '30s', target: 25 }, // hold at 25 concurrent users
    { duration: '10s', target: 0 },  // ramp down
  ],
};

export default function () {
  const res = http.get('http://localhost:3000/');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
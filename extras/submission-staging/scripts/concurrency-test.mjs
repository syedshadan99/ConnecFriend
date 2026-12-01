const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000/api';

async function post(path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data };
}

const login = await post('/auth/login', {
  email: 'ayesha@example.com',
  password: 'Password1',
});

if (login.status !== 200) {
  console.log('LOGIN FAILED');
  console.log(JSON.stringify(login, null, 2));
  process.exit(1);
}

const token = login.data.data.accessToken;
const requests = [];
for (let number = 1; number <= 8; number++) {
  requests.push(post('/requests', {
    title: `Concurrent request ${number}`,
    description: `This is concurrent request number ${number} used to test active limits.`,
    categoryId: 1,
    building: 'Test Block',
    room: `T-${number}`,
    priority: 'MEDIUM',
  }, token));
}

const results = await Promise.all(requests);
const successes = results.filter((result) => result.status === 201);
const failures = results.filter((result) => result.status !== 201);

console.log(`Concurrent creation requests sent: ${results.length}`);
console.log(`Successful creations: ${successes.length}`);
console.log(`Rejected creations: ${failures.length}`);
console.log(`All statuses: ${results.map((result) => result.status).join(', ')}`);
for (const failure of failures) {
  console.log(`Rejected: ${failure.status} ${failure.data.message ?? ''}`);
}

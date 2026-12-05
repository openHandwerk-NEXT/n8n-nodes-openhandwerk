// Every credential environment must reach the same host in the credential test, the OAuth
// URLs and the node's own requests. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { OpenHandwerkNextApi } = require('../dist/credentials/OpenHandwerkNextApi.credentials.js');
const { OpenHandwerkNextOAuth2Api } = require('../dist/credentials/OpenHandwerkNextOAuth2Api.credentials.js');
const { API_URLS } = require('../dist/nodes/OpenHandwerkNext/constants.js');

/** Evaluates an n8n `={{ … }}rest` expression with one bound variable. */
function evaluate(expression, name, value) {
	const [, body, rest] = expression.match(/^=\{\{([\s\S]*)\}\}([\s\S]*)$/);
	return new Function(name, `return (${body});`)(value) + rest;
}

const environments = (credential) =>
	credential.properties.find((p) => p.name === 'environment').options.map((o) => o.value).filter((v) => v !== 'custom');

test('both credentials offer the same environments, and the node knows each one', () => {
	const api = environments(new OpenHandwerkNextApi());
	assert.deepEqual(environments(new OpenHandwerkNextOAuth2Api()), api);
	for (const env of api) assert.ok(API_URLS[env], `constants.ts has no URL for ${env}`);
});

test('the API key test request goes where the node goes', () => {
	const credential = new OpenHandwerkNextApi();
	for (const env of environments(credential)) {
		assert.equal(evaluate(credential.test.request.baseURL, '$credentials', { environment: env }), API_URLS[env], env);
	}
});

test('OAuth authorizes and exchanges tokens at the node host (docker: the browser uses localhost)', () => {
	const credential = new OpenHandwerkNextOAuth2Api();
	const prop = (name) => credential.properties.find((p) => p.name === name).default;
	for (const env of environments(credential)) {
		const self = { environment: env };
		const token = evaluate(prop('accessTokenUrl'), '$self', self);
		const authorize = evaluate(prop('authUrl'), '$self', self);
		assert.ok(token.startsWith(API_URLS[env]), `${env} token URL ${token}`);
		const browserBase = env === 'docker' ? 'http://localhost:3000' : API_URLS[env];
		assert.ok(authorize.startsWith(browserBase), `${env} authorize URL ${authorize}`);
	}
});

test('production and staging reach the openHandwerk NEXT API', () => {
	assert.equal(API_URLS.production, 'https://api.openhandwerk.io');
	assert.equal(API_URLS.staging, 'https://api-staging.openhandwerk.io');
});

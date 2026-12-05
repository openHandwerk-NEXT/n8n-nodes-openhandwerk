/**
 * openHandwerk NEXT n8n node constants.
 *
 * Centralized API base URLs for all environments.
 * The active URL is determined by the "Environment" field in the credential.
 */
export const API_URLS = {
	production: 'https://api.openhandwerk.io',
	staging: 'https://api-staging.openhandwerk.io',
	local: 'http://localhost:3000',
	docker: 'http://host.docker.internal:3000',
} as const;

export const API_PREFIX = '/api/v1';

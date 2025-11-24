'use client';

/**
 * API Documentation Page
 * 
 * Displays API documentation with link to OpenAPI spec and Swagger UI
 * Access at: /api-docs
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ApiDocsPage() {
  const [baseUrl, setBaseUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const specUrl = `${baseUrl}/api/api-docs.json`;
  const swaggerEditorUrl = `https://editor.swagger.io/?url=${encodeURIComponent(specUrl)}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            GALX API Documentation
          </h1>
          <p className="text-xl text-gray-300">
            Interactive API documentation for the GALX platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* OpenAPI Spec */}
          <div className="bg-gray-800 rounded-lg p-6 border border-purple-500">
            <h2 className="text-2xl font-semibold mb-4 text-purple-400">
              OpenAPI Specification
            </h2>
            <p className="text-gray-300 mb-4">
              Download or view the OpenAPI 3.0 specification in JSON format.
            </p>
            <div className="space-y-3">
              <Link
                href="/api/api-docs.json"
                target="_blank"
                className="block w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-colors text-center"
              >
                View JSON Spec
              </Link>
              <a
                href={specUrl}
                download
                className="block w-full bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-6 rounded-lg transition-colors text-center"
              >
                Download Spec
              </a>
            </div>
          </div>

          {/* Swagger Editor */}
          <div className="bg-gray-800 rounded-lg p-6 border border-purple-500">
            <h2 className="text-2xl font-semibold mb-4 text-purple-400">
              Interactive Documentation
            </h2>
            <p className="text-gray-300 mb-4">
              View and test the API using Swagger Editor (opens in new tab).
            </p>
            <a
              href={swaggerEditorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors text-center"
            >
              Open Swagger Editor
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-gray-800 rounded-lg p-6 border border-purple-500">
          <h2 className="text-2xl font-semibold mb-4 text-purple-400">
            Quick Links
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            <Link
              href="/api/v1"
              className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition-colors text-center"
            >
              API Info
            </Link>
            <Link
              href="/api/v1/health"
              className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition-colors text-center"
            >
              Health Check
            </Link>
            <a
              href="https://swagger.io/tools/swagger-editor/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-lg transition-colors text-center"
            >
              Swagger Tools
            </a>
          </div>
        </div>

        {/* API Endpoints Preview */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6 border border-purple-500">
          <h2 className="text-2xl font-semibold mb-4 text-purple-400">
            Available Endpoints
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-gray-700 rounded p-4">
              <h3 className="font-semibold text-purple-300 mb-2">Health</h3>
              <code className="text-sm text-gray-300">GET /api/v1/health</code>
            </div>
            <div className="bg-gray-700 rounded p-4">
              <h3 className="font-semibold text-purple-300 mb-2">Marketplace</h3>
              <code className="text-sm text-gray-300">GET /api/v1/marketplace/listings</code>
            </div>
            <div className="bg-gray-700 rounded p-4">
              <h3 className="font-semibold text-purple-300 mb-2">Drops</h3>
              <code className="text-sm text-gray-300">GET /api/v1/drops/live</code>
            </div>
            <div className="bg-gray-700 rounded p-4">
              <h3 className="font-semibold text-purple-300 mb-2">Credits</h3>
              <code className="text-sm text-gray-300">GET /api/v1/credits/balance</code>
            </div>
            <div className="bg-gray-700 rounded p-4">
              <h3 className="font-semibold text-purple-300 mb-2">Orders</h3>
              <code className="text-sm text-gray-300">GET /api/v1/orders</code>
            </div>
            <div className="bg-gray-700 rounded p-4">
              <h3 className="font-semibold text-purple-300 mb-2">Gemini</h3>
              <code className="text-sm text-gray-300">POST /api/v1/gemini/generate-image</code>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-8 bg-blue-900/30 rounded-lg p-6 border border-blue-500">
          <h3 className="text-lg font-semibold mb-2 text-blue-300">
            📖 About This Documentation
          </h3>
          <p className="text-gray-300 text-sm">
            The OpenAPI specification is automatically generated from JSDoc comments in the route files.
            You can use the spec with any OpenAPI-compatible tool, including Swagger Editor, Postman, or custom clients.
            For local development, you can also access the Express server's Swagger UI at{' '}
            <code className="bg-gray-800 px-2 py-1 rounded">http://localhost:3001/api-docs</code>
            {' '}if the Express server is running.
          </p>
        </div>
      </div>
    </div>
  );
}

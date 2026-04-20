import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
        proxy: {
            '/api': {
                target: 'https://localhost:7000',
                changeOrigin: true,
                secure: false
            }
        }
    }
})
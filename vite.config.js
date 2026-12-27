import {defineConfig} from 'vite'
// source lives in src/, the built page lands in the repo root so Pages serves "/" from main
export default defineConfig({base:'./',build:{outDir:'../',emptyOutDir:false,assetsDir:'assets',modulePreload:{polyfill:false}}})

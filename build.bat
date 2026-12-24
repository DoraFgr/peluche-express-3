@echo off
rem Rassemble tout le jeu dans un seul fichier : dist\peluche-express-3.html
cd /d "%~dp0"
node build.js
pause

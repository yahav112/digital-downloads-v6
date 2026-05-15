@echo off
title Restore Website Files

echo ===============================
echo Restoring original website files
echo ===============================

cd /d C:\digital-downloads

echo.
echo If you have a BACKUP folder:
echo Copy the original files back now.
echo.

echo Recommended files:
echo public\login.html
echo public\rights-holder-report.html
echo public\js\
echo src\pages\
echo.

pause

echo.
echo Clearing cache...
rmdir /s /q .next 2>nul

echo.
echo Starting website...
npm start

pause

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Building 1-Click Native Standalone Installer: Install_Spotify.exe ...');

const sfxModule = 'C:\\Program Files\\7-Zip\\7z.sfx';
const sevenZipExe = 'C:\\Program Files\\7-Zip\\7z.exe';

if (!fs.existsSync(sfxModule) || !fs.existsSync(sevenZipExe)) {
    console.error('7z.sfx or 7z.exe not found!');
    process.exit(1);
}

const distVideoDir = path.join(__dirname, 'dist', 'Video');
if (!fs.existsSync(distVideoDir)) {
    console.error('dist/Video directory not found!');
    process.exit(1);
}

// 1. Create 7z archive from dist/Video
const temp7z = path.join(__dirname, 'native_bundle.7z');
if (fs.existsSync(temp7z)) fs.unlinkSync(temp7z);

console.log('Compressing native Electron runtime into 7z...');
execSync(`"${sevenZipExe}" a -t7z -mx=9 "${temp7z}" "${distVideoDir}\\*"`, { stdio: 'inherit' });

// 2. Create SFX config file
const sfxConfig = `;!@Install@!UTF-8!
Title="Spotify Desktop Installer"
BeginPrompt="Install Spotify Native Desktop (Silent Thermal Printing) on this PC?"
Progress="yes"
RunProgram="setup_installer.bat"
;!@InstallEnd@!
`;
const configPath = path.join(__dirname, 'sfx_config.txt');
fs.writeFileSync(configPath, sfxConfig, 'utf8');

// 3. Concatenate 7z.sfx + config.txt + native_bundle.7z into Install_Spotify.exe
const targetExe = path.join(__dirname, 'Install_Spotify.exe');
if (fs.existsSync(targetExe)) fs.unlinkSync(targetExe);

console.log('Generating Install_Spotify.exe...');
const sfxBuf = fs.readFileSync(sfxModule);
const cfgBuf = fs.readFileSync(configPath);
const archiveBuf = fs.readFileSync(temp7z);

const finalExe = Buffer.concat([sfxBuf, cfgBuf, archiveBuf]);
fs.writeFileSync(targetExe, finalExe);
console.log('Generated Install_Spotify.exe successfully! Size:', (finalExe.length / 1024 / 1024).toFixed(2), 'MB');

// Also copy to Install_Video.exe for legacy support
fs.copyFileSync(targetExe, path.join(__dirname, 'Install_Video.exe'));

// Clean temporary build files
if (fs.existsSync(temp7z)) fs.unlinkSync(temp7z);
if (fs.existsSync(configPath)) fs.unlinkSync(configPath);

console.log('Build complete!');

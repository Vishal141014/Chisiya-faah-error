import * as vscode from 'vscode';
import * as path from 'path';
import { exec } from 'child_process';

let isEnabled = true;

let debounceTimer: ReturnType<typeof setTimeout> | undefined;
const DEBOUNCE_MS = 2000; // Don't play sound more than once every 2 seconds

function playSound(soundPath: string): void {
    const platform = process.platform;
    let command: string;

    if (platform === 'win32') {
        // PowerShell to play sound on Windows — supports both .wav and .mp3
        // Use Windows Media Player COM object for mp3 support
        command = `powershell -c "Add-Type -AssemblyName presentationCore; $m = New-Object System.Windows.Media.MediaPlayer; $m.Open([uri]'${soundPath}'); $m.Play(); Start-Sleep -Seconds 3"`;
    } else if (platform === 'darwin') {
        command = `afplay "${soundPath}"`;
    } else {
        command = `aplay "${soundPath}" 2>/dev/null || paplay "${soundPath}" 2>/dev/null || mpv --no-video "${soundPath}" 2>/dev/null || ffplay -nodisp -autoexit "${soundPath}" 2>/dev/null`;
    }

    exec(command, (_err) => {
        // Silently ignore playback errors
    });
}

function playSoundDebounced(soundPath: string): void {
    if (debounceTimer) {
        return;
    }
    playSound(soundPath);
    debounceTimer = setTimeout(() => {
        debounceTimer = undefined;
    }, DEBOUNCE_MS);
}

export function activate(context: vscode.ExtensionContext) {
    const soundFile = path.join(context.extensionPath, 'media', 'faah.mp3');

    // Status bar item
    const statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    );
    statusBarItem.command = 'terminal-error-sound.toggle';
    updateStatusBar(statusBarItem);
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);

    // Toggle command
    const toggleCmd = vscode.commands.registerCommand(
        'terminal-error-sound.toggle',
        () => {
            isEnabled = !isEnabled;
            updateStatusBar(statusBarItem);
            vscode.window.showInformationMessage(
                `Terminal Error Sound: ${isEnabled ? 'Enabled' : 'Disabled'}`
            );
        }
    );
    context.subscriptions.push(toggleCmd);

    // Test sound command
    const testCmd = vscode.commands.registerCommand(
        'terminal-error-sound.testSound',
        () => {
            playSound(soundFile);
            vscode.window.showInformationMessage('Playing test sound...');
        }
    );
    context.subscriptions.push(testCmd);

    // PRIMARY: Listen to terminal shell integration for command finish events
    // Detects non-zero exit codes reliably (available since VS Code 1.93)
    const shellExecDisposable = vscode.window.onDidEndTerminalShellExecution(
        (event: vscode.TerminalShellExecutionEndEvent) => {
            if (!isEnabled) { return; }
            if (event.exitCode !== undefined && event.exitCode !== 0) {
                playSoundDebounced(soundFile);
            }
        }
    );
    context.subscriptions.push(shellExecDisposable);

    console.log('Terminal Error Sound extension is now active!');
}

function updateStatusBar(item: vscode.StatusBarItem): void {
    if (isEnabled) {
        item.text = '$(unmute) Error Sound';
        item.tooltip = 'Terminal Error Sound: ON (click to toggle)';
    } else {
        item.text = '$(mute) Error Sound';
        item.tooltip = 'Terminal Error Sound: OFF (click to toggle)';
    }
}

export function deactivate() {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }
}

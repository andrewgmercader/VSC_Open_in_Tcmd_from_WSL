import * as vscode from 'vscode';
import { exec } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
  console.log('La extensión "mi-open-tcmd" está activa 🎉');

  let disposable = vscode.commands.registerCommand('mi-open-tcmd.abrirArchivo', (uri: vscode.Uri) => {
    if (uri && uri.fsPath) {
      abrirEnTotalCommander(uri.fsPath);
    } else {
      const activeEditor = vscode.window.activeTextEditor;
      if (activeEditor) {
        abrirEnTotalCommander(activeEditor.document.fileName);
      } else {
        vscode.window.showErrorMessage('No hay archivo seleccionado');
      }
    }
  });

  let helloWorldDisposable = vscode.commands.registerCommand('mi-open-tcmd.helloWorld', () => {
    vscode.window.showInformationMessage('¡Hola Mundo desde mi extensión!');
  });

  context.subscriptions.push(disposable, helloWorldDisposable);
}

function abrirEnTotalCommander(filePath: string) {
  try {
    console.log(`Path original del archivo: ${filePath}`);
    
    // Obtener configuración del usuario
    const config = vscode.workspace.getConfiguration('mi-open-tcmd');
    const totalCommanderPath = config.get<string>('totalCommanderPath', 'C:\\Program Files\\totalcmd\\TOTALCMD64.EXE');
    const totalCommanderArgs = config.get<string>('totalCommanderArgs', '/O /T');
    
    console.log(`Ruta de Total Commander: ${totalCommanderPath}`);
    console.log(`Argumentos de Total Commander: ${totalCommanderArgs}`);
    
    // Obtener el directorio del archivo
    const directorioWSL = obtenerDirectorioWSL(filePath);
    console.log(`Directorio WSL: ${directorioWSL}`);
    
    // Comando con configuración personalizable
    const comando = `cmd.exe /C start "" "${totalCommanderPath}" ${totalCommanderArgs} "$(wslpath -w '${directorioWSL}')"`;
    
    console.log(`Ejecutando comando: ${comando}`);
    
    exec(comando, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error al ejecutar Total Commander: ${error}`);
        
        // Si hay error, mostrar mensaje con sugerencia de configuración
        const mensaje = `Error al abrir Total Commander: ${error.message}. ¿Verificar la ruta en configuración?`;
        vscode.window.showErrorMessage(mensaje, 'Abrir Configuración').then(selection => {
          if (selection === 'Abrir Configuración') {
            vscode.commands.executeCommand('workbench.action.openSettings', 'mi-open-tcmd.totalCommanderPath');
          }
        });
        return;
      }
      
      if (stderr) {
        console.error(`stderr: ${stderr}`);
      }
      
      console.log(`Total Commander abierto exitosamente`);
      vscode.window.showInformationMessage(`Total Commander abierto en: ${directorioWSL}`);
    });
    
  } catch (error) {
    console.error(`Error al procesar el path: ${error}`);
    vscode.window.showErrorMessage(`Error al procesar el archivo: ${error}`);
  }
}

function obtenerDirectorioWSL(filePath: string): string {
  const ultimaBarraIndex = filePath.lastIndexOf('/');
  if (ultimaBarraIndex === -1) {
    return filePath;
  }
  return filePath.substring(0, ultimaBarraIndex);
}

export function deactivate() {}

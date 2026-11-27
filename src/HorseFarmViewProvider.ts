
import * as vscode from 'vscode';
import { randomBytes } from 'crypto';
import { HorseStore } from './HorseStore';
import { ThemeStore, FarmTheme } from './ThemeStore';

export class HorseFarmViewProvider
    implements vscode.WebviewViewProvider {

    public static readonly viewType = 'horseFarmView';

    constructor(
        private readonly extensionUri: vscode.Uri,
        private readonly horseStore: HorseStore,
        private readonly themeStore: ThemeStore
    ) {}

    private view?: vscode.WebviewView;

    private ready = false;

    
    public async syncHorses(): Promise<void> {

        if (!this.view || !this.ready) {
            return;
        }

        await this.view.webview.postMessage({
            command: 'syncHorses',
            horses: this.horseStore.getHorses()
        });
    }


    public async resolveWebviewView(
        webviewView: vscode.WebviewView
    ): Promise<void> {

        this.view = webviewView;
        this.ready = false;

        webviewView.webview.onDidReceiveMessage(async message => {

            if (message.command === 'ready') {
                this.ready = true;
                await this.syncHorses();
                await this.syncTheme();
            }
        });

        webviewView.onDidDispose(() => {
            this.view = undefined;
            this.ready = false;
        });

        const mediaUri = vscode.Uri.joinPath(
            this.extensionUri,
            'media'
        );

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [mediaUri]
        };

        webviewView.webview.html =
            await this.getHtml(webviewView.webview);
    }

    public async addHorse(
        name: string,
        type: string
    ): Promise<void> {

        await this.horseStore.addHorse(name, type);

        await this.syncHorses();
    }


    public async removeHorse(id: string): Promise<void> {

        await this.horseStore.removeHorse(id);

        await this.syncHorses();
    }

    
    public async throwCarrot(): Promise<void> {

        if (!this.view || !this.ready) {
            return;
        }

        await this.view.webview.postMessage({
            command: 'throwCarrot'
        });
    }

    public async changeTheme(
            theme: FarmTheme
        ): Promise<void> {

            await this.themeStore.setTheme(theme);

            await this.syncTheme();
        }

        public async syncTheme(): Promise<void> {

        if (!this.view || !this.ready) {
            return;
        }

        const theme = this.themeStore.getTheme();

        let backgroundUri: string | null = null;

        if (theme !== 'none') {

            backgroundUri = this.view.webview.asWebviewUri(
                vscode.Uri.joinPath(
                    this.extensionUri,
                    'media',
                    'assets',
                    'backgrounds',
                    `${theme}.png`
                )
            ).toString();
        }

        await this.view.webview.postMessage({
            command: 'changeTheme',
            theme: theme,
            backgroundUri: backgroundUri
        });
    }


    public async toggleObstacle(): Promise<void> {

        if (!this.view || !this.ready) {
            return;
        }

        await this.view.webview.postMessage({
            command: 'toggleObstacle'
        });
    }





    private async getHtml(
        webview: vscode.Webview
    ): Promise<string> {

        const mediaUri = vscode.Uri.joinPath(
            this.extensionUri,
            'media'
        );

        const htmlUri = vscode.Uri.joinPath(
            mediaUri,
            'index.html'
        );

        const htmlBytes =
            await vscode.workspace.fs.readFile(htmlUri);

        let html = Buffer.from(htmlBytes).toString('utf8');

        const baseUri = webview.asWebviewUri(mediaUri);

        const nonce = randomBytes(16).toString('hex');

        html = html
            .replaceAll('{{baseUri}}', baseUri.toString())
            .replaceAll('{{cspSource}}', webview.cspSource)
            .replaceAll('{{nonce}}', nonce);

        return html;
    }
}

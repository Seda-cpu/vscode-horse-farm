
import * as vscode from 'vscode';

export type FarmTheme =
    | 'none'
    | 'green_pasture'
    | 'riding_arena'
    | 'forest_trail'
    | 'stable';

export class ThemeStore {

    private readonly storageKey = 'horseFarm.theme';

    constructor(
        private readonly context: vscode.ExtensionContext
    ) {}

    public getTheme(): FarmTheme {

        return this.context.globalState.get<FarmTheme>(
            this.storageKey,
            'none'
        );
    }

    public async setTheme(
        theme: FarmTheme
    ): Promise<void> {

        await this.context.globalState.update(
            this.storageKey,
            theme
        );
    }
}

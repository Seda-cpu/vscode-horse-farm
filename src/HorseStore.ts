import * as vscode from 'vscode';
import { randomUUID } from 'crypto';

export interface HorseData {
    id: string;
    name: string;
    type: string;
}

export class HorseStore {

    private readonly storageKey = 'horseFarm.horses';

    constructor(
        private readonly context: vscode.ExtensionContext
    ) {}

    public getHorses(): HorseData[] {

        return this.context.globalState.get<HorseData[]>(
            this.storageKey,
            []
        );
    }

    public async addHorse(
        name: string,
        type: string
    ): Promise<HorseData> {

        const horse: HorseData = {
            id: randomUUID(),
            name: name,
            type: type
        };

        const horses = [...this.getHorses(), horse];

        await this.context.globalState.update(
            this.storageKey,
            horses
        );

        return horse;
    }

    public async removeHorse(id: string): Promise<void> {

        const horses = this.getHorses();

        const updatedHorses = horses.filter(
            horse => horse.id !== id
        );

        await this.context.globalState.update(
            this.storageKey,
            updatedHorses
        );
    }
}
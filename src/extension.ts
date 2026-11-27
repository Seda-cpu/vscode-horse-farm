import * as vscode from 'vscode';
import { HorseStore } from './HorseStore';
import { ThemeStore, FarmTheme } from './ThemeStore';

import { HorseFarmViewProvider }
    from './HorseFarmViewProvider';

export function activate(
    context: vscode.ExtensionContext
) {

    console.log('Horse Farm is activated!');

    const horseStore = new HorseStore(context);
	const themeStore = new ThemeStore(context);

	const provider = new HorseFarmViewProvider(
		context.extensionUri,
		horseStore,
		themeStore
	);
    // Webview kaydı
    context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(
			HorseFarmViewProvider.viewType,
			provider,
			{
				webviewOptions: {
					retainContextWhenHidden: true
				}
			}
		)
	);

    // Start komutu
    context.subscriptions.push(
        vscode.commands.registerCommand(
            'horseFarm.start',
            async () => {

                await vscode.commands.executeCommand(
                    'horseFarmView.focus'
                );

            }
        )
    );

	context.subscriptions.push(

		vscode.commands.registerCommand(
			'horseFarm.addHorse',
			async () => {

				const horseTypes = [
					{ label: 'Black', value: 'black' },
					{ label: 'Brown', value: 'brown' },
					{ label: 'White', value: 'white' },
					{ label: 'Beige Paint', value: 'beigePaint' },
					{ label: 'Black Paint', value: 'blackPaint' },
					{ label: 'Beige Socks', value: 'beigeSocks' },
					{ label: 'Brown Socks', value: 'brownSocks' }
				];

				// Atın görünümünü seç
				const selectedHorse = await vscode.window.showQuickPick(
					horseTypes,
					{
						placeHolder: 'Select a horse type',
						title: 'Add a Horse'
					}
				);

				if (!selectedHorse) {
					return;
				}

				// Atın ismini al
				const name = await vscode.window.showInputBox({
					title: 'Name your horse',
					prompt: 'Enter a name for your horse',
					placeHolder: 'Horse name',

					validateInput: value => {

						if (!value.trim()) {
							return 'Please enter a horse name.';
						}

						if (value.trim().length > 30) {
							return 'Name is too long.';
						}

						return undefined;
					}
				});

				if (!name) {
					return;
				}

				// Çiftliği aç
				await vscode.commands.executeCommand(
					'horseFarmView.focus'
				);

				// Atı oluştur
				await provider.addHorse(
					name.trim(),
					selectedHorse.value
				);
			}
		)
	);


	context.subscriptions.push(

		vscode.commands.registerCommand(
			'horseFarm.removeHorse',
			async () => {

				const horses = horseStore.getHorses();

				// Çiftlik boşsa kullanıcıyı bilgilendir
				if (horses.length === 0) {

					vscode.window.showInformationMessage(
						'There are no horses in your farm.'
					);

					return;
				}

				// Silinecek atı seç
				const selectedHorse =
					await vscode.window.showQuickPick(

						horses.map(horse => ({
							label: horse.name,
							description: horse.type,
							id: horse.id
						})),

						{
							title: 'Remove a Horse',
							placeHolder:
								'Select the horse you want to remove'
						}
					);

				if (!selectedHorse) {
					return;
				}

				

				// Atı sil
				await provider.removeHorse(
					selectedHorse.id
				);
			}
		)
	);

	context.subscriptions.push(
		vscode.commands.registerCommand(
			'horseFarm.throwCarrot',
			async () => {
				await provider.throwCarrot();
			}
		)
	);

	context.subscriptions.push(

		vscode.commands.registerCommand(
			'horseFarm.changeTheme',
			async () => {

				const themes: (
					vscode.QuickPickItem & { value: FarmTheme }
				)[] = [
					{
						label: 'None',
						value: 'none'
					},
					{
						label: 'Green Pasture',
						value: 'green_pasture'
					},
					{
						label: 'Riding Arena',
						value: 'riding_arena'
					},
					{
						label: 'Forest Trail',
						value: 'forest_trail'
					},
					{
						label: 'Stable',
						value: 'stable'
					}
				];

				const currentTheme = themeStore.getTheme();

				const selectedTheme =
					await vscode.window.showQuickPick(

						themes.map(theme => ({
							...theme,
							description:
								theme.value === currentTheme
									? 'Current theme'
									: ''
						})),

						{
							title: 'Change Farm Theme',
							placeHolder: 'Select a theme'
						}
					);

				if (!selectedTheme) {
					return;
				}

				await provider.changeTheme(
					selectedTheme.value
				);
			}
		)
	);



	context.subscriptions.push(
		vscode.commands.registerCommand(
			'horseFarm.toggleObstacle',
			async () => {
				await provider.toggleObstacle();
			}
		)
	);





}

export function deactivate() {}
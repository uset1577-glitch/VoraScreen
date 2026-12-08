export type SupportedLang = 'es' | 'en' | 'fr' | 'pt' | 'de' | 'it' | 'ja';
export type LanguagePreference = 'auto' | SupportedLang;

export interface LanguageOption {
  code: SupportedLang;
  nativeName: string;
  shortCode: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'es', nativeName: 'Español', shortCode: 'ES' },
  { code: 'en', nativeName: 'English', shortCode: 'EN' },
  { code: 'fr', nativeName: 'Français', shortCode: 'FR' },
  { code: 'pt', nativeName: 'Português', shortCode: 'PT' },
  { code: 'de', nativeName: 'Deutsch', shortCode: 'DE' },
  { code: 'it', nativeName: 'Italiano', shortCode: 'IT' },
  { code: 'ja', nativeName: '日本語', shortCode: 'JA' },
];

export interface UiStrings {
  langCode: SupportedLang;
  bcp47: string;
  pageTitle: string;
  trailersShort: string;
  usbShort: string;
  defaultStatus: string;
  backupStatusPrefix: string;
  disabledStatus: string;
  mainTitle: string;
  mainSubtitle: string;
  cardTrailersTitle: string;
  cardTrailersDesc: string;
  cardUsbTitle: string;
  cardUsbDesc: string;
  cardPhotosTitle: string;
  cardPhotosDesc: string;
  selectedLabel: string;
  availableLabel: string;
  localUsbLabel: string;
  comingSoonBadge: string;
  choosePhotos: string;
  chooseFolder: string;
  clearPhotos: string;
  muteTrailers: string;
  languageBtnLabel: string;
  languageAutoShort: string;
  languageModalTitle: string;
  languageModalSubtitle: string;
  languageAutoOptionTitle: string;
  languageAutoOptionDesc: string;
  screensaverSettings: string;
  previewBtn: string;
  settingsTitle: string;
  settingsSubtitle: string;
  tabScreensaver: string;
  tabUpdates: string;
  useAsDefaultTitle: string;
  useAsDefaultDesc: string;
  autoBackupTitle: string;
  autoBackupDesc: string;
  idleWaitLabel: string;
  doneBtn: string;
  pressKeyToExit: string;
  comingSoonOnPrefix: string;
  movieLabel: string;
  seriesLabel: string;
  secUnit: string;
  minUnit: string;
  updatesTitle: string;
  updatesSubtitle: string;
  currentVersionLabel: string;
  repositoryLabel: string;
  autoCheckUpdatesLabel: string;
  checkUpdatesBtn: string;
  checkingUpdatesBtn: string;
  statusUpToDate: string;
  statusUpdateAvailable: string;
  statusNoReleases: string;
  statusRepoNotFound: string;
  statusError: string;
  downloadUpdateBtn: string;
  updateAvailableBadge: string;
}

const TRANSLATIONS: Record<SupportedLang, UiStrings> = {
  es: {
    langCode: 'es',
    bcp47: 'es-ES',
    pageTitle: 'VoraScreen — Salvapantallas para Google TV',
    trailersShort: 'Tráilers',
    usbShort: 'Tus Imágenes (USB)',
    defaultStatus: 'Predeterminado en la tele',
    backupStatusPrefix: 'Sobre otras apps',
    disabledStatus: 'Desactivado',
    mainTitle: 'Elige qué mostrar en reposo',
    mainSubtitle: 'Elige lo que verás cuando descanse la tele.',
    cardTrailersTitle: 'Tráilers de Películas y Series',
    cardTrailersDesc: 'Avances de estrenos y series actuales.',
    cardUsbTitle: 'Tus Imágenes (USB)',
    cardUsbDesc: 'Tus fotos en pantalla con reloj.',
    cardPhotosTitle: 'Google Photos',
    cardPhotosDesc: 'Tus álbumes en la nube, muy pronto.',
    selectedLabel: 'Seleccionado',
    availableLabel: 'Disponible',
    localUsbLabel: 'Local / USB',
    comingSoonBadge: 'Próximamente',
    choosePhotos: 'Elegir fotos',
    chooseFolder: 'Carpeta USB',
    clearPhotos: 'Restablecer',
    muteTrailers: 'Silenciar tráilers',
    languageBtnLabel: 'Idioma',
    languageAutoShort: 'Auto',
    languageModalTitle: 'Idioma de VoraScreen',
    languageModalSubtitle:
      'Cambia el idioma de la interfaz y de los tráilers manualmente.',
    languageAutoOptionTitle: 'Automático (dispositivo)',
    languageAutoOptionDesc: 'Usa el idioma configurado en tu tele.',
    screensaverSettings: 'Ajustes',
    previewBtn: 'Vista previa',
    settingsTitle: 'Ajustes de VoraScreen',
    settingsSubtitle: 'Elige cómo y cuándo se inicia VoraScreen.',
    tabScreensaver: 'Salvapantallas',
    tabUpdates: 'Actualizaciones',
    useAsDefaultTitle: 'Salvapantallas del sistema',
    useAsDefaultDesc: 'Se abre automáticamente cuando la tele entra en reposo.',
    autoBackupTitle: 'Mostrar sobre otras apps',
    autoBackupDesc:
      'Respaldo activo: muestra VoraScreen encima tras el tiempo de espera si la tele no lo inicia.',
    idleWaitLabel: 'Tiempo de espera:',
    doneBtn: 'Listo',
    pressKeyToExit: 'Pulsa cualquier tecla para volver',
    comingSoonOnPrefix: 'Próximamente en',
    movieLabel: 'Película',
    seriesLabel: 'Serie',
    secUnit: 's',
    minUnit: 'min',
    updatesTitle: 'Actualizaciones',
    updatesSubtitle: 'Comprueba nuevas versiones desde GitHub.',
    currentVersionLabel: 'Versión',
    repositoryLabel: 'Repositorio',
    autoCheckUpdatesLabel: 'Buscar automáticamente al iniciar',
    checkUpdatesBtn: 'Buscar actualizaciones',
    checkingUpdatesBtn: 'Buscando...',
    statusUpToDate: 'Tienes la versión más reciente.',
    statusUpdateAvailable: 'Nueva versión disponible:',
    statusNoReleases: 'Aún no hay versiones publicadas.',
    statusRepoNotFound: 'No se encontró el repositorio en GitHub.',
    statusError: 'No se pudo consultar GitHub en este momento.',
    downloadUpdateBtn: 'Ver / Descargar versión',
    updateAvailableBadge: 'Actualización disponible',
  },
  en: {
    langCode: 'en',
    bcp47: 'en-US',
    pageTitle: 'VoraScreen — Google TV Screensaver',
    trailersShort: 'Trailers',
    usbShort: 'Your Photos (USB)',
    defaultStatus: 'Default on TV',
    backupStatusPrefix: 'Over other apps',
    disabledStatus: 'Off',
    mainTitle: 'Choose what to show when idle',
    mainSubtitle: 'Pick what plays while your TV rests.',
    cardTrailersTitle: 'Movie & Series Trailers',
    cardTrailersDesc: 'Current film and series previews.',
    cardUsbTitle: 'Your Photos (USB)',
    cardUsbDesc: 'Your photos on screen with a clock.',
    cardPhotosTitle: 'Google Photos',
    cardPhotosDesc: 'Your cloud albums, coming soon.',
    selectedLabel: 'Selected',
    availableLabel: 'Available',
    localUsbLabel: 'Local / USB',
    comingSoonBadge: 'Coming soon',
    choosePhotos: 'Choose photos',
    chooseFolder: 'USB Folder',
    clearPhotos: 'Reset',
    muteTrailers: 'Mute trailers',
    languageBtnLabel: 'Language',
    languageAutoShort: 'Auto',
    languageModalTitle: 'VoraScreen Language',
    languageModalSubtitle:
      'Manually switch the interface and trailer language.',
    languageAutoOptionTitle: 'Automatic (device)',
    languageAutoOptionDesc: 'Uses the language configured on your TV.',
    screensaverSettings: 'Settings',
    previewBtn: 'Preview',
    settingsTitle: 'VoraScreen Settings',
    settingsSubtitle: 'Choose how and when VoraScreen starts.',
    tabScreensaver: 'Screensaver',
    tabUpdates: 'Updates',
    useAsDefaultTitle: 'System screensaver',
    useAsDefaultDesc: 'Opens automatically when the TV goes idle.',
    autoBackupTitle: 'Display over other apps',
    autoBackupDesc:
      'Backup mode: shows VoraScreen on top after the wait time if your TV does not launch it.',
    idleWaitLabel: 'Wait time:',
    doneBtn: 'Done',
    pressKeyToExit: 'Press any key to return',
    comingSoonOnPrefix: 'Coming soon to',
    movieLabel: 'Movie',
    seriesLabel: 'Series',
    secUnit: 's',
    minUnit: 'min',
    updatesTitle: 'Updates',
    updatesSubtitle: 'Check for new releases from GitHub.',
    currentVersionLabel: 'Version',
    repositoryLabel: 'Repository',
    autoCheckUpdatesLabel: 'Check automatically on startup',
    checkUpdatesBtn: 'Check for updates',
    checkingUpdatesBtn: 'Checking...',
    statusUpToDate: 'You are on the latest version.',
    statusUpdateAvailable: 'New version available:',
    statusNoReleases: 'No releases published yet.',
    statusRepoNotFound: 'GitHub repository not found.',
    statusError: 'Could not reach GitHub right now.',
    downloadUpdateBtn: 'View / Download release',
    updateAvailableBadge: 'Update available',
  },
  fr: {
    langCode: 'fr',
    bcp47: 'fr-FR',
    pageTitle: 'VoraScreen — Économiseur d’écran Google TV',
    trailersShort: 'Bandes-annonces',
    usbShort: 'Vos photos (USB)',
    defaultStatus: 'Par défaut sur le téléviseur',
    backupStatusPrefix: 'Par-dessus les apps',
    disabledStatus: 'Désactivé',
    mainTitle: 'Choisir quoi afficher en veille',
    mainSubtitle: 'Choisissez ce qui s’affiche quand la télé se repose.',
    cardTrailersTitle: 'Bandes-annonces Films et Séries',
    cardTrailersDesc: 'Aperçus des sorties et séries actuelles.',
    cardUsbTitle: 'Vos photos (USB)',
    cardUsbDesc: 'Vos photos à l’écran avec horloge.',
    cardPhotosTitle: 'Google Photos',
    cardPhotosDesc: 'Vos albums dans le cloud, bientôt.',
    selectedLabel: 'Sélectionné',
    availableLabel: 'Disponible',
    localUsbLabel: 'Local / USB',
    comingSoonBadge: 'Bientôt',
    choosePhotos: 'Choisir des photos',
    chooseFolder: 'Dossier USB',
    clearPhotos: 'Réinitialiser',
    muteTrailers: 'Couper le son',
    languageBtnLabel: 'Langue',
    languageAutoShort: 'Auto',
    languageModalTitle: 'Langue de VoraScreen',
    languageModalSubtitle:
      'Changez manuellement la langue de l’interface et des bandes-annonces.',
    languageAutoOptionTitle: 'Automatique (appareil)',
    languageAutoOptionDesc: 'Utilise la langue configurée sur votre télé.',
    screensaverSettings: 'Réglages',
    previewBtn: 'Aperçu',
    settingsTitle: 'Réglages VoraScreen',
    settingsSubtitle: 'Choisissez comment et quand VoraScreen démarre.',
    tabScreensaver: 'Économiseur',
    tabUpdates: 'Mises à jour',
    useAsDefaultTitle: 'Économiseur du système',
    useAsDefaultDesc: 'S’ouvre seul lorsque le téléviseur est en veille.',
    autoBackupTitle: 'Afficher par-dessus les apps',
    autoBackupDesc:
      'Mode secours : affiche VoraScreen au premier plan après le délai si le téléviseur ne le lance pas.',
    idleWaitLabel: 'Délai d’attente :',
    doneBtn: 'Terminé',
    pressKeyToExit: 'Appuyez sur une touche pour revenir',
    comingSoonOnPrefix: 'Bientôt sur',
    movieLabel: 'Film',
    seriesLabel: 'Série',
    secUnit: 's',
    minUnit: 'min',
    updatesTitle: 'Mises à jour',
    updatesSubtitle: 'Vérifiez les nouvelles versions depuis GitHub.',
    currentVersionLabel: 'Version',
    repositoryLabel: 'Dépôt',
    autoCheckUpdatesLabel: 'Vérifier automatiquement au démarrage',
    checkUpdatesBtn: 'Rechercher une mise à jour',
    checkingUpdatesBtn: 'Vérification...',
    statusUpToDate: 'Vous disposez de la dernière version.',
    statusUpdateAvailable: 'Nouvelle version disponible :',
    statusNoReleases: 'Aucune version publiée pour le moment.',
    statusRepoNotFound: 'Dépôt GitHub introuvable.',
    statusError: 'Impossible de contacter GitHub pour le moment.',
    downloadUpdateBtn: 'Voir / Télécharger la version',
    updateAvailableBadge: 'Mise à jour disponible',
  },
  pt: {
    langCode: 'pt',
    bcp47: 'pt-BR',
    pageTitle: 'VoraScreen — Protetor de tela para Google TV',
    trailersShort: 'Trailers',
    usbShort: 'Suas imagens (USB)',
    defaultStatus: 'Padrão na TV',
    backupStatusPrefix: 'Sobre outros apps',
    disabledStatus: 'Desativado',
    mainTitle: 'Escolha o que exibir em repouso',
    mainSubtitle: 'Escolha o que aparece quando a TV descansa.',
    cardTrailersTitle: 'Trailers de Filmes e Séries',
    cardTrailersDesc: 'Prévias de lançamentos e séries atuais.',
    cardUsbTitle: 'Suas imagens (USB)',
    cardUsbDesc: 'Suas fotos na tela com relógio.',
    cardPhotosTitle: 'Google Photos',
    cardPhotosDesc: 'Seus álbuns na nuvem, em breve.',
    selectedLabel: 'Selecionado',
    availableLabel: 'Disponível',
    localUsbLabel: 'Local / USB',
    comingSoonBadge: 'Em breve',
    choosePhotos: 'Escolher fotos',
    chooseFolder: 'Pasta USB',
    clearPhotos: 'Limpar',
    muteTrailers: 'Silenciar trailers',
    languageBtnLabel: 'Idioma',
    languageAutoShort: 'Auto',
    languageModalTitle: 'Idioma do VoraScreen',
    languageModalSubtitle:
      'Altere manualmente o idioma da interface e dos trailers.',
    languageAutoOptionTitle: 'Automático (dispositivo)',
    languageAutoOptionDesc: 'Usa o idioma configurado na sua TV.',
    screensaverSettings: 'Ajustes',
    previewBtn: 'Prévia',
    settingsTitle: 'Ajustes do VoraScreen',
    settingsSubtitle: 'Escolha como e quando o VoraScreen é iniciado.',
    tabScreensaver: 'Protetor de tela',
    tabUpdates: 'Atualizações',
    useAsDefaultTitle: 'Protetor do sistema',
    useAsDefaultDesc: 'Abre sozinho quando a TV entra em repouso.',
    autoBackupTitle: 'Sobrepor a outros apps',
    autoBackupDesc:
      'Modo reserva: exibe o VoraScreen por cima após o tempo de espera se a TV não iniciar.',
    idleWaitLabel: 'Tempo de espera:',
    doneBtn: 'Pronto',
    pressKeyToExit: 'Pressione qualquer tecla para voltar',
    comingSoonOnPrefix: 'Em breve no',
    movieLabel: 'Filme',
    seriesLabel: 'Série',
    secUnit: 's',
    minUnit: 'min',
    updatesTitle: 'Atualizações',
    updatesSubtitle: 'Verifique novas versões no GitHub.',
    currentVersionLabel: 'Versão',
    repositoryLabel: 'Repositório',
    autoCheckUpdatesLabel: 'Buscar automaticamente ao iniciar',
    checkUpdatesBtn: 'Buscar atualizações',
    checkingUpdatesBtn: 'Verificando...',
    statusUpToDate: 'Você já está na versão mais recente.',
    statusUpdateAvailable: 'Nova versão disponível:',
    statusNoReleases: 'Ainda não há lançamentos publicados.',
    statusRepoNotFound: 'Repositório não encontrado no GitHub.',
    statusError: 'Não foi possível consultar o GitHub no momento.',
    downloadUpdateBtn: 'Ver / Baixar versão',
    updateAvailableBadge: 'Atualização disponível',
  },
  de: {
    langCode: 'de',
    bcp47: 'de-DE',
    pageTitle: 'VoraScreen — Bildschirmschoner für Google TV',
    trailersShort: 'Trailer',
    usbShort: 'Ihre Bilder (USB)',
    defaultStatus: 'Standard auf dem TV',
    backupStatusPrefix: 'Über anderen Apps',
    disabledStatus: 'Aus',
    mainTitle: 'Anzeige im Ruhezustand wählen',
    mainSubtitle: 'Wählen Sie, was läuft, wenn der Fernseher ruht.',
    cardTrailersTitle: 'Film- und Serientrailer',
    cardTrailersDesc: 'Vorschauen aktueller Filme und Serien.',
    cardUsbTitle: 'Ihre Bilder (USB)',
    cardUsbDesc: 'Ihre Fotos auf dem Bildschirm mit Uhr.',
    cardPhotosTitle: 'Google Photos',
    cardPhotosDesc: 'Ihre Cloud-Alben folgen bald.',
    selectedLabel: 'Ausgewählt',
    availableLabel: 'Verfügbar',
    localUsbLabel: 'Lokal / USB',
    comingSoonBadge: 'Demnächst',
    choosePhotos: 'Fotos wählen',
    chooseFolder: 'USB-Ordner',
    clearPhotos: 'Zurücksetzen',
    muteTrailers: 'Trailer stummschalten',
    languageBtnLabel: 'Sprache',
    languageAutoShort: 'Auto',
    languageModalTitle: 'VoraScreen-Sprache',
    languageModalSubtitle:
      'Sprache für Oberfläche und Trailer manuell wechseln.',
    languageAutoOptionTitle: 'Automatisch (Gerät)',
    languageAutoOptionDesc: 'Verwendet die auf dem Fernseher eingestellte Sprache.',
    screensaverSettings: 'Einstellungen',
    previewBtn: 'Vorschau',
    settingsTitle: 'VoraScreen-Einstellungen',
    settingsSubtitle: 'Legen Sie fest, wie und wann VoraScreen startet.',
    tabScreensaver: 'Bildschirmschoner',
    tabUpdates: 'Updates',
    useAsDefaultTitle: 'System-Bildschirmschoner',
    useAsDefaultDesc: 'Startet automatisch im Ruhemodus des Fernsehers.',
    autoBackupTitle: 'Über anderen Apps anzeigen',
    autoBackupDesc:
      'Backup-Modus: blendet VoraScreen nach der Wartezeit ein, falls der TV es nicht startet.',
    idleWaitLabel: 'Wartezeit:',
    doneBtn: 'Fertig',
    pressKeyToExit: 'Beliebige Taste zum Beenden drücken',
    comingSoonOnPrefix: 'Demnächst auf',
    movieLabel: 'Film',
    seriesLabel: 'Serie',
    secUnit: 'Sek.',
    minUnit: 'Min.',
    updatesTitle: 'Updates',
    updatesSubtitle: 'Prüfe auf GitHub nach neuen Versionen.',
    currentVersionLabel: 'Version',
    repositoryLabel: 'Repository',
    autoCheckUpdatesLabel: 'Beim Start automatisch suchen',
    checkUpdatesBtn: 'Nach Updates suchen',
    checkingUpdatesBtn: 'Suche läuft...',
    statusUpToDate: 'Sie nutzen bereits die neueste Version.',
    statusUpdateAvailable: 'Neue Version verfügbar:',
    statusNoReleases: 'Noch keine Releases veröffentlicht.',
    statusRepoNotFound: 'GitHub-Repository wurde nicht gefunden.',
    statusError: 'GitHub ist derzeit nicht erreichbar.',
    downloadUpdateBtn: 'Version ansehen / laden',
    updateAvailableBadge: 'Update verfügbar',
  },
  it: {
    langCode: 'it',
    bcp47: 'it-IT',
    pageTitle: 'VoraScreen — Salvaschermo per Google TV',
    trailersShort: 'Trailer',
    usbShort: 'Le tue immagini (USB)',
    defaultStatus: 'Predefinito sulla TV',
    backupStatusPrefix: 'Sopra altre app',
    disabledStatus: 'Disattivato',
    mainTitle: 'Scegli cosa mostrare a riposo',
    mainSubtitle: 'Scegli cosa riprodurre quando la TV riposa.',
    cardTrailersTitle: 'Trailer di Film e Serie',
    cardTrailersDesc: 'Anteprime di film e serie attuali.',
    cardUsbTitle: 'Le tue immagini (USB)',
    cardUsbDesc: 'Le tue foto sullo schermo con orologio.',
    cardPhotosTitle: 'Google Photos',
    cardPhotosDesc: 'I tuoi album sul cloud, molto presto.',
    selectedLabel: 'Selezionato',
    availableLabel: 'Disponibile',
    localUsbLabel: 'Locale / USB',
    comingSoonBadge: 'Presto disponibile',
    choosePhotos: 'Scegli foto',
    chooseFolder: 'Cartella USB',
    clearPhotos: 'Ripristina',
    muteTrailers: 'Silenzia trailer',
    languageBtnLabel: 'Lingua',
    languageAutoShort: 'Auto',
    languageModalTitle: 'Lingua di VoraScreen',
    languageModalSubtitle:
      'Cambia manualmente la lingua di interfaccia e trailer.',
    languageAutoOptionTitle: 'Automatico (dispositivo)',
    languageAutoOptionDesc: 'Usa la lingua impostata sulla tua TV.',
    screensaverSettings: 'Impostazioni',
    previewBtn: 'Anteprima',
    settingsTitle: 'Impostazioni VoraScreen',
    settingsSubtitle: 'Scegli come e quando si avvia VoraScreen.',
    tabScreensaver: 'Salvaschermo',
    tabUpdates: 'Aggiornamenti',
    useAsDefaultTitle: 'Salvaschermo di sistema',
    useAsDefaultDesc: 'Si apre da solo quando la TV è in pausa.',
    autoBackupTitle: 'Mostra sopra altre app',
    autoBackupDesc:
      'Modalità riserva: mostra VoraScreen in primo piano dopo l’attesa se la TV non lo avvia.',
    idleWaitLabel: 'Tempo di attesa:',
    doneBtn: 'Fatto',
    pressKeyToExit: 'Premi un tasto per tornare',
    comingSoonOnPrefix: 'Presto su',
    movieLabel: 'Film',
    seriesLabel: 'Serie',
    secUnit: 's',
    minUnit: 'min',
    updatesTitle: 'Aggiornamenti',
    updatesSubtitle: 'Controlla nuove versioni su GitHub.',
    currentVersionLabel: 'Versione',
    repositoryLabel: 'Repository',
    autoCheckUpdatesLabel: 'Controlla automaticamente all’avvio',
    checkUpdatesBtn: 'Cerca aggiornamenti',
    checkingUpdatesBtn: 'Ricerca in corso...',
    statusUpToDate: 'Hai già la versione più recente.',
    statusUpdateAvailable: 'Nuova versione disponibile:',
    statusNoReleases: 'Nessuna release ancora pubblicata.',
    statusRepoNotFound: 'Repository non trovato su GitHub.',
    statusError: 'Impossibile contattare GitHub al momento.',
    downloadUpdateBtn: 'Vedi / Scarica versione',
    updateAvailableBadge: 'Aggiornamento disponibile',
  },
  ja: {
    langCode: 'ja',
    bcp47: 'ja-JP',
    pageTitle: 'VoraScreen — Google TV スクリーンセーバー',
    trailersShort: '予告編',
    usbShort: '写真 (USB)',
    defaultStatus: 'テレビの標準に設定済み',
    backupStatusPrefix: '他のアプリの上に表示',
    disabledStatus: 'オフ',
    mainTitle: '待機中に表示する内容を選択',
    mainSubtitle: 'テレビの待機中に再生する項目を選びます。',
    cardTrailersTitle: '映画・シリーズの予告編',
    cardTrailersDesc: '最新映画やドラマの予告編を再生します。',
    cardUsbTitle: 'あなたの写真 (USB)',
    cardUsbDesc: '時計付きで写真をスライド表示します。',
    cardPhotosTitle: 'Google フォト',
    cardPhotosDesc: 'クラウドアルバムは近日対応予定です。',
    selectedLabel: '選択中',
    availableLabel: '利用可能',
    localUsbLabel: 'ローカル / USB',
    comingSoonBadge: '近日公開',
    choosePhotos: '写真を選ぶ',
    chooseFolder: 'USBフォルダ',
    clearPhotos: 'リセット',
    muteTrailers: '予告編を消音',
    languageBtnLabel: '言語',
    languageAutoShort: '自動',
    languageModalTitle: 'VoraScreen の言語',
    languageModalSubtitle:
      '画面と予告編の言語を手動で切り替えます。',
    languageAutoOptionTitle: '自動（デバイス設定）',
    languageAutoOptionDesc: 'テレビに設定された言語を使用します。',
    screensaverSettings: '設定',
    previewBtn: 'プレビュー',
    settingsTitle: 'VoraScreen 設定',
    settingsSubtitle: 'VoraScreen の起動方法とタイミングを設定します。',
    tabScreensaver: 'スクリーンセーバー',
    tabUpdates: 'アップデート',
    useAsDefaultTitle: 'システム標準のスクリーンセーバー',
    useAsDefaultDesc: 'テレビの待機時に自動で起動します。',
    autoBackupTitle: '他のアプリの上に重ねて表示',
    autoBackupDesc:
      'バックアップ：テレビが起動しない場合、待機時間後に前面へ表示します。',
    idleWaitLabel: '待機時間:',
    doneBtn: '完了',
    pressKeyToExit: 'キーを押すと戻ります',
    comingSoonOnPrefix: '近日配信：',
    movieLabel: '映画',
    seriesLabel: 'シリーズ',
    secUnit: '秒',
    minUnit: '分',
    updatesTitle: 'アップデート',
    updatesSubtitle: 'GitHub で新しいバージョンを確認します。',
    currentVersionLabel: 'バージョン',
    repositoryLabel: 'リポジトリ',
    autoCheckUpdatesLabel: '起動時に自動で更新を確認',
    checkUpdatesBtn: 'アップデートを確認',
    checkingUpdatesBtn: '確認中...',
    statusUpToDate: '最新バージョンを使用しています。',
    statusUpdateAvailable: '新しいバージョンがあります:',
    statusNoReleases: '公開されているリリースはまだありません。',
    statusRepoNotFound: 'GitHub リポジトリが見つかりません。',
    statusError: '現在 GitHub に接続できません。',
    downloadUpdateBtn: 'リリースを表示 / ダウンロード',
    updateAvailableBadge: '更新あり',
  },
};

export function detectDeviceLang(): {
  langCode: SupportedLang;
  rawLocale: string;
} {
  if (typeof navigator === 'undefined') {
    return { langCode: 'es', rawLocale: 'es-ES' };
  }
  const raw = (navigator.languages?.[0] || navigator.language || 'es').trim();
  const base = raw.split('-')[0].toLowerCase();
  if (base in TRANSLATIONS) {
    return { langCode: base as SupportedLang, rawLocale: raw };
  }
  return { langCode: 'en', rawLocale: raw || 'en-US' };
}

export function getUiStrings(langCode: SupportedLang): UiStrings {
  return TRANSLATIONS[langCode] ?? TRANSLATIONS.es;
}

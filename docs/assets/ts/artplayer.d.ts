export type Utils = {
    userAgent: string;
    isMobile: boolean;
    isSafari: boolean;
    isWechat: boolean;
    isIE: boolean;
    isAndroid: boolean;
    isIOS: boolean;
    isIOS13: boolean;
    query(selector: string, parent?: HTMLElement): HTMLElement;
    queryAll(selector: string, parent?: HTMLElement): HTMLElement[];
    addClass(target: HTMLElement, className: string): void;
    removeClass(target: HTMLElement, className: string): void;
    hasClass(target: HTMLElement, className: string): boolean;
    append(target: HTMLElement, className: HTMLElement): HTMLElement;
    remove(target: HTMLElement): void;
    setStyle<T extends keyof CSSStyleDeclaration>(
        element: HTMLElement,
        key: T,
        value: CSSStyleDeclaration[T],
    ): HTMLElement;
    setStyles(element: HTMLElement, styles: Partial<CSSStyleDeclaration>): HTMLElement;
    getStyle<T, K extends keyof CSSStyleDeclaration>(
        element: HTMLElement,
        key: K,
        numberType?: T,
    ): T extends true ? number : string;
    sublings(target: HTMLElement): HTMLElement[];
    inverseClass(target: HTMLElement, className: string): void;
    tooltip(target: HTMLElement, msg: string, pos?: string): void;
    isInViewport(target: HTMLElement, offset?: number): boolean;
    includeFromEvent(event: Event, target: HTMLElement): boolean;
    replaceElement(newChild: HTMLElement, oldChild: HTMLElement): HTMLElement;
    createElement(tag: keyof HTMLElementTagNameMap): HTMLElement;
    errorHandle<T extends boolean>(condition: T, msg: string): T extends true ? T : never;
    srtToVtt(srtText: string): string;
    vttToBlob(vttText: string): string;
    assToVtt(assText: string): string;
    getExt(url: string): string;
    download(url: string, name: string): void;
    def(obj: object, name: string, value: any): void;
    has(obj: object, name: string): boolean;
    get(obj: object, name: string): PropertyDescriptor;
    mergeDeep<T>(...args: T[]): T;
    sleep(ms: number): Promise<null>;
    debounce(func: (...arg: any[]) => any, wait: number, context?: object): (...arg: any[]) => any;
    throttle(func: (...arg: any[]) => any, wait: number): (...arg: any[]) => any;
    clamp(num: number, a: number, b: number): number;
    secondToTime(second: number): string;
    escape(str: string): string;
    capitalize(str: string): string;
    getIcon(key: string, html: string | HTMLElement): HTMLElement;
    supportsFlex(): boolean;
    setStyleText(element: HTMLElement, text: string): void;
    getRect(el: HTMLElement): { top: number; left: number; width: number; height: number };
    loadImg(url: string, scale?: Number): Promise<HTMLImageElement>;
};

export type Template = {
    readonly $container: HTMLDivElement;
    readonly $original: HTMLDivElement;
    readonly $player: HTMLDivElement;
    readonly $video: HTMLVideoElement;
    readonly $track: HTMLTrackElement;
    readonly $poster: HTMLDivElement;
    readonly $subtitle: HTMLDivElement;
    readonly $danmuku: HTMLDivElement;
    readonly $topbar: HTMLDivElement;
    readonly $topbarLeft: HTMLDivElement;
    readonly $topbarTitle: HTMLDivElement;
    readonly $topbarRight: HTMLDivElement;
    readonly $bottom: HTMLDivElement;
    readonly $progress: HTMLDivElement;
    readonly $controls: HTMLDivElement;
    readonly $controlsLeft: HTMLDivElement;
    readonly $controlsRight: HTMLDivElement;
    readonly $layer: HTMLDivElement;
    readonly $loading: HTMLDivElement;
    readonly $notice: HTMLDivElement;
    readonly $noticeInner: HTMLDivElement;
    readonly $mask: HTMLDivElement;
    readonly $state: HTMLDivElement;
    readonly $setting: HTMLDivElement;
    readonly $playlist: HTMLDivElement;
    readonly $info: HTMLDivElement;
    readonly $infoPanel: HTMLDivElement;
    readonly $infoMedia: HTMLDivElement;
    readonly $infoClose: HTMLDivElement;
    readonly $contextmenu: HTMLDivElement;
    readonly $mini: HTMLDivElement;
};

export type SubtitleSource = {
    name: string;
    select?: boolean;
    load?: (art: any) => Promise<Subtitle[]> | Subtitle[];
    browse?: {
        roots: (art: any) => Promise<any[]> | any[];
        children: (item: any, art: any) => Promise<any[]> | any[];
        select: (items: any[], art: any) => Promise<Subtitle[]> | Subtitle[];
    };
};

export type Subtitle = {
    /**
     * The subtitle url
     */
    url?: string;

    /**
     * The subtitle name
     */
    name?: string;

    /** Initially active subtitle tracks. */
    activeTracks?: Array<string | Subtitle>;

    /** Preferred subtitle language. */
    defaultLang?: string;

    /** Runtime subtitle display configuration. */
    config?: Record<string, any>;

    /** External subtitle providers shown in the subtitle panel. */
    sources?: SubtitleSource[];

    /**
     * The subtitle type
     */
    type?: 'vtt' | 'srt' | 'ass' | (string & Record<never, never>);

    /**
     * The subtitle style object
     */
    style?: Partial<CSSStyleDeclaration>;

    /**
     * The subtitle encoding, default utf-8
     */
    encoding?: string;

    /**
     * Whether use escape, default true
     */
    escape?: boolean;

    /**
     * Change the vtt text
     */
    onVttLoad?(vtt: string): string;

    /**
     * Load subtitle resource dynamically.
     */
    load?(
        option: Subtitle,
        art: any,
    ):
        | Promise<string | Blob | File | ArrayBuffer | { url?: string; type?: string } | string>
        | string
        | Blob
        | File
        | ArrayBuffer
        | { url?: string; type?: string };
};



type Props<T> = {
    html: string;
    icon: string;
    tooltip: string;
    $item: HTMLDivElement;
    $icon: HTMLDivElement;
    $html: HTMLDivElement;
    $tooltip: HTMLDivElement;
    $switch: HTMLDivElement;
    $range: HTMLInputElement;
    $parent: Setting;
    $parents: Setting[];
    $option: Setting[];
    $events: Function[];
    $formatted: boolean;
} & Omit<T, 'html' | 'icon' | 'tooltip'>;

export type SettingOption = Props<Setting>;

export type Setting = {
    /**
     * Html string or html element of setting name
     */
    html: string | HTMLElement;

    /**
     * Html string or html element of setting icon
     */
    icon?: string | HTMLElement;

    /**
     * The width of setting
     */
    width?: number;

    /**
     * The tooltip of setting
     */
    tooltip?: string | HTMLElement;

    /**
     * Whether the default is selected
     */
    default?: boolean;

    /**
     * Custom selector list
     */
    selector?: Setting[];

    /**
     * Wnen the setting was mounted
     */
    mounted?(this: Artplayer, panel: HTMLDivElement, item: Setting): void;

    /**
     * When selector item click
     */
    onSelect?(this: Artplayer, item: SettingOption, element: HTMLDivElement, event: Event): void;

    /**
     * Custom switch item
     */
    switch?: boolean;

    /**
     * When switch item click
     */
    onSwitch?(this: Artplayer, item: SettingOption, element: HTMLDivElement, event: Event): void;

    /**
     * Custom range item
     */
    range?: [value?: number, min?: number, max?: number, step?: number];

    /**
     * When range item change
     */
    onRange?(this: Artplayer, item: SettingOption, element: HTMLDivElement, event: Event): void;

    /**
     * When range item change in real time
     */
    onChange?(this: Artplayer, item: SettingOption, element: HTMLDivElement, event: Event): void;

    [key: string]: any;
};

export type quality = {
    /**
     * Whether the default is selected
     */
    default?: boolean;

    /**
     * Html string of quality
     */
    html: string | HTMLElement;

    /**
     * Video quality url
     */
    url: string;
};




import {
    ArtplayerMedia,
    ArtplayerMediaAudioTrack,
    ArtplayerDanmakuSource,
    ArtplayerMediaDanmakuItem,
    ArtplayerMediaSubtitleTrack,
    ArtplayerPlaylist,
    ArtplayerPlaylistNode,
} from './media';

export type AspectRatio = 'default' | '4:3' | '16:9' | (`${number}:${number}` & Record<never, never>);
export type PlaybackRate = 0.5 | 0.75 | 1.0 | 1.25 | 1.5 | 1.75 | 2.0 | (number & Record<never, never>);
export type Flip = 'normal' | 'horizontal' | 'vertical' | (string & Record<never, never>);
export type State = 'standard' | 'mini' | 'pip' | 'fullscreen' | 'fullscreenWeb';
export type ActionType = 'timestamp' | 'loopSegment' | 'screenshot' | 'mediaNotes' | (string & Record<never, never>);
export type LoopSegment = { start: number; end: number };
export type ActionDetail = {
    type: ActionType;
    currentTime: number;
    displayTime?: number;
    displayTimeText?: string;
    timestampOffset?: number;
    duration: number;
    media: ArtplayerMedia | null;
    loopSegment: LoopSegment | null;
    [key: string]: any;
};

export declare class Player {
    get aspectRatio(): AspectRatio;
    set aspectRatio(ratio: AspectRatio);
    get state(): State;
    set state(state: State);
    get type(): CustomType;
    set type(name: CustomType);
    get playbackRate(): PlaybackRate;
    set playbackRate(rate: PlaybackRate);
    get currentTime(): number;
    set currentTime(time: number);
    get duration(): number;
    get played(): number;
    get playing(): boolean;
    get flip(): Flip;
    set flip(state: Flip);
    get fullscreen(): boolean;
    set fullscreen(state: boolean);
    set fullscreenToggle(state: boolean);
    get fullscreenWeb(): boolean;
    set fullscreenWeb(state: boolean);
    set fullscreenWebToggle(state: boolean);
    get loaded(): number;
    get loadedTime(): number;
    get mini(): boolean;
    set mini(state: boolean);
    get pip(): boolean;
    set pip(state: boolean);
    get poster(): string;
    set poster(url: string);
    get rect(): DOMRect;
    get bottom(): number;
    get height(): number;
    get left(): number;
    get right(): number;
    get top(): number;
    get width(): number;
    get x(): number;
    get y(): number;
    set seek(time: number);
    set forward(time: number);
    set backward(time: number);
    get url(): string;
    set url(url: string);
    get volume(): number;
    set volume(percentage: number);
    get muted(): boolean;
    set muted(state: boolean);
    get title(): string;
    set title(title: string);
    get theme(): string;
    set theme(theme: string);
    get subtitleOffset(): number;
    set subtitleOffset(time: number);
    get timestampOffset(): number;
    set timestampOffset(time: number);
    set switch(url: string);
    get quality(): quality[];
    set quality(quality: quality[]);
    readonly qualities: quality[];
    get thumbnails(): Thumbnails;
    set thumbnails(thumbnails: Thumbnails | string);
    readonly currentMedia: ArtplayerMedia | null;
    readonly isEmbed: boolean;
    readonly embed: {
        readonly mode: '' | 'webview' | 'iframe';
        readonly url: string;
        readonly currentTime: number;
        readonly duration: number;
        readonly playing: boolean;
        load(url: string, mode?: 'webview' | 'iframe'): void;
        clear(): void;
        rememberTime(): void;
    };
    createSourceBrowser(option: Record<string, any>): Record<string, any>;
    readonly audioTracks: ArtplayerMediaAudioTrack[];
    readonly loopSegment: LoopSegment | null;
    readonly playlist: ArtplayerPlaylist & { items: ArtplayerMedia[] };
    readonly playlistIndex: number;
    readonly currentPlaylistItem: ArtplayerMedia | null;
    get playMode(): '' | 'list' | 'single' | 'shuffle' | 'stop';
    set playMode(value: '' | 'list' | 'single' | 'shuffle' | 'stop');
    get pinControls(): boolean;
    set pinControls(value: boolean);
    get playlistShow(): boolean;
    set playlistShow(value: boolean);
    getCurrentMedia(): ArtplayerMedia | null;
    playMedia(media: ArtplayerMedia | string): Promise<ArtplayerMedia>;
    updateQuality(quality?: quality[]): quality[];
    getSubtitleConfig(): Record<string, any>;
    setSubtitleConfig(config?: Record<string, any>): Record<string, any>;
    getSubtitles(): ArtplayerMediaSubtitleTrack[];
    getActiveSubtitles(): ArtplayerMediaSubtitleTrack[];
    getSubtitleCues(): Array<{ time: number; endTime?: number; text: string }>;
    getSubtitleSources(): import('./subtitle').SubtitleSource[];
    setSubtitleSources(sources?: import('./subtitle').SubtitleSource[]): import('./subtitle').SubtitleSource[];
    openSubtitleSource(source?: string | import('./subtitle').SubtitleSource): Promise<void> | void;
    addSubtitles(tracks?: ArtplayerMediaSubtitleTrack[], select?: boolean): ArtplayerMediaSubtitleTrack[] | Promise<ArtplayerMediaSubtitleTrack[] | null>;
    addSubtitleFiles(files?: File[]): ArtplayerMediaSubtitleTrack[] | Promise<ArtplayerMediaSubtitleTrack[] | null>;
    setSubtitles(tracks?: ArtplayerMediaSubtitleTrack[]): Promise<ArtplayerMediaSubtitleTrack[] | null>;
    selectSubtitleTracks(tracks?: ArtplayerMediaSubtitleTrack[]): Promise<ArtplayerMediaSubtitleTrack[] | null>;
    selectSubtitle(
        track?: ArtplayerMediaSubtitleTrack | null,
        tracks?: ArtplayerMediaSubtitleTrack[],
    ): Promise<ArtplayerMediaSubtitleTrack[] | null>;
    getDanmaku(): ArtplayerMediaDanmakuItem[];
    getDanmakuTracks(): import('./media').ArtplayerMediaDanmakuTrack[];
    getActiveDanmakuTracks(): import('./media').ArtplayerMediaDanmakuTrack[];
    getDanmakuSources(): ArtplayerDanmakuSource[];
    setDanmakuSources(sources?: ArtplayerDanmakuSource[]): ArtplayerDanmakuSource[];
    openDanmakuSource(source?: string | ArtplayerDanmakuSource): Promise<void> | void;
    addDanmakuTracks(tracks?: import('./media').ArtplayerMediaDanmakuTrack[], select?: boolean): Promise<ArtplayerMediaDanmakuItem[]> | import('./media').ArtplayerMediaDanmakuTrack[];
    addDanmakuFiles(files?: File[]): Promise<ArtplayerMediaDanmakuItem[]> | import('./media').ArtplayerMediaDanmakuTrack[];
    setDanmakuTracks(tracks?: import('./media').ArtplayerMediaDanmakuTrack[]): Promise<ArtplayerMediaDanmakuItem[]>;
    selectDanmakuTracks(tracks?: import('./media').ArtplayerMediaDanmakuTrack[]): Promise<ArtplayerMediaDanmakuItem[]>;
    setDanmaku(danmaku?: ArtplayerMediaDanmakuItem[]): Promise<ArtplayerMediaDanmakuItem[]>;
    addDanmaku(danmaku?: ArtplayerMediaDanmakuItem[]): Promise<ArtplayerMediaDanmakuItem[]>;
    emitDanmaku(danmaku: ArtplayerMediaDanmakuItem): Promise<ArtplayerMediaDanmakuItem[]>;
    clearDanmaku(): ArtplayerMediaDanmakuItem[];
    getDanmakuConfig(): Record<string, any>;
    setDanmakuConfig(config?: Record<string, any>): Record<string, any>;
    setAudioTracks(tracks?: ArtplayerMediaAudioTrack[]): ArtplayerMediaAudioTrack[];
    emitAction(type: ActionType, detail?: Record<string, any>): ActionDetail;
    captureTimestamp(detail?: Record<string, any>): ActionDetail;
    captureLoopSegment(): ActionDetail | { start: number; end: null };
    setLoopSegment(start: number, end: number, seek?: boolean): boolean;
    clearLoopSegment(): null;
    setPlaylist(playlist?: ArtplayerPlaylist, currentUrl?: string): ArtplayerPlaylist & { items: ArtplayerMedia[] };
    renderPlaylist(page?: 'playlist' | 'favorites' | 'history'): void;
    playlistToggle(): boolean;
    playlistPlay(id?: string): Promise<ArtplayerMedia | null>;
    playlistNext(): Promise<ArtplayerMedia | null>;
    playlistPrev(): Promise<ArtplayerMedia | null>;
    playlistShuffle(): Promise<ArtplayerMedia | null>;
    playlistGetItem(id: string): ArtplayerMedia | null;
    playlistGetNode(id: string): ArtplayerPlaylistNode | null;
    playlistExpandNode(id: string, expanded?: boolean): Promise<ArtplayerPlaylistNode | null>;
    playlistToggleNode(id: string): Promise<ArtplayerPlaylistNode | null>;
    togglePlaylistFavorite(id: string): Promise<boolean>;
    clearPlaylistHistory(): Promise<ArtplayerMedia[]>;
    clearPlaylistFavorites(): Promise<ArtplayerMedia[]>;
    pause(): void;
    play(): Promise<void>;
    toggle(): void;
    attr(key: string, value?: any): unknown;
    cssVar<T extends keyof CssVar>(key: T, value?: CssVar[T]): CssVar[T];
    switchUrl(url: string): Promise<void>;
    switchQuality(url: string): Promise<void>;
    getDataURL(): Promise<string>;
    getBlobUrl(): Promise<string>;
    getScreenshotBlob(format?: 'png' | 'jpeg' | 'webp' | string, quality?: number): Promise<Blob | null>;
    screenshot(format?: 'png' | 'jpeg' | 'webp' | string, quality?: number): Promise<Blob>;
    airplay(): void;
    autoSize(): void;
    autoHeight(): void;
}










export type CustomType = 'flv' | 'm3u8' | 'hls' | 'ts' | 'mpd' | 'dash' | 'torrent' | (string & Record<never, never>);
export type ActionType = 'timestamp' | 'loopSegment' | 'mediaNotes';
export type PlaylistControl = 'playlistPrev' | 'playlistNext' | 'playlist';
export type PlaylistOption = {
    controls?: PlaylistControl[];
};

export type Thumbnails = {
    /**
     * The thumbnail image url
     */
    url: string;

    /**
     * The thumbnail item number
     */
    number?: number;

    /**
     * The thumbnail column size
     */
    column?: number;

    /**
     * The thumbnail width
     */
    width?: number;

    /**
     * The thumbnail height
     */
    height?: number;

    /**
     * The thumbnail scale
     */
    scale?: number;

    /**
     * The thumbnail time map
     */
    map?: number[];
};

export type Option = {
    /**
     * The player id
     */
    id?: string;

    /**
     * The container mounted by the player
     */
    container: string | HTMLDivElement;

    /**
     * Video url
     */
    url: string;

    /**
     * Video poster image url
     */
    poster?: string;

    /**
     * Video url type
     */
    type?: CustomType;

    /**
     * Player color theme
     */
    theme?: string;

    /**
     * Player language
     */
    lang?: keyof I18n;

    /**
     * Player default volume
     */
    volume?: number;

    /**
     * Whether live broadcast mode
     */
    isLive?: boolean;

    /**
     * Maximum volume multiplier
     */
    volumeMax?: number;

    /**
     * Whether video muted
     */
    muted?: boolean;

    /**
     * Whether video auto play
     */
    autoplay?: boolean;

    /**
     * Whether player auto resize
     */
    autoSize?: boolean;

    /**
     * Whether player auto run mini mode
     */
    autoMini?: boolean;

    /**
     * Whether video auto loop
     */
    loop?: boolean;

    /**
     * Loop segment repeat count (0 = infinite)
     */
    loopCount?: number;

    /**
     * Pause playback after loop segment finishes
     */
    pauseAfterLoop?: boolean;

    /**
     * Auto skip opening seconds (0 = disabled)
     */
    skipOpening?: number;

    /**
     * Auto skip ending seconds (0 = disabled)
     */
    skipEnding?: number;

    /**
     * Native playlist play mode
     */
    playMode?: '' | 'list' | 'single' | 'shuffle' | 'stop';

    /**
     * Keep controls visible when not in fullscreen
     */
    pinControls?: boolean;

    /**
     * Whether show video flip button
     */
    flip?: boolean;

    /**
     * Whether show video playback rate button
     */
    playbackRate?: boolean;

    /**
     * Custom playback rate list
     */
    playbackRates?: number[];

    /**
     * Default playback rate
     */
    defaultPlaybackRate?: number;

    /**
     * Whether show video aspect ratio button
     */
    aspectRatio?: boolean;

    /**
     * Whether show video screenshot button
     */
    screenshot?: boolean;

    /**
     * Whether show native action buttons
     */
    actions?: boolean | ActionType[];

    /**
     * Whether show native playlist panel
     */
    playlist?: boolean | PlaylistOption;

    /**
     * Whether show video setting button
     */
    setting?: boolean;

    /**
     * Whether to enable player hotkey
     */
    hotkey?: boolean;

    /**
     * Whether show mini player button
     */
    mini?: boolean;

    /**
     * Whether show video pip button
     */
    pip?: boolean;

    /**
     * Do you want to run only one player at a time
     */
    mutex?: boolean;

    /**
     * Whether use backdrop in UI
     */
    backdrop?: boolean;

    /**
     * Whether show video window fullscreen button
     */
    fullscreen?: boolean;

    /**
     * Whether show video web fullscreen button
     */
    fullscreenWeb?: boolean;

    /**
     * Whether to enable player timestamp offset
     */
    timestampOffset?: boolean;

    /**
     * Whether to enable player mini progress bar
     */
    miniProgressBar?: boolean;

    /**
     * Whether use SSR function
     */
    useSSR?: boolean;

    /**
     * Whether use playsInline in mobile
     */
    playsInline?: boolean;

    /**
     * Whether use lock in mobile
     */
    lock?: boolean;

    /**
     * Whether use fast forward in mobile
     */
    fastForward?: boolean;

    /**
     * Whether use auto playback
     */
    autoPlayback?: boolean;

    /**
     * Whether use auto orientation in mobile
     */
    autoOrientation?: boolean;

    /**
     * Whether use airplay
     */
    airplay?: boolean;

    /**
     * Custom video proxy
     */
    proxy?: (this: Artplayer, art: Artplayer) => HTMLCanvasElement | HTMLVideoElement;

    /**
     * Custom plugin list
     */
    plugins?: ((this: Artplayer, art: Artplayer) => unknown)[];

    /**
     * Custom layer list
     */
    layers?: ComponentOption[];

    /**
     * Custom contextmenu list
     */
    contextmenu?: ComponentOption[];

    /**
     * Custom control list
     */
    controls?: ComponentOption[];

    /**
     * Custom setting list
     */
    settings?: Setting[];

    /**
     * Custom video quality list
     */
    quality?: quality[];

    /**
     * Custom highlight list
     */
    highlight?: {
        /**
         * The highlight time
         */
        time: number;

        /**
         * The highlight text
         */
        text: string;
    }[];

    /**
     * Custom thumbnail
     */
    thumbnails?: Thumbnails;

    /**
     * Custom subtitle option
     */
    subtitle?: Subtitle;

    /**
     * Other video attribute
     */
    moreVideoAttr?: Partial<{
        [key in keyof HTMLVideoElement as HTMLVideoElement[key] extends Function ? never : key]: HTMLVideoElement[key];
    }>;

    /**
     * Custom i18n
     */
    i18n?: I18n;

    /**
     * Custom default icons
     */
    icons?: {
        [key in keyof Icons]?: HTMLElement | string;
    };

    /**
     * Custom css variables
     */
    cssVar?: Partial<CssVar>;

    /**
     * Custom video type function
     */
    customType?: Partial<
        Record<CustomType, (this: Artplayer, video: HTMLVideoElement, url: string, art: Artplayer) => any>
    >;
};

export default Option;





export type ArtplayerMediaSource = {
    id?: string;
    url: string | File | Blob | Record<string, any>;
    type?: CustomType | 'auto' | 'video' | 'audio' | string;
    label?: string;
    default?: boolean;
    isLive?: boolean;
    codecs?: string;
    mimeType?: string;
    headers?: Record<string, string>;
    meta?: Record<string, any>;
    [key: string]: any;
};

export type ArtplayerMediaSubtitleTrack = Subtitle & {
    id?: string;
    lang?: string;
    title?: string;
    default?: boolean;
    sourceUrl?: string;
    [key: string]: any;
};

export type ArtplayerMediaDanmakuItem = {
    time?: number;
    text: string;
    mode?: number;
    color?: string;
    fontSize?: number;
    [key: string]: any;
};

export type ArtplayerMediaDanmakuTrack = {
    id?: string;
    name?: string;
    url?: string;
    file?: File;
    data?: string;
    type?: string;
    source?: string;
    items?: ArtplayerMediaDanmakuItem[];
    default?: boolean;
    [key: string]: any;
};

export type ArtplayerDanmakuSource = {
    name: string;
    select?: boolean;
    load?: (art: any) => Promise<ArtplayerMediaDanmakuTrack[]> | ArtplayerMediaDanmakuTrack[];
    browse?: {
        roots: (art: any) => Promise<any[]> | any[];
        children: (item: any, art: any) => Promise<any[]> | any[];
        select: (items: any[], art: any) => Promise<ArtplayerMediaDanmakuTrack[]> | ArtplayerMediaDanmakuTrack[];
    };
};

export type ArtplayerMediaChapter = {
    time: number;
    text?: string;
    title?: string;
    [key: string]: any;
};

export type ArtplayerMediaAudioTrack = {
    url: string;
    language?: string;
    label?: string;
    default?: boolean;
    isAI?: boolean;
    [key: string]: any;
};

export type ArtplayerPlaylistNode = {
    id?: string;
    name?: string;
    title?: string;
    type?: 'folder' | 'media' | 'group' | string;
    item?: ArtplayerMedia;
    children?: ArtplayerPlaylistNode[];
    expanded?: boolean;
    loadChildren?: (node: ArtplayerPlaylistNode, playlist: ArtplayerPlaylist, art: any) => Promise<ArtplayerPlaylistNode[]>;
    [key: string]: any;
};

export type ArtplayerPlaylist = {
    id?: string;
    title?: string;
    name?: string;
    items?: ArtplayerMedia[];
    groups?: Array<{
        id?: string;
        name?: string;
        expanded?: boolean;
        items: ArtplayerMedia[];
        [key: string]: any;
    }>;
    roots?: ArtplayerPlaylistNode[];
    tree?: {
        roots?: ArtplayerPlaylistNode[];
        [key: string]: any;
    };
    favorites?: ArtplayerMedia[];
    history?: ArtplayerMedia[];
    onPlayItem?: (item: ArtplayerMedia, index: number, playlist: ArtplayerPlaylist) => unknown;
    onToggleFavorite?: (item: ArtplayerMedia, favorite: boolean, playlist: ArtplayerPlaylist) => unknown;
    onSaveProgress?: (item: ArtplayerMedia, currentTime: number, duration: number, playlist: ArtplayerPlaylist) => unknown;
    onClearHistory?: (playlist: ArtplayerPlaylist) => unknown;
    [key: string]: any;
};

export type ArtplayerMedia = {
    id?: string;
    title?: string;
    name?: string;
    url: string | File | Blob | Record<string, any>;
    type?: CustomType | 'auto' | 'video' | 'audio' | string;
    poster?: string;
    thumbnail?: string;
    cover?: string;
    isLive?: boolean;
    startTime?: number;
    endTime?: number;
    currentTime?: number;
    sources?: ArtplayerMediaSource[];
    qualities?: quality[];
    quality?: quality[];
    qualityLoader?: () => Promise<quality[]>;
    subtitles?: ArtplayerMediaSubtitleTrack[];
    danmaku?: ArtplayerMediaDanmakuItem[];
    danmakuTracks?: ArtplayerMediaDanmakuTrack[];
    chapters?: ArtplayerMediaChapter[] | string | null;
    thumbnails?: Thumbnails | string;
    annotations?: object | string;
    watermarks?: object | string;
    audioTracks?: ArtplayerMediaAudioTrack[];
    playlist?: ArtplayerPlaylist;
    meta?: Record<string, any>;
    [key: string]: any;
};

export type Icons = {
    readonly loading: HTMLDivElement;
    readonly state: HTMLDivElement;
    readonly play: HTMLDivElement;
    readonly pause: HTMLDivElement;
    readonly check: HTMLDivElement;
    readonly volume: HTMLDivElement;
    readonly volumeClose: HTMLDivElement;
    readonly screenshot: HTMLDivElement;
    readonly setting: HTMLDivElement;
    readonly mini: HTMLDivElement;
    readonly pip: HTMLDivElement;
    readonly arrowLeft: HTMLDivElement;
    readonly arrowRight: HTMLDivElement;
    readonly playbackRate: HTMLDivElement;
    readonly aspectRatio: HTMLDivElement;
    readonly config: HTMLDivElement;
    readonly lock: HTMLDivElement;
    readonly flip: HTMLDivElement;
    readonly unlock: HTMLDivElement;
    readonly fullscreenOff: HTMLDivElement;
    readonly fullscreenOn: HTMLDivElement;
    readonly fullscreenWebOff: HTMLDivElement;
    readonly fullscreenWebOn: HTMLDivElement;
    readonly switchOn: HTMLDivElement;
    readonly switchOff: HTMLDivElement;
    readonly error: HTMLDivElement;
    readonly close: HTMLDivElement;
    readonly airplay: HTMLDivElement;
    readonly subtitle: HTMLDivElement;
    readonly [key: string]: HTMLDivElement;
};

type I18nKeys =
    | 'en'
    | 'zh-cn'
    | 'zh-tw'
    | 'pl'
    | 'cs'
    | 'es'
    | 'fa'
    | 'fr'
    | 'id'
    | 'ru'
    | 'tr'
    | 'ar'
    | (string & Record<never, never>);

type I18nValue = {
    'Video Info': string;
    Close: string;
    'Video Load Failed': string;
    Volume: string;
    Play: string;
    Pause: string;
    Rate: string;
    Mute: string;
    'Video Flip': string;
    Horizontal: string;
    Vertical: string;
    Reconnect: string;
    'Show Setting': string;
    'Hide Setting': string;
    Screenshot: string;
    'Play Speed': string;
    'Aspect Ratio': string;
    Default: string;
    Normal: string;
    Open: string;
    'Switch Video': string;
    'Switch Subtitle': string;
    Fullscreen: string;
    'Exit Fullscreen': string;
    'Web Fullscreen': string;
    'Exit Web Fullscreen': string;
    'Mini Player': string;
    'Exit Mini Player': string;
    'PIP Mode': string;
    'Exit PIP Mode': string;
    'PIP Not Supported': string;
    'Fullscreen Not Supported': string;
    'Subtitle Offset': string;
    'Last Seen': string;
    'Jump Play': string;
    AirPlay: string;
    'AirPlay Not Available': string;
    Playlist: string;
    Previous: string;
    Next: string;
    Favorites: string;
    History: string;
    Clear: string;
    Empty: string;
    Timestamp: string;
    'Loop Segment': string;
    'Media Notes': string;
    'Screenshot copied': string;
};

export type I18n = Record<I18nKeys, Partial<I18nValue>>;




export type Bar = 'loaded' | 'played' | 'hover';

export type Events = {
    'video:canplay': [event: Event];
    'video:canplaythrough': [event: Event];
    'video:complete': [event: Event];
    'video:durationchange': [event: Event];
    'video:emptied': [event: Event];
    'video:ended': [event: Event];
    'video:error': [event: Error];
    'video:loadeddata': [event: Event];
    'video:loadedmetadata': [event: Event];
    'video:pause': [event: Event];
    'video:play': [event: Event];
    'video:playing': [event: Event];
    'video:progress': [event: Event];
    'video:ratechange': [event: Event];
    'video:seeked': [event: Event];
    'video:seeking': [event: Event];
    'video:stalled': [event: Event];
    'video:suspend': [event: Event];
    'video:timeupdate': [event: Event];
    'video:volumechange': [event: Event];
    'video:waiting': [event: Event];
    'document:mousemove': [event: Event];
    'document:mouseup': [event: Event];
    info: [state: boolean];
    layer: [state: boolean];
    loading: [state: boolean];
    mask: [state: boolean];
    subtitle: [state: boolean];
    'subtitle:config': [config: Record<string, any>];
    'subtitle:change': [track: import('./media').ArtplayerMediaSubtitleTrack | null, tracks: import('./media').ArtplayerMediaSubtitleTrack[]];
    'danmaku:change': [danmaku: import('./media').ArtplayerMediaDanmakuItem[], tracks: import('./media').ArtplayerMediaDanmakuTrack[]];
    'danmaku:add': [danmaku: import('./media').ArtplayerMediaDanmakuItem[]];
    'danmaku:config': [config: Record<string, any>];
    'danmaku:sources': [sources: import('./media').ArtplayerDanmakuSource[]];
    contextmenu: [state: boolean];
    control: [state: boolean];
    setting: [state: boolean];
    hotkey: [event: Event];
    destroy: [];
    subtitleOffset: [offset: number];
    timestampOffset: [offset: number];
    subtitleBeforeUpdate: [cue: VTTCue];
    subtitleAfterUpdate: [cue: VTTCue];
    subtitleLoad: [cues: VTTCue[], option: Subtitle];
    focus: [event: Event];
    blur: [event: Event];
    dblclick: [event: Event];
    click: [event: Event];
    hover: [state: boolean, event: Event];
    mousemove: [event: Event];
    resize: [];
    view: [state: boolean];
    lock: [state: boolean];
    aspectRatio: [aspectRatio: AspectRatio];
    autoHeight: [height: number];
    autoSize: [];
    ready: [];
    error: [error: Error, reconnectTime: number];
    flip: [flip: Flip];
    fullscreen: [state: boolean];
    fullscreenError: [event: Event];
    fullscreenWeb: [state: boolean];
    mini: [state: boolean];
    pause: [];
    pip: [state: boolean];
    play: [];
    screenshot: [dataUri: string];
    seek: [currentTime: number];
    restart: [url: string];
    muted: [state: boolean];
    setBar: [type: Bar, percentage: number, event?: Event];
    keydown: [event: KeyboardEvent];
};

export type CssVar = {
    '--art-theme': string;
    '--art-font-color': string;
    '--art-background-color': string;
    '--art-text-shadow-color': string;
    '--art-transition-duration': string;
    '--art-padding': string;
    '--art-border-radius': string;
    '--art-progress-height': string;
    '--art-progress-color': string;
    '--art-hover-color': string;
    '--art-loaded-color': string;
    '--art-state-size': string;
    '--art-state-opacity': number;
    '--art-bottom-height': string;
    '--art-bottom-offset': string;
    '--art-bottom-gap': string;
    '--art-highlight-width': string;
    '--art-highlight-color': string;
    '--art-control-height': string;
    '--art-control-opacity': number;
    '--art-control-icon-size': string;
    '--art-control-icon-scale': number;
    '--art-volume-height': string;
    '--art-volume-handle-size': string;
    '--art-lock-size': string;
    '--art-indicator-scale': number;
    '--art-indicator-size': string;
    '--art-fullscreen-web-index': 9999;
    '--art-settings-icon-size': string;
    '--art-settings-max-height': string;
    '--art-selector-max-height': string;
    '--art-contextmenus-min-width': string;
    '--art-subtitle-font-size': string;
    '--art-subtitle-gap': string;
    '--art-subtitle-bottom': string;
    '--art-subtitle-border': string;
    '--art-widget-background': string;
    '--art-tip-background': string;
    '--art-scrollbar-size': string;
    '--art-scrollbar-background': string;
    '--art-scrollbar-background-hover': string;
    '--art-mini-progress-height': string;
    '--art-mini-z-index': number | string;
};

export type Config = {
    propertys: [
        'audioTracks',
        'autoplay',
        'buffered',
        'controller',
        'controls',
        'crossOrigin',
        'currentSrc',
        'currentTime',
        'defaultMuted',
        'defaultPlaybackRate',
        'duration',
        'ended',
        'error',
        'loop',
        'mediaGroup',
        'muted',
        'networkState',
        'paused',
        'playbackRate',
        'played',
        'preload',
        'readyState',
        'seekable',
        'seeking',
        'src',
        'startDate',
        'textTracks',
        'videoTracks',
        'volume',
    ];
    methods: ['addTextTrack', 'canPlayType', 'load', 'play', 'pause'];
    events: [
        'abort',
        'canplay',
        'canplaythrough',
        'durationchange',
        'emptied',
        'ended',
        'error',
        'loadeddata',
        'loadedmetadata',
        'loadstart',
        'pause',
        'play',
        'playing',
        'progress',
        'ratechange',
        'seeked',
        'seeking',
        'stalled',
        'suspend',
        'timeupdate',
        'volumechange',
        'waiting',
    ];
    prototypes: [
        'width',
        'height',
        'videoWidth',
        'videoHeight',
        'poster',
        'webkitDecodedFrameCount',
        'webkitDroppedFrameCount',
        'playsInline',
        'webkitSupportsFullscreen',
        'webkitDisplayingFullscreen',
        'onenterpictureinpicture',
        'onleavepictureinpicture',
        'disablePictureInPicture',
        'cancelVideoFrameCallback',
        'requestVideoFrameCallback',
        'getVideoPlaybackQuality',
        'requestPictureInPicture',
        'webkitEnterFullScreen',
        'webkitEnterFullscreen',
        'webkitExitFullScreen',
        'webkitExitFullscreen',
    ];
};



export type Selector = {
    /**
     * Whether the default is selected
     */
    default?: boolean;

    /**
     * Html string of selector
     */
    html: string | HTMLElement;
};

export type Component = {
    /**
     * Component self-increasing id
     */
    readonly id: number;

    /**
     * Component parent name
     */
    readonly name: string | void;

    /**
     * Component parent element
     */
    readonly $parent: HTMLElement | void;

    /**
     * Whether to show component parent
     */
    get show(): boolean;

    /**
     * Whether to show component parent
     */
    set show(state: boolean);

    /**
     * Toggle the component parent
     */
    toggle(): void;

    /**
     * Dynamic add a component
     */
    add(option: ComponentOption): HTMLElement;

    /**
     * Dynamic remove a component by name
     */
    remove(name: string): void;

    /**
     * Dynamic update a component
     */
    update(option: ComponentOption): HTMLElement;
};

export type ComponentOption = {
    /**
     * Html string or html element of component
     */
    html?: string | HTMLElement;

    /**
     * Whether to disable component
     */
    disable?: boolean;

    /**
     * Whether to show control by default when managed in toolbar controls
     */
    defaultPinned?: boolean;

    /**
     * Unique name for component
     */
    name?: string;

    /**
     * Component sort index
     */
    index?: number;

    /**
     * Component style object
     */
    style?: Partial<CSSStyleDeclaration>;

    /**
     * Component click event
     */
    click?(this: Artplayer, component: Component, event: Event): void;

    /**
     * When the component was mounted
     */
    mounted?(this: Artplayer, element: HTMLElement): void;

    /**
     * When the component was before unmount
     */
    beforeUnmount?(this: Artplayer, element: HTMLElement): void;

    /**
     * Component tooltip, use in controls
     */
    tooltip?: string;

    /**
     * Component position, use in controls
     */
    position?: 'top' | 'top-left' | 'top-right' | 'left' | 'right' | (string & Record<never, never>);

    /**
     * Custom selector list, use in controls
     */
    selector?: Selector[];

    /**
     * When selector item click, use in controls
     */
    onSelect?(this: Artplayer, selector: Selector, element: HTMLElement, event: Event): void;
};












import {
    ArtplayerMedia,
    ArtplayerMediaAudioTrack,
    ArtplayerMediaChapter,
    ArtplayerMediaDanmakuItem,
    ArtplayerMediaSource,
    ArtplayerMediaSubtitleTrack,
    ArtplayerPlaylist,
    ArtplayerPlaylistNode,
} from './media';

export = Artplayer;
export as namespace Artplayer;

declare class Artplayer extends Player {
    constructor(option: Option, readyCallback?: (this: Artplayer, art: Artplayer) => unknown);

    get Config(): Config;
    get Events(): Events;
    get Utils(): Utils;
    get Player(): Player;
    get Option(): Option;
    get Subtitle(): Subtitle;
    get Icons(): Icons;
    get Template(): Template;
    get I18n(): I18n;
    get Setting(): Setting;
    get SettingOption(): SettingOption;
    get Component(): Component;

    static readonly instances: Artplayer[];
    static readonly version: string;
    static readonly env: string;
    static readonly build: string;
    static readonly config: Config;
    static readonly utils: Utils;
    static readonly scheme: Record<keyof Option, any>;
    static readonly Emitter: Function;
    static readonly validator: <T extends object>(option: T, scheme: object) => T;
    static readonly kindOf: (item: any) => string;
    static readonly html: Artplayer['template']['html'];
    static readonly normalizeMedia: (media: ArtplayerMedia | string) => ArtplayerMedia;
    static readonly option: Option;

    static STYLE: string;
    static DEBUG: boolean;
    static CONTEXTMENU: boolean;
    static NOTICE_TIME: number;
    static SETTING_WIDTH: number;
    static SETTING_ITEM_WIDTH: number;
    static SETTING_ITEM_HEIGHT: number;
    static RESIZE_TIME: number;
    static SCROLL_TIME: number;
    static SCROLL_GAP: number;
    static AUTO_PLAYBACK_MAX: number;
    static AUTO_PLAYBACK_MIN: number;
    static AUTO_PLAYBACK_TIMEOUT: number;
    static RECONNECT_TIME_MAX: number;
    static RECONNECT_SLEEP_TIME: number;
    static CONTROL_HIDE_TIME: number;
    static DBCLICK_TIME: number;
    static DBCLICK_FULLSCREEN: boolean;
    static MOBILE_DBCLICK_PLAY: boolean;
    static MOBILE_CLICK_PLAY: boolean;
    static AUTO_ORIENTATION_TIME: number;
    static INFO_LOOP_TIME: number;
    static FAST_FORWARD_VALUE: number;
    static FAST_FORWARD_TIME: number;
    static TOUCH_MOVE_RATIO: number;
    static VOLUME_STEP: number;
    static SEEK_STEP: number;
    static PLAYBACK_RATE: number[];
    static ASPECT_RATIO: string[];
    static FLIP: string[];
    static FULLSCREEN_WEB_IN_BODY: boolean;
    static LOG_VERSION: boolean;
    static USE_RAF: boolean;

    readonly id: number;
    readonly option: Option;
    readonly isLock: boolean;
    readonly isReady: boolean;
    readonly isFocus: boolean;
    readonly isInput: boolean;
    readonly isRotate: boolean;
    readonly isDestroy: boolean;

    flv: any;
    m3u8: any;
    hls: any;
    ts: any;
    mpd: any;
    dash: any;
    torrent: any;

    on<T extends keyof Events>(name: T, fn: (...args: Events[T]) => unknown, ctx?: object): unknown;
    once<T extends keyof Events>(name: T, fn: (...args: Events[T]) => unknown, ctx?: object): unknown;
    emit<T extends keyof Events>(name: T, ...args: unknown[]): unknown;
    off<T extends keyof Events>(name: T, callback?: Function): unknown;

    query: Artplayer['template']['query'];
    proxy: Artplayer['events']['proxy'];
    video: Artplayer['template']['$video'];

    e: Record<keyof Events, { fn: Function; ctx: unknown }[]>;

    destroy(removeHtml?: boolean): void;

    readonly template: {
        get html(): string;
        query(str: string): HTMLElement;
    } & Template;

    readonly events: {
        proxy<KW extends keyof WindowEventMap, KH extends keyof HTMLElementEventMap>(
            element: HTMLDivElement | Document | Window,
            eventName: KW | KH,
            handler: (event: WindowEventMap[KW] | HTMLElementEventMap[KH] | Event) => void,
            options?: boolean | AddEventListenerOptions,
        ): () => void;
        hover(element: HTMLElement, mouseenter?: (event: Event) => any, mouseleave?: (event: Event) => any): void;
        remove(event: Event): void;
    };

    readonly storage: {
        name: String;
        settings: Record<string, any>;
        get(key: string): any;
        set(key: string, value: any): void;
        del(key: string): boolean;
        clear(): void;
    };

    readonly icons: Icons;

    readonly i18n: {
        readonly languages: I18n;
        get(key: string): string;
        update(language: Partial<I18n>): void;
    };

    readonly notice: {
        timer: number;
        set show(msg: string);
    };

    readonly layers: Record<string, HTMLElement> & Component;

    readonly controls: Record<string, HTMLElement> & Component & {
        addPinned(name: string, label: string, option: Record<string, any> | ((art: Artplayer) => Record<string, any>)): unknown;
        removePinned(name: string): void;
        isPinned(name: string): boolean;
        setPinned(name: string, value: boolean): boolean;
        pinOptions: Map<string, { click?: (_: unknown, event: MouseEvent) => void; [key: string]: any }>;
    };

    readonly adjust: {
        open(mode: string): void;
        close(): void;
    };

    readonly contextmenu: Record<string, HTMLElement> & Component;

    readonly subtitle: {
        get url(): string;
        set url(url: string);
        get textTrack(): TextTrack;
        get textTracks(): TextTrack[];
        get activeCues(): VTTCue[];
        get cues(): VTTCue[];
        style(name: string | Partial<CSSStyleDeclaration>, value?: string): void;
        switch(url: string, option?: Subtitle): Promise<string>;
        add(url: string, option?: Subtitle): Promise<string>;
        clear(): void;
    } & Component;

    readonly info: Component;

    readonly loading: Component;

    readonly hotkey: {
        keys: Record<string, ((event: Event) => any)[]>;
        add(key: string, callback: (this: Artplayer, event: Event) => any): Artplayer['hotkey'];
        remove(key: string, callback: Function): Artplayer['hotkey'];
    };

    readonly mask: Component;

    readonly setting: {
        option: SettingOption[];
        updateStyle(width?: number): void;
        find(name: string): SettingOption;
        open(name?: string): void;
        add(setting: Setting): SettingOption[];
        update(settings: Setting): SettingOption[];
        remove(name: string): SettingOption[];
    } & Component;

    readonly plugins: {
        add(
            plugin: (this: Artplayer, art: Artplayer) => any | Promise<any>,
        ): Promise<Artplayer['plugins']> | Artplayer['plugins'];
        [pluginName: string]: any;
    };
}

declare namespace Artplayer {
    export type Media = ArtplayerMedia;
    export type MediaSource = ArtplayerMediaSource;
    export type MediaSubtitleTrack = ArtplayerMediaSubtitleTrack;
    export type MediaDanmakuItem = ArtplayerMediaDanmakuItem;
    export type MediaChapter = ArtplayerMediaChapter;
    export type MediaAudioTrack = ArtplayerMediaAudioTrack;
    export type Playlist = ArtplayerPlaylist;
    export type PlaylistNode = ArtplayerPlaylistNode;
}
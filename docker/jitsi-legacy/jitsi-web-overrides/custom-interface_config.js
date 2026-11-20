// OpenMeet Jitsi interface overrides.
// Appended by docker-jitsi-meet after generated interface_config.js at web container start.
// Brand tokens mirror @openmeet/ui/src/tokens.css:
// primary dark #00b89c, primary light #009688, dark background #161616, font Inter.

Object.assign(interfaceConfig, {
    APP_NAME: 'OpenMeet',
    AUDIO_LEVEL_PRIMARY_COLOR: 'rgba(0, 184, 156, 0.85)',
    AUDIO_LEVEL_SECONDARY_COLOR: 'rgba(0, 150, 136, 0.55)',
    BRAND_WATERMARK_LINK: '',
    DEFAULT_BACKGROUND: '#161616',
    // Jitsi renders a thumbnail name as `name (DEFAULT_LOCAL_DISPLAY_NAME)` on the
    // local tile, so this drives the "You" suffix Connect shows after your own name.
    DEFAULT_LOCAL_DISPLAY_NAME: 'You',
    DEFAULT_REMOTE_DISPLAY_NAME: 'Guest',
    DEFAULT_WELCOME_PAGE_LOGO_URL: '',
    DISPLAY_WELCOME_FOOTER: false,
    DISPLAY_WELCOME_PAGE_ADDITIONAL_CARD: false,
    DISPLAY_WELCOME_PAGE_CONTENT: false,
    DISPLAY_WELCOME_PAGE_TOOLBAR_ADDITIONAL_CONTENT: false,
    ENABLE_DIAL_OUT: false,
    HIDE_INVITE_MORE_HEADER: true,
    JITSI_WATERMARK_LINK: '',
    MOBILE_APP_PROMO: false,
    NATIVE_APP_NAME: 'OpenMeet',
    PROVIDER_NAME: 'OpenMeet',
    RECENT_LIST_ENABLED: false,
    SETTINGS_SECTIONS: [ 'devices', 'language', 'shortcuts', 'sounds', 'more' ],
    SHARING_FEATURES: [],
    SHOW_BRAND_WATERMARK: false,
    SHOW_CHROME_EXTENSION_BANNER: false,
    SHOW_JITSI_WATERMARK: false,
    SHOW_POWERED_BY: false,
    SHOW_PROMOTIONAL_CLOSE_PAGE: false,
    SHOW_WATERMARK_FOR_GUESTS: false,
    SUPPORT_URL: '',
});

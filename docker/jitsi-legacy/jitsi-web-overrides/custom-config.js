// OpenMeet Jitsi web overrides.
// Appended by docker-jitsi-meet after generated config.js at web container start.
// Brand tokens mirror @openmeet/ui/src/tokens.css:
// primary dark #00b89c, primary light #009688, dark background #161616, font Inter.

(function applyOpenMeetConfig() {
    var openmeetToolbarButtons = [
        'microphone',
        'camera',
        'select-background',
        'chat',
        'raisehand',
        'reactions',
        // The participants pane is where host moderation lives: mute everyone,
        // lower all hands, grant moderator (co-host), and remove an attendee.
        'participants-pane',
        'security',
        'tileview',
        'settings',
    ];
    var supportsDesktopViewport =
        !window.matchMedia ||
        window.matchMedia('(min-width: 641px)').matches;
    var supportsScreenShare =
        supportsDesktopViewport &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getDisplayMedia === 'function';

    if (supportsScreenShare) {
        openmeetToolbarButtons.splice(2, 0, 'desktop');
    }

    if (supportsDesktopViewport) {
        openmeetToolbarButtons.splice(openmeetToolbarButtons.indexOf('tileview'), 0, 'breakoutrooms');

        if (config.whiteboard && config.whiteboard.enabled) {
            openmeetToolbarButtons.splice(openmeetToolbarButtons.indexOf('tileview'), 0, 'whiteboard');
        }
    }

    config.analytics = {
        disabled: true
    };

    config.disableThirdPartyRequests = true;
    config.disableInviteFunctions = true;
    config.disableDeepLinking = true;
    config.disableProfile = true;
    config.disablePolls = true;
    // Keep the exposed reactions control enabled, including host moderation. Jitsi's
    // default REACTION_SOUND remains available because this override has no disabledSounds list.
    config.disableReactions = false;
    config.disableReactionsModeration = false;
    config.doNotStoreRoom = true;
    config.hideAddRoomButton = true;
    config.toolbarButtons = openmeetToolbarButtons;
    config.hiddenPremeetingButtons = [ 'invite' ];

    // The portal persists whether a meeting uses a waiting room, then its JWT
    // moderator enables this Jitsi lobby through the iframe API. Once enabled,
    // invitees automatically knock instead of bypassing the native lobby.
    config.lobby = Object.assign({}, config.lobby, {
        autoKnock: true,
        enableChat: false
    });
    config.securityUi = Object.assign({}, config.securityUi, {
        hideLobbyButton: false
    });

    config.prejoinConfig = Object.assign({}, config.prejoinConfig, {
        enabled: true,
        hideDisplayName: true,
        hideExtraJoinButtons: [ 'no-audio', 'by-phone' ]
    });

    config.remoteVideoMenu = Object.assign({}, config.remoteVideoMenu, {
        disableGrantModerator: false,
        disableKick: false,
        disablePrivateChat: true,
        disabled: false
    });

    config.welcomePage = Object.assign({}, config.welcomePage, {
        disabled: true
    });
}());

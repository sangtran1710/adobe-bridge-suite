// mcp-bridge-auto.jsx
// Self-healing loader for the reloadable After Effects Bridge runtime

(function (thisObj) {
    var PROJECT_BRIDGE_ROOT = "__AE_BRIDGE_ROOT__";

    if (typeof AfterEffectsBridgeLoader === "undefined") {
        AfterEffectsBridgeLoader = {};
    }

    $.global.AfterEffectsBridgeLoader = AfterEffectsBridgeLoader;
    $.global.AfterEffectsBridgeLoaderState = $.global.AfterEffectsBridgeLoaderState || {};
    var loaderState = $.global.AfterEffectsBridgeLoaderState;

    loaderState.loaderVersion = "1.2.0";
    loaderState.autoReloadIntervalMs = 1500;
    loaderState.runtimeSignature = loaderState.runtimeSignature || "";
    loaderState.pendingRuntimeSignature = loaderState.pendingRuntimeSignature || "";
    loaderState.pendingRuntimeStableCount = loaderState.pendingRuntimeStableCount || 0;
    loaderState.reloadInProgress = false;
    loaderState.lastReloadReason = loaderState.lastReloadReason || "startup";
    loaderState.lastLoadedRuntimeVersion = loaderState.lastLoadedRuntimeVersion || "";
    loaderState.watcherTaskId = loaderState.watcherTaskId || null;
    loaderState.retryTaskId = loaderState.retryTaskId || null;

    function getIsoTimestamp() {
        var d = new Date();
        function pad(value) {
            return value < 10 ? "0" + value : String(value);
        }
        return d.getFullYear() + "-" +
            pad(d.getMonth() + 1) + "-" +
            pad(d.getDate()) + "T" +
            pad(d.getHours()) + ":" +
            pad(d.getMinutes()) + ":" +
            pad(d.getSeconds());
    }

    function ensureBridgeFolder() {
        var bridgeFolder = new Folder(PROJECT_BRIDGE_ROOT);
        if (!bridgeFolder.exists) {
            bridgeFolder.create();
        }
        return bridgeFolder;
    }

    function getRuntimePath() {
        return ensureBridgeFolder().fsName + "/after-effects-bridge-runtime.jsx";
    }

    function getRuntimeFile() {
        return new File(getRuntimePath());
    }

    function safeRefreshFile(file) {
        try {
            if (file && typeof file.refresh === "function") {
                file.refresh();
            }
        } catch (e) {}
        return file;
    }

    function getRuntimeSignature(runtimeFile) {
        try {
            var file = runtimeFile || getRuntimeFile();
            safeRefreshFile(file);
            if (!file.exists) {
                return "missing";
            }

            var modifiedToken = "unknown";
            try {
                if (file.modified && file.modified.getTime) {
                    modifiedToken = String(file.modified.getTime());
                } else if (file.modified) {
                    modifiedToken = String(file.modified);
                }
            } catch (e) {}

            var sizeToken = "0";
            try {
                sizeToken = String(file.length || 0);
            } catch (e2) {}

            return file.fsName + "|" + modifiedToken + "|" + sizeToken;
        } catch (error) {
            return "error:" + error.toString();
        }
    }

    function clearHost(host) {
        try {
            while (host.children && host.children.length > 0) {
                host.remove(host.children[0]);
            }
        } catch (e) {}
    }

    function isModalDialogError(error) {
        try {
            return /modal dialog/i.test(String(error));
        } catch (e) {
            return false;
        }
    }

    function showLoaderPending(host, message) {
        clearHost(host);
        host.orientation = "column";
        host.alignChildren = ["fill", "top"];
        host.spacing = 10;
        host.margins = 16;

        host.add("statictext", undefined, "After Effects Bridge");
        host.add("statictext", undefined, message || "Waiting for After Effects to become script-ready...");

        if (host.layout) {
            host.layout.layout(true);
            host.layout.resize();
        }

        if (host instanceof Window) {
            host.center();
            host.show();
        }
    }

    function scheduleDeferredReload(reason, delayMs) {
        if (loaderState.retryTaskId) {
            try {
                app.cancelTask(loaderState.retryTaskId);
            } catch (e) {}
            loaderState.retryTaskId = null;
        }

        loaderState.retryTaskId = app.scheduleTask(
            "try { $.global.AfterEffectsBridgeLoader.reload('" + reason + "'); } catch(e) {}",
            Math.max(150, delayMs || 250),
            false
        );
    }

    function stopExistingRuntimeTask() {
        try {
            if ($.global.AfterEffectsBridgeRuntimeState && $.global.AfterEffectsBridgeRuntimeState.taskId) {
                app.cancelTask($.global.AfterEffectsBridgeRuntimeState.taskId);
                $.global.AfterEffectsBridgeRuntimeState.taskId = null;
            }
            if ($.global.AfterEffectsBridgeRuntimeState && $.global.AfterEffectsBridgeRuntimeState.onBeforeReload) {
                $.global.AfterEffectsBridgeRuntimeState.onBeforeReload();
            }
        } catch (e) {}
    }

    function showLoaderError(host, message) {
        clearHost(host);
        host.orientation = "column";
        host.alignChildren = ["fill", "top"];
        host.spacing = 10;
        host.margins = 16;

        host.add("statictext", undefined, "After Effects Bridge Loader");
        host.add("statictext", undefined, message);
        var metaText = host.add("statictext", undefined, "Loader " + loaderState.loaderVersion + " | Auto-reload every " + (loaderState.autoReloadIntervalMs / 1000) + " sec");
        metaText.alignment = ["fill", "top"];

        var reloadButton = host.add("button", undefined, "Retry Load");
        reloadButton.onClick = function () {
            AfterEffectsBridgeLoader.reload("manual_retry");
        };

        if (host.layout) {
            host.layout.layout(true);
            host.layout.resize();
        }

        if (host instanceof Window) {
            host.center();
            host.show();
        }
    }

    function ensureHost() {
        if (thisObj instanceof Panel) {
            loaderState.host = thisObj;
        } else if (!loaderState.host || !(loaderState.host instanceof Window)) {
            loaderState.host = new Window("palette", "After Effects Bridge", undefined, { resizeable: true });
        }
        return loaderState.host;
    }

    AfterEffectsBridgeLoader.host = ensureHost();

    function finishReload(host) {
        if (host.layout) {
            host.layout.layout(true);
            host.layout.resize();
        }

        if (host instanceof Window) {
            host.center();
            host.show();
        }
    }

    AfterEffectsBridgeLoader.reload = function (reason) {
        var host = ensureHost();
        var runtimeFile = getRuntimeFile();
        var reloadReason = reason || "manual";

        if (loaderState.reloadInProgress) {
            return host;
        }

        loaderState.reloadInProgress = true;
        loaderState.lastReloadReason = reloadReason;

        stopExistingRuntimeTask();
        clearHost(host);

        safeRefreshFile(runtimeFile);
        if (!runtimeFile.exists) {
            loaderState.runtimeSignature = "missing";
            showLoaderError(host, "Runtime file not found at: " + runtimeFile.fsName);
            loaderState.reloadInProgress = false;
            return host;
        }

        try {
            $.evalFile(runtimeFile);

            if (typeof AfterEffectsBridgeRuntime === "undefined" || !AfterEffectsBridgeRuntime.mount) {
                throw new Error("AfterEffectsBridgeRuntime.mount was not defined by the runtime file.");
            }

            var runtimeManifest = AfterEffectsBridgeRuntime.manifest || {};
            var runtimeSignature = getRuntimeSignature(runtimeFile);

            loaderState.runtimeSignature = runtimeSignature;
            loaderState.lastLoadedRuntimeVersion = runtimeManifest.runtimeVersion || "";
            loaderState.lastReloadAtIso = getIsoTimestamp();
            loaderState.pendingRuntimeSignature = "";
            loaderState.pendingRuntimeStableCount = 0;

            AfterEffectsBridgeRuntime.mount(host, {
                reload: function (nextReason) {
                    return AfterEffectsBridgeLoader.reload(nextReason || "manual_button");
                },
                runtimePath: runtimeFile.fsName,
                runtimeSignature: runtimeSignature,
                runtimeVersion: runtimeManifest.runtimeVersion || "",
                runtimeProtocolVersion: runtimeManifest.runtimeProtocolVersion || 1,
                loaderVersion: loaderState.loaderVersion,
                autoReloadEnabled: true,
                autoReloadIntervalMs: loaderState.autoReloadIntervalMs,
                lastReloadReason: reloadReason,
                lastReloadAtIso: loaderState.lastReloadAtIso
            });

            finishReload(host);
        } catch (error) {
            if (isModalDialogError(error)) {
                try {
                    showLoaderPending(host, "Waiting for After Effects to finish closing menus/dialogs...");
                } catch (uiError) {}
                scheduleDeferredReload("modal_retry", 400);
            } else {
                try {
                    showLoaderError(host, "Failed to load runtime: " + error.toString());
                } catch (uiError) {
                    // Modal dialog blocking UI creation - watcher will retry
                }
            }
        }

        loaderState.reloadInProgress = false;
        return host;
    };

    AfterEffectsBridgeLoader.checkForRuntimeUpdate = function () {
        if (loaderState.reloadInProgress) {
            return;
        }

        var signature = getRuntimeSignature();

        if (!loaderState.runtimeSignature) {
            loaderState.runtimeSignature = signature;
            return;
        }

        if (signature === loaderState.runtimeSignature) {
            loaderState.pendingRuntimeSignature = "";
            loaderState.pendingRuntimeStableCount = 0;
            return;
        }

        if (loaderState.pendingRuntimeSignature !== signature) {
            loaderState.pendingRuntimeSignature = signature;
            loaderState.pendingRuntimeStableCount = 1;
            return;
        }

        loaderState.pendingRuntimeStableCount += 1;
        if (loaderState.pendingRuntimeStableCount >= 2) {
            loaderState.pendingRuntimeSignature = "";
            loaderState.pendingRuntimeStableCount = 0;
            AfterEffectsBridgeLoader.reload("runtime_file_changed");
        }
    };

    function startRuntimeWatcher() {
        if (loaderState.watcherTaskId) {
            try {
                app.cancelTask(loaderState.watcherTaskId);
            } catch (e) {}
            loaderState.watcherTaskId = null;
        }

        loaderState.watcherTaskId = app.scheduleTask(
            "try { $.global.AfterEffectsBridgeLoader.checkForRuntimeUpdate(); } catch(e) {}",
            loaderState.autoReloadIntervalMs,
            true
        );
    }

    startRuntimeWatcher();
    showLoaderPending(AfterEffectsBridgeLoader.host, "Initializing bridge...");
    scheduleDeferredReload("initial_load", 250);
})(this);

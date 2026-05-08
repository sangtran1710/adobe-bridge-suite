// after-effects-bridge-runtime.jsx
// Reloadable runtime for the After Effects Bridge panel

var PROJECT_BRIDGE_ROOT = "__AE_BRIDGE_ROOT__";

if (typeof AfterEffectsBridgeRuntime === "undefined") {
    var AfterEffectsBridgeRuntime = {};
}

AfterEffectsBridgeRuntime.manifest = {
    bridgeName: "AfterEffectsServer",
    runtimeVersion: "1.5.4",
    runtimeProtocolVersion: 2,
    capabilities: [
        "command_queue",
        "folder_command_queue",
        "per_command_results",
        "heartbeat_handshake",
        "runtime_auto_reload",
        "template_ops",
        "frame_export",
        "layer_reconcile",
        "review_bundle",
        "visual_qa_preflight",
        "approval_gate",
        "ae_review_jobs",
        "text_layout_inspection",
        "spatial_query",
        "template_profiles",
        "layout_validation",
        "safe_text_update",
        "batch_layout_validation",
        "comp_markers",
        "text_box_control",
        "track_matte_control",
        "coordinate_mapping",
        "template_zone_fit",
        "style_validation",
        "zone_alignment",
        "animated_keyframe_nudge",
        "duplicate_text_cleanup",
        "text_gap_alignment",
        "animated_scale_fit",
        "background_box_fit",
        "active_shot_probe",
        "layer_delta_patch",
        "named_keyframes"
    ]
};

AfterEffectsBridgeRuntime.mount = function(container, loaderApi) {

// Remove #include directives as we define functions below
/*
#include "createComposition.jsx"
#include "createTextLayer.jsx"
#include "createShapeLayer.jsx"
#include "createSolidLayer.jsx"
#include "setLayerProperties.jsx"
*/

// --- Function Definitions ---

// --- createComposition (from createComposition.jsx) --- 
function createComposition(args) {
    try {
        var name = args.name || "New Composition";
        var width = parseInt(args.width) || 1920;
        var height = parseInt(args.height) || 1080;
        var pixelAspect = parseFloat(args.pixelAspect) || 1.0;
        var duration = parseFloat(args.duration) || 10.0;
        var frameRate = parseFloat(args.frameRate) || 30.0;
        var bgColor = args.backgroundColor ? [args.backgroundColor.r/255, args.backgroundColor.g/255, args.backgroundColor.b/255] : [0, 0, 0];
        var newComp = app.project.items.addComp(name, width, height, pixelAspect, duration, frameRate);
        if (args.backgroundColor) {
            newComp.bgColor = bgColor;
        }
        return JSON.stringify({
            status: "success", message: "Composition created successfully",
            composition: { name: newComp.name, id: newComp.id, width: newComp.width, height: newComp.height, pixelAspect: newComp.pixelAspect, duration: newComp.duration, frameRate: newComp.frameRate, bgColor: newComp.bgColor }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

// --- createTextLayer (from createTextLayer.jsx) ---
function createTextLayer(args) {
    try {
        var compName = args.compName || "";
        var text = args.text || "Text Layer";
        var layerName = args.name || "";
        var position = args.position || [960, 540]; 
        var fontSize = args.fontSize || 72;
        var color = args.color || [1, 1, 1]; 
        var startTime = args.startTime || 0;
        var duration = args.duration || 5; 
        var fontFamily = args.fontFamily || "Arial";
        var alignment = args.alignment || "center"; 
        var comp = null;
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof CompItem && item.name === compName) { comp = item; break; }
        }
        if (!comp) {
            if (app.project.activeItem instanceof CompItem) { comp = app.project.activeItem; } 
            else { throw new Error("No composition found with name '" + compName + "' and no active composition"); }
        }
        var textLayer = comp.layers.addText(text);
        if (layerName) {
            textLayer.name = layerName;
        }
        var textProp = textLayer.property("ADBE Text Properties").property("ADBE Text Document");
        var textDocument = textProp.value;
        textDocument.fontSize = fontSize;
        textDocument.fillColor = color;
        textDocument.font = fontFamily;
        if (alignment === "left") { textDocument.justification = ParagraphJustification.LEFT_JUSTIFY; } 
        else if (alignment === "center") { textDocument.justification = ParagraphJustification.CENTER_JUSTIFY; } 
        else if (alignment === "right") { textDocument.justification = ParagraphJustification.RIGHT_JUSTIFY; }
        textProp.setValue(textDocument);
        textLayer.property("Position").setValue(position);
        textLayer.startTime = startTime;
        if (duration > 0) { textLayer.outPoint = startTime + duration; }
        return JSON.stringify({
            status: "success", message: "Text layer created successfully",
            layer: { name: textLayer.name, index: textLayer.index, type: "text", inPoint: textLayer.inPoint, outPoint: textLayer.outPoint, position: textLayer.property("Position").value }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

// --- createShapeLayer (from createShapeLayer.jsx) --- 
function createShapeLayer(args) {
    try {
        var compName = args.compName || "";
        var shapeType = args.shapeType || "rectangle"; 
        var position = args.position || [960, 540]; 
        var size = args.size || [200, 200]; 
        var fillColor = args.fillColor || [1, 0, 0]; 
        var strokeColor = args.strokeColor || [0, 0, 0]; 
        var strokeWidth = args.strokeWidth || 0; 
        var startTime = args.startTime || 0;
        var duration = args.duration || 5; 
        var name = args.name || "Shape Layer";
        var points = args.points || 5; 
        var comp = null;
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof CompItem && item.name === compName) { comp = item; break; }
        }
        if (!comp) {
            if (app.project.activeItem instanceof CompItem) { comp = app.project.activeItem; } 
            else { throw new Error("No composition found with name '" + compName + "' and no active composition"); }
        }
        var shapeLayer = comp.layers.addShape();
        shapeLayer.name = name;
        var contents = shapeLayer.property("Contents"); 
        var shapeGroup = contents.addProperty("ADBE Vector Group");
        var groupContents = shapeGroup.property("Contents"); 
        var shapePathProperty;
        if (shapeType === "rectangle") {
            shapePathProperty = groupContents.addProperty("ADBE Vector Shape - Rect");
            shapePathProperty.property("Size").setValue(size);
        } else if (shapeType === "ellipse") {
            shapePathProperty = groupContents.addProperty("ADBE Vector Shape - Ellipse");
            shapePathProperty.property("Size").setValue(size);
        } else if (shapeType === "polygon" || shapeType === "star") { 
            shapePathProperty = groupContents.addProperty("ADBE Vector Shape - Star");
            shapePathProperty.property("Type").setValue(shapeType === "polygon" ? 1 : 2); 
            shapePathProperty.property("Points").setValue(points);
            shapePathProperty.property("Outer Radius").setValue(size[0] / 2);
            if (shapeType === "star") { shapePathProperty.property("Inner Radius").setValue(size[0] / 3); }
        }
        var fill = groupContents.addProperty("ADBE Vector Graphic - Fill");
        fill.property("Color").setValue(fillColor);
        fill.property("Opacity").setValue(100);
        if (strokeWidth > 0) {
            var stroke = groupContents.addProperty("ADBE Vector Graphic - Stroke");
            stroke.property("Color").setValue(strokeColor);
            stroke.property("Stroke Width").setValue(strokeWidth);
            stroke.property("Opacity").setValue(100);
        }
        shapeLayer.property("Position").setValue(position);
        shapeLayer.startTime = startTime;
        if (duration > 0) { shapeLayer.outPoint = startTime + duration; }
        return JSON.stringify({
            status: "success", message: "Shape layer created successfully",
            layer: { name: shapeLayer.name, index: shapeLayer.index, type: "shape", shapeType: shapeType, inPoint: shapeLayer.inPoint, outPoint: shapeLayer.outPoint, position: shapeLayer.property("Position").value }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

// --- createSolidLayer (from createSolidLayer.jsx) --- 
function createSolidLayer(args) {
    try {
        var compName = args.compName || "";
        var color = args.color || [1, 1, 1]; 
        var name = args.name || "Solid Layer";
        var position = args.position || [960, 540]; 
        var size = args.size; 
        var startTime = args.startTime || 0;
        var duration = args.duration || 5; 
        var isAdjustment = args.isAdjustment || false; 
        var comp = null;
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof CompItem && item.name === compName) { comp = item; break; }
        }
        if (!comp) {
            if (app.project.activeItem instanceof CompItem) { comp = app.project.activeItem; } 
            else { throw new Error("No composition found with name '" + compName + "' and no active composition"); }
        }
        if (!size) { size = [comp.width, comp.height]; }
        var solidLayer;
        if (isAdjustment) {
            solidLayer = comp.layers.addSolid([0, 0, 0], name, size[0], size[1], 1);
            solidLayer.adjustmentLayer = true;
        } else {
            solidLayer = comp.layers.addSolid(color, name, size[0], size[1], 1);
        }
        solidLayer.property("Position").setValue(position);
        solidLayer.startTime = startTime;
        if (duration > 0) { solidLayer.outPoint = startTime + duration; }
        return JSON.stringify({
            status: "success", message: isAdjustment ? "Adjustment layer created successfully" : "Solid layer created successfully",
            layer: { name: solidLayer.name, index: solidLayer.index, type: isAdjustment ? "adjustment" : "solid", inPoint: solidLayer.inPoint, outPoint: solidLayer.outPoint, position: solidLayer.property("Position").value, isAdjustment: solidLayer.adjustmentLayer }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

// --- setLayerProperties (modified to handle text properties) ---
function setLayerProperties(args) {
    try {
        var compName = args.compName || "";
        var layerName = args.layerName || "";
        var layerIndex = args.layerIndex; 
        
        // General Properties
        var position = args.position; 
        var scale = args.scale; 
        var rotation = args.rotation; 
        var opacity = args.opacity; 
        var startTime = args.startTime; 
        var duration = args.duration; 

        // Text Specific Properties
        var textContent = args.text; // New: text content
        var fontFamily = args.fontFamily; // New: font family
        var fontSize = args.fontSize; // New: font size
        var fillColor = args.fillColor; // New: font color
        
        // Find the composition (same logic as before)
        var comp = null;
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof CompItem && item.name === compName) { comp = item; break; }
        }
        if (!comp) {
            if (app.project.activeItem instanceof CompItem) { comp = app.project.activeItem; } 
            else { throw new Error("No composition found with name '" + compName + "' and no active composition"); }
        }
        
        // Find the layer (same logic as before)
        var layer = null;
        if (layerIndex !== undefined && layerIndex !== null) {
            if (layerIndex > 0 && layerIndex <= comp.numLayers) { layer = comp.layer(layerIndex); } 
            else { throw new Error("Layer index out of bounds: " + layerIndex); }
        } else if (layerName) {
            for (var j = 1; j <= comp.numLayers; j++) {
                if (comp.layer(j).name === layerName) { layer = comp.layer(j); break; }
            }
        }
        if (!layer) { throw new Error("Layer not found: " + (layerName || "index " + layerIndex)); }
        
        var changedProperties = [];
        var textDocumentChanged = false;
        var textProp = null;
        var textDocument = null;

        // --- Text Property Handling ---
        if (layer instanceof TextLayer && (textContent !== undefined || fontFamily !== undefined || fontSize !== undefined || fillColor !== undefined)) {
            var sourceTextProp = layer.property("Source Text");
            if (sourceTextProp && sourceTextProp.value) {
                var currentTextDocument = sourceTextProp.value; // Get the current value
                var updated = false;

                if (textContent !== undefined && textContent !== null && currentTextDocument.text !== textContent) {
                    currentTextDocument.text = textContent;
                    changedProperties.push("text");
                    updated = true;
                }
                if (fontFamily !== undefined && fontFamily !== null && currentTextDocument.font !== fontFamily) {
                    // Add basic validation/logging for font existence if needed
                    // try { app.fonts.findFont(fontFamily); } catch (e) { logToPanel("Warning: Font '"+fontFamily+"' might not be installed."); }
                    currentTextDocument.font = fontFamily;
                    changedProperties.push("fontFamily");
                    updated = true;
                }
                if (fontSize !== undefined && fontSize !== null && currentTextDocument.fontSize !== fontSize) {
                    currentTextDocument.fontSize = fontSize;
                    changedProperties.push("fontSize");
                    updated = true;
                }
                // Comparing colors needs care due to potential floating point inaccuracies if set via UI
                // Simple comparison for now
                if (fillColor !== undefined && fillColor !== null && 
                    (currentTextDocument.fillColor[0] !== fillColor[0] || 
                     currentTextDocument.fillColor[1] !== fillColor[1] || 
                     currentTextDocument.fillColor[2] !== fillColor[2])) {
                    currentTextDocument.fillColor = fillColor;
                    changedProperties.push("fillColor");
                    updated = true;
                }

                // Only set the value if something actually changed
                if (updated) {
                    try {
                        sourceTextProp.setValue(currentTextDocument);
                        logToPanel("Applied changes to Text Document for layer: " + layer.name);
                    } catch (e) {
                        logToPanel("ERROR applying Text Document changes: " + e.toString());
                        // Decide if we should throw or just log the error for text properties
                        // For now, just log, other properties might still succeed
                    }
                }
                 // Store the potentially updated document for the return value
                 textDocument = currentTextDocument; 

            } else {
                logToPanel("Warning: Could not access Source Text property for layer: " + layer.name);
            }
        }

        // --- General Property Handling ---
        if (position !== undefined && position !== null) { layer.property("Position").setValue(position); changedProperties.push("position"); }
        if (scale !== undefined && scale !== null) { layer.property("Scale").setValue(scale); changedProperties.push("scale"); }
        if (rotation !== undefined && rotation !== null) {
            if (layer.threeDLayer) { 
                // For 3D layers, Z rotation is often what's intended by a single value
                layer.property("Z Rotation").setValue(rotation);
            } else { 
                layer.property("Rotation").setValue(rotation); 
            }
            changedProperties.push("rotation");
        }
        if (opacity !== undefined && opacity !== null) { layer.property("Opacity").setValue(opacity); changedProperties.push("opacity"); }
        if (startTime !== undefined && startTime !== null) { layer.startTime = startTime; changedProperties.push("startTime"); }
        if (duration !== undefined && duration !== null && duration > 0) {
            var actualStartTime = (startTime !== undefined && startTime !== null) ? startTime : layer.startTime;
            layer.outPoint = actualStartTime + duration;
            changedProperties.push("duration");
        }

        // Return success with updated layer details (including text if changed)
        var returnLayerInfo = {
            name: layer.name,
            index: layer.index,
            position: layer.property("Position").value,
            scale: layer.property("Scale").value,
            rotation: layer.threeDLayer ? layer.property("Z Rotation").value : layer.property("Rotation").value, // Return appropriate rotation
            opacity: layer.property("Opacity").value,
            inPoint: layer.inPoint,
            outPoint: layer.outPoint,
            changedProperties: changedProperties
        };
        // Add text properties to the return object if it was a text layer
        if (layer instanceof TextLayer && textDocument) {
            returnLayerInfo.text = textDocument.text;
            returnLayerInfo.fontFamily = textDocument.font;
            returnLayerInfo.fontSize = textDocument.fontSize;
            returnLayerInfo.fillColor = textDocument.fillColor;
        }

        // *** ADDED LOGGING HERE ***
        logToPanel("Final check before return:");
        logToPanel("  Changed Properties: " + changedProperties.join(", "));
        logToPanel("  Return Layer Info Font: " + (returnLayerInfo.fontFamily || "N/A")); 
        logToPanel("  TextDocument Font: " + (textDocument ? textDocument.font : "N/A"));

        return JSON.stringify({
            status: "success", message: "Layer properties updated successfully",
            layer: returnLayerInfo
        }, null, 2);
    } catch (error) {
        // Error handling remains similar, but add more specific checks if needed
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

/**
 * Sets a keyframe for a specific property on a layer.
 * Indices are 1-based for After Effects collections.
 * @param {number} compIndex - The index of the composition (1-based).
 * @param {number} layerIndex - The index of the layer within the composition (1-based).
 * @param {string} propertyName - The name of the property (e.g., "Position", "Scale", "Rotation", "Opacity").
 * @param {number} timeInSeconds - The time (in seconds) for the keyframe.
 * @param {any} value - The value for the keyframe (e.g., [x, y] for Position, [w, h] for Scale, angle for Rotation, percentage for Opacity).
 * @returns {string} JSON string indicating success or error.
 */
function setLayerKeyframe(compIndex, layerIndex, propertyName, timeInSeconds, value) {
    try {
        // Use 1-based indices as per After Effects API
        var comp = app.project.items[compIndex];
        if (!comp || !(comp instanceof CompItem)) {
            return JSON.stringify({ success: false, message: "Composition not found at index " + compIndex });
        }
        var layer = comp.layers[layerIndex];
        if (!layer) {
            return JSON.stringify({ success: false, message: "Layer not found at index " + layerIndex + " in composition '" + comp.name + "'"});
        }

        var property = resolveAnimatableProperty(layer, propertyName);
        if (!property) {
             return JSON.stringify({ success: false, message: "Property '" + propertyName + "' not found on layer '" + layer.name + "'." });
        }

        // Ensure the property can be keyframed
        if (!property.canVaryOverTime) {
             return JSON.stringify({ success: false, message: "Property '" + propertyName + "' cannot be keyframed." });
        }

        var existingKeyIndex = 0;
        for (var keyIndex = 1; keyIndex <= property.numKeys; keyIndex++) {
            if (Math.abs(property.keyTime(keyIndex) - timeInSeconds) < 0.0001) {
                existingKeyIndex = keyIndex;
                break;
            }
        }

        if (existingKeyIndex > 0) {
            property.setValueAtKey(existingKeyIndex, value);
        } else {
            property.setValueAtTime(timeInSeconds, value);
        }

        return JSON.stringify({ success: true, message: "Keyframe set for '" + propertyName + "' on layer '" + layer.name + "' at " + timeInSeconds + "s." });
    } catch (e) {
        return JSON.stringify({ success: false, message: "Error setting keyframe: " + e.toString() + " (Line: " + e.line + ")" });
    }
}

function resolveAnimatableProperty(layer, propertyName) {
    var transformGroup = layer.property("Transform");
    if (transformGroup) {
        var transformProperty = transformGroup.property(propertyName);
        if (transformProperty) {
            return transformProperty;
        }
    }

    if (layer.property("Effects") && layer.property("Effects").property(propertyName)) {
        return layer.property("Effects").property(propertyName);
    }
    if (layer.property("Text") && layer.property("Text").property(propertyName)) {
        return layer.property("Text").property(propertyName);
    }

    return null;
}

function applyKeyframesToProperty(property, keyframes, clearExisting) {
    if (clearExisting && property.numKeys > 0) {
        for (var removeIndex = property.numKeys; removeIndex >= 1; removeIndex--) {
            property.removeKey(removeIndex);
        }
    }

    var changedKeys = [];
    for (var i = 0; i < keyframes.length; i++) {
        var entry = keyframes[i];
        var timeInSeconds = parseFloat(entry.timeInSeconds);
        var value = entry.value;
        if (isNaN(timeInSeconds)) {
            throw new Error("Invalid keyframe time at index " + i);
        }

        var existingKeyIndex = 0;
        for (var keyIndex = 1; keyIndex <= property.numKeys; keyIndex++) {
            if (Math.abs(property.keyTime(keyIndex) - timeInSeconds) < 0.0001) {
                existingKeyIndex = keyIndex;
                break;
            }
        }

        if (existingKeyIndex > 0) {
            property.setValueAtKey(existingKeyIndex, value);
            changedKeys.push({
                index: existingKeyIndex,
                time: property.keyTime(existingKeyIndex),
                value: value
            });
        } else {
            property.setValueAtTime(timeInSeconds, value);
            changedKeys.push({
                index: property.nearestKeyIndex(timeInSeconds),
                time: timeInSeconds,
                value: value
            });
        }
    }

    return changedKeys;
}

function findCompByNameOrActive(compName) {
    if (compName) {
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof CompItem && item.name === compName) {
                return item;
            }
        }
    }

    if (app.project.activeItem instanceof CompItem) {
        return app.project.activeItem;
    }

    return null;
}

function findLayerByName(comp, layerName) {
    if (!comp || !layerName) {
        return null;
    }

    for (var i = 1; i <= comp.numLayers; i++) {
        if (comp.layer(i).name === layerName) {
            return comp.layer(i);
        }
    }

    return null;
}

function importFootageToComp(args) {
    try {
        var comp = findCompByNameOrActive(args.compName);
        if (!comp) {
            throw new Error("No composition found for importFootageToComp.");
        }

        var filePath = args.filePath;
        if (!filePath) {
            throw new Error("filePath is required.");
        }

        var footageFile = new File(filePath);
        if (!footageFile.exists) {
            throw new Error("Footage file not found: " + filePath);
        }

        var projectItem = null;
        for (var i = 1; i <= app.project.numItems; i++) {
            var item = app.project.item(i);
            if (item instanceof FootageItem && item.file && item.file.fsName === footageFile.fsName) {
                projectItem = item;
                break;
            }
        }

        if (!projectItem) {
            var importOptions = new ImportOptions(footageFile);
            projectItem = app.project.importFile(importOptions);
        }

        var layer = comp.layers.add(projectItem);
        if (args.layerName) {
            layer.name = args.layerName;
        }

        var startTime = (typeof args.startTime === "number") ? args.startTime : 0;
        var inPoint = (typeof args.inPoint === "number") ? args.inPoint : startTime;
        var outPoint = (typeof args.outPoint === "number") ? args.outPoint : Math.min(comp.duration, inPoint + 5);
        layer.startTime = startTime;
        layer.inPoint = inPoint;
        layer.outPoint = outPoint;

        if (layer.hasAudio) {
            try {
                layer.audioEnabled = false;
            } catch (audioEnabledError) {}
            try {
                var audioGroup = layer.property("ADBE Audio Group");
                if (audioGroup) {
                    var audioLevels = audioGroup.property("ADBE Audio Levels");
                    if (audioLevels) {
                        audioLevels.setValue([-192, -192]);
                    }
                }
            } catch (audioLevelsError) {}
        }

        var sourceWidth = projectItem.width || comp.width;
        var sourceHeight = projectItem.height || comp.height;
        var scaleX = (comp.width / sourceWidth) * 100;
        var scaleY = (comp.height / sourceHeight) * 100;
        var scaleValue;
        if (args.fitMode === "contain") {
            var containScale = Math.min(scaleX, scaleY);
            scaleValue = [containScale, containScale];
        } else if (args.fitMode === "stretch") {
            scaleValue = [scaleX, scaleY];
        } else {
            var coverScale = Math.max(scaleX, scaleY);
            scaleValue = [coverScale, coverScale];
        }

        layer.property("Scale").setValue(scaleValue);
        layer.property("Position").setValue([comp.width / 2, comp.height / 2]);

        if (typeof args.moveToBeginning === "boolean" && args.moveToBeginning) {
            layer.moveToBeginning();
        }

        if (args.moveBeforeLayerName) {
            var beforeLayer = findLayerByName(comp, args.moveBeforeLayerName);
            if (beforeLayer) {
                layer.moveBefore(beforeLayer);
            }
        }

        if (args.moveAfterLayerName) {
            var afterLayer = findLayerByName(comp, args.moveAfterLayerName);
            if (afterLayer) {
                layer.moveAfter(afterLayer);
            }
        }

        return JSON.stringify({
            status: "success",
            message: "Footage imported and placed.",
            layer: {
                index: layer.index,
                name: layer.name,
                sourceName: projectItem.name,
                inPoint: layer.inPoint,
                outPoint: layer.outPoint,
                startTime: layer.startTime,
                audioEnabled: !!layer.audioEnabled,
                scale: layer.property("Scale").value,
                position: layer.property("Position").value
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({
            status: "error",
            message: error.toString()
        }, null, 2);
    }
}

function getLayerOpacityAtTime(layer, timeInSeconds) {
    try {
        var transform = layer.property("ADBE Transform Group");
        if (!transform) {
            return 100;
        }
        var opacityProp = transform.property("ADBE Opacity");
        if (!opacityProp) {
            return 100;
        }
        return opacityProp.valueAtTime ? opacityProp.valueAtTime(timeInSeconds, false) : opacityProp.value;
    } catch (error) {
        return 100;
    }
}

function offsetLayerPositionKeys(layer, deltaX, deltaY) {
    var transform = layer.property("ADBE Transform Group");
    if (!transform) {
        throw new Error("Transform group not found on layer: " + layer.name);
    }
    var positionProp = transform.property("ADBE Position");
    if (!positionProp) {
        throw new Error("Position property not found on layer: " + layer.name);
    }

    var changedKeys = [];
    if (positionProp.numKeys > 0) {
        for (var i = 1; i <= positionProp.numKeys; i++) {
            var currentValue = positionProp.keyValue(i);
            var nextValue = currentValue instanceof Array ? currentValue.slice(0) : [0, 0, 0];
            nextValue[0] = nextValue[0] + deltaX;
            nextValue[1] = nextValue[1] + deltaY;
            positionProp.setValueAtKey(i, nextValue);
            changedKeys.push({
                index: i,
                time: positionProp.keyTime(i),
                value: nextValue
            });
        }
    } else {
        var currentPosition = positionProp.value;
        var nextPosition = currentPosition instanceof Array ? currentPosition.slice(0) : [0, 0, 0];
        nextPosition[0] = nextPosition[0] + deltaX;
        nextPosition[1] = nextPosition[1] + deltaY;
        positionProp.setValue(nextPosition);
        changedKeys.push({
            index: 0,
            time: null,
            value: nextPosition
        });
    }

    return {
        property: positionProp,
        changedKeys: changedKeys
    };
}

function scaleLayerScaleKeys(layer, scaleRatioX, scaleRatioY) {
    var transform = layer.property("ADBE Transform Group");
    if (!transform) {
        throw new Error("Transform group not found on layer: " + layer.name);
    }
    var scaleProp = transform.property("ADBE Scale");
    if (!scaleProp) {
        throw new Error("Scale property not found on layer: " + layer.name);
    }

    var changedKeys = [];
    if (scaleProp.numKeys > 0) {
        for (var i = 1; i <= scaleProp.numKeys; i++) {
            var currentValue = scaleProp.keyValue(i);
            var nextValue = currentValue instanceof Array ? currentValue.slice(0) : [100, 100, 100];
            nextValue[0] = nextValue[0] * scaleRatioX;
            nextValue[1] = nextValue[1] * scaleRatioY;
            scaleProp.setValueAtKey(i, nextValue);
            changedKeys.push({
                index: i,
                time: scaleProp.keyTime(i),
                value: nextValue
            });
        }
    } else {
        var currentScale = scaleProp.value;
        var nextScale = currentScale instanceof Array ? currentScale.slice(0) : [100, 100, 100];
        nextScale[0] = nextScale[0] * scaleRatioX;
        nextScale[1] = nextScale[1] * scaleRatioY;
        scaleProp.setValue(nextScale);
        changedKeys.push({
            index: 0,
            time: null,
            value: nextScale
        });
    }

    return {
        property: scaleProp,
        changedKeys: changedKeys
    };
}

function nudgeLayerPositionKeys(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var deltaX = args && args.deltaX !== undefined && args.deltaX !== null ? parseFloat(args.deltaX) : 0;
        var deltaY = args && args.deltaY !== undefined && args.deltaY !== null ? parseFloat(args.deltaY) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var beforeGeometry = buildLayerGeometrySummary(layer, timeInSeconds);
        var result = offsetLayerPositionKeys(layer, deltaX, deltaY);
        var afterGeometry = buildLayerGeometrySummary(layer, timeInSeconds);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                delta: {
                    x: deltaX,
                    y: deltaY
                },
                changedKeys: result.changedKeys,
                before: beforeGeometry,
                after: afterGeometry
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function cleanupDuplicateTextLayers(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var preferredLayerName = args && args.preferredLayerName ? String(args.preferredLayerName) : "";
        var targetText = args && args.text ? String(args.text) : "";
        var removeOthers = !!(args && args.removeOthers);
        var dryRun = !!(args && args.dryRun);
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var keepMode = args && args.keepMode ? String(args.keepMode) : "highest_opacity";

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        function normalizeText(value) {
            return String(value || "").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
        }

        var groups = {};
        for (var i = 1; i <= comp.numLayers; i++) {
            var layer = comp.layer(i);
            if (!(layer instanceof TextLayer)) {
                continue;
            }
            var sourceTextProp = layer.property("Source Text");
            var textValue = sourceTextProp && sourceTextProp.value ? sourceTextProp.value.text : "";
            var normalized = normalizeText(textValue);
            if (!normalized) {
                continue;
            }
            if (targetText && normalizeText(targetText) !== normalized) {
                continue;
            }
            if (!groups[normalized]) {
                groups[normalized] = [];
            }
            groups[normalized].push({
                layer: layer,
                opacity: getLayerOpacityAtTime(layer, timeInSeconds)
            });
        }

        var cleanedGroups = [];
        for (var key in groups) {
            if (!groups.hasOwnProperty(key)) {
                continue;
            }
            var entries = groups[key];
            if (entries.length < 2) {
                continue;
            }

            var keepEntry = null;
            if (preferredLayerName) {
                for (var preferredIndex = 0; preferredIndex < entries.length; preferredIndex++) {
                    if (entries[preferredIndex].layer.name === preferredLayerName) {
                        keepEntry = entries[preferredIndex];
                        break;
                    }
                }
            }

            if (!keepEntry) {
                entries.sort(function(a, b) {
                    if (keepMode === "topmost") {
                        return a.layer.index - b.layer.index;
                    }
                    if (keepMode === "bottommost") {
                        return b.layer.index - a.layer.index;
                    }
                    if (b.opacity !== a.opacity) {
                        return b.opacity - a.opacity;
                    }
                    return a.layer.index - b.layer.index;
                });
                keepEntry = entries[0];
            }

            var disabled = [];
            var removed = [];
            for (var entryIndex = 0; entryIndex < entries.length; entryIndex++) {
                var entry = entries[entryIndex];
                if (entry.layer.index === keepEntry.layer.index) {
                    continue;
                }
                if (!dryRun) {
                    if (removeOthers) {
                        entry.layer.remove();
                        removed.push(entry.layer.name);
                    } else {
                        entry.layer.enabled = false;
                        disabled.push(entry.layer.name);
                    }
                } else {
                    if (removeOthers) {
                        removed.push(entry.layer.name);
                    } else {
                        disabled.push(entry.layer.name);
                    }
                }
            }

            cleanedGroups.push({
                text: key,
                keptLayerName: keepEntry.layer.name,
                keptLayerIndex: keepEntry.layer.index,
                disabled: disabled,
                removed: removed
            });
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                preferredLayerName: preferredLayerName || null,
                keepMode: keepMode,
                removeOthers: removeOthers,
                dryRun: dryRun,
                cleanedGroups: cleanedGroups
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function alignTextGap(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var leftLayerName = args && args.leftLayerName ? String(args.leftLayerName) : "";
        var leftLayerIndex = args && args.leftLayerIndex ? parseInt(args.leftLayerIndex, 10) : 0;
        var rightLayerName = args && args.rightLayerName ? String(args.rightLayerName) : "";
        var rightLayerIndex = args && args.rightLayerIndex ? parseInt(args.rightLayerIndex, 10) : 0;
        var gapPx = args && args.gapPx !== undefined && args.gapPx !== null ? parseFloat(args.gapPx) : 80;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var nudgeAllPositionKeys = args && args.nudgeAllPositionKeys === false ? false : true;

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var leftLayer = findLayerInComp(comp, leftLayerName, leftLayerIndex);
        var rightLayer = findLayerInComp(comp, rightLayerName, rightLayerIndex);
        if (!leftLayer || !rightLayer) {
            throw new Error("Both left and right layers are required.");
        }

        var leftBounds = computeLayerBoundsAtTime(leftLayer, timeInSeconds).pixelBounds;
        var beforeGeometry = buildLayerGeometrySummary(rightLayer, timeInSeconds);
        var rightBounds = beforeGeometry.pixelBounds;
        var deltaX = (leftBounds.right + gapPx) - rightBounds.left;

        var changedKeys = [];
        if (nudgeAllPositionKeys) {
            changedKeys = offsetLayerPositionKeys(rightLayer, deltaX, 0).changedKeys;
        } else {
            var transform = rightLayer.property("ADBE Transform Group");
            if (!transform || !transform.property("ADBE Position")) {
                throw new Error("Position property not found on layer: " + rightLayer.name);
            }
            var positionProp = transform.property("ADBE Position");
            var currentPosition = positionProp.value;
            var nextPosition = currentPosition instanceof Array ? currentPosition.slice(0) : [0, 0, 0];
            nextPosition[0] = nextPosition[0] + deltaX;
            positionProp.setValue(nextPosition);
            changedKeys.push({
                index: 0,
                time: null,
                value: nextPosition
            });
        }

        var afterGeometry = buildLayerGeometrySummary(rightLayer, timeInSeconds);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                leftLayer: {
                    name: leftLayer.name,
                    index: leftLayer.index,
                    bounds: leftBounds
                },
                rightLayer: {
                    name: rightLayer.name,
                    index: rightLayer.index
                },
                gapPx: gapPx,
                deltaX: deltaX,
                changedKeys: changedKeys,
                before: beforeGeometry,
                after: afterGeometry
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function fitBackgroundBoxToText(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var textLayerName = args && args.textLayerName ? String(args.textLayerName) : "";
        var textLayerIndex = args && args.textLayerIndex ? parseInt(args.textLayerIndex, 10) : 0;
        var boxLayerName = args && args.boxLayerName ? String(args.boxLayerName) : "";
        var boxLayerIndex = args && args.boxLayerIndex ? parseInt(args.boxLayerIndex, 10) : 0;
        var horizontalPadding = args && args.horizontalPadding !== undefined && args.horizontalPadding !== null
            ? parseFloat(args.horizontalPadding)
            : 120;
        var verticalPadding = args && args.verticalPadding !== undefined && args.verticalPadding !== null
            ? parseFloat(args.verticalPadding)
            : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var adjustHeight = !!(args && args.adjustHeight);
        var recenterToText = args && args.recenterToText === false ? false : true;
        var dryRun = !!(args && args.dryRun);

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var textLayer = findLayerInComp(comp, textLayerName, textLayerIndex);
        var boxLayer = findLayerInComp(comp, boxLayerName, boxLayerIndex);
        if (!textLayer || !boxLayer) {
            throw new Error("Both textLayer and boxLayer are required.");
        }

        var textBounds = computeLayerBoundsAtTime(textLayer, timeInSeconds).pixelBounds;
        var boxBefore = buildLayerGeometrySummary(boxLayer, timeInSeconds);
        var boxBounds = boxBefore.pixelBounds;
        if (!textBounds || !boxBounds || boxBounds.width <= 0 || boxBounds.height <= 0) {
            throw new Error("Could not resolve usable bounds for text or box layer.");
        }

        var desiredWidth = textBounds.width + (horizontalPadding * 2);
        var desiredHeight = adjustHeight ? (textBounds.height + (verticalPadding * 2)) : boxBounds.height;
        var scaleRatioX = desiredWidth / boxBounds.width;
        var scaleRatioY = adjustHeight ? (desiredHeight / boxBounds.height) : 1;

        var scaleResult = { changedKeys: [] };
        if (!dryRun) {
            scaleResult = scaleLayerScaleKeys(boxLayer, scaleRatioX, scaleRatioY);
        }
        var boxAfterScale = !dryRun
            ? buildLayerGeometrySummary(boxLayer, timeInSeconds)
            : boxBefore;
        var positionResult = null;
        if (!dryRun && recenterToText) {
            var deltaX = textBounds.center.x - boxAfterScale.pixelBounds.center.x;
            var deltaY = textBounds.center.y - boxAfterScale.pixelBounds.center.y;
            positionResult = offsetLayerPositionKeys(boxLayer, deltaX, deltaY);
        }
        var boxAfter = !dryRun ? buildLayerGeometrySummary(boxLayer, timeInSeconds) : boxBefore;

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                textLayerName: textLayer.name,
                textLayerIndex: textLayer.index,
                boxLayerName: boxLayer.name,
                boxLayerIndex: boxLayer.index,
                timeInSeconds: timeInSeconds,
                requested: {
                    horizontalPadding: horizontalPadding,
                    verticalPadding: verticalPadding,
                    adjustHeight: adjustHeight,
                    recenterToText: recenterToText,
                    dryRun: dryRun
                },
                before: {
                    textBounds: textBounds,
                    boxBounds: boxBounds
                },
                after: {
                    boxBounds: boxAfter.pixelBounds
                },
                applied: {
                    scaleRatioX: scaleRatioX,
                    scaleRatioY: scaleRatioY,
                    scaleKeys: scaleResult.changedKeys,
                    positionKeys: positionResult ? positionResult.changedKeys : []
                }
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}


/**
 * Sets an expression for a specific property on a layer.
 * @param {number} compIndex - The index of the composition (1-based).
 * @param {number} layerIndex - The index of the layer within the composition (1-based).
 * @param {string} propertyName - The name of the property (e.g., "Position", "Scale", "Rotation", "Opacity").
 * @param {string} expressionString - The JavaScript expression string. Use "" to remove expression.
 * @returns {string} JSON string indicating success or error.
 */
function setLayerExpression(compIndex, layerIndex, propertyName, expressionString) {
    try {
         // Adjust indices to be 0-based for ExtendScript arrays
        var comp = app.project.items[compIndex];
         if (!comp || !(comp instanceof CompItem)) {
            return JSON.stringify({ success: false, message: "Composition not found at index " + compIndex });
        }
        var layer = comp.layers[layerIndex];
         if (!layer) {
            return JSON.stringify({ success: false, message: "Layer not found at index " + layerIndex + " in composition '" + comp.name + "'"});
        }

        var transformGroup = layer.property("Transform");
         if (!transformGroup) {
             // Allow expressions on non-transformable layers if property exists elsewhere
             // return JSON.stringify({ success: false, message: "Transform properties not found for layer '" + layer.name + "' (type: " + layer.matchName + ")." });
        }

        var property = transformGroup ? transformGroup.property(propertyName) : null;
         if (!property) {
            // Check other common property groups if not in Transform
             if (layer.property("Effects") && layer.property("Effects").property(propertyName)) {
                 property = layer.property("Effects").property(propertyName);
             } else if (layer.property("Text") && layer.property("Text").property(propertyName)) {
                 property = layer.property("Text").property(propertyName);
             } // Add more groups if needed

            if (!property) {
                 return JSON.stringify({ success: false, message: "Property '" + propertyName + "' not found on layer '" + layer.name + "'." });
            }
        }

        if (!property.canSetExpression) {
            return JSON.stringify({ success: false, message: "Property '" + propertyName + "' does not support expressions." });
        }

        property.expression = expressionString;

        var action = expressionString === "" ? "removed" : "set";
        return JSON.stringify({ success: true, message: "Expression " + action + " for '" + propertyName + "' on layer '" + layer.name + "'." });
    } catch (e) {
        return JSON.stringify({ success: false, message: "Error setting expression: " + e.toString() + " (Line: " + e.line + ")" });
    }
}

// --- applyEffect (from applyEffect.jsx) ---
function applyEffect(args) {
    try {
        // Extract parameters
        var compIndex = args.compIndex || 1; // Default to first comp
        var layerIndex = args.layerIndex || 1; // Default to first layer
        var effectName = args.effectName; // Name of the effect to apply
        var effectMatchName = args.effectMatchName; // After Effects internal name (more reliable)
        var effectCategory = args.effectCategory || ""; // Optional category for filtering
        var presetPath = args.presetPath; // Optional path to an effect preset
        var effectSettings = args.effectSettings || {}; // Optional effect parameters
        
        if (!effectName && !effectMatchName && !presetPath) {
            throw new Error("You must specify either effectName, effectMatchName, or presetPath");
        }
        
        // Find the composition by index
        var comp = app.project.item(compIndex);
        if (!comp || !(comp instanceof CompItem)) {
            throw new Error("Composition not found at index " + compIndex);
        }
        
        // Find the layer by index
        var layer = comp.layer(layerIndex);
        if (!layer) {
            throw new Error("Layer not found at index " + layerIndex + " in composition '" + comp.name + "'");
        }
        
        var effectResult;
        
        // Apply preset if a path is provided
        if (presetPath) {
            var presetFile = new File(presetPath);
            if (!presetFile.exists) {
                throw new Error("Effect preset file not found: " + presetPath);
            }
            
            // Apply the preset to the layer
            layer.applyPreset(presetFile);
            effectResult = {
                type: "preset",
                name: presetPath.split('/').pop().split('\\').pop(),
                applied: true
            };
        }
        // Apply effect by match name (more reliable method)
        else if (effectMatchName) {
            var effect = layer.Effects.addProperty(effectMatchName);
            effectResult = {
                type: "effect",
                name: effect.name,
                matchName: effect.matchName,
                index: effect.propertyIndex
            };
            
            // Apply settings if provided
            applyEffectSettings(effect, effectSettings);
        }
        // Apply effect by display name
        else {
            // Get the effect from the Effect menu
            var effect = layer.Effects.addProperty(effectName);
            effectResult = {
                type: "effect",
                name: effect.name,
                matchName: effect.matchName,
                index: effect.propertyIndex
            };
            
            // Apply settings if provided
            applyEffectSettings(effect, effectSettings);
        }
        
        return JSON.stringify({
            status: "success",
            message: "Effect applied successfully",
            effect: effectResult,
            layer: {
                name: layer.name,
                index: layerIndex
            },
            composition: {
                name: comp.name,
                index: compIndex
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({
            status: "error",
            message: error.toString()
        }, null, 2);
    }
}

// Helper function to apply effect settings
function applyEffectSettings(effect, settings) {
    // Skip if no settings are provided
    if (!settings || Object.keys(settings).length === 0) {
        return;
    }
    
    // Iterate through all provided settings
    for (var propName in settings) {
        if (settings.hasOwnProperty(propName)) {
            try {
                // Find the property in the effect
                var property = null;
                
                // Try direct property access first
                try {
                    property = effect.property(propName);
                } catch (e) {
                    // If direct access fails, search through all properties
                    for (var i = 1; i <= effect.numProperties; i++) {
                        var prop = effect.property(i);
                        if (prop.name === propName) {
                            property = prop;
                            break;
                        }
                    }
                }
                
                // Set the property value if found
                if (property && property.setValue) {
                    property.setValue(settings[propName]);
                }
            } catch (e) {
                // Log error but continue with other properties
                $.writeln("Error setting effect property '" + propName + "': " + e.toString());
            }
        }
    }
}

// --- applyEffectTemplate (from applyEffectTemplate.jsx) ---
function applyEffectTemplate(args) {
    try {
        // Extract parameters
        var compIndex = args.compIndex || 1; // Default to first comp
        var layerIndex = args.layerIndex || 1; // Default to first layer
        var templateName = args.templateName; // Name of the template to apply
        var customSettings = args.customSettings || {}; // Optional customizations
        
        if (!templateName) {
            throw new Error("You must specify a templateName");
        }
        
        // Find the composition by index
        var comp = app.project.item(compIndex);
        if (!comp || !(comp instanceof CompItem)) {
            throw new Error("Composition not found at index " + compIndex);
        }
        
        // Find the layer by index
        var layer = comp.layer(layerIndex);
        if (!layer) {
            throw new Error("Layer not found at index " + layerIndex + " in composition '" + comp.name + "'");
        }
        
        // Template definitions
        var templates = {
            // Blur effects
            "gaussian-blur": {
                effectMatchName: "ADBE Gaussian Blur 2",
                settings: {
                    "Blurriness": customSettings.blurriness || 20
                }
            },
            "directional-blur": {
                effectMatchName: "ADBE Directional Blur",
                settings: {
                    "Direction": customSettings.direction || 0,
                    "Blur Length": customSettings.length || 10
                }
            },
            
            // Color correction effects
            "color-balance": {
                effectMatchName: "ADBE Color Balance (HLS)",
                settings: {
                    "Hue": customSettings.hue || 0,
                    "Lightness": customSettings.lightness || 0,
                    "Saturation": customSettings.saturation || 0
                }
            },
            "brightness-contrast": {
                effectMatchName: "ADBE Brightness & Contrast 2",
                settings: {
                    "Brightness": customSettings.brightness || 0,
                    "Contrast": customSettings.contrast || 0,
                    "Use Legacy": false
                }
            },
            "curves": {
                effectMatchName: "ADBE CurvesCustom",
                // Curves are complex and would need special handling
            },
            
            // Stylistic effects
            "glow": {
                effectMatchName: "ADBE Glow",
                settings: {
                    "Glow Threshold": customSettings.threshold || 50,
                    "Glow Radius": customSettings.radius || 15,
                    "Glow Intensity": customSettings.intensity || 1
                }
            },
            "drop-shadow": {
                effectMatchName: "ADBE Drop Shadow",
                settings: {
                    "Shadow Color": customSettings.color || [0, 0, 0, 1],
                    "Opacity": customSettings.opacity || 50,
                    "Direction": customSettings.direction || 135,
                    "Distance": customSettings.distance || 10,
                    "Softness": customSettings.softness || 10
                }
            },
            
            // Common effect chains
            "cinematic-look": {
                effects: [
                    {
                        effectMatchName: "ADBE CurvesCustom",
                        settings: {}
                    },
                    {
                        effectMatchName: "ADBE Vibrance",
                        settings: {
                            "Vibrance": 15,
                            "Saturation": -5
                        }
                    }
                ]
            },
            "text-pop": {
                effects: [
                    {
                        effectMatchName: "ADBE Drop Shadow",
                        settings: {
                            "Shadow Color": [0, 0, 0, 1],
                            "Opacity": 75,
                            "Distance": 5,
                            "Softness": 10
                        }
                    },
                    {
                        effectMatchName: "ADBE Glow",
                        settings: {
                            "Glow Threshold": 50,
                            "Glow Radius": 10,
                            "Glow Intensity": 1.5
                        }
                    }
                ]
            }
        };
        
        // Check if the requested template exists
        var template = templates[templateName];
        if (!template) {
            var availableTemplates = Object.keys(templates).join(", ");
            throw new Error("Template '" + templateName + "' not found. Available templates: " + availableTemplates);
        }
        
        var appliedEffects = [];
        
        // Apply single effect or multiple effects based on template structure
        if (template.effectMatchName) {
            // Single effect template
            var effect = layer.Effects.addProperty(template.effectMatchName);
            
            // Apply settings
            for (var propName in template.settings) {
                try {
                    var property = effect.property(propName);
                    if (property) {
                        property.setValue(template.settings[propName]);
                    }
                } catch (e) {
                    $.writeln("Warning: Could not set " + propName + " on effect " + effect.name + ": " + e);
                }
            }
            
            appliedEffects.push({
                name: effect.name,
                matchName: effect.matchName
            });
        } else if (template.effects) {
            // Multiple effects template
            for (var i = 0; i < template.effects.length; i++) {
                var effectData = template.effects[i];
                var effect = layer.Effects.addProperty(effectData.effectMatchName);
                
                // Apply settings
                for (var propName in effectData.settings) {
                    try {
                        var property = effect.property(propName);
                        if (property) {
                            property.setValue(effectData.settings[propName]);
                        }
                    } catch (e) {
                        $.writeln("Warning: Could not set " + propName + " on effect " + effect.name + ": " + e);
                    }
                }
                
                appliedEffects.push({
                    name: effect.name,
                    matchName: effect.matchName
                });
            }
        }
        
        return JSON.stringify({
            status: "success",
            message: "Effect template '" + templateName + "' applied successfully",
            appliedEffects: appliedEffects,
            layer: {
                name: layer.name,
                index: layerIndex
            },
            composition: {
                name: comp.name,
                index: compIndex
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({
            status: "error",
            message: error.toString()
        }, null, 2);
    }
}

// --- End of Function Definitions ---

// --- Bridge test function to verify communication and effects application ---
function bridgeTestEffects(args) {
    try {
        var compIndex = (args && args.compIndex) ? args.compIndex : 1;
        var layerIndex = (args && args.layerIndex) ? args.layerIndex : 1;

        // Apply a light Gaussian Blur
        var blurRes = JSON.parse(applyEffect({
            compIndex: compIndex,
            layerIndex: layerIndex,
            effectMatchName: "ADBE Gaussian Blur 2",
            effectSettings: { "Blurriness": 5 }
        }));

        // Apply a simple drop shadow via template
        var shadowRes = JSON.parse(applyEffectTemplate({
            compIndex: compIndex,
            layerIndex: layerIndex,
            templateName: "drop-shadow"
        }));

        return JSON.stringify({
            status: "success",
            message: "Bridge test effects applied.",
            results: [blurRes, shadowRes]
        }, null, 2);
    } catch (e) {
        return JSON.stringify({ status: "error", message: e.toString() }, null, 2);
    }
}

// JSON polyfill for ExtendScript (when JSON is undefined)
if (typeof JSON === "undefined") {
    JSON = {};
}
if (typeof JSON.parse !== "function") {
    JSON.parse = function (text) {
        // Safe-ish fallback for trusted input (our own command file)
        return eval("(" + text + ")");
    };
}
if (typeof JSON.stringify !== "function") {
    (function () {
        function esc(str) {
            return (str + "")
                .replace(/\\/g, "\\\\")
                .replace(/"/g, '\\"')
                .replace(/\n/g, "\\n")
                .replace(/\r/g, "\\r")
                .replace(/\t/g, "\\t");
        }
        function toJSON(val) {
            if (val === null) return "null";
            var t = typeof val;
            if (t === "number" || t === "boolean") return String(val);
            if (t === "string") return '"' + esc(val) + '"';
            if (val instanceof Array) {
                var a = [];
                for (var i = 0; i < val.length; i++) a.push(toJSON(val[i]));
                return "[" + a.join(",") + "]";
            }
            if (t === "object") {
                var props = [];
                for (var k in val) {
                    if (val.hasOwnProperty(k) && typeof val[k] !== "function" && typeof val[k] !== "undefined") {
                        props.push('"' + esc(k) + '":' + toJSON(val[k]));
                    }
                }
                return "{" + props.join(",") + "}";
            }
            return "null";
        }
        JSON.stringify = function (value, _replacer, _space) {
            return toJSON(value);
        };
    })();
}

$.global.AfterEffectsBridgeRuntimeState = $.global.AfterEffectsBridgeRuntimeState || {};
var runtimeState = $.global.AfterEffectsBridgeRuntimeState;
runtimeState.healthState = runtimeState.healthState || "healthy";
runtimeState.lastErrorMessage = runtimeState.lastErrorMessage || null;

// Detect AE version (AE 2025 = version 25.x, AE 2026 = version 26.x)
var aeVersion = parseFloat(app.version);
var isAE2025OrLater = aeVersion >= 25.0;
var isDockedHost = (container && container instanceof Panel);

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

function getClockTimestamp() {
    var d = new Date();
    function pad(value) {
        return value < 10 ? "0" + value : String(value);
    }
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
}

function appendTrace(message) {
    try {
        var traceFile = new File(getBridgeFolderPath() + "/bridge-trace.log");
        traceFile.encoding = "UTF-8";
        if (traceFile.open("a")) {
            traceFile.writeln(getClockTimestamp() + " " + message);
            traceFile.close();
        }
    } catch (e) {}
}

var panel = isDockedHost
    ? container
    : new Window("palette", "After Effects Bridge", undefined, { resizeable: true });
panel.orientation = "column";
panel.alignChildren = ["fill", "top"];
panel.spacing = isDockedHost ? 8 : 10;
panel.margins = isDockedHost ? 12 : 16;
panel.preferredSize = isDockedHost ? [420, 360] : [420, 520];
panel.minimumSize = [360, isDockedHost ? 220 : 260];

var titleText = panel.add("statictext", undefined, isDockedHost ? "AE Bridge" : "After Effects Bridge");
titleText.alignment = ["fill", "top"];

var subtitleText = panel.add("statictext", undefined, isDockedHost
    ? "Docked utility panel for MCP-driven After Effects work."
    : "Utility window for MCP-driven After Effects work.");
subtitleText.alignment = ["fill", "top"];
subtitleText.visible = !isDockedHost;

var liveStatusRow = panel.add("group");
liveStatusRow.orientation = "column";
liveStatusRow.alignChildren = ["fill", "top"];
liveStatusRow.spacing = 2;
var liveStatusText = liveStatusRow.add("statictext", undefined, "[STARTING]");
liveStatusText.alignment = ["fill", "top"];
var liveMetaText = liveStatusRow.add("statictext", undefined, "Waiting for bridge heartbeat...");
liveMetaText.alignment = ["fill", "top"];
liveStatusRow.visible = isDockedHost;

var quickActionsPanel = panel.add("panel", undefined, "Quick Actions");
quickActionsPanel.orientation = "column";
quickActionsPanel.alignChildren = ["fill", "top"];
quickActionsPanel.margins = 12;
quickActionsPanel.spacing = 8;

var quickButtonRow = quickActionsPanel.add("group");
quickButtonRow.orientation = "row";
quickButtonRow.alignChildren = ["fill", "center"];
quickButtonRow.spacing = 8;
var checkButton = quickButtonRow.add("button", undefined, "Check Now");
var reloadButton = quickButtonRow.add("button", undefined, "Reload Bridge");
var openFolderButton = quickButtonRow.add("button", undefined, "Open Bridge Folder");

checkButton.preferredSize.width = 96;
reloadButton.preferredSize.width = 110;
openFolderButton.preferredSize.width = 136;
if (isDockedHost) {
    openFolderButton.visible = false;
    openFolderButton.maximumSize = [0, 0];
    openFolderButton.minimumSize = [0, 0];
}

function createCollapsibleSection(parent, title, expandedByDefault) {
    var section = parent.add("panel", undefined, title);
    section.orientation = "column";
    section.alignChildren = ["fill", "top"];
    section.margins = 12;
    section.spacing = 8;

    var headerRow = section.add("group");
    headerRow.orientation = "row";
    headerRow.alignChildren = ["fill", "center"];
    headerRow.spacing = 8;

    var summaryText = headerRow.add("statictext", undefined, "");
    summaryText.alignment = ["fill", "center"];
    var toggleButton = headerRow.add("button", undefined, expandedByDefault ? "Hide" : "Show");
    toggleButton.preferredSize.width = 60;

    var bodyGroup = section.add("group");
    bodyGroup.orientation = "column";
    bodyGroup.alignChildren = ["fill", "top"];
    bodyGroup.spacing = 8;

    function setExpanded(expanded) {
        bodyGroup.visible = expanded;
        if (expanded) {
            bodyGroup.maximumSize = [10000, 10000];
            bodyGroup.minimumSize = [0, 0];
            toggleButton.text = "Hide";
        } else {
            bodyGroup.maximumSize = [0, 0];
            bodyGroup.minimumSize = [0, 0];
            toggleButton.text = "Show";
        }
        safeRefreshLayout();
    }

    toggleButton.onClick = function () {
        setExpanded(!bodyGroup.visible);
    };

    setExpanded(expandedByDefault);

    return {
        section: section,
        headerRow: headerRow,
        summaryText: summaryText,
        body: bodyGroup,
        toggleButton: toggleButton,
        setExpanded: setExpanded
    };
}

var sessionSection = createCollapsibleSection(panel, "Session", !isDockedHost);
var statusText = sessionSection.summaryText;
safeSetUiText(statusText, "Starting...");
if (isDockedHost) {
    sessionSection.section.visible = false;
    sessionSection.section.maximumSize = [0, 0];
    sessionSection.section.minimumSize = [0, 0];
}

var cacheSection = createCollapsibleSection(panel, "Cache", false);
safeSetUiText(cacheSection.summaryText, "Scanning cache usage...");

var refreshCacheButton = cacheSection.headerRow.add("button", undefined, "Refresh");
var clearCacheButton = cacheSection.headerRow.add("button", undefined, "Clear");
refreshCacheButton.preferredSize.width = 72;
clearCacheButton.preferredSize.width = 64;

var cacheHintText = cacheSection.body.add("statictext", undefined, "Refresh to inspect cache usage. Clear only removes detected AE/Adobe cache folders.");
cacheHintText.alignment = ["fill", "top"];

var cacheDetailsText = cacheSection.body.add("edittext", undefined, "", { multiline: true, readonly: true });
cacheDetailsText.alignment = ["fill", "top"];
cacheDetailsText.preferredSize.height = isDockedHost ? 56 : 74;
cacheDetailsText.minimumSize.height = isDockedHost ? 48 : 64;
cacheDetailsText.text = "Cache summary will appear here.";

var bridgeFolderGroup = sessionSection.body.add("group");
bridgeFolderGroup.orientation = "column";
bridgeFolderGroup.alignChildren = ["fill", "top"];
bridgeFolderGroup.spacing = 2;
bridgeFolderGroup.add("statictext", undefined, "Bridge folder");
var bridgeFolderText = bridgeFolderGroup.add("edittext", undefined, "", { readonly: true });
bridgeFolderText.alignment = ["fill", "top"];

var metaGrid = sessionSection.body.add("group");
metaGrid.orientation = "column";
metaGrid.alignChildren = ["fill", "top"];
metaGrid.spacing = 4;

function addMetaRow(parent, label) {
    var row = parent.add("group");
    row.orientation = "row";
    row.alignChildren = ["left", "center"];
    row.spacing = 8;
    var labelText = row.add("statictext", undefined, label);
    labelText.preferredSize = [90, 20];
    var valueText = row.add("statictext", undefined, "-");
    valueText.alignment = ["fill", "center"];
    return valueText;
}

var pollValueText = addMetaRow(metaGrid, "Polling");
var runtimeValueText = addMetaRow(metaGrid, "Runtime");
var reloadModeValueText = addMetaRow(metaGrid, "Reload");
var activeCompValueText = addMetaRow(metaGrid, "Active comp");
var lastCommandValueText = addMetaRow(metaGrid, "Last command");
var lastResultValueText = addMetaRow(metaGrid, "Last update");

var advancedSection = createCollapsibleSection(panel, "Advanced", false);
safeSetUiText(advancedSection.summaryText, "Bridge options");

var autoRunCheckbox = advancedSection.body.add("checkbox", undefined, "Auto-run commands");
autoRunCheckbox.value = true;

var controlsHintText = advancedSection.body.add("statictext", undefined, "Primary actions stay pinned above. Use Clear Log here when you need to reset the session output.");
controlsHintText.alignment = ["fill", "top"];

var warningText = advancedSection.body.add("statictext", undefined, isDockedHost
    ? "This panel is docked in the AE workspace. Keep it visible while we work."
    : "If you want it docked, open it from Window > mcp-bridge-auto.jsx and drag the tab into the AE workspace.");
warningText.alignment = ["fill", "top"];

var utilityButtonRow = advancedSection.body.add("group");
utilityButtonRow.orientation = "row";
utilityButtonRow.alignChildren = ["left", "center"];
utilityButtonRow.spacing = 8;
var clearLogButton = utilityButtonRow.add("button", undefined, "Clear Log");
var openFolderAdvancedButton = utilityButtonRow.add("button", undefined, "Open Folder");
openFolderAdvancedButton.preferredSize.width = 96;

var logSection = createCollapsibleSection(panel, "Command Log", !isDockedHost);
safeSetUiText(logSection.summaryText, "Recent bridge activity");
logSection.section.alignment = ["fill", "fill"];
logSection.body.alignment = ["fill", "fill"];
var logText = logSection.body.add("edittext", undefined, "", {multiline: true, readonly: true});
logText.alignment = ["fill", "fill"];
logText.preferredSize.height = 140;
logText.minimumSize.height = 110;
if (isDockedHost) {
    logSection.section.visible = false;
    logSection.section.maximumSize = [0, 0];
    logSection.section.minimumSize = [0, 0];
}

// Check interval (ms)
var checkInterval = 2000;
var isChecking = false;
var lastCommandName = "-";
var lastUpdateText = "-";
var logLines = [];
var runtimeManifest = AfterEffectsBridgeRuntime.manifest || {};
var runtimeAutoReloadIntervalMs = (loaderApi && loaderApi.autoReloadIntervalMs) ? loaderApi.autoReloadIntervalMs : 1500;
var runtimeAutoReloadEnabled = !!(loaderApi && loaderApi.reload && loaderApi.runtimePath);

function getLoaderVersion() {
    return loaderApi && loaderApi.loaderVersion ? String(loaderApi.loaderVersion) : "legacy";
}

function getRuntimeVersion() {
    return runtimeManifest.runtimeVersion ? String(runtimeManifest.runtimeVersion) : "unknown";
}

function getRuntimeCapabilities() {
    return runtimeManifest.capabilities || [];
}

function getReloadModeLabel() {
    if (runtimeAutoReloadEnabled) {
        return "Auto (" + (runtimeAutoReloadIntervalMs / 1000) + "s)";
    }
    return "Manual";
}

function safeRefreshFile(file) {
    try {
        if (file && typeof file.refresh === "function") {
            file.refresh();
        }
    } catch (e) {}
    return file;
}

function getRuntimeSelfWatchSignature() {
    try {
        if (!(loaderApi && loaderApi.runtimePath)) {
            return "missing-runtime-path";
        }

        var runtimeFile = new File(loaderApi.runtimePath);
        safeRefreshFile(runtimeFile);
        if (!runtimeFile.exists) {
            return "missing";
        }

        var modifiedToken = "unknown";
        try {
            if (runtimeFile.modified && runtimeFile.modified.getTime) {
                modifiedToken = String(runtimeFile.modified.getTime());
            } else if (runtimeFile.modified) {
                modifiedToken = String(runtimeFile.modified);
            }
        } catch (e) {}

        var sizeToken = "0";
        try {
            sizeToken = String(runtimeFile.length || 0);
        } catch (e2) {}

        return runtimeFile.fsName + "|" + modifiedToken + "|" + sizeToken;
    } catch (error) {
        return "error:" + error.toString();
    }
}

function getBridgeFolderPath() {
    var bridgeFolder = new Folder(PROJECT_BRIDGE_ROOT);
    if (!bridgeFolder.exists) {
        bridgeFolder.create();
    }
    return bridgeFolder.fsName;
}

function ensureFolderPath(folderPath) {
    var folder = new Folder(folderPath);
    if (!folder.exists) {
        folder.create();
    }
    return folder.fsName;
}

function normalizeFsPath(pathValue) {
    if (!pathValue) {
        return "";
    }
    return String(pathValue).replace(/\\/g, "/");
}

function getEnvPath(name) {
    try {
        return normalizeFsPath($.getenv(name));
    } catch (e) {
        return "";
    }
}

function getAeVersionFolderName() {
    try {
        var match = String(app.version || "").match(/^(\d+\.\d+)/);
        if (match && match[1]) {
            return match[1];
        }
        var majorMatch = String(app.version || "").match(/^(\d+)/);
        if (majorMatch && majorMatch[1]) {
            return majorMatch[1];
        }
    } catch (e) {}
    return "25.1";
}

function readTextFile(filePath) {
    try {
        var file = new File(filePath);
        if (!file.exists) {
            return "";
        }
        file.encoding = "UTF-8";
        if (!file.open("r")) {
            return "";
        }
        var content = file.read();
        file.close();
        return content || "";
    } catch (e) {
        return "";
    }
}

function parseAeDiskCacheConfig() {
    var versionFolder = getAeVersionFolderName();
    var prefsPath = getEnvPath("APPDATA") + "/Adobe/After Effects/" + versionFolder + "/Adobe After Effects " + versionFolder + " Prefs.txt";
    var prefsText = readTextFile(prefsPath);
    var config = {
        versionFolder: versionFolder,
        prefsPath: prefsPath,
        enabled: null,
        baseFolderPath: "",
        maxSizeGb: null
    };

    if (!prefsText) {
        return config;
    }

    var enabledMatch = prefsText.match(/"Enabled 2"\s*=\s*"([^"]+)"/);
    if (enabledMatch && enabledMatch[1]) {
        config.enabled = String(enabledMatch[1]) === "1";
    }

    var folderMatch = prefsText.match(/"Folder 7"\s*=\s*"([^"]+)"/);
    if (folderMatch && folderMatch[1]) {
        config.baseFolderPath = normalizeFsPath(folderMatch[1]);
    }

    var maxSizeMatch = prefsText.match(/"Max Size 3"\s*=\s*"([^"]+)"/);
    if (maxSizeMatch && maxSizeMatch[1]) {
        var parsedMax = parseFloat(maxSizeMatch[1]);
        if (!isNaN(parsedMax)) {
            config.maxSizeGb = parsedMax;
        }
    }

    return config;
}

function listFoldersByNamePattern(parentFolder, regex) {
    var folders = [];
    if (!(parentFolder instanceof Folder) || !parentFolder.exists) {
        return folders;
    }
    var entries = parentFolder.getFiles();
    for (var i = 0; i < entries.length; i++) {
        if (entries[i] instanceof Folder && regex.test(entries[i].name)) {
            folders.push(entries[i]);
        }
    }
    return folders;
}

function uniqueFolders(folderList) {
    var seen = {};
    var normalized = [];
    for (var i = 0; i < folderList.length; i++) {
        var folder = folderList[i];
        if (!(folder instanceof Folder)) {
            continue;
        }
        var key = normalizeFsPath(folder.fsName).toLowerCase();
        if (!key || seen[key]) {
            continue;
        }
        seen[key] = true;
        normalized.push(folder);
    }
    return normalized;
}

function resolveAeDiskCacheFolders() {
    var config = parseAeDiskCacheConfig();
    var folders = [];
    var baseFolderPath = config.baseFolderPath;
    if (!baseFolderPath) {
        return {
            config: config,
            folders: folders
        };
    }

    var directFolder = new Folder(baseFolderPath);
    if (directFolder.exists && /Disk Cache/i.test(directFolder.name)) {
        folders.push(directFolder);
    }

    var versionFolder = new Folder(baseFolderPath + "/Adobe/After Effects/" + config.versionFolder);
    if (versionFolder.exists) {
        var versionMatches = listFoldersByNamePattern(versionFolder, /^Disk Cache/i);
        for (var i = 0; i < versionMatches.length; i++) {
            folders.push(versionMatches[i]);
        }
    }

    var adobeRoot = new Folder(baseFolderPath + "/Adobe/After Effects");
    if (adobeRoot.exists) {
        var children = adobeRoot.getFiles();
        for (var c = 0; c < children.length; c++) {
            if (children[c] instanceof Folder) {
                var matches = listFoldersByNamePattern(children[c], /^Disk Cache/i);
                for (var m = 0; m < matches.length; m++) {
                    folders.push(matches[m]);
                }
            }
        }
    }

    return {
        config: config,
        folders: uniqueFolders(folders)
    };
}

function getAdobeMediaCacheFolders() {
    var appDataPath = getEnvPath("APPDATA");
    var commonRoot = new Folder(appDataPath + "/Adobe/Common");
    var names = ["Media Cache", "Media Cache Files", "Peak Files", "Analyzer Cache Files"];
    var folders = [];
    for (var i = 0; i < names.length; i++) {
        var folder = new Folder(commonRoot.fsName + "/" + names[i]);
        if (folder.exists) {
            folders.push(folder);
        }
    }
    return folders;
}

function getFolderSizeBytes(folder) {
    var total = 0;
    if (!(folder instanceof Folder) || !folder.exists) {
        return total;
    }
    var entries = [];
    try {
        entries = folder.getFiles();
    } catch (e) {
        return total;
    }
    for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (entry instanceof Folder) {
            total += getFolderSizeBytes(entry);
        } else if (entry instanceof File) {
            try {
                total += Number(entry.length || 0);
            } catch (fileError) {}
        }
    }
    return total;
}

function formatBytes(bytesValue) {
    var bytes = Number(bytesValue || 0);
    if (bytes <= 0) {
        return "0 B";
    }
    var units = ["B", "KB", "MB", "GB", "TB"];
    var unitIndex = 0;
    while (bytes >= 1024 && unitIndex < units.length - 1) {
        bytes = bytes / 1024;
        unitIndex++;
    }
    var rounded = bytes >= 100 ? Math.round(bytes) : Math.round(bytes * 10) / 10;
    return String(rounded) + " " + units[unitIndex];
}

function formatPercent(part, whole) {
    if (!whole || whole <= 0) {
        return "-";
    }
    return String(Math.round((part / whole) * 1000) / 10) + "%";
}

function deleteEntryRecursive(entry) {
    var removedCount = 0;
    if (entry instanceof Folder) {
        var children = [];
        try {
            children = entry.getFiles();
        } catch (e) {
            return removedCount;
        }
        for (var i = 0; i < children.length; i++) {
            removedCount += deleteEntryRecursive(children[i]);
        }
        try {
            if (entry.exists) {
                entry.remove();
                removedCount++;
            }
        } catch (folderError) {}
    } else if (entry instanceof File) {
        try {
            if (entry.exists) {
                entry.remove();
                removedCount++;
            }
        } catch (fileError) {}
    }
    return removedCount;
}

function clearFolderContents(folder) {
    var removedCount = 0;
    if (!(folder instanceof Folder) || !folder.exists) {
        return removedCount;
    }
    var entries = [];
    try {
        entries = folder.getFiles();
    } catch (e) {
        return removedCount;
    }
    for (var i = 0; i < entries.length; i++) {
        removedCount += deleteEntryRecursive(entries[i]);
    }
    return removedCount;
}

function collectCacheSnapshot() {
    var diskInfo = resolveAeDiskCacheFolders();
    var mediaFolders = getAdobeMediaCacheFolders();
    var diskFolders = diskInfo.folders || [];
    var diskBytes = 0;
    var mediaBytes = 0;
    var mediaEntries = [];
    var i = 0;

    for (i = 0; i < diskFolders.length; i++) {
        diskBytes += getFolderSizeBytes(diskFolders[i]);
    }

    for (i = 0; i < mediaFolders.length; i++) {
        var mediaFolder = mediaFolders[i];
        var mediaSize = getFolderSizeBytes(mediaFolder);
        mediaBytes += mediaSize;
        mediaEntries.push({
            name: mediaFolder.name,
            path: mediaFolder.fsName,
            sizeBytes: mediaSize
        });
    }

    return {
        config: diskInfo.config,
        diskFolders: diskFolders,
        diskBytes: diskBytes,
        mediaFolders: mediaFolders,
        mediaBytes: mediaBytes,
        mediaEntries: mediaEntries
    };
}

function renderCacheSummary(snapshot) {
    var maxSizeBytes = snapshot.config && snapshot.config.maxSizeGb ? snapshot.config.maxSizeGb * 1024 * 1024 * 1024 : 0;
    var diskLabel = "Disk " + formatBytes(snapshot.diskBytes);
    if (maxSizeBytes > 0) {
        diskLabel += " / " + String(snapshot.config.maxSizeGb) + " GB (" + formatPercent(snapshot.diskBytes, maxSizeBytes) + ")";
    }
    var mediaLabel = "Media " + formatBytes(snapshot.mediaBytes);
    return diskLabel + " | " + mediaLabel;
}

function renderCacheDetails(snapshot) {
    var lines = [];
    var diskEnabled = snapshot.config && snapshot.config.enabled;
    lines.push("Disk cache: " + (diskEnabled ? "Enabled" : "Disabled/Unknown"));
    if (snapshot.diskFolders.length) {
        lines.push("Disk folders:");
        for (var i = 0; i < snapshot.diskFolders.length; i++) {
            lines.push("  - " + snapshot.diskFolders[i].fsName);
        }
    } else {
        lines.push("Disk folders: none detected");
    }
    lines.push("Adobe media cache: " + formatBytes(snapshot.mediaBytes));
    if (snapshot.mediaEntries.length) {
        for (var m = 0; m < snapshot.mediaEntries.length; m++) {
            lines.push("  - " + snapshot.mediaEntries[m].name + ": " + formatBytes(snapshot.mediaEntries[m].sizeBytes));
        }
    }
    return lines.join("\n");
}

var lastCacheSnapshot = null;

function refreshCacheStats() {
    safeSetUiText(cacheSection.summaryText, "Scanning cache usage...");
    safeSetUiText(cacheDetailsText, "Scanning cache folders...");
    safeRefreshLayout();

    var snapshot = collectCacheSnapshot();
    lastCacheSnapshot = snapshot;
    safeSetUiText(cacheSection.summaryText, renderCacheSummary(snapshot));
    safeSetUiText(cacheDetailsText, renderCacheDetails(snapshot));
    logToPanel("Cache scan complete: " + renderCacheSummary(snapshot));
    return snapshot;
}

function clearDetectedCaches() {
    var snapshot = lastCacheSnapshot || collectCacheSnapshot();
    var targetCount = snapshot.diskFolders.length + snapshot.mediaFolders.length;
    if (!targetCount) {
        alert("No cache folders were detected for this After Effects session.");
        return null;
    }

    var message = "Clear detected After Effects and Adobe media cache folders?\n\n"
        + renderCacheSummary(snapshot)
        + "\n\nThis removes only the detected cache directories, not your whole Temp folder.";
    if (!confirm(message)) {
        logToPanel("Cache clear canceled by user.");
        return null;
    }

    var removedCount = 0;
    var i = 0;
    for (i = 0; i < snapshot.diskFolders.length; i++) {
        removedCount += clearFolderContents(snapshot.diskFolders[i]);
    }
    for (i = 0; i < snapshot.mediaFolders.length; i++) {
        removedCount += clearFolderContents(snapshot.mediaFolders[i]);
    }

    logToPanel("Cache clear completed. Removed " + removedCount + " entries.");
    return refreshCacheStats();
}

function getCommandsRootPath() {
    return ensureFolderPath(getBridgeFolderPath() + "/commands");
}

function getPendingCommandsDirPath() {
    return ensureFolderPath(getCommandsRootPath() + "/pending");
}

function getInflightCommandsDirPath() {
    return ensureFolderPath(getCommandsRootPath() + "/inflight");
}

function getArchiveCommandsDirPath() {
    return ensureFolderPath(getCommandsRootPath() + "/archive");
}

function getDeadLetterCommandsDirPath() {
    return ensureFolderPath(getCommandsRootPath() + "/dead-letter");
}

function getResultsDirPath() {
    return ensureFolderPath(getBridgeFolderPath() + "/results");
}

function ensureTransportFolders() {
    ensureFolderPath(getBridgeFolderPath());
    ensureFolderPath(getCommandsRootPath());
    ensureFolderPath(getPendingCommandsDirPath());
    ensureFolderPath(getInflightCommandsDirPath());
    ensureFolderPath(getArchiveCommandsDirPath());
    ensureFolderPath(getDeadLetterCommandsDirPath());
    ensureFolderPath(getResultsDirPath());
}

// Legacy command/result files stay for one release for backward compatibility.
function getCommandFilePath() {
    return getBridgeFolderPath() + "/ae_command.json";
}

function getResultFilePath() {
    return getBridgeFolderPath() + "/ae_mcp_result.json";
}

function getHeartbeatFilePath() {
    return getBridgeFolderPath() + "/heartbeat.json";
}

function setRuntimeHealthState(state, message) {
    runtimeState.healthState = state || "healthy";
    runtimeState.lastErrorMessage = message || null;
    runtimeState.lastHealthStateAtIso = getIsoTimestamp();
}

function getHeartbeatBackupFilePath() {
    return getBridgeFolderPath() + "/heartbeat.last.json";
}

function getNowEpochMs() {
    try {
        return (new Date()).getTime();
    } catch (e) {
        return 0;
    }
}

function readJsonFile(filePath) {
    try {
        var file = new File(filePath);
        if (!file.exists) {
            return null;
        }
        file.encoding = "UTF-8";
        if (!file.open("r")) {
            return null;
        }
        var content = file.read();
        file.close();
        if (!content) {
            return null;
        }
        return (typeof JSON !== "undefined" && JSON.parse)
            ? JSON.parse(content)
            : eval("(" + content + ")");
    } catch (e) {
        return null;
    }
}

function writeJsonFile(filePath, payload) {
    var file = new File(filePath);
    if (file.parent) {
        ensureFolderPath(file.parent.fsName);
    }
    var tempPath = file.fsName + ".tmp";
    var tempFile = new File(tempPath);
    tempFile.encoding = "UTF-8";
    if (!tempFile.open("w")) {
        throw new Error("Failed to open JSON temp file for writing: " + tempFile.fsName);
    }
    tempFile.write(safeJsonStringify(payload));
    tempFile.close();
    if (file.exists) {
        try {
            file.remove();
        } catch (removeError) {}
    }
    if (!tempFile.copy(file.fsName)) {
        throw new Error("Failed to move JSON temp file into place: " + file.fsName);
    }
    tempFile.remove();
}

function safeJsonStringify(payload) {
    try {
        var serialized = JSON.stringify(payload, null, 2);
        if (typeof serialized === "string") {
            return serialized;
        }
    } catch (stringifyError) {}

    return JSON.stringify({
        status: "error",
        message: "Bridge attempted to write a non-serializable payload.",
        payloadType: typeof payload
    }, null, 2);
}

function removeFileIfExists(filePath) {
    try {
        var file = new File(filePath);
        if (file.exists) {
            file.remove();
        }
    } catch (e) {}
}

function moveFilePath(sourcePath, destinationPath) {
    var sourceFile = new File(sourcePath);
    if (!sourceFile.exists) {
        return false;
    }

    var destinationFile = new File(destinationPath);
    if (destinationFile.parent) {
        ensureFolderPath(destinationFile.parent.fsName);
    }
    if (destinationFile.exists) {
        try {
            destinationFile.remove();
        } catch (e) {}
    }

    if (!sourceFile.copy(destinationFile.fsName)) {
        return false;
    }
    sourceFile.remove();
    return true;
}

function listJsonFilesInDir(dirPath) {
    var folder = new Folder(dirPath);
    if (!folder.exists) {
        return [];
    }

    var files = folder.getFiles("*.json");
    var normalized = [];
    for (var i = 0; i < files.length; i++) {
        if (files[i] instanceof File) {
            normalized.push(files[i]);
        }
    }
    normalized.sort(function(left, right) {
        var leftName = left.name.toLowerCase();
        var rightName = right.name.toLowerCase();
        if (leftName < rightName) return -1;
        if (leftName > rightName) return 1;
        return 0;
    });
    return normalized;
}

function getFileAgeSeconds(filePath) {
    try {
        var file = new File(filePath);
        safeRefreshFile(file);
        if (!file.exists || !file.modified) {
            return null;
        }
        var modified = file.modified;
        var modifiedMs = modified.getTime ? modified.getTime() : Number(modified);
        if (!modifiedMs) {
            return null;
        }
        return (new Date().getTime() - modifiedMs) / 1000;
    } catch (e) {
        return null;
    }
}

function buildResultFilePath(commandId) {
    return getResultsDirPath() + "/" + commandId + ".json";
}

function buildInflightFilePath(commandId) {
    return getInflightCommandsDirPath() + "/" + commandId + ".json";
}

function buildArchiveFilePath(commandId) {
    return getArchiveCommandsDirPath() + "/" + commandId + ".json";
}

function buildDeadLetterFilePath(commandId) {
    return getDeadLetterCommandsDirPath() + "/" + commandId + ".json";
}

function writeResultPayload(resultPayload) {
    if (!resultPayload || !resultPayload.commandId) {
        return;
    }

    writeJsonFile(buildResultFilePath(resultPayload.commandId), resultPayload);
    writeJsonFile(getResultFilePath(), resultPayload);
}

function getActiveCompName() {
    try {
        if (app.project && app.project.activeItem instanceof CompItem) {
            return app.project.activeItem.name;
        }
    } catch (e) {}
    return "None";
}

function safeSetUiText(target, value) {
    try {
        if (target) {
            target.text = value;
            return true;
        }
    } catch (e) {}
    return false;
}

function safeRefreshLayout() {
    try {
        if (panel && panel.layout) {
            panel.layout.layout(true);
        }
    } catch (e) {}
}

function shortenUiText(value, maxLength) {
    var text = value ? String(value) : "";
    if (text.length <= maxLength) {
        return text;
    }
    return text.substring(0, Math.max(0, maxLength - 1)) + "...";
}

function buildLiveStatusLabel() {
    if (runtimeState.healthState === "modal_blocked") {
        return "[BLOCKED]";
    }
    if (runtimeState.healthState && runtimeState.healthState !== "healthy") {
        return "[ISSUE]";
    }
    if (isChecking) {
        return "[CHECKING]";
    }
    return "[LIVE]";
}

function buildLiveMetaLabel() {
    var parts = [];
    parts.push(autoRunCheckbox.value ? "Auto ON" : "Auto OFF");
    if (lastUpdateText && lastUpdateText !== "-") {
        parts.push("Updated " + lastUpdateText);
    }
    var compName = getActiveCompName();
    if (compName && compName !== "-") {
        parts.push(shortenUiText(compName, 28));
    }
    return parts.join(" | ");
}

function refreshSummary(statusMessage, lastCommand) {
    if (statusMessage !== undefined && statusMessage !== null) {
        safeSetUiText(statusText, statusMessage);
    }

    if (lastCommand !== undefined && lastCommand !== null && lastCommand !== "") {
        lastCommandName = lastCommand;
    }

    safeSetUiText(bridgeFolderText, getBridgeFolderPath());
    safeSetUiText(pollValueText, "Every " + (checkInterval / 1000) + " sec");
    safeSetUiText(runtimeValueText, "R " + getRuntimeVersion() + " / L " + getLoaderVersion());
    safeSetUiText(reloadModeValueText, getReloadModeLabel());
    safeSetUiText(activeCompValueText, getActiveCompName());
    safeSetUiText(lastCommandValueText, lastCommandName);
    safeSetUiText(lastResultValueText, lastUpdateText);
    safeSetUiText(liveStatusText, buildLiveStatusLabel());
    safeSetUiText(liveMetaText, buildLiveMetaLabel());
    safeRefreshLayout();
}

function writeHeartbeat(lastCommand) {
    try {
        var heartbeatPayload = {
            bridgeName: "AfterEffectsServer",
            bridgeVersion: "1.3.0",
            loaderVersion: getLoaderVersion(),
            runtimeVersion: getRuntimeVersion(),
            runtimeProtocolVersion: runtimeManifest.runtimeProtocolVersion || 2,
            transportVersion: 2,
            capabilities: getRuntimeCapabilities(),
            appName: "Adobe After Effects",
            appVersion: app.version,
            autoRunEnabled: autoRunCheckbox.value,
            autoReloadEnabled: runtimeAutoReloadEnabled,
            autoReloadIntervalMs: runtimeAutoReloadEnabled ? runtimeAutoReloadIntervalMs : null,
            runtimePath: loaderApi && loaderApi.runtimePath ? loaderApi.runtimePath : null,
            runtimeSignature: loaderApi && loaderApi.runtimeSignature ? loaderApi.runtimeSignature : getRuntimeSelfWatchSignature(),
            lastReloadReason: loaderApi && loaderApi.lastReloadReason ? loaderApi.lastReloadReason : null,
            lastReloadAtIso: loaderApi && loaderApi.lastReloadAtIso ? loaderApi.lastReloadAtIso : null,
            healthState: runtimeState.healthState || "healthy",
            modalBlocked: runtimeState.healthState === "modal_blocked",
            lastErrorMessage: runtimeState.lastErrorMessage || null,
            isChecking: isChecking,
            lastCommandExecuted: lastCommand || null,
            activeCompName: getActiveCompName(),
            bridgeFolder: getBridgeFolderPath(),
            timestamp: getIsoTimestamp()
        };
        writeJsonFile(getHeartbeatBackupFilePath(), heartbeatPayload);
        writeJsonFile(getHeartbeatFilePath(), heartbeatPayload);
        runtimeState.lastHeartbeatAtEpochMs = getNowEpochMs();
    } catch (e) {
        logToPanel("Error writing heartbeat: " + e.toString());
    }
}

function createErrorResult(commandId, command, message, startedAt, finishedAt) {
    return {
        status: "error",
        commandId: commandId || null,
        command: command || null,
        message: message || "Unknown error",
        startedAt: startedAt || null,
        finishedAt: finishedAt || getIsoTimestamp(),
        durationMs: startedAt ? Math.max(0, Math.round((new Date(finishedAt || getIsoTimestamp()).getTime() - new Date(startedAt).getTime()))) : null,
        runtimeVersion: getRuntimeVersion(),
        transportVersion: 2,
        _responseTimestamp: finishedAt || getIsoTimestamp(),
        _commandExecuted: command || null,
        _commandId: commandId || null
    };
}

function buildCompletedResultPayload(commandEnvelope, command, resultString, startedAt) {
    var finishedAt = getIsoTimestamp();
    var payload = null;
    try {
        payload = (typeof JSON !== "undefined" && JSON.parse)
            ? JSON.parse(resultString)
            : eval("(" + resultString + ")");
    } catch (e) {
        payload = {
            status: "success",
            data: {
                rawResult: String(resultString)
            }
        };
    }

    if (typeof payload !== "object" || payload === null) {
        payload = {
            status: "success",
            data: {
                rawResult: String(resultString)
            }
        };
    }

    payload.commandId = commandEnvelope && commandEnvelope.commandId ? commandEnvelope.commandId : null;
    payload.command = command;
    payload.startedAt = startedAt;
    payload.finishedAt = finishedAt;
    payload.durationMs = Math.max(0, Math.round((new Date(finishedAt).getTime() - new Date(startedAt).getTime())));
    payload.runtimeVersion = getRuntimeVersion();
    payload.transportVersion = commandEnvelope && commandEnvelope.transportVersion ? commandEnvelope.transportVersion : 2;
    payload._responseTimestamp = finishedAt;
    payload._commandExecuted = command;
    payload._commandId = commandEnvelope && commandEnvelope.commandId ? commandEnvelope.commandId : null;

    return payload;
}

function readQueuedCommandFile(filePath) {
    var payload = readJsonFile(filePath);
    if (!payload) {
        return null;
    }

    if (!payload.commandId) {
        payload.commandId = "invalid_" + getClockTimestamp().replace(/:/g, "");
    }
    if (!payload.command) {
        payload.command = "";
    }
    if (!payload.args) {
        payload.args = {};
    }
    if (payload.attempt === undefined || payload.attempt === null || isNaN(payload.attempt)) {
        payload.attempt = 0;
    }
    if (!payload.createdAt) {
        payload.createdAt = getIsoTimestamp();
    }
    if (!payload.transportVersion) {
        payload.transportVersion = 2;
    }
    payload.sourcePath = filePath;
    return payload;
}

function deadLetterCommand(commandEnvelope, message) {
    var commandId = commandEnvelope && commandEnvelope.commandId ? commandEnvelope.commandId : ("dead_" + getClockTimestamp().replace(/:/g, ""));
    var command = commandEnvelope && commandEnvelope.command ? commandEnvelope.command : null;
    var deadLetterPayload = commandEnvelope || {};
    deadLetterPayload.status = "dead_letter";
    deadLetterPayload.deadLetterReason = message;
    deadLetterPayload.failedAt = getIsoTimestamp();
    writeJsonFile(buildDeadLetterFilePath(commandId), deadLetterPayload);
    if (commandEnvelope && commandEnvelope.sourcePath) {
        removeFileIfExists(commandEnvelope.sourcePath);
    }
    writeResultPayload(createErrorResult(commandId, command, message, null, getIsoTimestamp()));
}

function recoverInflightCommands() {
    var inflightFiles = listJsonFilesInDir(getInflightCommandsDirPath());
    for (var i = 0; i < inflightFiles.length; i++) {
        var inflightFile = inflightFiles[i];
        var commandEnvelope = readQueuedCommandFile(inflightFile.fsName);
        if (!commandEnvelope) {
            deadLetterCommand({
                commandId: inflightFile.name.replace(/\.json$/i, ""),
                command: null,
                sourcePath: inflightFile.fsName
            }, "Could not parse inflight command file.");
            continue;
        }

        var ageSeconds = getFileAgeSeconds(inflightFile.fsName);
        if (ageSeconds === null || ageSeconds < 10) {
            continue;
        }

        var nextAttempt = parseInt(commandEnvelope.attempt, 10) + 1;
        if (nextAttempt >= 3) {
            commandEnvelope.attempt = nextAttempt;
            deadLetterCommand(commandEnvelope, "Inflight command exceeded retry limit.");
            continue;
        }

        commandEnvelope.attempt = nextAttempt;
        commandEnvelope.status = "pending";
        commandEnvelope.recoveredAt = getIsoTimestamp();
        var pendingPath = getPendingCommandsDirPath() + "/" + inflightFile.name;
        writeJsonFile(pendingPath, commandEnvelope);
        removeFileIfExists(inflightFile.fsName);
    }
}

function dequeueNextQueuedCommand() {
    recoverInflightCommands();

    var pendingFiles = listJsonFilesInDir(getPendingCommandsDirPath());
    if (pendingFiles.length === 0) {
        return null;
    }

    var nextFile = pendingFiles[0];
    var commandEnvelope = readQueuedCommandFile(nextFile.fsName);
    if (!commandEnvelope) {
        deadLetterCommand({
            commandId: nextFile.name.replace(/\.json$/i, ""),
            command: null,
            sourcePath: nextFile.fsName
        }, "Could not parse pending command file.");
        return null;
    }

    if (!commandEnvelope.command) {
        deadLetterCommand(commandEnvelope, "Queued command payload is missing a command name.");
        return null;
    }

    commandEnvelope.status = "running";
    commandEnvelope.startedAt = getIsoTimestamp();
    var inflightPath = buildInflightFilePath(commandEnvelope.commandId);
    writeJsonFile(inflightPath, commandEnvelope);
    removeFileIfExists(nextFile.fsName);
    commandEnvelope.sourcePath = inflightPath;
    commandEnvelope.queueMode = "folder";
    return commandEnvelope;
}

function dequeueNextLegacyCommand() {
    var legacyCommand = readJsonFile(getCommandFilePath());
    if (!legacyCommand || legacyCommand.status !== "pending") {
        return null;
    }
    if (!legacyCommand.args) {
        legacyCommand.args = {};
    }
    legacyCommand.sourcePath = getCommandFilePath();
    legacyCommand.transportVersion = legacyCommand.transportVersion || 1;
    legacyCommand.queueMode = "legacy";
    return legacyCommand;
}

function finalizeQueuedCommand(commandEnvelope) {
    if (!commandEnvelope || commandEnvelope.queueMode !== "folder") {
        return;
    }

    var archivePayload = readQueuedCommandFile(commandEnvelope.sourcePath) || commandEnvelope;
    archivePayload.archivedAt = getIsoTimestamp();
    archivePayload.status = archivePayload.status || "completed";
    writeJsonFile(buildArchiveFilePath(commandEnvelope.commandId), archivePayload);
    removeFileIfExists(commandEnvelope.sourcePath);
}

function updateCommandStatus(status, commandEnvelope) {
    try {
        if (commandEnvelope && commandEnvelope.queueMode === "folder" && commandEnvelope.sourcePath) {
            var queuePayload = readQueuedCommandFile(commandEnvelope.sourcePath) || commandEnvelope;
            queuePayload.status = status;
            queuePayload.updatedAt = getIsoTimestamp();
            writeJsonFile(commandEnvelope.sourcePath, queuePayload);
            return;
        }

        var commandFile = new File(getCommandFilePath());
        if (commandFile.exists) {
            commandFile.open("r");
            var content = commandFile.read();
            commandFile.close();
            
            if (content) {
                var commandData = JSON.parse(content);
                commandData.status = status;
                
                commandFile.open("w");
                commandFile.write(safeJsonStringify(commandData));
                commandFile.close();
            }
        }
    } catch (e) {
        logToPanel("Error updating command status: " + e.toString());
    }
}

// Functions for each script type
function ping() {
    return JSON.stringify({
        status: "success",
        data: {
            appName: "Adobe After Effects",
            appVersion: app.version,
            projectName: app.project && app.project.file ? app.project.file.name : "Untitled Project",
            activeCompName: app.project && app.project.activeItem instanceof CompItem ? app.project.activeItem.name : ""
        }
    }, null, 2);
}

function getLayerTypeName(layer) {
    try {
        if (layer instanceof TextLayer) return "Text";
        if (layer instanceof ShapeLayer) return "Shape";
        if (layer.nullLayer) return "Null";
        if (layer.adjustmentLayer) return "Adjustment";
        if (layer instanceof AVLayer) return "AV";
    } catch (e) {}
    return "Layer";
}

function simplifyPropertyValue(value) {
    try {
        if (value instanceof Array) {
            var arr = [];
            for (var i = 0; i < value.length; i++) {
                if (typeof value[i] === "number") {
                    arr.push(Math.round(value[i] * 1000) / 1000);
                } else {
                    arr.push(value[i]);
                }
            }
            return arr;
        }

        if (typeof value === "number") {
            return Math.round(value * 1000) / 1000;
        }
    } catch (e) {}

    return value;
}

function getPropertyKeyframes(prop) {
    var keyframes = [];
    try {
        if (!prop || prop.numKeys <= 0) {
            return keyframes;
        }

        for (var i = 1; i <= prop.numKeys; i++) {
            keyframes.push({
                index: i,
                time: Math.round(prop.keyTime(i) * 1000) / 1000,
                value: simplifyPropertyValue(prop.keyValue(i))
            });
        }
    } catch (e) {}

    return keyframes;
}

function getTransformSummary(layer) {
    var summary = {};
    try {
        var transform = layer.property("ADBE Transform Group");
        if (!transform) {
            return summary;
        }

        function addProp(propertyName, outputKey) {
            var prop = transform.property(propertyName);
            if (prop) {
                summary[outputKey] = {
                    numKeys: prop.numKeys,
                    isAnimated: prop.numKeys > 0,
                    keyframes: getPropertyKeyframes(prop)
                };
            }
        }

        addProp("ADBE Position", "position");
        addProp("ADBE Scale", "scale");
        addProp("ADBE Rotate Z", "rotation");
        addProp("ADBE Opacity", "opacity");
    } catch (e) {}
    return summary;
}

function findCompByName(compName) {
    if (!compName) {
        if (app.project.activeItem instanceof CompItem) {
            return app.project.activeItem;
        }
        return null;
    }

    for (var i = 1; i <= app.project.numItems; i++) {
        var item = app.project.item(i);
        if (item instanceof CompItem && item.name === compName) {
            return item;
        }
    }

    return null;
}

function findLayerInComp(comp, layerName, layerIndex) {
    if (!comp) {
        return null;
    }

    if (layerIndex && !isNaN(layerIndex)) {
        var parsedIndex = parseInt(layerIndex, 10);
        if (parsedIndex >= 1 && parsedIndex <= comp.numLayers) {
            return comp.layer(parsedIndex);
        }
    }

    if (layerName) {
        for (var i = 1; i <= comp.numLayers; i++) {
            var candidate = comp.layer(i);
            if (candidate && candidate.name === layerName) {
                return candidate;
            }
        }
    }

    return null;
}

function buildLayerPatchSummary(layer, timeInSeconds) {
    var summary = {
        layerName: layer.name,
        layerIndex: layer.index,
        enabled: layer.enabled,
        startTime: layer.startTime,
        inPoint: layer.inPoint,
        outPoint: layer.outPoint,
        transform: getTransformSummary(layer)
    };

    try {
        summary.geometry = buildLayerGeometrySummary(layer, timeInSeconds || 0);
    } catch (e) {}

    try {
        if (layer instanceof TextLayer) {
            var sourceTextProp = layer.property("Source Text");
            if (sourceTextProp && sourceTextProp.value) {
                summary.text = sourceTextProp.value.text;
            }
        }
    } catch (e) {}

    return summary;
}

function setLayerKeyframesByName(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var propertyName = args && args.propertyName ? String(args.propertyName) : "";
        var keyframes = args && args.keyframes ? args.keyframes : [];
        var clearExisting = !!(args && args.clearExisting);
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;

        if (!propertyName) {
            throw new Error("propertyName is required.");
        }
        if (!(keyframes instanceof Array) || keyframes.length === 0) {
            throw new Error("keyframes array is required.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var property = resolveAnimatableProperty(layer, propertyName);
        if (!property) {
            throw new Error("Property '" + propertyName + "' not found on layer '" + layer.name + "'.");
        }
        if (!property.canVaryOverTime) {
            throw new Error("Property '" + propertyName + "' cannot be keyframed.");
        }

        var before = buildLayerPatchSummary(layer, timeInSeconds);
        var changedKeys = applyKeyframesToProperty(property, keyframes, clearExisting);
        var after = buildLayerPatchSummary(layer, timeInSeconds);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                propertyName: propertyName,
                clearExisting: clearExisting,
                keyframesApplied: changedKeys,
                before: before,
                after: after
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function applyLayerDeltaPatch(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var before = buildLayerPatchSummary(layer, timeInSeconds);

        if (args && args.renameTo) {
            layer.name = String(args.renameTo);
        }
        if (args && args.enabled !== undefined) {
            layer.enabled = !!args.enabled;
        }

        var transform = layer.property("ADBE Transform Group");
        if (transform) {
            function setTransformValue(propName, nextValue) {
                if (nextValue === undefined || nextValue === null) {
                    return;
                }
                var prop = transform.property(propName);
                if (prop) {
                    if (prop.numKeys && prop.numKeys > 0) {
                        if (timeInSeconds !== undefined && timeInSeconds !== null) {
                            prop.setValueAtTime(timeInSeconds, nextValue);
                        } else {
                            prop.setValueAtKey(1, nextValue);
                        }
                    } else {
                        prop.setValue(nextValue);
                    }
                }
            }

            function offsetTransformValue(propName, deltaValue) {
                if (deltaValue === undefined || deltaValue === null) {
                    return;
                }
                var prop = transform.property(propName);
                if (!prop) {
                    return;
                }
                function addDelta(currentValue) {
                    if (currentValue instanceof Array && deltaValue instanceof Array) {
                        var nextValue = currentValue.slice(0);
                        for (var i = 0; i < deltaValue.length && i < nextValue.length; i++) {
                            nextValue[i] = nextValue[i] + deltaValue[i];
                        }
                        return nextValue;
                    }
                    if (!(currentValue instanceof Array) && !(deltaValue instanceof Array)) {
                        return currentValue + deltaValue;
                    }
                    return currentValue;
                }
                if (prop.numKeys && prop.numKeys > 0) {
                    for (var keyIndex = 1; keyIndex <= prop.numKeys; keyIndex++) {
                        prop.setValueAtKey(keyIndex, addDelta(prop.keyValue(keyIndex)));
                    }
                } else {
                    prop.setValue(addDelta(prop.value));
                }
            }

            setTransformValue("ADBE Anchor Point", args.anchorPoint);
            setTransformValue("ADBE Position", args.position);
            setTransformValue("ADBE Scale", args.scale);
            setTransformValue("ADBE Rotate Z", args.rotation);
            setTransformValue("ADBE Opacity", args.opacity);

            offsetTransformValue("ADBE Position", args.deltaPosition);
            offsetTransformValue("ADBE Scale", args.deltaScale);
            offsetTransformValue("ADBE Rotate Z", args.deltaRotation);
            offsetTransformValue("ADBE Opacity", args.deltaOpacity);
        }

        if (args && args.startTime !== undefined && args.startTime !== null) {
            layer.startTime = parseFloat(args.startTime);
        }
        if (args && args.inPoint !== undefined && args.inPoint !== null) {
            layer.inPoint = parseFloat(args.inPoint);
        }
        if (args && args.outPoint !== undefined && args.outPoint !== null) {
            layer.outPoint = parseFloat(args.outPoint);
        }
        if (args && args.duration !== undefined && args.duration !== null) {
            var duration = parseFloat(args.duration);
            var baseStart = (args.startTime !== undefined && args.startTime !== null) ? parseFloat(args.startTime) : layer.startTime;
            layer.outPoint = baseStart + duration;
        }

        if (layer instanceof TextLayer && (
            (args && args.text !== undefined) ||
            (args && args.fontFamily !== undefined) ||
            (args && args.fontSize !== undefined) ||
            (args && args.fillColor !== undefined)
        )) {
            var sourceTextProp = layer.property("Source Text");
            if (sourceTextProp && sourceTextProp.value) {
                var textDoc = sourceTextProp.value;
                if (args && args.text !== undefined && args.text !== null) {
                    textDoc.text = String(args.text);
                }
                if (args && args.fontFamily !== undefined && args.fontFamily !== null) {
                    textDoc.font = String(args.fontFamily);
                }
                if (args && args.fontSize !== undefined && args.fontSize !== null) {
                    textDoc.fontSize = parseFloat(args.fontSize);
                }
                if (args && args.fillColor !== undefined && args.fillColor !== null) {
                    textDoc.fillColor = args.fillColor;
                }
                sourceTextProp.setValue(textDoc);
            }
        }

        var after = buildLayerPatchSummary(layer, timeInSeconds);
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                before: before,
                after: after
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function probeActiveShot(args) {
    try {
        var comp = app.project && app.project.activeItem instanceof CompItem ? app.project.activeItem : null;
        if (!comp) {
            throw new Error("No active comp.");
        }

        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : comp.time;

        var chosen = null;
        for (var i = 1; i <= comp.numLayers; i++) {
            var layer = comp.layer(i);
            var name = layer.name || "";
            var active = layer.enabled && timeInSeconds >= layer.inPoint && timeInSeconds < layer.outPoint;
            if (!active) {
                continue;
            }
            if (name.indexOf("BaseOriginal") !== -1 || name.indexOf("_REF") !== -1 || name.indexOf("REF") !== -1) {
                continue;
            }
            if (name.indexOf("CUT_") === 0) {
                chosen = layer;
                break;
            }
            if (chosen === null && layer.matchName === "ADBE AV Layer") {
                chosen = layer;
            }
        }

        if (!chosen) {
            throw new Error("No suitable active shot layer found.");
        }

        return JSON.stringify({
            status: "success",
            data: {
                project: app.project && app.project.file ? app.project.file.fsName : "UNSAVED",
                comp: comp.name,
                time: timeInSeconds,
                shotLayer: chosen.name,
                shotLayerIndex: chosen.index,
                start: chosen.inPoint,
                end: chosen.outPoint,
                sourceName: chosen.source ? chosen.source.name : ""
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getCompMarkerProperty(comp) {
    if (!comp) {
        return null;
    }

    try {
        return comp.markerProperty || null;
    } catch (e) {}

    return null;
}

function buildProductionMarkerComment(marker) {
    var lines = [];
    lines.push(String(marker.name || "Marker"));
    lines.push("template=" + String(marker.template || ""));
    lines.push("source=" + String(marker.source || ""));
    lines.push("status=" + String(marker.status || ""));
    lines.push("review=" + String(marker.review || ""));
    lines.push("note=" + String(marker.note || ""));
    return lines.join("\n");
}

function parseProductionMarkerComment(comment) {
    var result = {
        name: "",
        template: "",
        source: "",
        status: "",
        review: "",
        note: ""
    };

    if (!comment) {
        return result;
    }

    var lines = String(comment).split(/\r?\n/);
    if (lines.length > 0) {
        result.name = lines[0];
    }

    for (var i = 1; i < lines.length; i++) {
        var line = lines[i];
        var separatorIndex = line.indexOf("=");
        if (separatorIndex <= 0) {
            continue;
        }
        var key = line.substring(0, separatorIndex);
        var value = line.substring(separatorIndex + 1);
        if (result.hasOwnProperty(key)) {
            result[key] = value;
        }
    }

    return result;
}

function listCompMarkers(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var markerProperty = getCompMarkerProperty(comp);
        var markers = [];
        if (markerProperty) {
            for (var i = 1; i <= markerProperty.numKeys; i++) {
                var markerValue = markerProperty.keyValue(i);
                var parsed = parseProductionMarkerComment(markerValue.comment);
                markers.push({
                    index: i,
                    timeInSeconds: markerProperty.keyTime(i),
                    durationInSeconds: markerValue.duration || 0,
                    comment: markerValue.comment || "",
                    name: parsed.name || markerValue.comment || "",
                    template: parsed.template || "",
                    source: parsed.source || "",
                    status: parsed.status || "",
                    review: parsed.review || "",
                    note: parsed.note || "",
                    chapter: markerValue.chapter || "",
                    url: markerValue.url || "",
                    frameTarget: markerValue.frameTarget || "",
                    cuePointName: markerValue.cuePointName || ""
                });
            }
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                markerCount: markers.length,
                markers: markers
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function clearCompMarkers(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var commentPrefix = args && args.commentPrefix ? String(args.commentPrefix) : "";
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var markerProperty = getCompMarkerProperty(comp);
        if (!markerProperty) {
            throw new Error("Comp marker property is unavailable for composition: " + comp.name);
        }

        var removed = [];
        for (var i = markerProperty.numKeys; i >= 1; i--) {
            var markerValue = markerProperty.keyValue(i);
            var comment = markerValue.comment || "";
            if (commentPrefix && comment.indexOf(commentPrefix) !== 0) {
                continue;
            }
            removed.push({
                index: i,
                timeInSeconds: markerProperty.keyTime(i),
                comment: comment
            });
            markerProperty.removeKey(i);
        }

        removed.reverse();

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                removedCount: removed.length,
                commentPrefix: commentPrefix || null,
                removed: removed
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function replaceCompMarkers(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var clearExisting = !(args && args.clearExisting === false);
        var markers = args && args.markers ? args.markers : [];
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var markerProperty = getCompMarkerProperty(comp);
        if (!markerProperty) {
            throw new Error("Comp marker property is unavailable for composition: " + comp.name);
        }

        if (clearExisting) {
            for (var i = markerProperty.numKeys; i >= 1; i--) {
                markerProperty.removeKey(i);
            }
        }

        for (var j = 0; j < markers.length; j++) {
            var marker = markers[j];
            var markerValue = new MarkerValue(buildProductionMarkerComment(marker));
            markerValue.duration = marker.durationInSeconds || 0;
            if (marker.chapter) {
                markerValue.chapter = String(marker.chapter);
            }
            if (marker.url) {
                markerValue.url = String(marker.url);
            }
            if (marker.frameTarget) {
                markerValue.frameTarget = String(marker.frameTarget);
            }
            if (marker.cuePointName) {
                markerValue.cuePointName = String(marker.cuePointName);
            }
            markerProperty.setValueAtTime(Number(marker.timeInSeconds || 0), markerValue);
        }

        return listCompMarkers({ compName: comp.name });
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getLayerSourceRect(layer, timeInSeconds) {
    var sampleTime = timeInSeconds;
    if (sampleTime === undefined || sampleTime === null || isNaN(sampleTime)) {
        sampleTime = layer.containingComp ? layer.containingComp.time : 0;
    }

    try {
        if (layer.sourceRectAtTime) {
            var rect = layer.sourceRectAtTime(sampleTime, false);
            if (rect) {
                return {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height
                };
            }
        }
    } catch (e) {}

    var width = 0;
    var height = 0;
    try {
        if (layer.source) {
            width = layer.source.width || 0;
            height = layer.source.height || 0;
        } else if (layer.width !== undefined && layer.height !== undefined) {
            width = layer.width || 0;
            height = layer.height || 0;
        }
    } catch (e2) {}

    return {
        left: 0,
        top: 0,
        width: width,
        height: height
    };
}

function pointToComp2D(layer, point) {
    try {
        if (layer.sourcePointToComp) {
            var transformedSourcePoint = layer.sourcePointToComp([point[0], point[1]]);
            if (transformedSourcePoint && transformedSourcePoint.length >= 2) {
                return [transformedSourcePoint[0], transformedSourcePoint[1]];
            }
        }
        if (layer.toComp) {
            var transformed = layer.toComp([point[0], point[1], 0]);
            return [transformed[0], transformed[1]];
        }
    } catch (e) {}

    return [point[0], point[1]];
}

function pointFromComp2D(layer, point) {
    try {
        if (layer.compPointToSource) {
            var sourcePoint = layer.compPointToSource([point[0], point[1]]);
            if (sourcePoint && sourcePoint.length >= 2) {
                return [sourcePoint[0], sourcePoint[1]];
            }
        }
    } catch (e) {}

    return [point[0], point[1]];
}

function computeLayerBoundsAtTime(layer, timeInSeconds) {
    var rect = getLayerSourceRect(layer, timeInSeconds);
    var corners = [
        [rect.left, rect.top],
        [rect.left + rect.width, rect.top],
        [rect.left, rect.top + rect.height],
        [rect.left + rect.width, rect.top + rect.height]
    ];
    var transformedCorners = [];
    var minX = null;
    var minY = null;
    var maxX = null;
    var maxY = null;

    for (var i = 0; i < corners.length; i++) {
        var compPoint = pointToComp2D(layer, corners[i]);
        transformedCorners.push({ x: compPoint[0], y: compPoint[1] });
        if (minX === null || compPoint[0] < minX) minX = compPoint[0];
        if (minY === null || compPoint[1] < minY) minY = compPoint[1];
        if (maxX === null || compPoint[0] > maxX) maxX = compPoint[0];
        if (maxY === null || compPoint[1] > maxY) maxY = compPoint[1];
    }

    if (minX === null) {
        minX = 0;
        minY = 0;
        maxX = 0;
        maxY = 0;
    }

    return {
        sourceRect: rect,
        pixelBounds: {
            left: minX,
            top: minY,
            right: maxX,
            bottom: maxY,
            width: Math.max(0, maxX - minX),
            height: Math.max(0, maxY - minY),
            center: {
                x: minX + ((maxX - minX) / 2),
                y: minY + ((maxY - minY) / 2)
            }
        },
        corners: transformedCorners
    };
}

function getParagraphJustificationName(justificationValue) {
    switch (justificationValue) {
        case ParagraphJustification.LEFT_JUSTIFY:
        case ParagraphJustification.FULL_JUSTIFY_LASTLINE_LEFT:
            return "left";
        case ParagraphJustification.CENTER_JUSTIFY:
        case ParagraphJustification.FULL_JUSTIFY_LASTLINE_CENTER:
            return "center";
        case ParagraphJustification.RIGHT_JUSTIFY:
        case ParagraphJustification.FULL_JUSTIFY_LASTLINE_RIGHT:
            return "right";
        default:
            return "unknown";
    }
}

function setParagraphJustificationFromName(textDocument, alignment) {
    if (!textDocument || !alignment) {
        return false;
    }

    var normalized = String(alignment).toLowerCase();
    if (normalized === "left") {
        textDocument.justification = ParagraphJustification.LEFT_JUSTIFY;
        return true;
    }
    if (normalized === "center") {
        textDocument.justification = ParagraphJustification.CENTER_JUSTIFY;
        return true;
    }
    if (normalized === "right") {
        textDocument.justification = ParagraphJustification.RIGHT_JUSTIFY;
        return true;
    }

    return false;
}

function normalizeSafeZoneRect(safeZone) {
    if (!safeZone) {
        return null;
    }

    if (safeZone.left !== undefined && safeZone.top !== undefined && safeZone.right !== undefined && safeZone.bottom !== undefined) {
        return {
            left: parseFloat(safeZone.left),
            top: parseFloat(safeZone.top),
            right: parseFloat(safeZone.right),
            bottom: parseFloat(safeZone.bottom)
        };
    }

    return null;
}

function normalizeTwoNumberArray(value) {
    if (!value || !(value instanceof Array) || value.length < 2) {
        return null;
    }
    return [parseFloat(value[0]), parseFloat(value[1])];
}

function findAlignmentRuleForLayer(profile, layerName, layerIndex) {
    if (!profile || !profile.alignmentRules || !profile.alignmentRules.length) {
        return null;
    }

    var profileEntry = resolveProfileLayerEntry(profile, layerName, layerIndex);
    var alias = profileEntry ? profileEntry.alias : "";
    for (var i = 0; i < profile.alignmentRules.length; i++) {
        var rule = profile.alignmentRules[i];
        if (!rule) {
            continue;
        }
        if (alias && rule.layer === alias) {
            return rule;
        }
        if (layerName && rule.layer === layerName) {
            return rule;
        }
    }

    return null;
}

function getTextDocumentBoxAutoFitPolicyName(value) {
    try {
        if (typeof BoxAutoFitPolicy !== "undefined") {
            if (value === BoxAutoFitPolicy.NONE) return "none";
            if (value === BoxAutoFitPolicy.HEIGHT_CURSOR) return "height_cursor";
            if (value === BoxAutoFitPolicy.HEIGHT_PRECISE_BOUNDS) return "height_precise_bounds";
            if (value === BoxAutoFitPolicy.HEIGHT_BASELINE) return "height_baseline";
        }
    } catch (e) {}
    return "unknown";
}

function getBoxAutoFitPolicyValue(policyName) {
    try {
        if (typeof BoxAutoFitPolicy === "undefined") {
            return null;
        }
        if (policyName === "none") return BoxAutoFitPolicy.NONE;
        if (policyName === "height_cursor") return BoxAutoFitPolicy.HEIGHT_CURSOR;
        if (policyName === "height_precise_bounds") return BoxAutoFitPolicy.HEIGHT_PRECISE_BOUNDS;
        if (policyName === "height_baseline") return BoxAutoFitPolicy.HEIGHT_BASELINE;
    } catch (e) {}
    return null;
}

function getTrackMatteModeName(value) {
    try {
        if (typeof TrackMatteType !== "undefined") {
            if (value === TrackMatteType.NO_TRACK_MATTE) return "none";
            if (value === TrackMatteType.ALPHA) return "alpha";
            if (value === TrackMatteType.ALPHA_INVERTED) return "alpha_inverted";
            if (value === TrackMatteType.LUMA) return "luma";
            if (value === TrackMatteType.LUMA_INVERTED) return "luma_inverted";
        }
    } catch (e) {}
    return "unknown";
}

function getTrackMatteTypeValue(mode) {
    try {
        if (typeof TrackMatteType === "undefined") {
            return null;
        }
        if (mode === "alpha") return TrackMatteType.ALPHA;
        if (mode === "alpha_inverted") return TrackMatteType.ALPHA_INVERTED;
        if (mode === "luma") return TrackMatteType.LUMA;
        if (mode === "luma_inverted") return TrackMatteType.LUMA_INVERTED;
        if (mode === "none") return TrackMatteType.NO_TRACK_MATTE;
    } catch (e) {}
    return null;
}

function rectContainsRect(outerRect, innerRect) {
    if (!outerRect || !innerRect) {
        return false;
    }
    return innerRect.left >= outerRect.left
        && innerRect.top >= outerRect.top
        && innerRect.right <= outerRect.right
        && innerRect.bottom <= outerRect.bottom;
}

function buildIntersectionRect(boundsA, boundsB) {
    var left = Math.max(boundsA.left, boundsB.left);
    var top = Math.max(boundsA.top, boundsB.top);
    var right = Math.min(boundsA.right, boundsB.right);
    var bottom = Math.min(boundsA.bottom, boundsB.bottom);
    if (right <= left || bottom <= top) {
        return null;
    }
    return {
        left: left,
        top: top,
        right: right,
        bottom: bottom,
        width: right - left,
        height: bottom - top
    };
}

function getSafeZoneFromProfile(profile, zoneReference) {
    if (!profile || !zoneReference) {
        return null;
    }

    if (typeof zoneReference === "string") {
        return profile.safeZones && profile.safeZones[zoneReference]
            ? normalizeSafeZoneRect(profile.safeZones[zoneReference])
            : null;
    }

    return normalizeSafeZoneRect(zoneReference);
}

function getPlacementRuleFromProfile(profile, zoneName) {
    if (!profile || !zoneName) {
        return null;
    }

    if (profile.placementRules && profile.placementRules[zoneName]) {
        var placementRule = profile.placementRules[zoneName];
        return {
            zoneName: zoneName,
            rule: placementRule,
            bounds: getSafeZoneFromProfile(profile, placementRule.bounds)
        };
    }

    var safeZone = getSafeZoneFromProfile(profile, zoneName);
    if (safeZone) {
        return {
            zoneName: zoneName,
            rule: {
                bounds: zoneName,
                strict: false
            },
            bounds: safeZone
        };
    }

    return null;
}

function resolveProfileLayerEntry(profile, layerName, layerIndex) {
    if (!profile || !profile.editableLayers) {
        return null;
    }

    for (var alias in profile.editableLayers) {
        if (!profile.editableLayers.hasOwnProperty(alias)) {
            continue;
        }
        var entry = profile.editableLayers[alias];
        if (!entry) {
            continue;
        }
        if (layerIndex && entry.layerIndex && parseInt(entry.layerIndex, 10) === parseInt(layerIndex, 10)) {
            return { alias: alias, config: entry };
        }
        if (layerName && entry.layerName && entry.layerName === layerName) {
            return { alias: alias, config: entry };
        }
        if (layerName && alias === layerName) {
            return { alias: alias, config: entry };
        }
    }

    return null;
}

function resolveLayerFromProfileEntry(comp, profileEntry) {
    if (!comp || !profileEntry) {
        return null;
    }

    var config = profileEntry.config || profileEntry;
    return findLayerInComp(comp, config.layerName || profileEntry.alias || "", config.layerIndex || 0);
}

function getLayerRoleFromProfile(profile, layerName, layerIndex) {
    if (!profile || !profile.layerRoles) {
        return "";
    }

    var roleByExactLayerName = profile.layerRoles[layerName];
    if (roleByExactLayerName) {
        return roleByExactLayerName;
    }

    var profileEntry = resolveProfileLayerEntry(profile, layerName, layerIndex);
    if (profileEntry && profile.layerRoles[profileEntry.alias]) {
        return profile.layerRoles[profileEntry.alias];
    }

    return "";
}

function getTextDocumentDetailsPayload(textDocument) {
    var boxText = false;
    var boxTextSize = null;
    var boxTextPos = null;
    var boxOverflow = null;
    var boxAutoFitPolicy = null;

    try {
        boxText = !!textDocument.boxText;
    } catch (e) {}
    try {
        boxTextSize = normalizeTwoNumberArray(textDocument.boxTextSize);
    } catch (e2) {}
    try {
        boxTextPos = normalizeTwoNumberArray(textDocument.boxTextPos);
    } catch (e3) {}
    try {
        boxOverflow = textDocument.boxOverflow === undefined ? null : !!textDocument.boxOverflow;
    } catch (e4) {}
    try {
        boxAutoFitPolicy = getTextDocumentBoxAutoFitPolicyName(textDocument.boxAutoFitPolicy);
    } catch (e5) {}

    return {
        text: textDocument.text,
        font: textDocument.font,
        fontSize: textDocument.fontSize,
        justification: getParagraphJustificationName(textDocument.justification),
        tracking: textDocument.tracking,
        leading: textDocument.leading,
        fillColor: textDocument.fillColor,
        boxText: boxText,
        boxTextSize: boxTextSize,
        boxTextPos: boxTextPos,
        boxOverflow: boxOverflow,
        boxAutoFitPolicy: boxAutoFitPolicy
    };
}

function getTrackMatteInfo(layer) {
    var trackMatteLayer = null;
    var hasTrackMatte = false;
    var modeName = "none";
    try {
        if (layer.trackMatteLayer) {
            trackMatteLayer = layer.trackMatteLayer;
        }
    } catch (e) {}

    try {
        if (layer.trackMatteType !== undefined && layer.trackMatteType !== null) {
            modeName = getTrackMatteModeName(layer.trackMatteType);
            hasTrackMatte = modeName !== "none" && modeName !== "unknown";
        }
    } catch (e2) {}

    if (!hasTrackMatte && trackMatteLayer) {
        hasTrackMatte = true;
    }

    if (!trackMatteLayer && hasTrackMatte) {
        try {
            if (layer.index > 1) {
                trackMatteLayer = layer.containingComp.layer(layer.index - 1);
            }
        } catch (e3) {}
    }

    return {
        hasTrackMatte: hasTrackMatte,
        mode: modeName,
        matteLayerName: trackMatteLayer ? trackMatteLayer.name : "",
        matteLayerIndex: trackMatteLayer ? trackMatteLayer.index : 0
    };
}

function buildLayerGeometrySummary(layer, timeInSeconds) {
    var bounds = computeLayerBoundsAtTime(layer, timeInSeconds);
    var transform = layer.property("ADBE Transform Group");
    var anchorPoint = null;
    var position = null;
    var scale = null;
    var opacity = null;

    try {
        if (transform) {
            if (transform.property("ADBE Anchor Point")) {
                anchorPoint = transform.property("ADBE Anchor Point").value;
            }
            if (transform.property("ADBE Position")) {
                position = transform.property("ADBE Position").value;
            }
            if (transform.property("ADBE Scale")) {
                scale = transform.property("ADBE Scale").value;
            }
            if (transform.property("ADBE Opacity")) {
                opacity = transform.property("ADBE Opacity").value;
            }
        }
    } catch (e) {}

    return {
        sourceRect: bounds.sourceRect,
        pixelBounds: bounds.pixelBounds,
        corners: bounds.corners,
        anchorPoint: anchorPoint,
        position: position,
        scale: scale,
        opacity: opacity,
        visibility: {
            enabled: layer.enabled,
            inPoint: layer.inPoint,
            outPoint: layer.outPoint,
            startTime: layer.startTime,
            activeAtTime: timeInSeconds >= layer.inPoint && timeInSeconds <= layer.outPoint && !!layer.enabled
        },
        trackMatte: getTrackMatteInfo(layer)
    };
}

function duplicateComposition(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var newName = args && args.newName ? String(args.newName) : "";
        if (!newName) {
            throw new Error("newName is required.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var duplicated = comp.duplicate();
        duplicated.name = newName;

        return JSON.stringify({
            status: "success",
            data: {
                sourceName: comp.name,
                newName: duplicated.name,
                id: duplicated.id,
                width: duplicated.width,
                height: duplicated.height,
                duration: duplicated.duration,
                frameRate: duplicated.frameRate
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function addCompositionLayer(args) {
    try {
        var parentCompName = args && args.parentCompName ? String(args.parentCompName) : "";
        var sourceCompName = args && args.sourceCompName ? String(args.sourceCompName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";

        var parentComp = findCompByName(parentCompName);
        if (!parentComp) {
            throw new Error(parentCompName ? "Parent composition not found: " + parentCompName : "No active composition.");
        }

        var sourceComp = findCompByName(sourceCompName);
        if (!sourceComp) {
            throw new Error("Source composition not found: " + sourceCompName);
        }

        var layer = parentComp.layers.add(sourceComp);
        if (layerName) {
            layer.name = layerName;
        }

        if (args.startTime !== undefined && args.startTime !== null && !isNaN(args.startTime)) {
            layer.startTime = parseFloat(args.startTime);
        }
        if (args.inPoint !== undefined && args.inPoint !== null && !isNaN(args.inPoint)) {
            layer.inPoint = parseFloat(args.inPoint);
        }
        if (args.outPoint !== undefined && args.outPoint !== null && !isNaN(args.outPoint)) {
            layer.outPoint = parseFloat(args.outPoint);
        }

        var transform = layer.property("ADBE Transform Group");
        if (transform) {
            if (args.anchorPoint instanceof Array) {
                var anchorProp = transform.property("ADBE Anchor Point");
                if (anchorProp) anchorProp.setValue(args.anchorPoint);
            }
            if (args.position instanceof Array) {
                var positionProp = transform.property("ADBE Position");
                if (positionProp) positionProp.setValue(args.position);
            }
            if (args.scale instanceof Array) {
                var scaleProp = transform.property("ADBE Scale");
                if (scaleProp) scaleProp.setValue(args.scale);
            }
            if (args.rotation !== undefined && args.rotation !== null && !isNaN(args.rotation)) {
                var rotationProp = transform.property("ADBE Rotate Z");
                if (rotationProp) rotationProp.setValue(parseFloat(args.rotation));
            }
            if (args.opacity !== undefined && args.opacity !== null && !isNaN(args.opacity)) {
                var opacityProp = transform.property("ADBE Opacity");
                if (opacityProp) opacityProp.setValue(parseFloat(args.opacity));
            }
        }

        if (args.moveToBeginning) {
            layer.moveToBeginning();
        }

        return JSON.stringify({
            status: "success",
            data: {
                parentCompName: parentComp.name,
                sourceCompName: sourceComp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                inPoint: layer.inPoint,
                outPoint: layer.outPoint,
                startTime: layer.startTime
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function listTextLayers(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layers = [];
        for (var i = 1; i <= comp.numLayers; i++) {
            var layer = comp.layer(i);
            if (layer instanceof TextLayer) {
                var sourceTextProp = layer.property("Source Text");
                var textValue = "";
                if (sourceTextProp && sourceTextProp.value) {
                    textValue = sourceTextProp.value.text;
                }
                layers.push({
                    index: layer.index,
                    name: layer.name,
                    text: textValue,
                    inPoint: layer.inPoint,
                    outPoint: layer.outPoint,
                    parentName: layer.parent ? layer.parent.name : ""
                });
            }
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                textLayers: layers
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getTextDocumentDetails(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer || !(layer instanceof TextLayer)) {
            throw new Error("Target text layer not found.");
        }

        var sourceTextProp = layer.property("Source Text");
        if (!sourceTextProp || !sourceTextProp.value) {
            throw new Error("Source Text property not found on layer: " + layer.name);
        }

        var textDocument = sourceTextProp.value;
        var geometry = buildLayerGeometrySummary(layer, timeInSeconds);
        var details = getTextDocumentDetailsPayload(textDocument);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                sourceRect: geometry.sourceRect,
                pixelBounds: geometry.pixelBounds,
                corners: geometry.corners,
                anchorPoint: geometry.anchorPoint,
                position: geometry.position,
                scale: geometry.scale,
                opacity: geometry.opacity,
                visibility: geometry.visibility,
                trackMatte: geometry.trackMatte,
                textDocument: details
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getTextLayerProperties(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        if (!(layer instanceof TextLayer)) {
            throw new Error("Target layer is not a text layer: " + layer.name);
        }

        var sourceTextProp = layer.property("Source Text");
        if (!sourceTextProp || !sourceTextProp.value) {
            throw new Error("Source Text property not found on layer: " + layer.name);
        }

        var textDocument = sourceTextProp.value;
        var geometry = buildLayerGeometrySummary(layer, timeInSeconds);
        var profileEntry = resolveProfileLayerEntry(args && args.profile ? args.profile : null, layer.name, layer.index);
        var safeZone = profileEntry ? getSafeZoneFromProfile(args.profile, profileEntry.config.safeZone) : normalizeSafeZoneRect(args && args.safeZone ? args.safeZone : null);
        var estimatedMaxWidth = safeZone ? Math.max(0, safeZone.right - safeZone.left) : geometry.sourceRect.width;
        var estimatedMaxHeight = safeZone ? Math.max(0, safeZone.bottom - safeZone.top) : geometry.sourceRect.height;
        var isOverflowing = false;

        if (safeZone) {
            isOverflowing = !rectContainsRect(safeZone, geometry.pixelBounds);
        } else if (textDocument.boxText && textDocument.boxTextSize) {
            isOverflowing = geometry.sourceRect.width > textDocument.boxTextSize[0]
                || geometry.sourceRect.height > textDocument.boxTextSize[1];
            estimatedMaxWidth = textDocument.boxTextSize[0];
            estimatedMaxHeight = textDocument.boxTextSize[1];
        }

        var details = getTextDocumentDetailsPayload(textDocument);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                text: details.text,
                font: details.font,
                fontSize: details.fontSize,
                justification: details.justification,
                tracking: details.tracking,
                leading: details.leading,
                fillColor: details.fillColor,
                boxText: details.boxText,
                boxTextSize: details.boxTextSize,
                boxTextPos: details.boxTextPos,
                boxOverflow: details.boxOverflow,
                boxAutoFitPolicy: details.boxAutoFitPolicy,
                sourceRect: geometry.sourceRect,
                pixelBounds: geometry.pixelBounds,
                anchorPoint: geometry.anchorPoint,
                position: geometry.position,
                scale: geometry.scale,
                opacity: geometry.opacity,
                visibility: geometry.visibility,
                trackMatte: geometry.trackMatte,
                isOverflowing: isOverflowing,
                estimatedMaxWidth: estimatedMaxWidth,
                estimatedMaxHeight: estimatedMaxHeight,
                safeZone: safeZone
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getLayerBounds(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var bounds = computeLayerBoundsAtTime(layer, timeInSeconds);
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                timeInSeconds: timeInSeconds,
                sourceRect: bounds.sourceRect,
                pixelBounds: bounds.pixelBounds,
                corners: bounds.corners
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function checkLayerOverlap(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layerA = findLayerInComp(
            comp,
            args && args.layerNameA ? String(args.layerNameA) : "",
            args && args.layerIndexA ? parseInt(args.layerIndexA, 10) : 0
        );
        var layerB = findLayerInComp(
            comp,
            args && args.layerNameB ? String(args.layerNameB) : "",
            args && args.layerIndexB ? parseInt(args.layerIndexB, 10) : 0
        );

        if (!layerA || !layerB) {
            throw new Error("Both target layers are required for overlap checks.");
        }

        var boundsA = computeLayerBoundsAtTime(layerA, timeInSeconds).pixelBounds;
        var boundsB = computeLayerBoundsAtTime(layerB, timeInSeconds).pixelBounds;
        var intersection = buildIntersectionRect(boundsA, boundsB);
        var areaA = Math.max(0, boundsA.width * boundsA.height);
        var areaB = Math.max(0, boundsB.width * boundsB.height);
        var intersectionArea = intersection ? intersection.width * intersection.height : 0;

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                timeInSeconds: timeInSeconds,
                layerA: {
                    name: layerA.name,
                    index: layerA.index,
                    bounds: boundsA
                },
                layerB: {
                    name: layerB.name,
                    index: layerB.index,
                    bounds: boundsB
                },
                overlaps: Boolean(intersection),
                intersectionRect: intersection,
                intersectionArea: intersectionArea,
                overlapRatioA: areaA > 0 ? Number((intersectionArea / areaA).toFixed(4)) : 0,
                overlapRatioB: areaB > 0 ? Number((intersectionArea / areaB).toFixed(4)) : 0
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function setTextDocumentStyle(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer || !(layer instanceof TextLayer)) {
            throw new Error("Target text layer not found.");
        }

        var sourceTextProp = layer.property("Source Text");
        if (!sourceTextProp || !sourceTextProp.value) {
            throw new Error("Source Text property not found on layer: " + layer.name);
        }

        var textDocument = sourceTextProp.value;
        if (args.font !== undefined && args.font !== null) {
            textDocument.font = String(args.font);
        }
        if (args.fontSize !== undefined && args.fontSize !== null && !isNaN(args.fontSize)) {
            textDocument.fontSize = parseFloat(args.fontSize);
        }
        if (args.justification !== undefined && args.justification !== null) {
            if (String(args.justification) === "left") {
                textDocument.justification = ParagraphJustification.LEFT_JUSTIFY;
            } else if (String(args.justification) === "center") {
                textDocument.justification = ParagraphJustification.CENTER_JUSTIFY;
            } else if (String(args.justification) === "right") {
                textDocument.justification = ParagraphJustification.RIGHT_JUSTIFY;
            }
        }
        if (args.tracking !== undefined && args.tracking !== null && !isNaN(args.tracking)) {
            textDocument.tracking = parseFloat(args.tracking);
        }
        if (args.leading !== undefined && args.leading !== null && !isNaN(args.leading)) {
            textDocument.leading = parseFloat(args.leading);
        }
        if (args.fillColor && args.fillColor instanceof Array && args.fillColor.length >= 3) {
            textDocument.fillColor = [
                parseFloat(args.fillColor[0]),
                parseFloat(args.fillColor[1]),
                parseFloat(args.fillColor[2])
            ];
        }

        sourceTextProp.setValue(textDocument);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                textDocument: getTextDocumentDetailsPayload(textDocument)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function setTextBoxLayout(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer || !(layer instanceof TextLayer)) {
            throw new Error("Target text layer not found.");
        }

        var sourceTextProp = layer.property("Source Text");
        if (!sourceTextProp || !sourceTextProp.value) {
            throw new Error("Source Text property not found on layer: " + layer.name);
        }

        var textDocument = sourceTextProp.value;
        if (!textDocument.boxText) {
            throw new Error("Target text layer is point text, not box text: " + layer.name);
        }

        if (args.boxTextSize && args.boxTextSize instanceof Array && args.boxTextSize.length >= 2) {
            textDocument.boxTextSize = [
                parseFloat(args.boxTextSize[0]),
                parseFloat(args.boxTextSize[1])
            ];
        }
        if (args.boxTextPos && args.boxTextPos instanceof Array && args.boxTextPos.length >= 2) {
            textDocument.boxTextPos = [
                parseFloat(args.boxTextPos[0]),
                parseFloat(args.boxTextPos[1])
            ];
        }
        if (args.boxAutoFitPolicy !== undefined && args.boxAutoFitPolicy !== null) {
            var autoFitPolicyValue = getBoxAutoFitPolicyValue(String(args.boxAutoFitPolicy));
            if (autoFitPolicyValue === null) {
                throw new Error("Unsupported boxAutoFitPolicy: " + args.boxAutoFitPolicy);
            }
            try {
                textDocument.boxAutoFitPolicy = autoFitPolicyValue;
            } catch (e) {
                throw new Error("boxAutoFitPolicy is not supported by the running After Effects version.");
            }
        }

        sourceTextProp.setValue(textDocument);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                textDocument: getTextDocumentDetailsPayload(textDocument)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function convertSourcePointToComp(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var point = args && args.point instanceof Array ? args.point : null;
        if (!point || point.length < 2) {
            throw new Error("point is required.");
        }
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        var compPoint = pointToComp2D(layer, [parseFloat(point[0]), parseFloat(point[1])]);
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                sourcePoint: [parseFloat(point[0]), parseFloat(point[1])],
                compPoint: compPoint
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function convertCompPointToSource(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var point = args && args.point instanceof Array ? args.point : null;
        if (!point || point.length < 2) {
            throw new Error("point is required.");
        }
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        var sourcePoint = pointFromComp2D(layer, [parseFloat(point[0]), parseFloat(point[1])]);
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                compPoint: [parseFloat(point[0]), parseFloat(point[1])],
                sourcePoint: sourcePoint
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function sampleLayerGeometry(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                layerType: getLayerTypeName(layer),
                role: getLayerRoleFromProfile(args && args.profile ? args.profile : null, layer.name, layer.index),
                geometry: buildLayerGeometrySummary(layer, timeInSeconds)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getTrackMatte(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                trackMatte: getTrackMatteInfo(layer)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function setTrackMatte(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var matteLayerName = args && args.matteLayerName ? String(args.matteLayerName) : "";
        var matteLayerIndex = args && args.matteLayerIndex ? parseInt(args.matteLayerIndex, 10) : 0;
        var mode = args && args.mode ? String(args.mode) : "alpha";
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var targetLayer = findLayerInComp(comp, layerName, layerIndex);
        if (!targetLayer) {
            throw new Error("Target layer not found.");
        }
        var matteLayer = findLayerInComp(comp, matteLayerName, matteLayerIndex);
        if (!matteLayer) {
            throw new Error("Track matte layer not found.");
        }

        var matteTypeValue = getTrackMatteTypeValue(mode);
        if (matteTypeValue === null) {
            throw new Error("Unsupported track matte mode: " + mode);
        }

        if (targetLayer.setTrackMatte) {
            targetLayer.setTrackMatte(matteLayer, matteTypeValue);
        } else if (targetLayer.trackMatteType !== undefined) {
            if (matteLayer.index !== targetLayer.index - 1) {
                throw new Error("Legacy track matte fallback requires the matte layer to already sit directly above the target layer.");
            }
            targetLayer.trackMatteType = matteTypeValue;
        } else {
            throw new Error("Track matte APIs are not available on the running After Effects version.");
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: targetLayer.name,
                layerIndex: targetLayer.index,
                trackMatte: getTrackMatteInfo(targetLayer)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function removeTrackMatte(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        if (layer.removeTrackMatte) {
            layer.removeTrackMatte();
        } else if (layer.trackMatteType !== undefined) {
            var noTrackMatteValue = getTrackMatteTypeValue("none");
            if (noTrackMatteValue === null) {
                throw new Error("NO_TRACK_MATTE is not available on the running After Effects version.");
            }
            layer.trackMatteType = noTrackMatteValue;
        } else {
            throw new Error("Track matte APIs are not available on the running After Effects version.");
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                trackMatte: getTrackMatteInfo(layer)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function updateTextLayer(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var newText = args && args.text !== undefined ? String(args.text) : null;
        if (newText === null) {
            throw new Error("text is required.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        if (!(layer instanceof TextLayer)) {
            throw new Error("Target layer is not a text layer: " + layer.name);
        }

        var sourceTextProp = layer.property("Source Text");
        if (!sourceTextProp) {
            throw new Error("Source Text property not found on layer: " + layer.name);
        }

        var textDocument = sourceTextProp.value;
        textDocument.text = newText;

        if (args.fontSize !== undefined && args.fontSize !== null && !isNaN(args.fontSize)) {
            textDocument.fontSize = parseFloat(args.fontSize);
        }

        if (args.fontFamily) {
            textDocument.font = String(args.fontFamily);
        }

        if (args.fillColor && args.fillColor instanceof Array && args.fillColor.length >= 3) {
            textDocument.fillColor = [
                parseFloat(args.fillColor[0]),
                parseFloat(args.fillColor[1]),
                parseFloat(args.fillColor[2])
            ];
        }

        sourceTextProp.setValue(textDocument);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                text: textDocument.text,
                font: textDocument.font,
                fontSize: textDocument.fontSize
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function updateTextContentSafe(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var newText = args && args.text !== undefined ? String(args.text) : null;
        var mode = args && args.mode ? String(args.mode) : "auto_fit_then_warn";
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        if (newText === null) {
            throw new Error("text is required.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer || !(layer instanceof TextLayer)) {
            throw new Error("Target text layer not found.");
        }

        var sourceTextProp = layer.property("Source Text");
        if (!sourceTextProp || !sourceTextProp.value) {
            throw new Error("Source Text property not found on layer: " + layer.name);
        }

        var profileEntry = resolveProfileLayerEntry(args && args.profile ? args.profile : null, layer.name, layer.index);
        var layerConfig = profileEntry ? profileEntry.config : {};
        var boxTextRule = profileEntry && args && args.profile && args.profile.boxTextRules
            ? args.profile.boxTextRules[profileEntry.alias]
            : null;
        var safeZone = getSafeZoneFromProfile(args && args.profile ? args.profile : null, layerConfig.safeZone);
        var effectiveMode = mode || layerConfig.overflowPolicy || "auto_fit_then_warn";
        var originalDoc = sourceTextProp.value;
        var warningList = [];
        var candidateDoc = sourceTextProp.value;
        var requestedFontSize = args && args.fontSize !== undefined && args.fontSize !== null && !isNaN(args.fontSize)
            ? parseFloat(args.fontSize)
            : (layerConfig.preferredFontSize || candidateDoc.fontSize);
        var minFontSize = args && args.minFontSize !== undefined && args.minFontSize !== null && !isNaN(args.minFontSize)
            ? parseFloat(args.minFontSize)
            : (layerConfig.minFontSize || 32);
        var allowAutoFit = layerConfig.allowAutoFit !== false;
        var finalFontSize = requestedFontSize;
        var didAutoFit = false;
        var overflowReport = null;

        function evaluateCurrentDocument(docToApply) {
            sourceTextProp.setValue(docToApply);
            var geometry = buildLayerGeometrySummary(layer, timeInSeconds);
            var isOverflowing = false;
            if (safeZone) {
                isOverflowing = !rectContainsRect(safeZone, geometry.pixelBounds);
            } else if (docToApply.boxText && docToApply.boxTextSize) {
                isOverflowing = geometry.sourceRect.width > docToApply.boxTextSize[0]
                    || geometry.sourceRect.height > docToApply.boxTextSize[1];
            }
            return {
                isOverflowing: isOverflowing,
                sourceRect: geometry.sourceRect,
                pixelBounds: geometry.pixelBounds,
                safeZone: safeZone
            };
        }

        candidateDoc.text = newText;
        candidateDoc.fontSize = requestedFontSize;
        if (args && args.fontFamily) {
            candidateDoc.font = String(args.fontFamily);
        }
        if (args && args.fillColor && args.fillColor instanceof Array && args.fillColor.length >= 3) {
            candidateDoc.fillColor = [
                parseFloat(args.fillColor[0]),
                parseFloat(args.fillColor[1]),
                parseFloat(args.fillColor[2])
            ];
        }
        if (boxTextRule && candidateDoc.boxText) {
            if (boxTextRule.preferredBoxSize && boxTextRule.preferredBoxSize instanceof Array && boxTextRule.preferredBoxSize.length >= 2) {
                candidateDoc.boxTextSize = [
                    parseFloat(boxTextRule.preferredBoxSize[0]),
                    parseFloat(boxTextRule.preferredBoxSize[1])
                ];
            }
            if (boxTextRule.boxAutoFitPolicy) {
                var safeUpdateAutoFit = getBoxAutoFitPolicyValue(String(boxTextRule.boxAutoFitPolicy));
                if (safeUpdateAutoFit !== null) {
                    try {
                        candidateDoc.boxAutoFitPolicy = safeUpdateAutoFit;
                    } catch (boxFitError) {}
                }
            }
        }

        overflowReport = evaluateCurrentDocument(candidateDoc);

        if (overflowReport.isOverflowing && effectiveMode === "auto_fit_then_warn" && allowAutoFit) {
            while (overflowReport.isOverflowing && finalFontSize > minFontSize) {
                finalFontSize = Math.max(minFontSize, finalFontSize - 2);
                candidateDoc.fontSize = finalFontSize;
                overflowReport = evaluateCurrentDocument(candidateDoc);
                didAutoFit = true;
                if (!overflowReport.isOverflowing) {
                    warningList.push("Auto-fit reduced font size to keep text inside constraints.");
                }
            }
        }

        if (overflowReport.isOverflowing) {
            if (effectiveMode === "hard_fail") {
                sourceTextProp.setValue(originalDoc);
                return JSON.stringify({
                    status: "error",
                    data: {
                        compName: comp.name,
                        layerName: layer.name,
                        layerIndex: layer.index,
                        appliedText: originalDoc.text,
                        finalFontSize: originalDoc.fontSize,
                        didAutoFit: false,
                        warnings: [],
                        overflowReport: overflowReport,
                        profileUsed: args && args.profile ? args.profile : null
                    },
                    message: "Text would overflow constraints and hard_fail mode rejected the update."
                }, null, 2);
            }

            warningList.push("Text still overflows the declared bounds.");
        }

        return JSON.stringify({
            status: warningList.length > 0 ? "warning" : "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                appliedText: candidateDoc.text,
                finalFontSize: candidateDoc.fontSize,
                didAutoFit: didAutoFit,
                boxText: !!candidateDoc.boxText,
                boxTextSize: normalizeTwoNumberArray(candidateDoc.boxTextSize),
                boxOverflow: candidateDoc.boxOverflow === undefined ? null : !!candidateDoc.boxOverflow,
                boxAutoFitPolicy: candidateDoc.boxAutoFitPolicy === undefined ? null : getTextDocumentBoxAutoFitPolicyName(candidateDoc.boxAutoFitPolicy),
                warnings: warningList,
                overflowReport: overflowReport,
                profileUsed: args && args.profile ? args.profile : null
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function setLayerTransformByName(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var transform = layer.property("ADBE Transform Group");
        if (!transform) {
            throw new Error("Transform group not found on layer: " + layer.name);
        }

        function setIfProvided(propertyName, value) {
            if (value === undefined || value === null) {
                return;
            }
            var prop = transform.property(propertyName);
            if (prop) {
                prop.setValue(value);
            }
        }

        setIfProvided("ADBE Anchor Point", args.anchorPoint);
        setIfProvided("ADBE Position", args.position);
        setIfProvided("ADBE Scale", args.scale);
        setIfProvided("ADBE Rotate Z", args.rotation);
        setIfProvided("ADBE Opacity", args.opacity);

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                transform: getTransformSummary(layer)
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function fitLayerToTemplateZone(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var zoneName = args && args.zoneName ? String(args.zoneName) : "";
        var fitMode = args && args.fitMode ? String(args.fitMode) : "cover";
        var anchorMode = args && args.anchorMode ? String(args.anchorMode) : "center";
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var profile = args && args.profile ? args.profile : null;

        if (!zoneName) {
            throw new Error("zoneName is required.");
        }
        if (!profile) {
            throw new Error("profile is required for fitLayerToTemplateZone.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var placement = getPlacementRuleFromProfile(profile, zoneName);
        if (!placement || !placement.bounds) {
            throw new Error("Placement zone not found in profile: " + zoneName);
        }

        var zone = placement.bounds;
        var zoneWidth = Math.max(0, zone.right - zone.left);
        var zoneHeight = Math.max(0, zone.bottom - zone.top);
        var sourceRect = getLayerSourceRect(layer, timeInSeconds);
        if (!sourceRect || sourceRect.width <= 0 || sourceRect.height <= 0) {
            throw new Error("Target layer has no measurable source bounds for zone fitting.");
        }

        var transform = layer.property("ADBE Transform Group");
        if (!transform) {
            throw new Error("Transform group not found on layer: " + layer.name);
        }
        var anchorProp = transform.property("ADBE Anchor Point");
        var positionProp = transform.property("ADBE Position");
        var scaleProp = transform.property("ADBE Scale");
        if (!anchorProp || !positionProp || !scaleProp) {
            throw new Error("Anchor/position/scale properties are required for zone fitting.");
        }

        var beforeGeometry = buildLayerGeometrySummary(layer, timeInSeconds);
        var sourceWidth = sourceRect.width;
        var sourceHeight = sourceRect.height;
        var scaleX = zoneWidth / sourceWidth;
        var scaleY = zoneHeight / sourceHeight;
        var finalScaleX = scaleX;
        var finalScaleY = scaleY;
        if (fitMode === "contain") {
            finalScaleX = Math.min(scaleX, scaleY);
            finalScaleY = finalScaleX;
        } else if (fitMode === "cover") {
            finalScaleX = Math.max(scaleX, scaleY);
            finalScaleY = finalScaleX;
        } else if (fitMode !== "stretch") {
            throw new Error("Unsupported fitMode: " + fitMode);
        }

        var anchorPoint = [sourceRect.left + (sourceWidth / 2), sourceRect.top + (sourceHeight / 2)];
        var zonePoint = [zone.left + (zoneWidth / 2), zone.top + (zoneHeight / 2)];
        if (anchorMode === "top_left") {
            anchorPoint = [sourceRect.left, sourceRect.top];
            zonePoint = [zone.left, zone.top];
        } else if (anchorMode === "top_center") {
            anchorPoint = [sourceRect.left + (sourceWidth / 2), sourceRect.top];
            zonePoint = [zone.left + (zoneWidth / 2), zone.top];
        } else if (anchorMode === "custom") {
            if (!(args.customAnchorPoint instanceof Array) || args.customAnchorPoint.length < 2) {
                throw new Error("customAnchorPoint is required when anchorMode is custom.");
            }
            anchorPoint = [parseFloat(args.customAnchorPoint[0]), parseFloat(args.customAnchorPoint[1])];
            zonePoint = args.customPosition instanceof Array && args.customPosition.length >= 2
                ? [parseFloat(args.customPosition[0]), parseFloat(args.customPosition[1])]
                : [zone.left + (zoneWidth / 2), zone.top + (zoneHeight / 2)];
        } else if (anchorMode !== "center") {
            throw new Error("Unsupported anchorMode: " + anchorMode);
        }

        var currentScale = scaleProp.value;
        var nextScale = currentScale instanceof Array ? currentScale.slice(0) : [100, 100, 100];
        nextScale[0] = finalScaleX * 100;
        nextScale[1] = finalScaleY * 100;

        var currentPosition = positionProp.value;
        var nextPosition = currentPosition instanceof Array ? currentPosition.slice(0) : [zonePoint[0], zonePoint[1], 0];
        nextPosition[0] = zonePoint[0];
        nextPosition[1] = zonePoint[1];

        var currentAnchor = anchorProp.value;
        var nextAnchor = currentAnchor instanceof Array ? currentAnchor.slice(0) : [anchorPoint[0], anchorPoint[1], 0];
        nextAnchor[0] = anchorPoint[0];
        nextAnchor[1] = anchorPoint[1];

        anchorProp.setValue(nextAnchor);
        scaleProp.setValue(nextScale);
        positionProp.setValue(nextPosition);

        var afterGeometry = buildLayerGeometrySummary(layer, timeInSeconds);
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                zoneName: zoneName,
                fitMode: fitMode,
                anchorMode: anchorMode,
                zoneBounds: zone,
                before: beforeGeometry,
                after: afterGeometry,
                appliedTransform: {
                    anchorPoint: nextAnchor,
                    position: nextPosition,
                    scale: nextScale
                }
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function alignTextLayerToZone(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var profile = args && args.profile ? args.profile : null;
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }
        if (!(layer instanceof TextLayer)) {
            throw new Error("alignTextLayerToZone currently supports text layers only.");
        }

        var profileEntry = resolveProfileLayerEntry(profile, layer.name, layer.index);
        var layerConfig = profileEntry ? profileEntry.config : {};
        var alignmentRule = findAlignmentRuleForLayer(profile, layer.name, layer.index);
        var horizontalAlign = args && args.horizontalAlign
            ? String(args.horizontalAlign).toLowerCase()
            : (alignmentRule && alignmentRule.mode ? String(alignmentRule.mode).toLowerCase() : (layerConfig.alignment || "left"));
        var verticalMode = args && args.verticalMode
            ? String(args.verticalMode).toLowerCase()
            : "preserve";
        var paddingX = args && args.paddingX !== undefined && args.paddingX !== null ? parseFloat(args.paddingX) : 0;
        var paddingY = args && args.paddingY !== undefined && args.paddingY !== null ? parseFloat(args.paddingY) : 0;

        var zone = null;
        if (args && args.safeZone) {
            zone = normalizeSafeZoneRect(args.safeZone);
        }
        if (!zone && args && args.zoneName) {
            zone = getSafeZoneFromProfile(profile, String(args.zoneName));
        }
        if (!zone && alignmentRule && alignmentRule.safeZone) {
            zone = getSafeZoneFromProfile(profile, alignmentRule.safeZone);
        }
        if (!zone && layerConfig.safeZone) {
            zone = getSafeZoneFromProfile(profile, layerConfig.safeZone);
        }
        if (!zone) {
            throw new Error("No safe zone could be resolved for alignment.");
        }

        var effectiveZone = {
            left: zone.left + paddingX,
            top: zone.top + paddingY,
            right: zone.right - paddingX,
            bottom: zone.bottom - paddingY
        };
        if (effectiveZone.right < effectiveZone.left || effectiveZone.bottom < effectiveZone.top) {
            throw new Error("Effective safe zone became invalid after padding.");
        }

        var sourceTextProp = layer.property("Source Text");
        var appliedJustification = null;
        if (sourceTextProp && sourceTextProp.value && (args.applyJustification !== false)) {
            var textDocument = sourceTextProp.value;
            if (setParagraphJustificationFromName(textDocument, horizontalAlign)) {
                sourceTextProp.setValue(textDocument);
                appliedJustification = horizontalAlign;
            }
        }

        var beforeGeometry = buildLayerGeometrySummary(layer, timeInSeconds);
        var beforeBounds = beforeGeometry.pixelBounds;
        var deltaX = 0;
        var deltaY = 0;

        if (horizontalAlign === "left") {
            deltaX = effectiveZone.left - beforeBounds.left;
        } else if (horizontalAlign === "center") {
            deltaX = ((effectiveZone.left + effectiveZone.right) / 2) - beforeBounds.center.x;
        } else if (horizontalAlign === "right") {
            deltaX = effectiveZone.right - beforeBounds.right;
        }

        if (verticalMode === "top") {
            deltaY = effectiveZone.top - beforeBounds.top;
        } else if (verticalMode === "center") {
            deltaY = ((effectiveZone.top + effectiveZone.bottom) / 2) - beforeBounds.center.y;
        } else if (verticalMode === "bottom") {
            deltaY = effectiveZone.bottom - beforeBounds.bottom;
        } else if (verticalMode !== "preserve") {
            throw new Error("Unsupported verticalMode: " + verticalMode);
        }

        var transform = layer.property("ADBE Transform Group");
        if (!transform || !transform.property("ADBE Position")) {
            throw new Error("Position property not found on layer: " + layer.name);
        }
        var positionProp = transform.property("ADBE Position");
        var currentPosition = positionProp.value;
        var nextPosition = currentPosition instanceof Array ? currentPosition.slice(0) : [0, 0, 0];
        nextPosition[0] = nextPosition[0] + deltaX;
        nextPosition[1] = nextPosition[1] + deltaY;
        positionProp.setValue(nextPosition);

        var afterGeometry = buildLayerGeometrySummary(layer, timeInSeconds);
        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                horizontalAlign: horizontalAlign,
                verticalMode: verticalMode,
                appliedJustification: appliedJustification,
                zoneBounds: effectiveZone,
                before: beforeGeometry,
                after: afterGeometry,
                appliedTransform: {
                    position: nextPosition,
                    delta: {
                        x: deltaX,
                        y: deltaY
                    }
                }
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function setLayerEnabled(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;
        var enabled = args && args.enabled !== undefined ? Boolean(args.enabled) : true;

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        layer.enabled = enabled;

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                layerName: layer.name,
                layerIndex: layer.index,
                enabled: layer.enabled
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function removeProjectItems(args) {
    try {
        var namePrefix = args && args.namePrefix ? String(args.namePrefix) : "";
        var exactNames = args && args.exactNames ? args.exactNames : [];
        var dryRun = !!(args && args.dryRun);
        if (!namePrefix && exactNames.length === 0) {
            throw new Error("namePrefix or exactNames is required.");
        }

        var protectedNames = ["Title 1", "Title 2", "Text 1", "Name Tag", "Main Title", "Fullscreen"];
        var removed = [];
        var skipped = [];
        var itemsToRemove = [];

        for (var i = app.project.numItems; i >= 1; i--) {
            var item = app.project.item(i);
            var match = false;
            if (namePrefix && item.name.indexOf(namePrefix) === 0) {
                match = true;
            }
            for (var j = 0; j < exactNames.length; j++) {
                if (item.name === exactNames[j]) {
                    match = true;
                    break;
                }
            }
            if (!match) {
                continue;
            }

            var isProtected = false;
            for (var k = 0; k < protectedNames.length; k++) {
                if (item.name === protectedNames[k]) {
                    isProtected = true;
                    break;
                }
            }
            if (isProtected) {
                skipped.push({ name: item.name, reason: "protected_template" });
                continue;
            }

            if (dryRun) {
                removed.push({ name: item.name, id: item.id });
            } else {
                itemsToRemove.push({ item: item, name: item.name, id: item.id });
            }
        }

        if (!dryRun) {
            for (var r = 0; r < itemsToRemove.length; r++) {
                removed.push({ name: itemsToRemove[r].name, id: itemsToRemove[r].id });
                itemsToRemove[r].item.remove();
            }
        }

        return JSON.stringify({
            status: "success",
            data: {
                dryRun: dryRun,
                removedCount: removed.length,
                removed: removed,
                skippedCount: skipped.length,
                skipped: skipped
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function removeLayer(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var layerName = args && args.layerName ? String(args.layerName) : "";
        var layerIndex = args && args.layerIndex ? parseInt(args.layerIndex, 10) : 0;

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layer = findLayerInComp(comp, layerName, layerIndex);
        if (!layer) {
            throw new Error("Target layer not found.");
        }

        var removedInfo = {
            compName: comp.name,
            layerName: layer.name,
            layerIndex: layer.index
        };

        layer.remove();

        return JSON.stringify({
            status: "success",
            data: removedInfo
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function layerMatchesSelector(layer, selector) {
    if (!selector) {
        return false;
    }

    if (selector.name && layer.name !== String(selector.name)) {
        return false;
    }
    if (selector.namePrefix && layer.name.indexOf(String(selector.namePrefix)) !== 0) {
        return false;
    }

    var sourceName = "";
    try {
        sourceName = layer.source ? layer.source.name : "";
    } catch (e) {}

    if (selector.sourceName && sourceName !== String(selector.sourceName)) {
        return false;
    }
    if (selector.sourceNamePrefix && sourceName.indexOf(String(selector.sourceNamePrefix)) !== 0) {
        return false;
    }

    if (selector.type) {
        var layerType = getLayerTypeName(layer);
        if (layerType !== String(selector.type)) {
            return false;
        }
    }

    return true;
}

function collectMatchingLayers(comp, selector) {
    var matches = [];
    for (var i = 1; i <= comp.numLayers; i++) {
        var layer = comp.layer(i);
        if (layer && layerMatchesSelector(layer, selector)) {
            matches.push(layer);
        }
    }
    return matches;
}

function reconcileCompState(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var requiredLayers = args && args.requiredLayers ? args.requiredLayers : [];
        var forbiddenLayers = args && args.forbiddenLayers ? args.forbiddenLayers : [];
        var renameRules = args && args.renameRules ? args.renameRules : [];
        var keepRules = args && args.keepRules ? args.keepRules : [];
        var dryRun = !!(args && args.dryRun);

        var report = {
            compName: comp.name,
            dryRun: dryRun,
            matched: [],
            renamed: [],
            disabled: [],
            removed: [],
            missingRequired: [],
            unmatchedRules: []
        };

        var matchedRuleCount = 0;

        for (var i = 0; i < requiredLayers.length; i++) {
            var requiredRule = requiredLayers[i];
            var requiredMatches = collectMatchingLayers(comp, requiredRule.match);
            report.matched.push({
                ruleType: "required",
                ruleIndex: i,
                count: requiredMatches.length,
                layers: requiredMatches.map(function(layer) { return layer.name + "@" + layer.index; })
            });
            matchedRuleCount += requiredMatches.length > 0 ? 1 : 0;

            var minCount = requiredRule.minCount || 1;
            var maxCount = requiredRule.maxCount || 0;
            if (requiredMatches.length < minCount) {
                report.missingRequired.push({
                    ruleIndex: i,
                    label: requiredRule.label || ("required_" + i),
                    expectedMinCount: minCount,
                    actualCount: requiredMatches.length
                });
            }
            if (maxCount > 0 && requiredMatches.length > maxCount) {
                report.missingRequired.push({
                    ruleIndex: i,
                    label: requiredRule.label || ("required_" + i),
                    expectedMaxCount: maxCount,
                    actualCount: requiredMatches.length
                });
            }
        }

        for (var j = 0; j < renameRules.length; j++) {
            var renameRule = renameRules[j];
            var renameMatches = collectMatchingLayers(comp, renameRule.match);
            if (renameMatches.length === 0) {
                report.unmatchedRules.push({
                    ruleType: "rename",
                    ruleIndex: j
                });
                continue;
            }
            matchedRuleCount += 1;
            for (var r = 0; r < renameMatches.length; r++) {
                var renameLayer = renameMatches[r];
                var beforeName = renameLayer.name;
                if (!dryRun) {
                    renameLayer.name = String(renameRule.newName);
                }
                report.renamed.push({
                    ruleIndex: j,
                    before: beforeName,
                    after: String(renameRule.newName),
                    layerIndex: renameLayer.index
                });
            }
        }

        for (var k = 0; k < forbiddenLayers.length; k++) {
            var forbiddenRule = forbiddenLayers[k];
            var forbiddenMatches = collectMatchingLayers(comp, forbiddenRule.match);
            if (forbiddenMatches.length === 0) {
                report.unmatchedRules.push({
                    ruleType: "forbidden",
                    ruleIndex: k
                });
                continue;
            }
            matchedRuleCount += 1;
            for (var f = 0; f < forbiddenMatches.length; f++) {
                var forbiddenLayer = forbiddenMatches[f];
                if (forbiddenRule.remove) {
                    report.removed.push({
                        ruleIndex: k,
                        layerName: forbiddenLayer.name,
                        layerIndex: forbiddenLayer.index
                    });
                    if (!dryRun) {
                        forbiddenLayer.remove();
                    }
                } else {
                    report.disabled.push({
                        ruleIndex: k,
                        layerName: forbiddenLayer.name,
                        layerIndex: forbiddenLayer.index
                    });
                    if (!dryRun) {
                        forbiddenLayer.enabled = false;
                    }
                }
            }
        }

        for (var m = 0; m < keepRules.length; m++) {
            var keepRule = keepRules[m];
            var keepMatches = collectMatchingLayers(comp, keepRule.match);
            if (keepMatches.length === 0) {
                report.unmatchedRules.push({
                    ruleType: "keep",
                    ruleIndex: m
                });
                continue;
            }

            matchedRuleCount += 1;
            if (keepMatches.length <= 1) {
                continue;
            }

            var sortedMatches = keepMatches.slice(0);
            sortedMatches.sort(function(left, right) {
                // In After Effects, layer index 1 is the topmost layer.
                // Keep the desired layer at sortedMatches[0], then process the rest as duplicates.
                if (keepRule.keep === "firstTopmost") {
                    return left.index - right.index;
                }
                return right.index - left.index;
            });

            for (var x = 1; x < sortedMatches.length; x++) {
                var duplicateLayer = sortedMatches[x];
                if (keepRule.actionForOthers === "remove") {
                    report.removed.push({
                        ruleIndex: m,
                        layerName: duplicateLayer.name,
                        layerIndex: duplicateLayer.index
                    });
                    if (!dryRun) {
                        duplicateLayer.remove();
                    }
                } else {
                    report.disabled.push({
                        ruleIndex: m,
                        layerName: duplicateLayer.name,
                        layerIndex: duplicateLayer.index
                    });
                    if (!dryRun) {
                        duplicateLayer.enabled = false;
                    }
                }
            }
        }

        if (matchedRuleCount === 0 && requiredLayers.length === 0 && forbiddenLayers.length === 0 && renameRules.length === 0 && keepRules.length === 0) {
            report.unmatchedRules.push({
                ruleType: "empty",
                ruleIndex: -1
            });
        }

        return JSON.stringify({
            status: "success",
            data: report
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function cleanupIntroOpenPass() {
    return reconcileCompState({
        compName: "AE_RELEASE_01_Intro_Open",
        forbiddenLayers: [
            {
                match: {
                    name: "OPEN_TITLE"
                },
                remove: true
            }
        ],
        renameRules: [
            {
                match: {
                    name: "IHT in the UK is 40%"
                },
                newName: "HOOK_TEXT_LABEL"
            }
        ],
        keepRules: [
            {
                match: {
                    namePrefix: "OPEN_TITLE"
                },
                keep: "firstTopmost",
                actionForOthers: "remove"
            }
        ],
        dryRun: false
    });
}

function exportCompFramePng(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var timeInSeconds = args && args.timeInSeconds !== undefined ? parseFloat(args.timeInSeconds) : 0;
        var outputPath = args && args.outputPath ? String(args.outputPath) : "";

        if (!outputPath) {
            throw new Error("outputPath is required.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var outputFile = new File(outputPath);
        var outputFolder = outputFile.parent;
        if (outputFolder && !outputFolder.exists) {
            ensureFolderPath(outputFolder.fsName);
        }

        comp.saveFrameToPng(timeInSeconds, outputFile);
        if (!outputFile.exists) {
            throw new Error("saveFrameToPng completed without creating file: " + outputFile.fsName);
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                timeInSeconds: timeInSeconds,
                outputPath: outputFile.fsName
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function exportCompFrameSequence(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var startTime = args && args.startTime !== undefined ? parseFloat(args.startTime) : 0;
        var endTime = args && args.endTime !== undefined ? parseFloat(args.endTime) : 0;
        var stepSeconds = args && args.stepSeconds !== undefined ? parseFloat(args.stepSeconds) : 2;
        var outputDir = args && args.outputDir ? String(args.outputDir) : "";
        var filePrefix = args && args.filePrefix ? String(args.filePrefix) : "frame";

        if (!outputDir) {
            throw new Error("outputDir is required.");
        }
        if (stepSeconds <= 0) {
            throw new Error("stepSeconds must be greater than 0.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var folder = new Folder(outputDir);
        if (!folder.exists) {
            folder.create();
        }

        if (endTime <= 0 || endTime > comp.duration) {
            endTime = comp.duration;
        }

        var frames = [];
        var index = 0;
        var timeCursor = startTime;
        while (timeCursor <= endTime + 0.0001) {
            var roundedTime = Math.round(timeCursor * 1000) / 1000;
            var safeTimeLabel = String(roundedTime).replace(/\./g, "_");
            var filePath = folder.fsName + "/" + filePrefix + "_t" + safeTimeLabel + ".png";
            var outputFile = new File(filePath);
            comp.saveFrameToPng(roundedTime, outputFile);
            frames.push({
                index: index,
                timeInSeconds: roundedTime,
                outputPath: outputFile.fsName
            });
            index++;
            timeCursor += stepSeconds;
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                startTime: startTime,
                endTime: endTime,
                stepSeconds: stepSeconds,
                outputDir: folder.fsName,
                frames: frames
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function validateCompLayout(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var templateName = args && args.templateName ? String(args.templateName) : "";
        var timeInSeconds = args && args.timeInSeconds !== undefined && args.timeInSeconds !== null
            ? parseFloat(args.timeInSeconds)
            : 0;
        var profile = args && args.profile ? args.profile : null;
        var includeTrackMatteChecks = !!(args && args.includeTrackMatteChecks);
        var includePlacementChecks = !!(args && args.includePlacementChecks);
        var includeStyleChecks = !!(args && args.includeStyleChecks);
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }
        if (!profile) {
            throw new Error("profile is required for validateCompLayout.");
        }

        var errors = [];
        var warnings = [];
        var missingRequiredLayers = [];
        var layerReports = [];
        var overlapReports = [];
        var editableLayers = profile.editableLayers || {};
        var boxTextRules = profile.boxTextRules || {};

        function pushIssue(collection, severity, code, message, alias, layerNameValue) {
            collection.push({
                severity: severity,
                code: code,
                message: message,
                layerAlias: alias || "",
                layerName: layerNameValue || ""
            });
        }

        for (var alias in editableLayers) {
            if (!editableLayers.hasOwnProperty(alias)) {
                continue;
            }

            var config = editableLayers[alias];
            var targetLayer = resolveLayerFromProfileEntry(comp, { alias: alias, config: config });
            if (!targetLayer) {
                continue;
            }

            var report = {
                alias: alias,
                layerName: targetLayer.name,
                layerIndex: targetLayer.index,
                type: getLayerTypeName(targetLayer),
                present: true
            };

            if (targetLayer instanceof TextLayer) {
                var layerPropsRaw = getTextLayerProperties({
                    compName: comp.name,
                    layerName: targetLayer.name,
                    layerIndex: targetLayer.index,
                    timeInSeconds: timeInSeconds,
                    profile: profile
                });
                var layerProps = JSON.parse(layerPropsRaw);
                if (layerProps.status === "success" && layerProps.data) {
                    var propsData = layerProps.data;
                    var charCount = propsData.text ? propsData.text.length : 0;
                    report.text = propsData.text;
                    report.charCount = charCount;
                    report.fontSize = propsData.fontSize;
                    report.font = propsData.font;
                    report.justification = propsData.justification;
                    report.boxText = propsData.boxText;
                    report.boxTextSize = propsData.boxTextSize;
                    report.boxOverflow = propsData.boxOverflow;
                    report.pixelBounds = propsData.pixelBounds;
                    report.safeZone = propsData.safeZone;
                    report.isOverflowing = propsData.isOverflowing;
                    report.maxCharacters = config.maxCharacters || null;

                    if (config.maxCharacters && charCount > config.maxCharacters) {
                        pushIssue(errors, "error", "text_max_characters_exceeded", "Text exceeds the configured max character count.", alias, targetLayer.name);
                    } else if (config.maxCharacters && charCount > (config.maxCharacters - 4)) {
                        pushIssue(warnings, "warning", "text_near_character_limit", "Text is close to the configured max character count.", alias, targetLayer.name);
                    }

                    if (propsData.safeZone && !rectContainsRect(propsData.safeZone, propsData.pixelBounds)) {
                        pushIssue(errors, "error", "text_outside_safe_zone", "Text bounds fall outside the declared safe zone.", alias, targetLayer.name);
                    }

                    if (propsData.isOverflowing) {
                        pushIssue(errors, "error", "text_overflow", "Text is overflowing its current constraint bounds.", alias, targetLayer.name);
                    }

                    if (config.alignment && propsData.justification !== config.alignment) {
                        pushIssue(errors, "error", "text_alignment_mismatch", "Text justification does not match the template profile.", alias, targetLayer.name);
                    }

                    var boxRule = boxTextRules[alias];
                    if (boxRule && propsData.boxText !== true) {
                        pushIssue(errors, "error", "expected_box_text", "Template expects a box-text layer but the layer is not box text.", alias, targetLayer.name);
                    }
                    if (boxRule && propsData.boxText === true) {
                        if (boxRule.preferredBoxSize && propsData.boxTextSize) {
                            report.preferredBoxSize = boxRule.preferredBoxSize;
                            var preferredWidthDelta = Math.abs(propsData.boxTextSize[0] - boxRule.preferredBoxSize[0]);
                            var preferredHeightDelta = Math.abs(propsData.boxTextSize[1] - boxRule.preferredBoxSize[1]);
                            if (preferredWidthDelta > 8 || preferredHeightDelta > 8) {
                                pushIssue(warnings, "warning", "box_text_size_drift", "Box text size drifted away from the preferred profile size.", alias, targetLayer.name);
                            }
                        }
                        if (boxRule.minBoxSize && propsData.boxTextSize) {
                            if (propsData.boxTextSize[0] < boxRule.minBoxSize[0] || propsData.boxTextSize[1] < boxRule.minBoxSize[1]) {
                                pushIssue(errors, "error", "box_text_below_min_size", "Box text size is smaller than the profile minimum.", alias, targetLayer.name);
                            }
                        }
                    }

                    if (includeStyleChecks) {
                        if (config.preferredFontFamily && propsData.font !== config.preferredFontFamily) {
                            pushIssue(config.strictStyle ? errors : warnings, config.strictStyle ? "error" : "warning", "font_family_drift", "Text font does not match the preferred profile font.", alias, targetLayer.name);
                        }
                        if (config.preferredFontSize && Math.abs(propsData.fontSize - config.preferredFontSize) > 0.5) {
                            pushIssue(config.strictStyle ? errors : warnings, config.strictStyle ? "error" : "warning", "font_size_drift", "Text font size drifted away from the preferred profile font size.", alias, targetLayer.name);
                        }
                        if (config.preferredFillColor && propsData.fillColor) {
                            var colorDiff = Math.abs(propsData.fillColor[0] - config.preferredFillColor[0])
                                + Math.abs(propsData.fillColor[1] - config.preferredFillColor[1])
                                + Math.abs(propsData.fillColor[2] - config.preferredFillColor[2]);
                            if (colorDiff > 0.03) {
                                pushIssue(config.strictStyle ? errors : warnings, config.strictStyle ? "error" : "warning", "fill_color_drift", "Text fill color drifted away from the preferred profile color.", alias, targetLayer.name);
                            }
                        }
                    }
                }
            } else {
                report.pixelBounds = computeLayerBoundsAtTime(targetLayer, timeInSeconds).pixelBounds;
            }

            report.trackMatte = getTrackMatteInfo(targetLayer);
            report.role = getLayerRoleFromProfile(profile, targetLayer.name, targetLayer.index);

            layerReports.push(report);
        }

        var requiredLayers = profile.requiredLayers || [];
        for (var requiredIndex = 0; requiredIndex < requiredLayers.length; requiredIndex++) {
            var requiredItem = requiredLayers[requiredIndex];
            var requiredAlias = "";
            var requiredLayerName = "";
            var requiredLayerIndex = 0;
            if (typeof requiredItem === "string") {
                requiredAlias = requiredItem;
            } else {
                requiredAlias = requiredItem.alias || "";
                requiredLayerName = requiredItem.layerName || "";
                requiredLayerIndex = requiredItem.layerIndex || 0;
            }

            var resolvedRequiredLayer = null;
            if (requiredAlias && editableLayers[requiredAlias]) {
                resolvedRequiredLayer = resolveLayerFromProfileEntry(comp, { alias: requiredAlias, config: editableLayers[requiredAlias] });
            } else {
                resolvedRequiredLayer = findLayerInComp(comp, requiredLayerName, requiredLayerIndex);
            }

            if (!resolvedRequiredLayer) {
                missingRequiredLayers.push({
                    alias: requiredAlias || null,
                    layerName: requiredLayerName || null,
                    layerIndex: requiredLayerIndex || null
                });
                pushIssue(errors, "error", "missing_required_layer", "A required layer is missing from the composition.", requiredAlias, requiredLayerName);
            }
        }

        var alignmentRules = profile.alignmentRules || [];
        for (var alignIndex = 0; alignIndex < alignmentRules.length; alignIndex++) {
            var alignmentRule = alignmentRules[alignIndex];
            var alignmentLayer = editableLayers[alignmentRule.layer]
                ? resolveLayerFromProfileEntry(comp, { alias: alignmentRule.layer, config: editableLayers[alignmentRule.layer] })
                : null;
            if (!alignmentLayer) {
                continue;
            }

            var alignmentZone = getSafeZoneFromProfile(profile, alignmentRule.safeZone);
            if (!alignmentZone) {
                continue;
            }

            var alignmentBounds = computeLayerBoundsAtTime(alignmentLayer, timeInSeconds).pixelBounds;
            var tolerance = alignmentRule.tolerancePixels !== undefined && alignmentRule.tolerancePixels !== null
                ? parseFloat(alignmentRule.tolerancePixels)
                : 32;

            if (alignmentRule.mode === "left" && Math.abs(alignmentBounds.left - alignmentZone.left) > tolerance) {
                pushIssue(errors, "error", "alignment_left_out_of_tolerance", "Left-aligned layer drifted away from its safe-zone edge.", alignmentRule.layer, alignmentLayer.name);
            }
            if (alignmentRule.mode === "center" && Math.abs(alignmentBounds.center.x - ((alignmentZone.left + alignmentZone.right) / 2)) > tolerance) {
                pushIssue(errors, "error", "alignment_center_out_of_tolerance", "Center-aligned layer drifted away from the safe-zone center.", alignmentRule.layer, alignmentLayer.name);
            }
            if (alignmentRule.mode === "right" && Math.abs(alignmentBounds.right - alignmentZone.right) > tolerance) {
                pushIssue(errors, "error", "alignment_right_out_of_tolerance", "Right-aligned layer drifted away from its safe-zone edge.", alignmentRule.layer, alignmentLayer.name);
            }
        }

        var overlapRules = profile.overlapRules || [];
        for (var overlapIndex = 0; overlapIndex < overlapRules.length; overlapIndex++) {
            var overlapRule = overlapRules[overlapIndex];
            var overlapLayerA = editableLayers[overlapRule.layerA]
                ? resolveLayerFromProfileEntry(comp, { alias: overlapRule.layerA, config: editableLayers[overlapRule.layerA] })
                : null;
            var overlapLayerB = editableLayers[overlapRule.layerB]
                ? resolveLayerFromProfileEntry(comp, { alias: overlapRule.layerB, config: editableLayers[overlapRule.layerB] })
                : null;
            if (!overlapLayerA || !overlapLayerB) {
                continue;
            }

            var overlapResultRaw = checkLayerOverlap({
                compName: comp.name,
                layerNameA: overlapLayerA.name,
                layerIndexA: overlapLayerA.index,
                layerNameB: overlapLayerB.name,
                layerIndexB: overlapLayerB.index,
                timeInSeconds: timeInSeconds
            });
            var overlapResult = JSON.parse(overlapResultRaw);
            if (overlapResult.status === "success" && overlapResult.data) {
                overlapReports.push(overlapResult.data);
                if (overlapRule.mode === "forbid" && overlapResult.data.overlaps) {
                    pushIssue(errors, "error", "forbidden_overlap", "Two layers overlap even though the template profile forbids it.", overlapRule.layerA + "/" + overlapRule.layerB, "");
                }
            }
        }

        if (includeTrackMatteChecks && profile.trackMatteRules) {
            for (var matteIndex = 0; matteIndex < profile.trackMatteRules.length; matteIndex++) {
                var matteRule = profile.trackMatteRules[matteIndex];
                var trackedLayer = editableLayers[matteRule.layer]
                    ? resolveLayerFromProfileEntry(comp, { alias: matteRule.layer, config: editableLayers[matteRule.layer] })
                    : findLayerInComp(comp, matteRule.layer, 0);
                var expectedMatteLayer = editableLayers[matteRule.matteLayer]
                    ? resolveLayerFromProfileEntry(comp, { alias: matteRule.matteLayer, config: editableLayers[matteRule.matteLayer] })
                    : findLayerInComp(comp, matteRule.matteLayer, 0);
                if (!trackedLayer) {
                    pushIssue(errors, "error", "track_matte_target_missing", "Track matte target layer is missing.", matteRule.layer, matteRule.layer);
                    continue;
                }
                if (!expectedMatteLayer) {
                    pushIssue(errors, "error", "track_matte_layer_missing", "Expected matte layer is missing.", matteRule.matteLayer, matteRule.matteLayer);
                    continue;
                }
                var matteInfo = getTrackMatteInfo(trackedLayer);
                if (!matteInfo.hasTrackMatte) {
                    pushIssue(errors, "error", "track_matte_missing", "Layer is missing a required track matte.", matteRule.layer, trackedLayer.name);
                    continue;
                }
                if (matteInfo.mode !== matteRule.mode) {
                    pushIssue(errors, "error", "track_matte_mode_mismatch", "Track matte mode does not match the template profile.", matteRule.layer, trackedLayer.name);
                }
                if (matteInfo.matteLayerName !== expectedMatteLayer.name) {
                    pushIssue(errors, "error", "track_matte_layer_mismatch", "Track matte layer does not match the template profile.", matteRule.layer, trackedLayer.name);
                }
            }
        }

        if (includePlacementChecks && profile.placementRules) {
            for (var zoneName in profile.placementRules) {
                if (!profile.placementRules.hasOwnProperty(zoneName)) {
                    continue;
                }
                var placement = getPlacementRuleFromProfile(profile, zoneName);
                if (!placement || !placement.bounds) {
                    continue;
                }
                var targetAlias = placement.rule.targetLayer || "";
                var placementLayer = null;
                if (targetAlias && editableLayers[targetAlias]) {
                    placementLayer = resolveLayerFromProfileEntry(comp, { alias: targetAlias, config: editableLayers[targetAlias] });
                } else if (targetAlias) {
                    placementLayer = findLayerInComp(comp, targetAlias, 0);
                } else if (placement.rule.role && profile.layerRoles) {
                    for (var roleKey in profile.layerRoles) {
                        if (!profile.layerRoles.hasOwnProperty(roleKey)) {
                            continue;
                        }
                        if (profile.layerRoles[roleKey] === placement.rule.role) {
                            if (editableLayers[roleKey]) {
                                placementLayer = resolveLayerFromProfileEntry(comp, { alias: roleKey, config: editableLayers[roleKey] });
                            } else {
                                placementLayer = findLayerInComp(comp, roleKey, 0);
                            }
                            if (placementLayer) {
                                break;
                            }
                        }
                    }
                }

                if (!placementLayer) {
                    continue;
                }

                var placementBounds = computeLayerBoundsAtTime(placementLayer, timeInSeconds).pixelBounds;
                if (!rectContainsRect(placement.bounds, placementBounds)) {
                    pushIssue(errors, "error", "placement_out_of_zone", "Layer falls outside its declared placement zone.", zoneName, placementLayer.name);
                }
            }
        }

        return JSON.stringify({
            status: "success",
            data: {
                compName: comp.name,
                templateName: templateName || profile.templateName || comp.name,
                timeInSeconds: timeInSeconds,
                status: errors.length > 0 ? "fail" : (warnings.length > 0 ? "warn" : "pass"),
                errors: errors,
                warnings: warnings,
                missingRequiredLayers: missingRequiredLayers,
                layerReports: layerReports,
                overlapReports: overlapReports,
                profileUsed: profile
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getCompositionDetails(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var layers = [];
        for (var i = 1; i <= comp.numLayers; i++) {
            var layer = comp.layer(i);
            var layerInfo = {
                index: layer.index,
                name: layer.name,
                type: getLayerTypeName(layer),
                sourceName: layer.source ? layer.source.name : "",
                inPoint: layer.inPoint,
                outPoint: layer.outPoint,
                startTime: layer.startTime,
                enabled: layer.enabled,
                parentName: layer.parent ? layer.parent.name : "",
                transform: getTransformSummary(layer)
            };

            try {
                if (layer instanceof TextLayer) {
                    var sourceTextProp = layer.property("Source Text");
                    if (sourceTextProp && sourceTextProp.value) {
                        layerInfo.text = sourceTextProp.value.text;
                    }
                }
            } catch (e) {}

            try {
                if (layer.property("ADBE Effect Parade")) {
                    layerInfo.effectCount = layer.property("ADBE Effect Parade").numProperties;
                }
            } catch (e) {}

            layers.push(layerInfo);
        }

        return JSON.stringify({
            status: "success",
            data: {
                id: comp.id,
                name: comp.name,
                width: comp.width,
                height: comp.height,
                duration: comp.duration,
                frameRate: comp.frameRate,
                numLayers: comp.numLayers,
                layers: layers
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function renameComposition(args) {
    try {
        var compName = args && args.compName ? String(args.compName) : "";
        var newName = args && args.newName ? String(args.newName) : "";
        if (!newName) {
            throw new Error("newName is required.");
        }

        var comp = findCompByName(compName);
        if (!comp) {
            throw new Error(compName ? "Composition not found: " + compName : "No active composition.");
        }

        var oldName = comp.name;
        comp.name = newName;

        return JSON.stringify({
            status: "success",
            data: {
                oldName: oldName,
                newName: comp.name,
                id: comp.id
            }
        }, null, 2);
    } catch (error) {
        return JSON.stringify({ status: "error", message: error.toString() }, null, 2);
    }
}

function getProjectInfo() {
    var project = app.project;
    var result = {
        projectName: project.file ? project.file.name : "Untitled Project",
        path: project.file ? project.file.fsName : "",
        numItems: project.numItems,
        bitsPerChannel: project.bitsPerChannel,
        timeMode: project.timeDisplayType === TimeDisplayType.FRAMES ? "Frames" : "Timecode",
        items: []
    };

    // Count item types
    var countByType = {
        compositions: 0,
        footage: 0,
        folders: 0,
        solids: 0
    };

    // Get item information (limited for performance)
    for (var i = 1; i <= Math.min(project.numItems, 50); i++) {
        var item = project.item(i);
        var itemType = "";
        
        if (item instanceof CompItem) {
            itemType = "Composition";
            countByType.compositions++;
        } else if (item instanceof FolderItem) {
            itemType = "Folder";
            countByType.folders++;
        } else if (item instanceof FootageItem) {
            if (item.mainSource instanceof SolidSource) {
                itemType = "Solid";
                countByType.solids++;
            } else {
                itemType = "Footage";
                countByType.footage++;
            }
        }
        
        result.items.push({
            id: item.id,
            name: item.name,
            type: itemType
        });
    }
    
    result.itemCounts = countByType;

    // Include active composition metadata if available
    if (app.project.activeItem instanceof CompItem) {
        var ac = app.project.activeItem;
        result.activeComp = {
            id: ac.id,
            name: ac.name,
            width: ac.width,
            height: ac.height,
            duration: ac.duration,
            frameRate: ac.frameRate,
            numLayers: ac.numLayers
        };
    }

    return JSON.stringify(result, null, 2);
}

function listCompositions() {
    var project = app.project;
    var result = {
        compositions: []
    };
    
    // Loop through items in the project
    for (var i = 1; i <= project.numItems; i++) {
        var item = project.item(i);
        
        // Check if the item is a composition
        if (item instanceof CompItem) {
            result.compositions.push({
                id: item.id,
                name: item.name,
                duration: item.duration,
                frameRate: item.frameRate,
                width: item.width,
                height: item.height,
                numLayers: item.numLayers
            });
        }
    }
    
    return JSON.stringify(result, null, 2);
}

function getLayerInfo() {
    var project = app.project;
    var result = {
        layers: []
    };
    
    // Get the active composition
    var activeComp = null;
    if (app.project.activeItem instanceof CompItem) {
        activeComp = app.project.activeItem;
    } else {
        return JSON.stringify({ error: "No active composition" }, null, 2);
    }
    
    // Loop through layers in the active composition
    for (var i = 1; i <= activeComp.numLayers; i++) {
        var layer = activeComp.layer(i);
        var layerInfo = {
            index: layer.index,
            name: layer.name,
            enabled: layer.enabled,
            locked: layer.locked,
            inPoint: layer.inPoint,
            outPoint: layer.outPoint
        };
        
        result.layers.push(layerInfo);
    }
    
    return JSON.stringify(result, null, 2);
}

// Execute command
function executeCommand(command, args, commandEnvelope) {
    var result = "";
    var commandId = commandEnvelope && commandEnvelope.commandId
        ? commandEnvelope.commandId
        : (args && args._bridgeCommandId ? args._bridgeCommandId : null);
    var startedAt = commandEnvelope && commandEnvelope.startedAt ? commandEnvelope.startedAt : getIsoTimestamp();
    
    appendTrace("execute:start " + command + " id=" + (commandId || "none"));
    logToPanel("Executing command: " + command);
    refreshSummary("Running: " + command, command);
    setRuntimeHealthState("healthy", null);
    writeHeartbeat(command);
    
    try {
        appendTrace("execute:switch " + command);
        switch (command) {
            case "ping":
                result = ping();
                break;
            case "getProjectInfo":
                result = getProjectInfo();
                break;
            case "listCompositions":
                result = listCompositions();
                break;
            case "duplicateComposition":
                result = duplicateComposition(args);
                break;
            case "addCompositionLayer":
                result = addCompositionLayer(args);
                break;
            case "exportCompFramePng":
                result = exportCompFramePng(args);
                break;
            case "exportCompFrameSequence":
                result = exportCompFrameSequence(args);
                break;
            case "getLayerInfo":
                result = getLayerInfo();
                break;
            case "getCompositionDetails":
                result = getCompositionDetails(args);
                break;
            case "listCompMarkers":
                result = listCompMarkers(args);
                break;
            case "replaceCompMarkers":
                result = replaceCompMarkers(args);
                break;
            case "clearCompMarkers":
                result = clearCompMarkers(args);
                break;
            case "listTextLayers":
                result = listTextLayers(args);
                break;
            case "getTextDocumentDetails":
                result = getTextDocumentDetails(args);
                break;
            case "getTextLayerProperties":
                result = getTextLayerProperties(args);
                break;
            case "getLayerBounds":
                result = getLayerBounds(args);
                break;
            case "checkLayerOverlap":
                result = checkLayerOverlap(args);
                break;
            case "convertSourcePointToComp":
                result = convertSourcePointToComp(args);
                break;
            case "convertCompPointToSource":
                result = convertCompPointToSource(args);
                break;
            case "sampleLayerGeometry":
                result = sampleLayerGeometry(args);
                break;
            case "probeActiveShot":
                result = probeActiveShot(args);
                break;
            case "renameComposition":
                result = renameComposition(args);
                break;
            case "updateTextLayer":
                result = updateTextLayer(args);
                break;
            case "setTextDocumentStyle":
                result = setTextDocumentStyle(args);
                break;
            case "setTextBoxLayout":
                result = setTextBoxLayout(args);
                break;
            case "updateTextContentSafe":
                result = updateTextContentSafe(args);
                break;
            case "setLayerTransformByName":
                result = setLayerTransformByName(args);
                break;
            case "applyLayerDeltaPatch":
                result = applyLayerDeltaPatch(args);
                break;
            case "getTrackMatte":
                result = getTrackMatte(args);
                break;
            case "setTrackMatte":
                result = setTrackMatte(args);
                break;
            case "removeTrackMatte":
                result = removeTrackMatte(args);
                break;
            case "fitLayerToTemplateZone":
                result = fitLayerToTemplateZone(args);
                break;
            case "alignTextLayerToZone":
                result = alignTextLayerToZone(args);
                break;
            case "nudgeLayerPositionKeys":
                result = nudgeLayerPositionKeys(args);
                break;
            case "cleanupDuplicateTextLayers":
                result = cleanupDuplicateTextLayers(args);
                break;
            case "alignTextGap":
                result = alignTextGap(args);
                break;
            case "fitBackgroundBoxToText":
                result = fitBackgroundBoxToText(args);
                break;
            case "setLayerEnabled":
                result = setLayerEnabled(args);
                break;
            case "removeLayer":
                result = removeLayer(args);
                break;
            case "removeProjectItems":
                result = removeProjectItems(args);
                break;
            case "reconcileCompState":
                result = reconcileCompState(args);
                break;
            case "validateCompLayout":
                result = validateCompLayout(args);
                break;
            case "cleanupIntroOpenPass":
                result = cleanupIntroOpenPass();
                break;
            case "createComposition":
                result = createComposition(args);
                break;
            case "createTextLayer":
                result = createTextLayer(args);
                break;
            case "createShapeLayer":
                result = createShapeLayer(args);
                break;
            case "createSolidLayer":
                result = createSolidLayer(args);
                break;
            case "importFootageToComp":
                result = importFootageToComp(args);
                break;
            case "setLayerProperties":
                result = setLayerProperties(args);
                break;
            case "setLayerKeyframe":
                result = setLayerKeyframe(args.compIndex, args.layerIndex, args.propertyName, args.timeInSeconds, args.value);
                break;
            case "setLayerKeyframesByName":
                result = setLayerKeyframesByName(args);
                break;
            case "setLayerExpression":
                result = setLayerExpression(args.compIndex, args.layerIndex, args.propertyName, args.expressionString);
                break;
            case "applyEffect":
                result = applyEffect(args);
                break;
            case "applyEffectTemplate":
                result = applyEffectTemplate(args);
                break;
            case "bridgeTestEffects":
                result = bridgeTestEffects(args);
                break;
            default:
                result = JSON.stringify({
                    status: "error",
                    message: "Unknown command: " + command
                });
        }

        var resultString = (typeof result === "string") ? result : JSON.stringify(result);
        var resultPayload = buildCompletedResultPayload(commandEnvelope || {}, command, resultString, startedAt);
        writeResultPayload(resultPayload);

        updateCommandStatus("completed", commandEnvelope);
        finalizeQueuedCommand(commandEnvelope);
        appendTrace("execute:completed " + command);
        logToPanel("Command completed successfully: " + command);
        refreshSummary("Ready - Last command: " + command, command);
        setRuntimeHealthState("healthy", null);
        writeHeartbeat(command);
    } catch (error) {
        appendTrace("execute:error " + command + " " + error.toString());
        var finishedAt = getIsoTimestamp();
        var errorPayload = createErrorResult(commandId, command, error.toString(), startedAt, finishedAt);
        if (error.line) {
            errorPayload.line = error.line;
        }
        if (error.fileName) {
            errorPayload.fileName = error.fileName;
        }
        writeResultPayload(errorPayload);
        updateCommandStatus("error", commandEnvelope);
        finalizeQueuedCommand(commandEnvelope);
        logToPanel("ERROR in executeCommand for '" + command + "': " + error.toString());
        refreshSummary("Error: " + command, command);
        if (/modal dialog/i.test(error.toString())) {
            setRuntimeHealthState("modal_blocked", error.toString());
        } else {
            setRuntimeHealthState("degraded", error.toString());
        }
        writeHeartbeat(command);
    }
}

// Log message to panel
function logToPanel(message) {
    var timestamp = getClockTimestamp();
    lastUpdateText = timestamp;
    logLines.unshift(timestamp + ": " + message);
    if (logLines.length > 80) {
        logLines = logLines.slice(0, 80);
    }
    safeSetUiText(logText, logLines.join("\n"));
    refreshSummary();
}

// Check for new commands
function checkForCommands() {
    try {
        if (!autoRunCheckbox || !autoRunCheckbox.value || isChecking) return;
    } catch (uiError) {
        // Panel UI was destroyed (panel closed) â€” skip silently
        return;
    }
    
    isChecking = true;
    runtimeState.lastCheckStartedAtEpochMs = getNowEpochMs();
    refreshSummary();
    writeHeartbeat();
    appendTrace("check:start");
    
    try {
        ensureTransportFolders();
        var commandEnvelope = dequeueNextQueuedCommand();
        if (!commandEnvelope) {
            commandEnvelope = dequeueNextLegacyCommand();
            if (commandEnvelope) {
                updateCommandStatus("running", commandEnvelope);
            }
        }

        if (commandEnvelope) {
            appendTrace("check:pending " + commandEnvelope.command);
            if (!commandEnvelope.args) {
                commandEnvelope.args = {};
            }
            commandEnvelope.args._bridgeCommandId = commandEnvelope.commandId || null;
            executeCommand(commandEnvelope.command, commandEnvelope.args || {}, commandEnvelope);
        }
    } catch (e) {
        appendTrace("check:error " + e.toString());
        logToPanel("Error checking for commands: " + e.toString());
        if (/modal dialog/i.test(e.toString())) {
            setRuntimeHealthState("modal_blocked", e.toString());
        } else {
            setRuntimeHealthState("degraded", e.toString());
        }
    }
    
    isChecking = false;
    runtimeState.lastCheckFinishedAtEpochMs = getNowEpochMs();
    refreshSummary();
    writeHeartbeat();
    appendTrace("check:end");
}

// Set up timer to check for commands
function startCommandChecker() {
    if (runtimeState.taskId) {
        try {
            app.cancelTask(runtimeState.taskId);
        } catch (e) {}
        runtimeState.taskId = null;
    }

    runtimeState.checkForCommands = checkForCommands;
    runtimeState.taskId = app.scheduleTask("try { $.global.AfterEffectsBridgeRuntimeState.checkForCommands(); } catch(e) {}", checkInterval, true);
}

function startBridgeHealthWatcher() {
    if (runtimeState.healthWatcherTaskId) {
        try {
            app.cancelTask(runtimeState.healthWatcherTaskId);
        } catch (e) {}
        runtimeState.healthWatcherTaskId = null;
    }

    runtimeState.ensureBridgeHealth = function () {
        try {
            var nowMs = getNowEpochMs();

            if (!runtimeState.taskId) {
                logToPanel("Bridge watchdog: restarting command checker.");
                startCommandChecker();
            }

            if (isChecking && runtimeState.lastCheckStartedAtEpochMs && (nowMs - runtimeState.lastCheckStartedAtEpochMs) > 15000) {
                isChecking = false;
                runtimeState.lastCheckFinishedAtEpochMs = nowMs;
                logToPanel("Bridge watchdog: recovered stuck command check state.");
                startCommandChecker();
            }

            if (!isChecking && runtimeState.lastCheckFinishedAtEpochMs && (nowMs - runtimeState.lastCheckFinishedAtEpochMs) > Math.max(5000, (checkInterval * 3))) {
                logToPanel("Bridge watchdog: command checker went idle unexpectedly. Restarting scheduler.");
                startCommandChecker();
                runtimeState.lastCheckFinishedAtEpochMs = nowMs;
            }

            if (!runtimeState.lastHeartbeatAtEpochMs || (nowMs - runtimeState.lastHeartbeatAtEpochMs) > (checkInterval + 1000)) {
                writeHeartbeat();
            }
        } catch (error) {
            logToPanel("Bridge watchdog error: " + error.toString());
        }
    };

    runtimeState.healthWatcherTaskId = app.scheduleTask(
        "$.global.AfterEffectsBridgeRuntimeState.ensureBridgeHealth()",
        Math.max(1000, checkInterval),
        true
    );
}

runtimeState.onBeforeReload = function () {
    try {
        if (runtimeState.taskId) {
            app.cancelTask(runtimeState.taskId);
            runtimeState.taskId = null;
        }
        if (runtimeState.runtimeWatcherTaskId) {
            app.cancelTask(runtimeState.runtimeWatcherTaskId);
            runtimeState.runtimeWatcherTaskId = null;
        }
        if (runtimeState.healthWatcherTaskId) {
            app.cancelTask(runtimeState.healthWatcherTaskId);
            runtimeState.healthWatcherTaskId = null;
        }
    } catch (e) {}
};

function startRuntimeAutoReloader() {
    if (!runtimeAutoReloadEnabled) {
        return;
    }

    if (runtimeState.runtimeWatcherTaskId) {
        try {
            app.cancelTask(runtimeState.runtimeWatcherTaskId);
        } catch (e) {}
        runtimeState.runtimeWatcherTaskId = null;
    }

    runtimeState.currentRuntimeSignature = loaderApi && loaderApi.runtimeSignature
        ? String(loaderApi.runtimeSignature)
        : getRuntimeSelfWatchSignature();
    runtimeState.pendingRuntimeSignature = "";
    runtimeState.pendingRuntimeStableCount = 0;

    runtimeState.checkRuntimeForChanges = function () {
        try {
            var nextSignature = getRuntimeSelfWatchSignature();
            if (nextSignature === runtimeState.currentRuntimeSignature) {
                runtimeState.pendingRuntimeSignature = "";
                runtimeState.pendingRuntimeStableCount = 0;
                return;
            }

            if (runtimeState.pendingRuntimeSignature !== nextSignature) {
                runtimeState.pendingRuntimeSignature = nextSignature;
                runtimeState.pendingRuntimeStableCount = 1;
                return;
            }

            runtimeState.pendingRuntimeStableCount += 1;
            if (runtimeState.pendingRuntimeStableCount >= 2) {
                runtimeState.pendingRuntimeSignature = "";
                runtimeState.pendingRuntimeStableCount = 0;
                runtimeState.currentRuntimeSignature = nextSignature;
                logToPanel("Runtime file changed. Reloading bridge automatically.");
                loaderApi.reload("runtime_file_changed");
            }
        } catch (error) {
            logToPanel("Runtime watcher error: " + error.toString());
        }
    };

    runtimeState.runtimeWatcherTaskId = app.scheduleTask(
        "$.global.AfterEffectsBridgeRuntimeState.checkRuntimeForChanges()",
        runtimeAutoReloadIntervalMs,
        true
    );
}

checkButton.onClick = function() {
    logToPanel("Manually checking for commands");
    checkForCommands();
};

openFolderButton.onClick = function() {
    var bridgeFolder = new Folder(getBridgeFolderPath());
    bridgeFolder.execute();
};

openFolderAdvancedButton.onClick = function() {
    var bridgeFolder = new Folder(getBridgeFolderPath());
    bridgeFolder.execute();
};

clearLogButton.onClick = function() {
    logLines = [];
    logText.text = "";
    logToPanel("Log cleared");
};

refreshCacheButton.onClick = function() {
    refreshCacheStats();
};

clearCacheButton.onClick = function() {
    clearDetectedCaches();
};

reloadButton.onClick = function() {
    logToPanel("Reload requested");
    if (loaderApi && loaderApi.reload) {
        loaderApi.reload();
    } else {
        logToPanel("Reload is unavailable in this session.");
    }
};

panel.onResizing = panel.onResize = function () {
    this.layout.resize();
};

// Log startup
logToPanel("After Effects Bridge started");
logToPanel("Runtime " + getRuntimeVersion() + " loaded via loader " + getLoaderVersion());
logToPanel("Runtime auto-reload is " + (runtimeAutoReloadEnabled ? "ON" : "OFF"));
logToPanel("Queue dir: " + getPendingCommandsDirPath());
logToPanel("Legacy command file: " + getCommandFilePath());
refreshSummary("Ready - Auto-run is " + (autoRunCheckbox.value ? "ON" : "OFF"));
refreshCacheStats();
writeHeartbeat();

// Start the command checker
startCommandChecker();
startRuntimeAutoReloader();
startBridgeHealthWatcher();

// Show the panel
if (panel instanceof Window) {
    panel.center();
    panel.show();
} else {
    panel.layout.layout(true);
    panel.layout.resize();
}

return panel;
};



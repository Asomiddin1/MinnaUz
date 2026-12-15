(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/dashboard/lesson-path.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LessonPath",
    ()=>LessonPath,
    "PathRoad",
    ()=>PathRoad
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUp$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-up.mjs [app-client] (ecmascript) <export default as ArrowUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs [app-client] (ecmascript) <export default as RefreshCw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.mjs [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trophy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trophy$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trophy.mjs [app-client] (ecmascript) <export default as Trophy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$shared$2f$coin$2d$icon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/shared/coin-icon.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$stage$2d$header$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/dashboard/stage-header.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$path$2d$node$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/dashboard/path-node.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$lesson$2d$popover$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/dashboard/lesson-popover.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$torii$2d$gate$2d$node$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/dashboard/torii-gate-node.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$kitsune$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/dashboard/kitsune.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$city$2d$diorama$2d$3d$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/dashboard/city-diorama-3d.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$curriculum$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/curriculum/index.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$use$2d$adaptive$2d$quality$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/use-adaptive-quality.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
;
;
const DESKTOP_ROW_STEP = 142;
const MOBILE_ROW_STEP = 118;
const DESKTOP_AMPLITUDE = 270; // Full-screen wide sweeping S-curve
const MOBILE_AMPLITUDE = 104;
const SVG_WIDTH = 900;
const SVG_CENTER_X = SVG_WIDTH / 2;
const LIST_TOP_PAD = 14;
const CONFETTI_PIECES = Array.from({
    length: 24
}, (_, i)=>({
        id: i,
        x: (i % 8 - 3.5) * 42,
        y: -140 - i % 4 * 35,
        rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
        color: [
            '#FF5A1F',
            '#F5B942',
            '#22C55E',
            '#38BDF8'
        ][i % 4],
        delay: i % 6 * 0.04
    }));
/**
 * Generates an angled, sweeping S-curve across the full screen width
 * so consecutive lessons always step diagonally (never vertically flat).
 */ function buildStageCurvePoints(nodeCount, dir, amplitude, rowStep) {
    const totalSpanY = (nodeCount + 1.2) * rowStep;
    const makePoint = (theta, y)=>{
        const offset = dir * amplitude * Math.sin(theta);
        const dxDtheta = dir * amplitude * Math.cos(theta);
        const dthetaDy = 2 * Math.PI / totalSpanY;
        const slopeX = dxDtheta * dthetaDy;
        return {
            x: SVG_CENTER_X + offset,
            y,
            offset,
            slopeX
        };
    };
    const entry = makePoint(0, 6);
    const points = [];
    for(let i = 0; i < nodeCount; i++){
        // Non-uniform phase avoids sin(60deg)==sin(120deg) vertical alignment
        const theta = (i + 0.85) / (nodeCount + 1.2) * Math.PI * 2;
        const y = LIST_TOP_PAD + i * rowStep + rowStep / 2;
        points.push(makePoint(theta, y));
    }
    points.push(makePoint(Math.PI * 2, LIST_TOP_PAD + nodeCount * rowStep + 56));
    return {
        entry,
        points
    };
}
function bezierSegment(a, b) {
    const dy = b.y - a.y;
    const cp1x = a.x + a.slopeX * dy / 3;
    const cp1y = a.y + dy / 3;
    const cp2x = b.x - b.slopeX * dy / 3;
    const cp2y = b.y - dy / 3;
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}
function StoneLanternProp({ x, y, lit }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
        transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
        children: [
            lit && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "0",
                cy: "-10",
                r: "14",
                fill: "#F5B942",
                opacity: "0.16"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 116,
                columnNumber: 15
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "-5",
                y: "0",
                width: "10",
                height: "4",
                rx: "1",
                fill: "#334155"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 117,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "-2.5",
                y: "-7",
                width: "5",
                height: "7",
                fill: "#475569"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 118,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "-4.5",
                y: "-14",
                width: "9",
                height: "7",
                rx: "1",
                fill: lit ? '#FDE68A' : '#1E293B',
                stroke: "#64748B",
                strokeWidth: "1"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 119,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M-8 -14 L0 -21 L8 -14 Z",
                fill: "#475569",
                stroke: "#64748B",
                strokeWidth: "1"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 129,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/dashboard/lesson-path.tsx",
        lineNumber: 115,
        columnNumber: 5
    }, this);
}
_c = StoneLanternProp;
function RoadsideSceneryProp({ x, y, roadStyle }) {
    if (roadStyle === 'tokyo-asphalt' || roadStyle === 'kanazawa-garden') {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
            transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                    x: "-2.5",
                    y: "-6",
                    width: "5",
                    height: "14",
                    rx: "1",
                    fill: "#5C4033"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 146,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                    cx: "0",
                    cy: "-14",
                    r: "13",
                    fill: "#FB7185",
                    opacity: "0.88"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 147,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                    cx: "-9",
                    cy: "-10",
                    r: "8",
                    fill: "#FDA4AF",
                    opacity: "0.9"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 148,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                    cx: "9",
                    cy: "-9",
                    r: "8",
                    fill: "#F43F5E",
                    opacity: "0.8"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 149,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 145,
            columnNumber: 7
        }, this);
    }
    if (roadStyle === 'kyoto-torii' || roadStyle === 'miyajima-tide') {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
            transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                    x: "-10",
                    y: "-18",
                    width: "3.5",
                    height: "22",
                    fill: "#C8372D"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 157,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                    x: "6.5",
                    y: "-18",
                    width: "3.5",
                    height: "22",
                    fill: "#C8372D"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 158,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                    d: "M-14 -19 Q0 -24 14 -19 L12 -15 Q0 -19 -12 -15 Z",
                    fill: "#C8372D"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 159,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                    x: "-11",
                    y: "-12",
                    width: "22",
                    height: "2.5",
                    fill: "#FF5A1F"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 160,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 156,
            columnNumber: 7
        }, this);
    }
    if (roadStyle === 'osaka-canal') {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
            transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                    x: "-1.5",
                    y: "-18",
                    width: "3",
                    height: "22",
                    fill: "#334155"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 168,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                    x: "-6",
                    y: "-22",
                    width: "12",
                    height: "8",
                    rx: "2",
                    fill: "#0F172A",
                    stroke: "#38BDF8",
                    strokeWidth: "1.2"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 169,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                    cx: "0",
                    cy: "-18",
                    r: "2.2",
                    fill: "#FF5A1F"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 179,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 167,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
        transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "-2",
                y: "-4",
                width: "4",
                height: "11",
                fill: "#475569"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 186,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M-12 -4 L0 -22 L12 -4 Z",
                fill: "#166534",
                opacity: "0.88"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 187,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M-9 -12 L0 -28 L9 -12 Z",
                fill: "#22C55E",
                opacity: "0.72"
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 188,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/dashboard/lesson-path.tsx",
        lineNumber: 185,
        columnNumber: 5
    }, this);
}
_c1 = RoadsideSceneryProp;
function PathRoad({ stage, allCurveNodes, svgHeight }) {
    const fullRoadD = allCurveNodes.slice(0, -1).map((start, idx)=>{
        const seg = bezierSegment(start, allCurveNodes[idx + 1]);
        return idx === 0 ? seg : seg.replace(/^M\s+[\d.-]+\s+[\d.-]+\s+/, '');
    }).join(' ');
    const roadStyle = stage.theme.roadStyle;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        "aria-hidden": true,
        width: SVG_WIDTH,
        height: svgHeight,
        viewBox: `0 0 ${SVG_WIDTH} ${svgHeight}`,
        className: "pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 overflow-visible",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("defs", {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("filter", {
                    id: `orange-glow-${stage.stageNumber}`,
                    x: "-20%",
                    y: "-20%",
                    width: "140%",
                    height: "140%",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("feGaussianBlur", {
                            stdDeviation: "4.5",
                            result: "blur"
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 228,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("feMerge", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("feMergeNode", {
                                    in: "blur"
                                }, void 0, false, {
                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                    lineNumber: 230,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("feMergeNode", {
                                    in: "SourceGraphic"
                                }, void 0, false, {
                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                    lineNumber: 231,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 229,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 221,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 220,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
                opacity: "0.2",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                    d: `M -60 ${svgHeight * 0.45} L 90 ${svgHeight * 0.32} L 230 ${svgHeight * 0.41} L 450 ${svgHeight * 0.26} L 650 ${svgHeight * 0.39} L 810 ${svgHeight * 0.31} L 960 ${svgHeight * 0.45} Z`,
                    fill: "#1E293B"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 238,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 237,
                columnNumber: 7
            }, this),
            fullRoadD && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "#334155",
                        strokeWidth: 42,
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        opacity: 0.7
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 247,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "#1A2438",
                        strokeWidth: 36,
                        strokeLinecap: "round",
                        strokeLinejoin: "round"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 256,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "#223049",
                        strokeWidth: 24,
                        strokeLinecap: "round",
                        strokeLinejoin: "round"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 264,
                        columnNumber: 11
                    }, this),
                    roadStyle === 'tokyo-asphalt' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "rgba(241,245,249,0.34)",
                        strokeWidth: 2.5,
                        strokeDasharray: "10 12",
                        strokeLinecap: "round"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 274,
                        columnNumber: 13
                    }, this),
                    roadStyle === 'kyoto-torii' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "rgba(200,55,45,0.45)",
                        strokeWidth: 28,
                        strokeDasharray: "4 26",
                        strokeLinecap: "butt"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 284,
                        columnNumber: 13
                    }, this),
                    roadStyle === 'nara-gravel' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "rgba(245,185,66,0.22)",
                        strokeWidth: 28,
                        strokeDasharray: "14 6",
                        strokeLinecap: "butt"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 294,
                        columnNumber: 13
                    }, this),
                    roadStyle === 'osaka-canal' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "rgba(56,189,248,0.28)",
                        strokeWidth: 39,
                        strokeLinecap: "round"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 304,
                        columnNumber: 13
                    }, this),
                    roadStyle === 'fuji-trail' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: fullRoadD,
                        fill: "none",
                        stroke: "rgba(226,232,240,0.22)",
                        strokeWidth: 24,
                        strokeDasharray: "12 10",
                        strokeLinecap: "round"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 313,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 246,
                columnNumber: 9
            }, this),
            allCurveNodes.slice(0, -1).map((start, idx)=>{
                const end = allCurveNodes[idx + 1];
                const segPath = bezierSegment(start, end);
                const lessonForSeg = idx === 0 ? stage.lessons[0] : stage.lessons[idx - 1];
                const isTraveled = idx === 0 ? stage.lessons[0]?.status !== 'locked' : lessonForSeg?.status === 'completed';
                const midX = (start.x + end.x) / 2;
                const midY = (start.y + end.y) / 2;
                const propOnRight = idx % 2 === 0;
                const propX = midX + (propOnRight ? 48 : -48);
                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
                    children: [
                        isTraveled && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: segPath,
                            fill: "none",
                            stroke: "#FF5A1F",
                            strokeWidth: 14,
                            strokeLinecap: "round",
                            opacity: 0.28,
                            filter: `url(#orange-glow-${stage.stageNumber})`
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 343,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: segPath,
                            fill: "none",
                            stroke: isTraveled ? '#FF5A1F' : '#475569',
                            strokeWidth: 10,
                            strokeLinecap: "round",
                            strokeDasharray: isTraveled ? undefined : '10 10',
                            opacity: isTraveled ? 1 : 0.72
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 354,
                            columnNumber: 13
                        }, this),
                        idx > 0 && idx % 2 === 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StoneLanternProp, {
                            x: propX,
                            y: midY + 6,
                            lit: isTraveled
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 365,
                            columnNumber: 15
                        }, this),
                        idx > 0 && idx % 2 === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(RoadsideSceneryProp, {
                            x: propX,
                            y: midY + 8,
                            roadStyle: roadStyle
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 368,
                            columnNumber: 15
                        }, this)
                    ]
                }, idx, true, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 341,
                    columnNumber: 11
                }, this);
            })
        ]
    }, void 0, true, {
        fileName: "[project]/components/dashboard/lesson-path.tsx",
        lineNumber: 213,
        columnNumber: 5
    }, this);
}
_c2 = PathRoad;
function VirtualizedStageSection({ stage, rowStep, eagerRender, children }) {
    _s();
    const sectionRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    const [isNearViewport, setIsNearViewport] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](eagerRender);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "VirtualizedStageSection.useEffect": ()=>{
            const el = sectionRef.current;
            if (!el) return;
            const mountObserver = new IntersectionObserver({
                "VirtualizedStageSection.useEffect": ([entry])=>{
                    if (entry.isIntersecting) {
                        setIsNearViewport(true);
                    }
                }
            }["VirtualizedStageSection.useEffect"], {
                rootMargin: '600px 0px'
            });
            mountObserver.observe(el);
            return ({
                "VirtualizedStageSection.useEffect": ()=>mountObserver.disconnect()
            })["VirtualizedStageSection.useEffect"];
        }
    }["VirtualizedStageSection.useEffect"], []);
    const estimatedHeight = 120 + stage.lessons.length * rowStep + 145;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        ref: sectionRef,
        style: {
            minHeight: estimatedHeight
        },
        className: "space-y-8",
        children: isNearViewport || eagerRender ? children : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-8 py-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mx-auto h-20 max-w-[540px] rounded-[16px] border border-white/[0.06] bg-[#111827]"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 420,
                    columnNumber: 11
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-col items-center gap-12",
                    children: stage.lessons.map((l)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "h-[72px] w-[72px] rounded-[26px] border border-white/[0.06] bg-[#151D2E]"
                        }, l.id, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 423,
                            columnNumber: 15
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 421,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 419,
            columnNumber: 9
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/dashboard/lesson-path.tsx",
        lineNumber: 411,
        columnNumber: 5
    }, this);
}
_s(VirtualizedStageSection, "ysiYzhyzR9Smj6jd9DlUsxJSKCE=");
_c3 = VirtualizedStageSection;
function LessonPath({ level, stages, courseSlug, highlightLessonId, loading, error, onRetry, onStagePassed, onOpenAlphabet, onSwitchLevel, onCustomLessonSelect }) {
    _s1();
    const { reducedMotion } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$use$2d$adaptive$2d$quality$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAdaptiveQuality"])();
    const cfg = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$curriculum$2f$index$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getCurriculumConfig"])(level);
    const [isMobile, setIsMobile] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [selectedNodeId, setSelectedNodeId] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [showFloatingJump, setShowFloatingJump] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [justAdvancedNodeId, setJustAdvancedNodeId] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [walkingThroughStage, setWalkingThroughStage] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [activeTestStage, setActiveTestStage] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [testAnswers, setTestAnswers] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]({});
    const [testSubmitted, setTestSubmitted] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [submittingTest, setSubmittingTest] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [testSubmitError, setTestSubmitError] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [serverStageResult, setServerStageResult] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [celebrateCoins, setCelebrateCoins] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const stageIdempotencyRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"]('');
    const stageReqSeqRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](0);
    const pathContainerRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    const currentNodeRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    const highlightedNodeRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    const nodeButtonRefs = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](new Map());
    const autoScrolledKeyRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPath.useEffect": ()=>{
            const checkViewport = {
                "LessonPath.useEffect.checkViewport": ()=>setIsMobile(window.innerWidth < 768)
            }["LessonPath.useEffect.checkViewport"];
            checkViewport();
            window.addEventListener('resize', checkViewport);
            return ({
                "LessonPath.useEffect": ()=>window.removeEventListener('resize', checkViewport)
            })["LessonPath.useEffect"];
        }
    }["LessonPath.useEffect"], []);
    const orderedNodeIds = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"]({
        "LessonPath.useMemo[orderedNodeIds]": ()=>stages.flatMap({
                "LessonPath.useMemo[orderedNodeIds]": (s)=>s.lessons.map({
                        "LessonPath.useMemo[orderedNodeIds]": (l)=>l.id
                    }["LessonPath.useMemo[orderedNodeIds]"])
            }["LessonPath.useMemo[orderedNodeIds]"])
    }["LessonPath.useMemo[orderedNodeIds]"], [
        stages
    ]);
    let currentLessonNode = null;
    let currentStageIndex = 0;
    for(let sIdx = 0; sIdx < stages.length; sIdx++){
        const found = stages[sIdx].lessons.find((l)=>l.status === 'current');
        if (found) {
            currentLessonNode = found;
            currentStageIndex = sIdx;
            break;
        }
    }
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPath.useEffect": ()=>{
            if (loading || !currentLessonNode) return;
            const storageKey = `minna_last_current_${level}`;
            let clearTimer;
            const rafId = requestAnimationFrame({
                "LessonPath.useEffect.rafId": ()=>{
                    try {
                        const prevId = sessionStorage.getItem(storageKey);
                        if (prevId && prevId !== currentLessonNode.id) {
                            setJustAdvancedNodeId(currentLessonNode.id);
                            clearTimer = setTimeout({
                                "LessonPath.useEffect.rafId": ()=>setJustAdvancedNodeId(null)
                            }["LessonPath.useEffect.rafId"], 1800);
                        }
                        sessionStorage.setItem(storageKey, currentLessonNode.id);
                    } catch  {
                    // ignore
                    }
                }
            }["LessonPath.useEffect.rafId"]);
            return ({
                "LessonPath.useEffect": ()=>{
                    cancelAnimationFrame(rafId);
                    if (clearTimer) clearTimeout(clearTimer);
                }
            })["LessonPath.useEffect"];
        }
    }["LessonPath.useEffect"], [
        loading,
        currentLessonNode,
        level
    ]);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPath.useEffect": ()=>{
            if (loading || !highlightLessonId || stages.length === 0) return;
            const scrollTimer = setTimeout({
                "LessonPath.useEffect.scrollTimer": ()=>{
                    setJustAdvancedNodeId(highlightLessonId);
                    const target = highlightedNodeRef.current || currentNodeRef.current;
                    target?.scrollIntoView({
                        behavior: reducedMotion ? 'auto' : 'smooth',
                        block: 'center'
                    });
                }
            }["LessonPath.useEffect.scrollTimer"], 260);
            const clearTimer = setTimeout({
                "LessonPath.useEffect.clearTimer": ()=>setJustAdvancedNodeId(null)
            }["LessonPath.useEffect.clearTimer"], 3200);
            return ({
                "LessonPath.useEffect": ()=>{
                    clearTimeout(scrollTimer);
                    clearTimeout(clearTimer);
                }
            })["LessonPath.useEffect"];
        }
    }["LessonPath.useEffect"], [
        loading,
        highlightLessonId,
        stages.length,
        reducedMotion
    ]);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPath.useEffect": ()=>{
            if (loading || !currentLessonNode || highlightLessonId) return;
            const key = `${level}-${currentLessonNode.id}`;
            if (autoScrolledKeyRef.current === key) return;
            autoScrolledKeyRef.current = key;
            const timer = setTimeout({
                "LessonPath.useEffect.timer": ()=>{
                    currentNodeRef.current?.scrollIntoView({
                        behavior: reducedMotion ? 'auto' : 'smooth',
                        block: 'center'
                    });
                }
            }["LessonPath.useEffect.timer"], 240);
            return ({
                "LessonPath.useEffect": ()=>clearTimeout(timer)
            })["LessonPath.useEffect"];
        }
    }["LessonPath.useEffect"], [
        loading,
        currentLessonNode,
        highlightLessonId,
        level,
        reducedMotion
    ]);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPath.useEffect": ()=>{
            const target = currentNodeRef.current;
            if (!target || loading) return;
            const observer = new IntersectionObserver({
                "LessonPath.useEffect": ([entry])=>{
                    setShowFloatingJump(!entry.isIntersecting);
                }
            }["LessonPath.useEffect"], {
                threshold: 0.2
            });
            observer.observe(target);
            return ({
                "LessonPath.useEffect": ()=>observer.disconnect()
            })["LessonPath.useEffect"];
        }
    }["LessonPath.useEffect"], [
        loading,
        currentLessonNode?.id
    ]);
    const scrollToCurrent = ()=>{
        currentNodeRef.current?.scrollIntoView({
            behavior: reducedMotion ? 'auto' : 'smooth',
            block: 'center'
        });
    };
    const handleNavigateArrow = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "LessonPath.useCallback[handleNavigateArrow]": (currentId, direction)=>{
            const idx = orderedNodeIds.indexOf(currentId);
            if (idx === -1) return;
            const targetIdx = direction === 'next' ? idx + 1 : idx - 1;
            const targetId = orderedNodeIds[targetIdx];
            if (!targetId) return;
            const targetBtn = nodeButtonRefs.current.get(targetId);
            targetBtn?.focus();
        }
    }["LessonPath.useCallback[handleNavigateArrow]"], [
        orderedNodeIds
    ]);
    const openStageTest = (stage)=>{
        setSelectedNodeId(null);
        setActiveTestStage(stage);
        setTestAnswers({});
        setTestSubmitted(false);
        setSubmittingTest(false);
        setTestSubmitError(null);
        setServerStageResult(null);
        setCelebrateCoins(null);
        stageReqSeqRef.current += 1;
        stageIdempotencyRef.current = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `stage-${stage.stageNumber}-${stageReqSeqRef.current}`;
    };
    const handleTestSubmit = async ()=>{
        if (!activeTestStage || submittingTest) return;
        if (activeTestStage.hasBackendReview && courseSlug) {
            setSubmittingTest(true);
            setTestSubmitError(null);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].submitStageReview(courseSlug, activeTestStage.stageNumber, {
                    answers: activeTestStage.quizQuestions.map((q, idx)=>({
                            questionIndex: idx,
                            selectedAnswer: q.options[testAnswers[idx] ?? -1] ?? ''
                        })),
                    idempotencyKey: stageIdempotencyRef.current
                });
                setServerStageResult(res);
                setTestSubmitted(true);
                if (res.passed) {
                    setCelebrateCoins(res.earnedCoins || activeTestStage.rewardCoins);
                    setWalkingThroughStage(activeTestStage.stageNumber);
                    onStagePassed(activeTestStage.stageNumber);
                    setTimeout(()=>setWalkingThroughStage(null), 2200);
                }
            } catch (err) {
                setTestSubmitError(err?.message || 'Bosqich testini tekshirishda xatolik yuz berdi');
            } finally{
                setSubmittingTest(false);
            }
            return;
        }
        setTestSubmitted(true);
        const correctCount = activeTestStage.quizQuestions.filter((q, idx)=>testAnswers[idx] === q.correctIndex).length;
        const minNeeded = Math.ceil(activeTestStage.quizQuestions.length * (activeTestStage.passingPercent || 70) / 100);
        if (correctCount >= minNeeded) {
            setCelebrateCoins(activeTestStage.rewardCoins);
            setWalkingThroughStage(activeTestStage.stageNumber);
            onStagePassed(activeTestStage.stageNumber);
            setTimeout(()=>setWalkingThroughStage(null), 2200);
        }
    };
    if (loading) {
        const skeletonOffsets = [
            0,
            74,
            108,
            60,
            -48
        ];
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            id: "lesson-path",
            className: "space-y-10 pt-2",
            "aria-label": "Darslar yuklanmoqda",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mx-auto w-full max-w-[540px] rounded-[18px] border border-border bg-card p-4 shadow-xs animate-pulse",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-between gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3 flex-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-11 w-11 rounded-xl bg-secondary shrink-0"
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 650,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-2 flex-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "h-5 w-36 rounded-full bg-secondary"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 653,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "h-4 w-12 rounded-full bg-secondary/80"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 654,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 652,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "h-4 w-3/4 rounded-lg bg-secondary"
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 656,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 651,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 649,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "h-7 w-20 rounded-full bg-secondary shrink-0"
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 659,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 648,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 647,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "relative mx-auto flex max-w-[540px] flex-col items-center gap-10 py-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            "aria-hidden": true,
                            className: "pointer-events-none absolute inset-y-4 w-1 rounded-full bg-border/60"
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 664,
                            columnNumber: 11
                        }, this),
                        skeletonOffsets.map((x, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    transform: `translateX(${isMobile ? Math.round(x * 0.55) : x}px)`
                                },
                                className: "relative z-10 flex items-center gap-3 animate-pulse",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `border border-border bg-card shadow-sm flex items-center justify-center ${idx === 0 ? 'h-[84px] w-[84px] rounded-[26px]' : 'h-[72px] w-[72px] rounded-[24px]'}`,
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "h-8 w-8 rounded-full bg-secondary"
                                        }, void 0, false, {
                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                            lineNumber: 681,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 674,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-6 w-16 rounded-full border border-border bg-card"
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 683,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, idx, true, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 669,
                                columnNumber: 13
                            }, this))
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 663,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 646,
            columnNumber: 7
        }, this);
    }
    if (error && stages.length === 0) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            id: "lesson-path",
            className: "rounded-[20px] border border-border bg-card p-10 text-center space-y-4 shadow-xs",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm font-semibold text-foreground",
                    children: "Darslar yoʻlini yuklashda xatolik yuz berdi"
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 697,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-xs text-muted-foreground",
                    children: error
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 700,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    onClick: onRetry,
                    className: "inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-xs font-bold text-white cursor-pointer",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__["RefreshCw"], {
                            className: "h-3.5 w-3.5"
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 706,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "Qayta urinish"
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 707,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 701,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 693,
            columnNumber: 7
        }, this);
    }
    if (stages.length === 0) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            id: "lesson-path",
            className: "rounded-[24px] border border-border bg-card p-8 sm:p-12 text-center space-y-4 shadow-xs",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-border bg-secondary",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                        className: "h-7 w-7 text-[#FF5A1F]"
                    }, void 0, false, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 720,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 719,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-1.5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F]/10 px-3 py-1 text-[11px] font-bold text-[#FF5A1F]",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "font-japanese",
                                    children: cfg.regionJapanese
                                }, void 0, false, {
                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                    lineNumber: 724,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "·"
                                }, void 0, false, {
                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                    lineNumber: 725,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: cfg.bookName
                                }, void 0, false, {
                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                    lineNumber: 726,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 723,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            className: "text-lg font-extrabold text-foreground",
                            children: "Bu daraja uchun darslar tez kunda qoʻshiladi"
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 728,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "mx-auto max-w-md text-xs sm:text-sm leading-relaxed text-muted-foreground",
                            children: level === 'BEGINNER' ? 'Boshlangʻich Hiragana va Katakana video darslari tayyorlanmoqda. Ungacha Boshlangʻich (Kana) darajasidagi interaktiv xarita orqali barcha harflarni oʻrganishingiz mumkin.' : `${cfg.bookName} bosqichi darslari tez orada platformaga joylanadi. Hozircha mavjud kurslar orqali oʻqishni davom ettirishingiz mumkin.`
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 731,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 722,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-wrap items-center justify-center gap-2.5 pt-2",
                    children: [
                        level === 'BEGINNER' && onOpenAlphabet && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: onOpenAlphabet,
                            className: "inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer shadow-sm",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Yapon alifbosini ochish (Hiragana / Katakana)"
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 745,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 740,
                            columnNumber: 13
                        }, this),
                        level !== 'N5' && onSwitchLevel && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>onSwitchLevel('N5'),
                            className: "inline-flex items-center gap-2 rounded-full border border-border bg-secondary hover:bg-secondary/80 px-5 py-2.5 text-xs font-bold text-foreground transition-colors cursor-pointer",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "JLPT N5 darslariga oʻtish"
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 754,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                            lineNumber: 749,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 738,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/dashboard/lesson-path.tsx",
            lineNumber: 715,
            columnNumber: 7
        }, this);
    }
    const amplitude = isMobile ? MOBILE_AMPLITUDE : DESKTOP_AMPLITUDE;
    const rowStep = isMobile ? MOBILE_ROW_STEP : DESKTOP_ROW_STEP;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        id: "lesson-path",
        ref: pathContainerRef,
        className: "relative pt-1 pb-6 w-full",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative z-10 space-y-12",
                children: stages.map((stage, stageIdx)=>{
                    const isStageActive = stage.lessons.some((l)=>l.status === 'current');
                    const eagerRender = stageIdx === currentStageIndex || stageIdx === currentStageIndex + 1 || Boolean(highlightLessonId && stage.lessons.some((l)=>l.id === highlightLessonId));
                    const dir = stageIdx % 2 === 0 ? 1 : -1;
                    const { entry, points } = buildStageCurvePoints(stage.lessons.length, dir, amplitude, rowStep);
                    const allCurveNodes = [
                        entry,
                        ...points
                    ];
                    const svgHeight = points[points.length - 1].y + 52;
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(VirtualizedStageSection, {
                        stage: stage,
                        rowStep: rowStep,
                        eagerRender: eagerRender,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$stage$2d$header$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["StageSign"], {
                                stage: stage,
                                isActive: isStageActive
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 792,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative mx-auto flex flex-col items-center w-full max-w-[960px]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `hidden lg:flex absolute top-[14%] z-[5] ${dir === 1 ? 'left-4 xl:left-8' : 'right-4 xl:right-8'}`,
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$city$2d$diorama$2d$3d$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CityDiorama3D"], {
                                            kind: stage.theme.diorama,
                                            cityName: stage.placeName,
                                            japaneseName: stage.placeJapanese,
                                            landmark: stage.landmark,
                                            accentColor: stage.theme.accentColor,
                                            reducedMotion: reducedMotion
                                        }, void 0, false, {
                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                            lineNumber: 801,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 796,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(PathRoad, {
                                        stage: stage,
                                        allCurveNodes: allCurveNodes,
                                        svgHeight: svgHeight
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 811,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        style: {
                                            paddingTop: LIST_TOP_PAD
                                        },
                                        className: "relative z-10 w-full flex flex-col items-center",
                                        children: [
                                            stage.lessons.map((lesson, idx)=>{
                                                const { offset } = points[idx];
                                                const isSelected = selectedNodeId === lesson.id;
                                                const isCurrentNode = lesson.status === 'current';
                                                const isJustLit = justAdvancedNodeId === lesson.id;
                                                const labelSide = offset >= 0 ? 'right' : 'left';
                                                const kitsuneSideOffset = labelSide === 'right' ? isMobile ? -74 : -96 : isMobile ? 74 : 96;
                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    style: {
                                                        height: rowStep
                                                    },
                                                    className: "relative flex items-center justify-center",
                                                    children: [
                                                        isCurrentNode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            "aria-hidden": true,
                                                            style: {
                                                                transform: `translateX(${offset}px)`,
                                                                background: 'radial-gradient(240px circle at center, rgba(255,90,31,0.08), transparent 70%)'
                                                            },
                                                            className: "pointer-events-none absolute -inset-y-44 w-[480px]"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                            lineNumber: 844,
                                                            columnNumber: 27
                                                        }, this),
                                                        isCurrentNode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                                                            initial: isJustLit && !reducedMotion ? {
                                                                x: offset - kitsuneSideOffset,
                                                                y: -rowStep,
                                                                scale: 0.85,
                                                                opacity: 0
                                                            } : {
                                                                x: offset + kitsuneSideOffset,
                                                                y: 0,
                                                                opacity: 1
                                                            },
                                                            animate: {
                                                                x: offset + kitsuneSideOffset,
                                                                y: 0,
                                                                scale: 1,
                                                                opacity: 1
                                                            },
                                                            transition: {
                                                                type: 'spring',
                                                                stiffness: 300,
                                                                damping: 25
                                                            },
                                                            className: "pointer-events-none absolute top-8 z-10 flex flex-col items-center",
                                                            "aria-hidden": true,
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$kitsune$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Kitsune"], {
                                                                size: 68,
                                                                pose: "idle"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                                lineNumber: 872,
                                                                columnNumber: 29
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                            lineNumber: 856,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$path$2d$node$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LanternNode"], {
                                                            node: lesson,
                                                            offsetX: offset,
                                                            labelSide: labelSide,
                                                            isSelected: isSelected,
                                                            justLit: isJustLit,
                                                            nodeRef: (el)=>{
                                                                if (el) nodeButtonRefs.current.set(lesson.id, el);
                                                                else nodeButtonRefs.current.delete(lesson.id);
                                                                if (isCurrentNode) currentNodeRef.current = el;
                                                                if (highlightLessonId === lesson.id) highlightedNodeRef.current = el;
                                                            },
                                                            onNavigateArrow: (direction)=>handleNavigateArrow(lesson.id, direction),
                                                            onSelect: ()=>{
                                                                if (onCustomLessonSelect) {
                                                                    onCustomLessonSelect(lesson, stage);
                                                                    return;
                                                                }
                                                                setSelectedNodeId((prev)=>prev === lesson.id ? null : lesson.id);
                                                            }
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                            lineNumber: 876,
                                                            columnNumber: 25
                                                        }, this),
                                                        !onCustomLessonSelect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                                                            children: isSelected && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                style: {
                                                                    transform: `translateX(${isMobile ? 0 : offset * 0.45}px)`
                                                                },
                                                                className: "absolute top-[116px] z-30 flex justify-center",
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$lesson$2d$popover$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LessonPopover"], {
                                                                    node: lesson,
                                                                    onClose: ()=>setSelectedNodeId(null),
                                                                    onSkipViaStageTest: ()=>openStageTest(stage)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                                    lineNumber: 907,
                                                                    columnNumber: 33
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                                lineNumber: 903,
                                                                columnNumber: 31
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                            lineNumber: 901,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, lesson.id, true, {
                                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                    lineNumber: 838,
                                                    columnNumber: 23
                                                }, this);
                                            }),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "relative flex items-center justify-center pt-2 pb-3",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$dashboard$2f$torii$2d$gate$2d$node$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ToriiGate"], {
                                                    label: stage.stageTestLabel,
                                                    rewardCoins: stage.rewardCoins,
                                                    isPassed: stage.stageTestPassed,
                                                    isWalkingThrough: walkingThroughStage === stage.stageNumber,
                                                    onOpenTest: ()=>openStageTest(stage)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                    lineNumber: 921,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 920,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 817,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 794,
                                columnNumber: 15
                            }, this)
                        ]
                    }, stage.stageNumber, true, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 786,
                        columnNumber: 13
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 767,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "sticky bottom-20 md:bottom-4 z-30 mt-4 flex h-11 items-center justify-end pointer-events-none",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                    children: showFloatingJump && currentLessonNode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].button, {
                        type: "button",
                        onClick: scrollToCurrent,
                        initial: reducedMotion ? false : {
                            opacity: 0,
                            y: 12
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: reducedMotion ? undefined : {
                            opacity: 0,
                            y: 12
                        },
                        transition: {
                            duration: 0.25
                        },
                        "aria-label": "Joriy darsga qaytish",
                        className: "pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card/95 backdrop-blur-md px-4 py-2.5 text-xs font-bold text-foreground shadow-lg hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUp$3e$__["ArrowUp"], {
                                className: "h-3.5 w-3.5 text-[#FF5A1F]"
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 950,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Joriy dars"
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 951,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 940,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 938,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 937,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                children: activeTestStage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                        role: "dialog",
                        "aria-modal": "true",
                        "aria-label": `${activeTestStage.stageNumber}-bosqich testi`,
                        initial: reducedMotion ? false : {
                            opacity: 0,
                            scale: 0.95,
                            y: 8
                        },
                        animate: {
                            opacity: 1,
                            scale: 1,
                            y: 0
                        },
                        exit: reducedMotion ? undefined : {
                            opacity: 0,
                            scale: 0.95
                        },
                        transition: {
                            type: 'spring',
                            stiffness: 300,
                            damping: 25
                        },
                        className: "relative w-full max-w-lg overflow-hidden rounded-[20px] border border-border bg-card p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto",
                        children: [
                            celebrateCoins && !reducedMotion && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                "aria-hidden": true,
                                className: "pointer-events-none absolute inset-x-0 top-1/2 flex justify-center overflow-visible",
                                children: CONFETTI_PIECES.map((piece)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].span, {
                                        initial: {
                                            x: 0,
                                            y: 0,
                                            opacity: 1,
                                            scale: 1,
                                            rotate: 0
                                        },
                                        animate: {
                                            x: piece.x,
                                            y: piece.y,
                                            opacity: 0,
                                            scale: 0.8,
                                            rotate: piece.rotate
                                        },
                                        transition: {
                                            duration: 1.1,
                                            delay: piece.delay,
                                            ease: 'easeOut'
                                        },
                                        style: {
                                            backgroundColor: piece.color
                                        },
                                        className: "absolute h-2.5 w-2.5 rounded-sm"
                                    }, piece.id, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 977,
                                        columnNumber: 21
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 972,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between border-b border-border pb-3.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-[#F5B942]",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trophy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trophy$3e$__["Trophy"], {
                                                    className: "h-5 w-5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                    lineNumber: 998,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 997,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                        className: "text-base font-bold text-foreground",
                                                        children: [
                                                            activeTestStage.placeName,
                                                            " · ",
                                                            activeTestStage.stageTestLabel
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 1001,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-muted-foreground",
                                                        children: [
                                                            "Mukofot: +",
                                                            activeTestStage.rewardCoins,
                                                            " tanga • Oʻtish: ",
                                                            activeTestStage.passingPercent,
                                                            "%+"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 1004,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1000,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 996,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setActiveTestStage(null),
                                        "aria-label": "Testni yopish",
                                        className: "grid h-8 w-8 place-items-center rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground cursor-pointer",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                            className: "h-4 w-4"
                                        }, void 0, false, {
                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                            lineNumber: 1015,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1009,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 995,
                                columnNumber: 15
                            }, this),
                            testSubmitError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive",
                                children: testSubmitError
                            }, void 0, false, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 1020,
                                columnNumber: 17
                            }, this),
                            celebrateCoins ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "py-6 text-center space-y-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-[#22C55E]",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-9 w-9"
                                        }, void 0, false, {
                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                            lineNumber: 1028,
                                            columnNumber: 21
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1027,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                className: "text-xl font-bold text-foreground",
                                                children: "Torii darvozasidan oʻtdingiz!"
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1031,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-muted-foreground",
                                                children: "Keyingi hudud ochildi va hisobingizga tangalar qoʻshildi."
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1034,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1030,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2 text-sm font-bold text-amber-600 dark:text-[#F5B942]",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$shared$2f$coin$2d$icon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CoinIcon"], {
                                                size: 16
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1039,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "+",
                                                    celebrateCoins,
                                                    " tanga"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1040,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1038,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setActiveTestStage(null),
                                            className: "mt-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-7 py-2.5 text-xs font-bold text-white cursor-pointer",
                                            children: "Davom ettirish"
                                        }, void 0, false, {
                                            fileName: "[project]/components/dashboard/lesson-path.tsx",
                                            lineNumber: 1043,
                                            columnNumber: 21
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1042,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 1026,
                                columnNumber: 17
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-4",
                                        children: activeTestStage.quizQuestions.map((q, qIdx)=>{
                                            const chosen = testAnswers[qIdx];
                                            const srvAns = serverStageResult?.answers?.find((a)=>a.questionIndex === qIdx);
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-2xl border border-border bg-secondary/40 p-4 space-y-2.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs sm:text-sm font-semibold text-foreground",
                                                        children: [
                                                            qIdx + 1,
                                                            ". ",
                                                            q.prompt
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 1063,
                                                        columnNumber: 27
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-1.5",
                                                        children: q.options.map((opt, optIdx)=>{
                                                            const selected = chosen === optIdx;
                                                            const isRight = srvAns ? srvAns.correctAnswer === opt : q.correctIndex === optIdx;
                                                            let cls = 'border-border bg-card text-foreground hover:border-primary/40';
                                                            if (testSubmitted) {
                                                                if (isRight) {
                                                                    cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                                                                } else if (selected && !isRight) {
                                                                    cls = 'border-destructive bg-destructive/15 text-destructive';
                                                                }
                                                            } else if (selected) {
                                                                cls = 'border-[#FF5A1F] bg-[#FF5A1F]/15 text-[#FF5A1F]';
                                                            }
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                disabled: testSubmitted,
                                                                onClick: ()=>setTestAnswers((prev)=>({
                                                                            ...prev,
                                                                            [qIdx]: optIdx
                                                                        })),
                                                                className: `w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${cls}`,
                                                                children: opt
                                                            }, optIdx, false, {
                                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                                lineNumber: 1085,
                                                                columnNumber: 33
                                                            }, this);
                                                        })
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 1066,
                                                        columnNumber: 27
                                                    }, this),
                                                    testSubmitted && (srvAns?.explanation || q.explanation) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "uzbek-translation-box px-3 py-2 text-[11px] leading-relaxed",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                children: "Izoh:"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                                lineNumber: 1101,
                                                                columnNumber: 31
                                                            }, this),
                                                            " ",
                                                            srvAns?.explanation || q.explanation
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                        lineNumber: 1100,
                                                        columnNumber: 29
                                                    }, this)
                                                ]
                                            }, qIdx, true, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1059,
                                                columnNumber: 25
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1054,
                                        columnNumber: 19
                                    }, this),
                                    testSubmitted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between pt-2 border-t border-border",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-semibold text-muted-foreground",
                                                children: [
                                                    "Oʻtish uchun kamida ",
                                                    activeTestStage.passingPercent,
                                                    "% natija kerak."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1111,
                                                columnNumber: 23
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>openStageTest(activeTestStage),
                                                className: "rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2 text-xs font-bold text-white cursor-pointer",
                                                children: "Qayta urinish"
                                            }, void 0, false, {
                                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                                lineNumber: 1114,
                                                columnNumber: 23
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1110,
                                        columnNumber: 21
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        disabled: submittingTest || Object.keys(testAnswers).length < activeTestStage.quizQuestions.length,
                                        onClick: handleTestSubmit,
                                        className: "w-full rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] py-3 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-45",
                                        children: submittingTest ? 'Tekshirilmoqda...' : 'Testni yakunlash'
                                    }, void 0, false, {
                                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                                        lineNumber: 1123,
                                        columnNumber: 21
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/dashboard/lesson-path.tsx",
                                lineNumber: 1053,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/dashboard/lesson-path.tsx",
                        lineNumber: 961,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/dashboard/lesson-path.tsx",
                    lineNumber: 960,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/dashboard/lesson-path.tsx",
                lineNumber: 958,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/dashboard/lesson-path.tsx",
        lineNumber: 766,
        columnNumber: 5
    }, this);
}
_s1(LessonPath, "DkIp8r3u7diqsG3Gw3SGVZ/5vpw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$use$2d$adaptive$2d$quality$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAdaptiveQuality"]
    ];
});
_c4 = LessonPath;
var _c, _c1, _c2, _c3, _c4;
__turbopack_context__.k.register(_c, "StoneLanternProp");
__turbopack_context__.k.register(_c1, "RoadsideSceneryProp");
__turbopack_context__.k.register(_c2, "PathRoad");
__turbopack_context__.k.register(_c3, "VirtualizedStageSection");
__turbopack_context__.k.register(_c4, "LessonPath");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=components_dashboard_lesson-path_tsx_0c7k0_2._.js.map
(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>LessonPlayerPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-left.mjs [app-client] (ecmascript) <export default as ArrowLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-right.mjs [app-client] (ecmascript) <export default as ArrowRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-open.mjs [app-client] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/volume-2.mjs [app-client] (ecmascript) <export default as Volume2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-client] (ecmascript) <export default as CheckCircle2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__HelpCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs [app-client] (ecmascript) <export default as HelpCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.mjs [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-cw.mjs [app-client] (ecmascript) <export default as RotateCw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye.mjs [app-client] (ecmascript) <export default as Eye>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/eye-off.mjs [app-client] (ecmascript) <export default as EyeOff>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs [app-client] (ecmascript) <export default as ChevronLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs [app-client] (ecmascript) <export default as ChevronRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$maximize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Maximize2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/maximize-2.mjs [app-client] (ecmascript) <export default as Maximize2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$minimize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Minimize2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/minimize-2.mjs [app-client] (ecmascript) <export default as Minimize2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$video$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Video$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/video.mjs [app-client] (ecmascript) <export default as Video>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-text.mjs [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2d$tool$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PenTool$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/pen-tool.mjs [app-client] (ecmascript) <export default as PenTool>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.mjs [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/bot.mjs [app-client] (ecmascript) <export default as Bot>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lightbulb$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lightbulb$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lightbulb.mjs [app-client] (ecmascript) <export default as Lightbulb>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/menu.mjs [app-client] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock.mjs [app-client] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$crown$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Crown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/crown.mjs [app-client] (ecmascript) <export default as Crown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trophy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trophy$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trophy.mjs [app-client] (ecmascript) <export default as Trophy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$target$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Target$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/target.mjs [app-client] (ecmascript) <export default as Target>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs [app-client] (ecmascript) <export default as RotateCcw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2d$clock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__History$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/rotate-ccw-clock.mjs [app-client] (ecmascript) <export default as History>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layers.mjs [app-client] (ecmascript) <export default as Layers>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-alert.mjs [app-client] (ecmascript) <export default as AlertCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$list$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__List$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/list.mjs [app-client] (ecmascript) <export default as List>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/i18n.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$dashboard$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/dashboard-cache.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$shared$2f$lesson$2d$video$2d$player$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/shared/lesson-video-player.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/video-utils.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature();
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
function LessonPlayerPage() {
    _s();
    const { lang, t } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLang"])();
    const params = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useParams"])();
    const courseId = params.courseId;
    const lessonId = params.lessonId;
    const [lesson, setLesson] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [loading, setLoading] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](true);
    const [error, setError] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    // Active task tab state below the video ('kotoba' first)
    const [activeTab, setActiveTab] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]('kotoba');
    // Video Player state (Sidebar mini rejimini ham boshqaradi)
    const [theaterMode, setTheaterMode] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    // Kotoba Flashcard state
    const [flashcardIndex, setFlashcardIndex] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](0);
    const [isFlipped, setIsFlipped] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [showFurigana, setShowFurigana] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](true);
    // Default: Lugʻat roʻyxati (Vocabulary Overview) birinchi chiqadi
    const [kotobaViewMode, setKotobaViewMode] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]('list');
    // Renshuu Quiz state
    const [quizAnswers, setQuizAnswers] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]({});
    const [quizSubmitted, setQuizSubmitted] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [submittingQuiz, setSubmittingQuiz] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [quizSubmitError, setQuizSubmitError] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [quizScore, setQuizScore] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [quizResult, setQuizResult] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [resultModalOpen, setResultModalOpen] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [mistakeFilter, setMistakeFilter] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]('wrong');
    const [quizAttempts, setQuizAttempts] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]([]);
    const [showAttemptHistory, setShowAttemptHistory] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const idempotencyKeyRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"]('');
    const quizResultRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    // AI Kaiwa State (5-step bounded speaking practice)
    const [kaiwaStarted, setKaiwaStarted] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [kaiwaStep, setKaiwaStep] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](1);
    const [kaiwaInput, setKaiwaInput] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]('');
    const [kaiwaLoading, setKaiwaLoading] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const [kaiwaMessages, setKaiwaMessages] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]([]);
    const [kaiwaSummary, setKaiwaSummary] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [kaiwaRewardAwarded, setKaiwaRewardAwarded] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    // AI Explainer State for Renshuu (keyed by questionId)
    const [aiExplanations, setAiExplanations] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]({});
    // Completed tabs
    const [completedSections, setCompletedSections] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]([]);
    const [isCompleted, setIsCompleted] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](false);
    const createIdempotencyKey = ()=>typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPlayerPage.useEffect": ()=>{
            idempotencyKeyRef.current = createIdempotencyKey();
            let cancelled = false;
            async function loadLesson() {
                setLoading(true);
                setError(null);
                setFlashcardIndex(0);
                setIsFlipped(false);
                setKotobaViewMode('list');
                setQuizAnswers({});
                setQuizSubmitted(false);
                setQuizResult(null);
                setQuizSubmitError(null);
                setAiExplanations({});
                try {
                    const data = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getLesson(courseId, lessonId);
                    if (cancelled) return;
                    setLesson(data);
                    setQuizAttempts(data.quizAttempts || []);
                    if (data.userProgress) {
                        const sections = data.userProgress.completedSections || [];
                        setCompletedSections(sections);
                        setIsCompleted(data.userProgress.isCompleted);
                        if (data.userProgress.quizScore !== null && data.userProgress.quizScore !== undefined) {
                            setQuizScore(data.userProgress.quizScore);
                        }
                        // Resume Learning: oxirgi oʻrganilgan boʻlimni tiklash
                        const last = data.userProgress.lastSection;
                        const validTabs = [
                            'kotoba',
                            'bunpou',
                            'kanji',
                            'kaiwa',
                            'renshuu'
                        ];
                        if (last && validTabs.includes(last)) {
                            const hasVid = !!data.videoUrl;
                            const unlockedByProgress = data.userProgress.isCompleted || sections.includes(last) || last === 'kotoba' && (!hasVid || sections.includes('video')) || last === 'bunpou' && sections.includes('kotoba') || last === 'kanji' && sections.includes('bunpou') || last === 'kaiwa' && sections.includes('kanji') || last === 'renshuu' && sections.includes('kaiwa');
                            if (unlockedByProgress) {
                                setActiveTab(last);
                            }
                        }
                    }
                } catch (err) {
                    if (!cancelled) {
                        setError(err.message || 'Darsni yuklashda xatolik yuz berdi');
                    }
                } finally{
                    if (!cancelled) {
                        setLoading(false);
                    }
                }
            }
            const rafId = requestAnimationFrame({
                "LessonPlayerPage.useEffect.rafId": ()=>{
                    void loadLesson();
                }
            }["LessonPlayerPage.useEffect.rafId"]);
            return ({
                "LessonPlayerPage.useEffect": ()=>{
                    cancelled = true;
                    cancelAnimationFrame(rafId);
                }
            })["LessonPlayerPage.useEffect"];
        }
    }["LessonPlayerPage.useEffect"], [
        courseId,
        lessonId
    ]);
    // Flashcard keyboard navigation (ArrowLeft / ArrowRight / Space)
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPlayerPage.useEffect": ()=>{
            if (activeTab !== 'kotoba' || kotobaViewMode !== 'flashcard' || !lesson?.content?.kotoba?.length) {
                return;
            }
            const total = lesson.content.kotoba.length;
            const onKeyDown = {
                "LessonPlayerPage.useEffect.onKeyDown": (e)=>{
                    const target = e.target;
                    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
                        return;
                    }
                    if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        setIsFlipped(false);
                        setFlashcardIndex({
                            "LessonPlayerPage.useEffect.onKeyDown": (prev)=>Math.max(0, prev - 1)
                        }["LessonPlayerPage.useEffect.onKeyDown"]);
                    } else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        setIsFlipped(false);
                        setFlashcardIndex({
                            "LessonPlayerPage.useEffect.onKeyDown": (prev)=>Math.min(total - 1, prev + 1)
                        }["LessonPlayerPage.useEffect.onKeyDown"]);
                    } else if (e.key === ' ') {
                        e.preventDefault();
                        setIsFlipped({
                            "LessonPlayerPage.useEffect.onKeyDown": (prev)=>!prev
                        }["LessonPlayerPage.useEffect.onKeyDown"]);
                    }
                }
            }["LessonPlayerPage.useEffect.onKeyDown"];
            window.addEventListener('keydown', onKeyDown);
            return ({
                "LessonPlayerPage.useEffect": ()=>window.removeEventListener('keydown', onKeyDown)
            })["LessonPlayerPage.useEffect"];
        }
    }["LessonPlayerPage.useEffect"], [
        activeTab,
        kotobaViewMode,
        lesson?.content?.kotoba?.length
    ]);
    const switchSectionTab = (tab)=>{
        setActiveTab(tab);
        setTheaterMode(false);
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].updateLessonProgress(courseId, lessonId, {
            lastSection: tab
        }).catch(()=>{});
    };
    // Audio Speech Synthesis for Japanese
    const playJapaneseAudio = (text)=>{
        if (("TURBOPACK compile-time value", "object") !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ja-JP';
            utterance.rate = 0.85;
            window.speechSynthesis.speak(utterance);
        }
    };
    const markSectionCompleted = async (section, nextTab)=>{
        const updated = Array.from(new Set([
            ...completedSections,
            section
        ]));
        setCompletedSections(updated);
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].updateLessonProgress(courseId, lessonId, {
                completedSections: updated,
                lastSection: nextTab || section
            });
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$dashboard$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["invalidateDashboardCache"])();
        } catch (e) {
            console.error(e);
        }
        if (nextTab) {
            setActiveTab(nextTab);
            setTheaterMode(false); // Tab almashganda video rejimidan chiqish
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    };
    const handleQuizOptionSelect = (questionId, option)=>{
        if (quizSubmitted) return;
        setQuizAnswers((prev)=>({
                ...prev,
                [questionId]: option
            }));
    };
    const submitQuiz = async ()=>{
        if (!lesson || submittingQuiz) return;
        const questions = lesson.content.renshuu || [];
        setSubmittingQuiz(true);
        setQuizSubmitError(null);
        if (!idempotencyKeyRef.current) {
            idempotencyKeyRef.current = createIdempotencyKey();
        }
        try {
            const payloadAnswers = questions.map((q)=>({
                    questionId: q.id,
                    selectedAnswer: String(quizAnswers[q.id] ?? '').trim()
                }));
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].submitLessonQuiz(courseId, lessonId, {
                answers: payloadAnswers,
                idempotencyKey: idempotencyKeyRef.current
            });
            setQuizScore(res.score);
            setQuizSubmitted(true);
            setMistakeFilter(res.answers.some((a)=>!a.isCorrect) ? 'wrong' : 'all');
            setQuizResult({
                score: res.score,
                correct: res.correctCount,
                total: res.totalCount,
                passed: res.passed,
                perfect: res.perfect,
                earnedCoins: res.earnedCoins,
                answers: res.answers
            });
            setResultModalOpen(Boolean(res.passed));
            const updatedSections = Array.from(new Set([
                ...completedSections,
                'renshuu'
            ]));
            setCompletedSections(updatedSections);
            if (res.isCompleted) {
                setIsCompleted(true);
            }
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$dashboard$2d$cache$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["invalidateDashboardCache"])();
            if (res.attemptId) {
                setQuizAttempts((prev)=>{
                    if (prev.some((a)=>a.id === res.attemptId)) return prev;
                    return [
                        {
                            id: res.attemptId,
                            score: res.score,
                            correctCount: res.correctCount,
                            totalCount: res.totalCount,
                            isPassed: res.passed,
                            answers: res.answers,
                            createdAt: res.createdAt || new Date().toISOString()
                        },
                        ...prev
                    ];
                });
            }
        } catch (e) {
            setQuizSubmitError(e?.message || 'Test natijasini tekshirishda xatolik yuz berdi. Qayta urinib koʻring.');
        } finally{
            setSubmittingQuiz(false);
        }
    };
    const retakeQuiz = ()=>{
        idempotencyKeyRef.current = createIdempotencyKey();
        setQuizSubmitted(false);
        setQuizAnswers({});
        setQuizResult(null);
        setResultModalOpen(false);
        setQuizSubmitError(null);
        setAiExplanations({});
    };
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "LessonPlayerPage.useEffect": ()=>{
            if (!quizSubmitted) return;
            const id = window.setTimeout({
                "LessonPlayerPage.useEffect.id": ()=>{
                    quizResultRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }["LessonPlayerPage.useEffect.id"], 80);
            return ({
                "LessonPlayerPage.useEffect": ()=>window.clearTimeout(id)
            })["LessonPlayerPage.useEffect"];
        }
    }["LessonPlayerPage.useEffect"], [
        quizSubmitted
    ]);
    const handleAskAiExplainer = async (questionId, question, userAnswer, correctAnswer, existingExplanation)=>{
        setAiExplanations((prev)=>({
                ...prev,
                [questionId]: {
                    whyWrong: '',
                    whyCorrect: '',
                    tip: '',
                    loading: true
                }
            }));
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].explainMistake({
                question,
                userAnswer,
                correctAnswer,
                explanation: existingExplanation || undefined,
                level: lesson?.module?.courseTitle || 'N5'
            });
            setAiExplanations((prev)=>({
                    ...prev,
                    [questionId]: {
                        ...res,
                        loading: false
                    }
                }));
        } catch  {
            setAiExplanations((prev)=>({
                    ...prev,
                    [questionId]: {
                        whyWrong: 'AI bilan bogʻlanishda xatolik yuz berdi.',
                        whyCorrect: `Toʻgʻri javob: "${correctAnswer}"`,
                        tip: 'Qoidalarni qayta takrorlang.',
                        loading: false
                    }
                }));
        }
    };
    const startKaiwa = ()=>{
        setKaiwaStarted(true);
        setKaiwaStep(1);
        setKaiwaSummary(null);
        setKaiwaRewardAwarded(null);
        const firstLine = lesson?.kaiwaScenario?.sampleDialog?.[0];
        const initialAiMsg = {
            sender: 'ai',
            japanese: firstLine?.text || 'こんにちは！はじめまして。お名前は何ですか？',
            uzbek: firstLine?.uz || 'Salom! Tanishganimdan xursandman. Ismingiz nima?',
            romaji: 'Konnichiwa! Hajimemashite. Onamae wa nan desu ka?',
            encouragement: 'Suhbatni boshlash uchun yaponcha javob yozing!'
        };
        setKaiwaMessages([
            initialAiMsg
        ]);
    };
    const sendKaiwa = async (textToSend)=>{
        const text = (textToSend ?? kaiwaInput).trim();
        if (!text || kaiwaLoading || kaiwaStep > 5) return;
        setKaiwaInput('');
        const newHistory = [
            ...kaiwaMessages,
            {
                sender: 'user',
                japanese: text
            }
        ];
        setKaiwaMessages(newHistory);
        setKaiwaLoading(true);
        try {
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].sendKaiwaMessage({
                lessonId,
                lessonTitle: lesson?.title,
                topic: lesson?.kaiwaScenario?.topic,
                goal: lesson?.kaiwaScenario?.goal,
                partnerName: lesson?.kaiwaScenario?.partnerName,
                kotobaWords: lesson?.content?.kotoba?.map((k)=>k.word) || [],
                history: newHistory.map((m)=>({
                        sender: m.sender,
                        japanese: m.japanese,
                        romaji: m.romaji,
                        uzbek: m.uzbek
                    })),
                userMessage: text,
                step: kaiwaStep
            });
            setKaiwaMessages((prev)=>[
                    ...prev,
                    {
                        sender: 'ai',
                        japanese: res.japanese,
                        romaji: res.romaji,
                        uzbek: res.uzbek,
                        correction: res.correction,
                        encouragement: res.encouragement
                    }
                ]);
            if (res.isCompleted || kaiwaStep >= 5) {
                if (res.summary) {
                    setKaiwaSummary(res.summary);
                }
                if (res.coinsAwarded) {
                    setKaiwaRewardAwarded(res.coinsAwarded);
                }
                markSectionCompleted('kaiwa');
            } else {
                setKaiwaStep((s)=>s + 1);
            }
        } catch (err) {
            console.error(err);
        } finally{
            setKaiwaLoading(false);
        }
    };
    const evaluatedAnswerMap = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"]({
        "LessonPlayerPage.useMemo[evaluatedAnswerMap]": ()=>{
            const map = new Map();
            for (const ans of quizResult?.answers || []){
                map.set(ans.questionId, ans);
            }
            return map;
        }
    }["LessonPlayerPage.useMemo[evaluatedAnswerMap]"], [
        quizResult
    ]);
    const publishedReviews = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"]({
        "LessonPlayerPage.useMemo[publishedReviews]": ()=>(lesson?.content?.reviewSections || []).filter({
                "LessonPlayerPage.useMemo[publishedReviews]": (r)=>r.isPublished !== false
            }["LessonPlayerPage.useMemo[publishedReviews]"]).sort({
                "LessonPlayerPage.useMemo[publishedReviews]": (a, b)=>a.afterQuestionOrder - b.afterQuestionOrder || a.order - b.order
            }["LessonPlayerPage.useMemo[publishedReviews]"])
    }["LessonPlayerPage.useMemo[publishedReviews]"], [
        lesson?.content?.reviewSections
    ]);
    if (loading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex min-h-[60vh] flex-col items-center justify-center gap-3",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "h-9 w-9 animate-spin rounded-full border-3 border-primary border-t-transparent"
                }, void 0, false, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 487,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-[14px] text-muted-foreground",
                    children: "Dars yuklanmoqda..."
                }, void 0, false, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 488,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
            lineNumber: 486,
            columnNumber: 7
        }, this);
    }
    if (error || !lesson) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-w-md mx-auto my-12 text-center space-y-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "text-destructive font-semibold",
                    children: error || 'Dars topilmadi'
                }, void 0, false, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 496,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    href: `/${lang}/dashboard`,
                    className: "inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2 text-[14px] font-medium",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__["ArrowLeft"], {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 501,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "Bosh sahifaga qaytish"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 502,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 497,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
            lineNumber: 495,
            columnNumber: 7
        }, this);
    }
    if (lesson.isLocked) {
        const isProLocked = lesson.lockReason === 'PRO_REQUIRED';
        const courseTitle = lesson.module?.courseTitle || 'Yapon tili kursi';
        const moduleTitle = lesson.module?.title || 'Modul';
        const lessonTitle = lesson.title || 'Dars';
        const lessonNumber = lesson.japaneseTitle || `${lesson.order}-dars`;
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "max-w-xl mx-auto my-12 text-center space-y-6 animate-in fade-in p-6 sm:p-9 rounded-[32px] border border-border/80 bg-card shadow-xl",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/80 border border-border/60 text-xs font-semibold text-muted-foreground flex-wrap justify-center shadow-2xs",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "text-foreground font-bold",
                            children: courseTitle
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 519,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "›"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 520,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "text-foreground/80 truncate max-w-[200px]",
                            children: moduleTitle
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 521,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: "›"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 522,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "text-primary font-black",
                            children: lessonNumber
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 523,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 518,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: `grid h-16 w-16 mx-auto place-items-center rounded-3xl transition-transform hover:scale-105 ${isProLocked ? 'bg-yellow-500/15 text-yellow-500 ring-2 ring-yellow-500/30 shadow-inner' : 'bg-amber-500/10 text-amber-500 ring-2 ring-amber-500/20'}`,
                    children: isProLocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$crown$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Crown$3e$__["Crown"], {
                        className: "h-8 w-8 stroke-[2.5]"
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 535,
                        columnNumber: 13
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                        className: "h-8 w-8 stroke-[2.5]"
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 537,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 527,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "space-y-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    className: "text-xl sm:text-2xl font-black text-foreground",
                                    children: isProLocked ? 'Ushbu dars Pro aʼzolar uchun ochiq 👑' : 'Ushbu dars hozircha qulflangan 🔒'
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 544,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-sm font-bold text-primary font-japanese",
                                    children: [
                                        lessonNumber,
                                        ": ",
                                        lessonTitle
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 547,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 543,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md mx-auto",
                            children: isProLocked ? `«${courseTitle}» kursidagi ushbu dars muallif tomonidan Pro tarifiga kiritilgan. Ushbu darsning barcha video tushuntirishlari, lugʻat (Kotoba), grammatika (Bunpou), Kanji hamda AI Sensei bilan cheksiz muloqot qilish uchun Pro obunani faollashtiring.` : `Yapon tilini samarali va bosqichma-bosqich oʻzlashtirish uchun darslar ketma-ketlikda oʻrganiladi. Ushbu darsga oʻtishdan oldin ${lesson.navigation?.prevLesson ? `«${lesson.navigation.prevLesson.title}»` : 'oldingi'} darsni yakunlashingiz kerak.`
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 552,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 542,
                    columnNumber: 9
                }, this),
                isProLocked && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "rounded-2xl border border-border/60 bg-secondary/20 p-4 text-left space-y-2 text-xs",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "font-bold text-foreground mb-2 text-center text-[13px]",
                            children: "Pro Obuna bilan ushbu darsda nimalarga ega boʻlasiz?"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 562,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid sm:grid-cols-2 gap-2 text-muted-foreground font-medium",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-4 w-4 text-emerald-500 shrink-0"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 567,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-foreground",
                                            children: "Toʻliq video & audio darslik"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 568,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 566,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-4 w-4 text-emerald-500 shrink-0"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 571,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-foreground",
                                            children: "Kotoba, Bunpou va Kanji"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 572,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 570,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-4 w-4 text-emerald-500 shrink-0"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 575,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-foreground",
                                            children: "Renshuu interaktiv mashqlari"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 576,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 574,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                            className: "h-4 w-4 text-emerald-500 shrink-0"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 579,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-foreground",
                                            children: "Cheksiz AI Sensei suhbati"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 580,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 578,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 565,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 561,
                    columnNumber: 11
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-col sm:flex-row gap-2.5 justify-center pt-2",
                    children: [
                        isProLocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: `/${lang}/dashboard/premium`,
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl bg-yellow-500 hover:bg-yellow-400 text-black px-6 py-3 text-xs sm:text-sm font-black shadow-md active:scale-98 transition-all cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$crown$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Crown$3e$__["Crown"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 593,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "Pro Obunani faollashtirish"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 594,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 589,
                            columnNumber: 13
                        }, this) : lesson.navigation?.prevLesson && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: `/${lang}/dashboard/courses/${courseId}/lessons/${lesson.navigation.prevLesson.id}`,
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 text-xs sm:text-sm font-bold shadow-md active:scale-98 transition-all cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 602,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "Oldingi darsga oʻtish"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 603,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 598,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: `/${lang}/dashboard`,
                            className: "inline-flex items-center justify-center gap-2 rounded-2xl bg-secondary hover:bg-secondary/80 text-foreground px-5 py-3 text-xs sm:text-sm font-semibold border border-border/60 transition-all cursor-pointer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__["ArrowLeft"], {
                                    className: "h-4 w-4"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 611,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "Bosh sahifaga qaytish"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 612,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 607,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 587,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
            lineNumber: 516,
            columnNumber: 7
        }, this);
    }
    const hasVideo = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hasPlayableVideo"])(lesson.videoUrl);
    // Sequential step order:
    // 1. Video dars ('video') -> 2. Yangi soʻzlar ('kotoba') -> 3. Grammatika ('bunpou')
    // -> 4. Kanji ('kanji') -> 5. Mashqlar ('kaiwa') -> 6. Dars testi ('renshuu')
    const sidebarTabs = [
        {
            key: 'kotoba',
            label: '2. Yangi soʻzlar',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"],
            count: lesson.content.kotoba.length
        },
        {
            key: 'bunpou',
            label: '3. Grammatika',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"],
            count: lesson.content.bunpou.length
        },
        {
            key: 'kanji',
            label: '4. Kanji',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2d$tool$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PenTool$3e$__["PenTool"],
            count: lesson.content.kanji.length
        },
        {
            key: 'kaiwa',
            label: '5. Mashqlar',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"]
        },
        {
            key: 'renshuu',
            label: '6. Dars testi',
            icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__HelpCircle$3e$__["HelpCircle"],
            count: lesson.content.renshuu.length
        }
    ];
    const isStepUnlocked = (key)=>{
        if (isCompleted || completedSections.includes(key)) return true;
        if (key === 'kotoba') return !hasVideo || completedSections.includes('video');
        if (key === 'bunpou') return completedSections.includes('kotoba');
        if (key === 'kanji') return completedSections.includes('bunpou');
        if (key === 'kaiwa') return completedSections.includes('kanji');
        if (key === 'renshuu') return completedSections.includes('kaiwa');
        return true;
    };
    const getNextTabKey = ()=>{
        const keys = sidebarTabs.map((t)=>t.key);
        const currentIndex = keys.indexOf(activeTab);
        if (currentIndex >= 0 && currentIndex < keys.length - 1) {
            return keys[currentIndex + 1];
        }
        return null;
    };
    const nextTabKey = getNextTabKey();
    const answeredQuizCount = Object.values(quizAnswers).filter((v)=>String(v ?? '').trim() !== '').length;
    const nextLessonHref = lesson.navigation.nextLesson ? `/${lang}/dashboard?highlightLesson=${lesson.navigation.nextLesson.id}` : `/${lang}/dashboard`;
    const nextLessonLabel = lesson.navigation.nextLesson ? 'Kurs xaritasiga qaytish (Keyingi dars)' : 'Kurs xaritasiga qaytish';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `space-y-6 animate-in fade-in duration-500 pb-28 ${theaterMode ? 'max-w-7xl' : 'max-w-[1240px]'} mx-auto transition-all`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: `/${lang}/dashboard`,
                                className: "inline-flex items-center gap-2 text-[12px] font-semibold text-muted-foreground hover:text-primary transition-colors",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowLeft$3e$__["ArrowLeft"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 673,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: [
                                            lesson.module.courseTitle,
                                            " • ",
                                            lesson.module.title
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 674,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 669,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary font-japanese",
                                        children: lesson.japaneseTitle || `${lesson.order}-dars`
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 677,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                        className: "headline text-[20px] sm:text-[24px] font-bold text-foreground",
                                        children: lesson.title
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 680,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 676,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 668,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: [
                            lesson.navigation.prevLesson && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: `/${lang}/dashboard/courses/${courseId}/lessons/${lesson.navigation.prevLesson.id}`,
                                className: "flex items-center gap-1 px-3 py-1.5 rounded-xl text-[12px] font-semibold bg-secondary text-foreground hover:bg-secondary/80 transition-colors",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                        className: "h-4 w-4"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 693,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "hidden sm:inline",
                                        children: t?.lessonRoom?.prevLesson || 'Oldingi dars'
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 694,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 689,
                                columnNumber: 13
                            }, this),
                            isCompleted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                        className: "h-4 w-4 stroke-[2.5]"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 700,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: t?.lessonRoom?.completed || 'Dars yakunlangan'
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 701,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 699,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold bg-secondary text-muted-foreground border border-border",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$target$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Target$3e$__["Target"], {
                                        className: "h-3.5 w-3.5 text-primary"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 705,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Testdan 70%+ talab etiladi"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 706,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 704,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: `/${lang}/dashboard`,
                                className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "Kurs xaritasi"
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 714,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 710,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 687,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 667,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col lg:flex-row gap-6 items-start",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex-1 w-full min-w-0 space-y-6",
                        children: [
                            hasVideo && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-3xl border border-border border-b-[4px] bg-card overflow-hidden shadow-md",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center justify-between p-3.5 bg-secondary/50 border-b border-border/70",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "grid h-7 w-7 place-items-center rounded-lg bg-[var(--torii-soft)] text-[var(--torii)]",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$video$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Video$3e$__["Video"], {
                                                            className: "h-4 w-4"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 730,
                                                            columnNumber: 21
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 729,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-[13px] font-bold text-foreground",
                                                        children: "1. Video dars"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 732,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 728,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>markSectionCompleted('video', 'kotoba'),
                                                        className: `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${completedSections.includes('video') ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' : 'bg-[#FF5A1F] text-white hover:bg-[#FF7A45]'}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 747,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: completedSections.includes('video') ? 'Koʻrildi' : 'Videoni tugatish →'
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 748,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 738,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>setTheaterMode(!theaterMode),
                                                        className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-secondary text-foreground hover:bg-secondary/80 transition-colors cursor-pointer",
                                                        title: theaterMode ? 'Kichik ekran' : 'Katta ekran',
                                                        children: [
                                                            theaterMode ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$minimize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Minimize2$3e$__["Minimize2"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 758,
                                                                columnNumber: 36
                                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$maximize$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Maximize2$3e$__["Maximize2"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 758,
                                                                columnNumber: 76
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: theaterMode ? 'Normal' : 'Katta ekran'
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 759,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 752,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 737,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 727,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$shared$2f$lesson$2d$video$2d$player$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LessonVideoPlayer"], {
                                        videoUrl: lesson.videoUrl,
                                        title: lesson.title
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 764,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 726,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-2xl border border-border bg-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-extrabold uppercase tracking-wider text-[var(--torii)] px-1",
                                        children: "Video dars boʻyicha vazifalar"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 770,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-1.5 overflow-x-auto pb-0.5",
                                        children: sidebarTabs.map((st)=>{
                                            const Icon = st.icon;
                                            const active = activeTab === st.key;
                                            const done = completedSections.includes(st.key);
                                            const unlocked = isStepUnlocked(st.key);
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                disabled: !unlocked,
                                                onClick: ()=>unlocked && switchSectionTab(st.key),
                                                className: `shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${!unlocked ? 'bg-secondary/30 text-muted-foreground/50 cursor-not-allowed' : active ? 'bg-[var(--torii)] text-white shadow-[0_2px_0_var(--torii-shadow)] cursor-pointer' : done ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-pointer' : 'bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer'}`,
                                                children: [
                                                    unlocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 795,
                                                        columnNumber: 33
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 795,
                                                        columnNumber: 68
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: st.label
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 796,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, st.key, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 780,
                                                columnNumber: 19
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 773,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 769,
                                columnNumber: 11
                            }, this),
                            activeTab === 'kotoba' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-6",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>setKotobaViewMode('list'),
                                                        className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${kotobaViewMode === 'list' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-muted-foreground hover:text-foreground'}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$list$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__List$3e$__["List"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 817,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: [
                                                                    "Lugʻat roʻyxati (",
                                                                    lesson.content.kotoba.length,
                                                                    ")"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 818,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 808,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>setKotobaViewMode('flashcard'),
                                                        className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${kotobaViewMode === 'flashcard' ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-muted-foreground hover:text-foreground'}`,
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 829,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Flashcard mashqi (カード)"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 830,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 820,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 807,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>setShowFurigana(!showFurigana),
                                                className: "flex items-center gap-1.5 rounded-xl bg-secondary/70 px-3 py-1.5 text-[12px] font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
                                                children: [
                                                    showFurigana ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Eye$3e$__["Eye"], {
                                                        className: "h-3.5 w-3.5 text-primary"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 839,
                                                        columnNumber: 35
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$eye$2d$off$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__EyeOff$3e$__["EyeOff"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 839,
                                                        columnNumber: 82
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: [
                                                            "Furigana: ",
                                                            showFurigana ? 'Yoqilgan' : 'Oʻchirilgan'
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 840,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 834,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 806,
                                        columnNumber: 15
                                    }, this),
                                    kotobaViewMode === 'list' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/40 px-4 py-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-0.5",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                                className: "text-[15px] font-bold text-foreground",
                                                                children: "1-qadam: Yangi soʻzlar bilan tanishing"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 848,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                className: "text-[12px] text-muted-foreground",
                                                                children: "Avval barcha soʻzlarni talaffuzi va tarjimasi bilan koʻrib chiqing, soʻngra flashcard rejimida mustahkamlang."
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 851,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 847,
                                                        columnNumber: 21
                                                    }, this),
                                                    lesson.content.kotoba.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>{
                                                            setFlashcardIndex(0);
                                                            setIsFlipped(false);
                                                            setKotobaViewMode('flashcard');
                                                        },
                                                        className: "shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-[13px] font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all cursor-pointer",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 865,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Flashcard mashqini boshlash"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 866,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 867,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 856,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 846,
                                                columnNumber: 19
                                            }, this),
                                            lesson.content.kotoba.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground",
                                                children: "Ushbu dars uchun hali lugʻat soʻzlari qoʻshilmagan."
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 873,
                                                columnNumber: 21
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "grid gap-3.5 sm:grid-cols-2",
                                                children: lesson.content.kotoba.map((item, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex flex-col justify-between rounded-2xl border border-border bg-card p-4 sm:p-5 hover:border-primary/40 transition-colors space-y-3 shadow-xs",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex items-start justify-between gap-3",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "space-y-1 min-w-0",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "flex items-center gap-2",
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                        className: "inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-secondary px-1.5 text-[11px] font-bold text-muted-foreground",
                                                                                        children: idx + 1
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 886,
                                                                                        columnNumber: 33
                                                                                    }, this),
                                                                                    item.partOfSpeech && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                        className: "rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary",
                                                                                        children: item.partOfSpeech
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 890,
                                                                                        columnNumber: 35
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 885,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            showFurigana && item.furigana && item.furigana !== item.word && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "text-[13px] text-primary font-medium font-japanese tracking-wide",
                                                                                children: item.furigana
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 896,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                                                className: "text-[22px] font-bold text-foreground font-japanese leading-snug",
                                                                                children: item.word
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 900,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            item.romaji && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "text-[12px] text-muted-foreground font-mono",
                                                                                children: item.romaji
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 904,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 884,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        onClick: ()=>playJapaneseAudio(item.word),
                                                                        className: "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer",
                                                                        title: "Talaffuzni tinglash",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                            className: "h-4 w-4"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 916,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 910,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 883,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "space-y-2.5 pt-2 border-t border-border/60",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "uzbek-translation-box px-3 py-2",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-[14px] font-semibold leading-snug",
                                                                            children: item.meaningUz
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 922,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 921,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    item.sampleSentence && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "rounded-xl bg-secondary/40 px-3 py-2 space-y-1 border border-border/50",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: "text-[13px] font-semibold text-foreground font-japanese leading-relaxed",
                                                                                children: item.sampleSentence
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 929,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            item.sampleSentenceUz && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: "uzbek-translation-label text-[12px]",
                                                                                children: item.sampleSentenceUz
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 933,
                                                                                columnNumber: 35
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 928,
                                                                        columnNumber: 31
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 920,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, item.id, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 879,
                                                        columnNumber: 25
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 877,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 845,
                                        columnNumber: 17
                                    }, this),
                                    kotobaViewMode === 'flashcard' && lesson.content.kotoba.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "max-w-lg mx-auto space-y-5",
                                        children: (()=>{
                                            const total = lesson.content.kotoba.length;
                                            const safeIdx = Math.min(flashcardIndex, total - 1);
                                            const item = lesson.content.kotoba[safeIdx];
                                            const progressPercent = Math.round((safeIdx + 1) / total * 100);
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center justify-between gap-3 text-[12px] font-semibold text-muted-foreground",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                onClick: ()=>setKotobaViewMode('list'),
                                                                className: "inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-1.5 text-foreground hover:bg-secondary/80 transition-colors cursor-pointer",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                                                        className: "h-3.5 w-3.5"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 962,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: "Roʻyxatga qaytish"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 963,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 957,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "rounded-xl bg-primary/10 px-3 py-1.5 font-bold text-primary",
                                                                children: [
                                                                    safeIdx + 1,
                                                                    " / ",
                                                                    total
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 965,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 956,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "h-1.5 w-full overflow-hidden rounded-full bg-secondary",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "h-full rounded-full bg-primary transition-all duration-300",
                                                            style: {
                                                                width: `${progressPercent}%`
                                                            }
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 971,
                                                            columnNumber: 27
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 970,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        role: "button",
                                                        tabIndex: 0,
                                                        onClick: ()=>setIsFlipped(!isFlipped),
                                                        onKeyDown: (e)=>{
                                                            if (e.key === 'Enter' || e.key === ' ') {
                                                                e.preventDefault();
                                                                setIsFlipped((prev)=>!prev);
                                                            }
                                                        },
                                                        className: "relative cursor-pointer min-h-[330px] rounded-3xl border-2 border-border bg-card p-6 sm:p-8 shadow-lg flex flex-col justify-between items-center text-center transition-all duration-300 hover:border-primary/40 select-none focus:outline-none focus:ring-2 focus:ring-primary/40",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "w-full flex items-center justify-between text-[12px] text-muted-foreground font-semibold",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "rounded-lg bg-secondary px-2.5 py-1 text-foreground",
                                                                        children: item.partOfSpeech || 'Soʻz'
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 990,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "text-[11px] uppercase tracking-wider",
                                                                        children: isFlipped ? 'Tarjimasi' : 'Yaponcha'
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 993,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 989,
                                                                columnNumber: 27
                                                            }, this),
                                                            !isFlipped ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "space-y-3 my-auto py-4",
                                                                children: [
                                                                    showFurigana && item.furigana && item.furigana !== item.word && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "text-[16px] font-medium text-primary tracking-widest font-japanese",
                                                                        children: item.furigana
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1001,
                                                                        columnNumber: 33
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "text-[42px] sm:text-[48px] font-bold text-foreground tracking-wide font-japanese leading-tight",
                                                                        children: item.word
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1005,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    item.romaji && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "text-[15px] text-muted-foreground font-mono",
                                                                        children: item.romaji
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1009,
                                                                        columnNumber: 33
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 999,
                                                                columnNumber: 29
                                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "w-full space-y-4 my-auto py-3 animate-in fade-in zoom-in-95",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "uzbek-translation-box p-4 text-center",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-[24px] sm:text-[26px] font-bold leading-snug",
                                                                            children: item.meaningUz
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1017,
                                                                            columnNumber: 33
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1016,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    item.sampleSentence && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "bg-secondary/50 rounded-2xl p-4 border border-border/60 text-left space-y-1.5",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: "text-[14px] font-semibold text-foreground font-japanese leading-relaxed",
                                                                                children: item.sampleSentence
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1023,
                                                                                columnNumber: 35
                                                                            }, this),
                                                                            item.sampleSentenceUz && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: "uzbek-translation-label text-[13px]",
                                                                                children: item.sampleSentenceUz
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1027,
                                                                                columnNumber: 37
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1022,
                                                                        columnNumber: 33
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1015,
                                                                columnNumber: 29
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "w-full flex items-center justify-between pt-4 border-t border-border/60",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            playJapaneseAudio(item.word);
                                                                        },
                                                                        className: "grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer",
                                                                        title: "Talaffuzni tinglash",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                            className: "h-5 w-5"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1046,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1037,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "text-[11px] font-medium text-muted-foreground flex items-center gap-1.5",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$cw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCw$3e$__["RotateCw"], {
                                                                                className: "h-3.5 w-3.5"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1050,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            "Aylantirish uchun bosing (Space)"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1049,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1036,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 977,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center justify-between gap-3",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                disabled: safeIdx === 0,
                                                                onClick: ()=>{
                                                                    setIsFlipped(false);
                                                                    setFlashcardIndex((prev)=>Math.max(0, prev - 1));
                                                                },
                                                                className: "flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-secondary border border-border text-[13px] font-bold text-foreground hover:bg-secondary/80 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                                                        className: "h-4 w-4"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1066,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: "Oldingi karta"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1067,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1057,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "px-3 text-[13px] font-bold text-muted-foreground tabular-nums",
                                                                children: [
                                                                    safeIdx + 1,
                                                                    " / ",
                                                                    total
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1069,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                disabled: safeIdx >= total - 1,
                                                                onClick: ()=>{
                                                                    setIsFlipped(false);
                                                                    setFlashcardIndex((prev)=>Math.min(total - 1, prev + 1));
                                                                },
                                                                className: "flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary text-primary-foreground text-[13px] font-bold shadow-md hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: "Keyingi karta"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1081,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__["ChevronRight"], {
                                                                        className: "h-4 w-4"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1082,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1072,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1056,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 955,
                                                columnNumber: 23
                                            }, this);
                                        })()
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 948,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 805,
                                columnNumber: 13
                            }, this),
                            activeTab === 'bunpou' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-8",
                                children: lesson.content.bunpou.map((item, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex items-center justify-between border-b border-border/70 pb-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                        className: "headline text-[18px] sm:text-[22px] font-bold text-foreground",
                                                        children: item.title
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1102,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary",
                                                        children: [
                                                            idx + 1,
                                                            "-Qoida"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1105,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1101,
                                                columnNumber: 19
                                            }, this),
                                            item.structure && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "rounded-2xl bg-secondary/70 p-4 border border-border flex items-center gap-3",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lightbulb$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lightbulb$3e$__["Lightbulb"], {
                                                        className: "h-5 w-5 text-amber-500 shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1112,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-[11px] font-bold uppercase tracking-wider text-muted-foreground",
                                                                children: "Grammatik formula:"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1114,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "text-[16px] font-bold text-primary mt-0.5 font-japanese",
                                                                children: item.structure
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1115,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1113,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1111,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[14px] sm:text-[15px] leading-relaxed text-foreground/90 space-y-2",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    children: item.explanationUz
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1121,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1120,
                                                columnNumber: 19
                                            }, this),
                                            item.examples && Array.isArray(item.examples) && item.examples.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "space-y-3 pt-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "text-[12px] font-bold uppercase tracking-wider text-muted-foreground",
                                                        children: "Namunaviy jumlalar (Reibun):"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1126,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-2.5",
                                                        children: item.examples.map((ex, eIdx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-secondary/30 border border-border/50 hover:border-primary/30 transition-colors",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "space-y-1",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "text-[15px] font-bold text-foreground font-japanese",
                                                                                children: ex.japanese
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1136,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            ex.romaji && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "text-[12px] text-muted-foreground font-mono",
                                                                                children: ex.romaji
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1140,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "uzbek-translation-box mt-1.5 inline-block px-3 py-1.5 text-[13px] font-semibold",
                                                                                children: ex.uzbek
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1144,
                                                                                columnNumber: 31
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1135,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        onClick: ()=>playJapaneseAudio(ex.japanese),
                                                                        className: "self-end sm:self-auto grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                            className: "h-4 w-4"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1153,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1148,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, eIdx, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1131,
                                                                columnNumber: 27
                                                            }, this))
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1129,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1125,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, item.id, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 1097,
                                        columnNumber: 17
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 1095,
                                columnNumber: 13
                            }, this),
                            activeTab === 'kanji' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-6",
                                children: lesson.content.kanji.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-3xl border border-border bg-card p-6 sm:p-8 text-center space-y-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$pen$2d$tool$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__PenTool$3e$__["PenTool"], {
                                                className: "h-6 w-6"
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1171,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1170,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                            className: "text-[16px] font-bold text-foreground",
                                            children: "Ushbu darsda alohida kanji roʻyxati yoʻq"
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1173,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "mx-auto max-w-md text-[13px] text-muted-foreground leading-relaxed",
                                            children: [
                                                "Hiragana va Katakana yozish hamda talaffuz mashqlarini asosiy dashboarddagi",
                                                ' ',
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-semibold text-foreground",
                                                    children: "Darslar → Boshlangʻich (Alifbo)"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1178,
                                                    columnNumber: 21
                                                }, this),
                                                ' ',
                                                "darajasida mustahkamlashingiz yoki keyingi boʻlimga oʻtishingiz mumkin."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1176,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "pt-1",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                href: `/${lang}/dashboard?level=BEGINNER`,
                                                className: "inline-flex items-center gap-2 rounded-xl border border-border bg-secondary px-4 py-2 text-[12px] font-bold text-foreground hover:bg-secondary/80 transition-colors",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Boshlangʻich alifbo xaritasiga oʻtish"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1186,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                        className: "h-3.5 w-3.5"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1187,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1182,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1181,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 1169,
                                    columnNumber: 17
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid gap-6 md:grid-cols-2",
                                    children: lesson.content.kanji.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "rounded-3xl border border-border bg-card p-6 shadow-xs space-y-4 hover:border-primary/40 transition-colors",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-4",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "grid h-20 w-20 place-items-center rounded-2xl bg-primary/10 border border-primary/20 text-[48px] font-bold text-foreground font-japanese select-none",
                                                                    children: item.character
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1200,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                                            className: "text-[18px] font-bold text-foreground",
                                                                            children: item.meaningUz
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1204,
                                                                            columnNumber: 27
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "flex items-center gap-2 mt-1",
                                                                            children: [
                                                                                item.strokeCount && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                    className: "rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground",
                                                                                    children: [
                                                                                        item.strokeCount,
                                                                                        " ta chiziq"
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1207,
                                                                                    columnNumber: 31
                                                                                }, this),
                                                                                item.radical && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                    className: "rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground font-japanese",
                                                                                    children: [
                                                                                        "Ildiz: ",
                                                                                        item.radical
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1212,
                                                                                    columnNumber: 31
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1205,
                                                                            columnNumber: 27
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1203,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1199,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>playJapaneseAudio(item.character),
                                                            className: "grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1225,
                                                                columnNumber: 25
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1220,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1198,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid grid-cols-2 gap-2 text-[13px] bg-secondary/40 p-3 rounded-2xl border border-border/50",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "block text-[10px] font-bold uppercase text-muted-foreground",
                                                                    children: "Onʼyomi (Xitoycha):"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1231,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "font-semibold text-foreground font-japanese",
                                                                    children: item.onyomi || '—'
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1232,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1230,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "block text-[10px] font-bold uppercase text-muted-foreground",
                                                                    children: "Kunʼyomi (Yaponcha):"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1235,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "font-semibold text-foreground font-japanese",
                                                                    children: item.kunyomi || '—'
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1236,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1234,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1229,
                                                    columnNumber: 21
                                                }, this),
                                                item.examples && Array.isArray(item.examples) && item.examples.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-2 pt-2 border-t border-border/60",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-[11px] font-bold uppercase text-muted-foreground",
                                                            children: "Birikmalar va soʻzlar:"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1242,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "space-y-1.5",
                                                            children: item.examples.map((ex, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center justify-between text-[13px] py-1",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "font-bold text-foreground font-japanese",
                                                                            children: [
                                                                                ex.word,
                                                                                " (",
                                                                                ex.reading,
                                                                                ")"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1246,
                                                                            columnNumber: 31
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-muted-foreground",
                                                                            children: ex.meaning
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1247,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    ]
                                                                }, idx, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1245,
                                                                    columnNumber: 29
                                                                }, this))
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1243,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1241,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, item.id, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1194,
                                            columnNumber: 19
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 1192,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 1167,
                                columnNumber: 13
                            }, this),
                            activeTab === 'renshuu' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-6",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                            className: "headline text-[20px] font-bold text-foreground",
                                                            children: "Dars Mashqlari va Sinov"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1266,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-[13px] text-muted-foreground mt-0.5",
                                                            children: "Keyingi darsni ochish uchun testdan kamida 70% ball oling."
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1269,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1265,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex flex-wrap items-center gap-2",
                                                    children: [
                                                        quizAttempts.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>setShowAttemptHistory((v)=>!v),
                                                            className: "inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 py-1.5 text-[12px] font-semibold text-foreground hover:bg-secondary/80 transition-colors cursor-pointer",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2d$clock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__History$3e$__["History"], {
                                                                    className: "h-3.5 w-3.5 text-primary"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1280,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: [
                                                                        "Urinishlar (",
                                                                        quizAttempts.length,
                                                                        ")"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1281,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1275,
                                                            columnNumber: 23
                                                        }, this),
                                                        quizScore !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: `px-3 py-1.5 rounded-xl font-bold text-[13px] ${quizScore >= 70 ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30' : 'bg-destructive/15 text-destructive border border-destructive/30'}`,
                                                            children: [
                                                                "Oxirgi natija: ",
                                                                quizScore,
                                                                "%"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1285,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1273,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1264,
                                            columnNumber: 17
                                        }, this),
                                        showAttemptHistory && quizAttempts.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "rounded-2xl border border-border bg-secondary/40 p-4 space-y-2.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center justify-between",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[12px] font-bold uppercase tracking-wider text-muted-foreground",
                                                            children: "Oldingi test urinishlari"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1299,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[11px] text-muted-foreground",
                                                            children: "Barcha natijalar saqlanadi"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1302,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1298,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid gap-2 sm:grid-cols-2",
                                                    children: quizAttempts.slice(0, 6).map((attempt, aIdx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 text-[12px]",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "font-bold text-foreground",
                                                                            children: [
                                                                                quizAttempts.length - aIdx,
                                                                                "-urinish"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1313,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-[11px] text-muted-foreground",
                                                                            children: [
                                                                                attempt.correctCount,
                                                                                "/",
                                                                                attempt.totalCount,
                                                                                " toʻgʻri •",
                                                                                ' ',
                                                                                new Date(attempt.createdAt).toLocaleDateString()
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1316,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1312,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: `rounded-lg px-2.5 py-1 font-bold ${attempt.isPassed ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-destructive/15 text-destructive'}`,
                                                                    children: [
                                                                        attempt.score,
                                                                        "%"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1321,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, attempt.id, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1308,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1306,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1297,
                                            columnNumber: 19
                                        }, this),
                                        lesson.content.renshuu.length === 0 && !quizSubmitted && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "rounded-2xl border border-border bg-secondary/50 p-4 text-[13px] text-muted-foreground leading-relaxed",
                                            children: "Bu darsda test savollari kiritilmagan. Quyidagi tugma orqali darsni yakunlashingiz mumkin."
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1337,
                                            columnNumber: 19
                                        }, this),
                                        quizSubmitError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-[13px] font-medium text-destructive",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__["AlertCircle"], {
                                                    className: "h-4 w-4 shrink-0"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1344,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: quizSubmitError
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1345,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1343,
                                            columnNumber: 19
                                        }, this),
                                        quizSubmitted && quizResult && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            ref: quizResultRef,
                                            className: "scroll-mt-24 space-y-6",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(QuizResultCard, {
                                                    result: quizResult,
                                                    passedHref: nextLessonHref,
                                                    passedLabel: nextLessonLabel,
                                                    onRetry: retakeQuiz
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1351,
                                                    columnNumber: 21
                                                }, this),
                                                quizResult.answers && quizResult.answers.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "rounded-3xl border border-border bg-secondary/30 p-5 sm:p-6 space-y-4",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3.5",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                                            className: "text-[17px] font-bold text-foreground flex items-center gap-2",
                                                                            children: [
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lightbulb$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lightbulb$3e$__["Lightbulb"], {
                                                                                    className: "h-4.5 w-4.5 text-amber-500"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1364,
                                                                                    columnNumber: 31
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                    children: "Xatolar ustida ishlash (Tahlil)"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1365,
                                                                                    columnNumber: 31
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1363,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                            className: "text-[12px] text-muted-foreground mt-0.5",
                                                                            children: "Har bir savol boʻyicha toʻgʻri javob va qisqa oʻzbekcha tushuntirishni koʻrib chiqing."
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1367,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1362,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center gap-1.5 rounded-xl bg-card border border-border p-1",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            onClick: ()=>setMistakeFilter('wrong'),
                                                                            className: `px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${mistakeFilter === 'wrong' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`,
                                                                            children: [
                                                                                "Xatolar (",
                                                                                quizResult.answers.filter((a)=>!a.isCorrect).length,
                                                                                ")"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1373,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            onClick: ()=>setMistakeFilter('all'),
                                                                            className: `px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${mistakeFilter === 'all' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`,
                                                                            children: [
                                                                                "Barchasi (",
                                                                                quizResult.answers.length,
                                                                                ")"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1384,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1372,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1361,
                                                            columnNumber: 25
                                                        }, this),
                                                        (()=>{
                                                            const filtered = mistakeFilter === 'wrong' ? quizResult.answers.filter((a)=>!a.isCorrect) : quizResult.answers;
                                                            if (filtered.length === 0) {
                                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center space-y-1",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                            className: "text-[14px] font-bold text-emerald-700 dark:text-emerald-300",
                                                                            children: "Xato javoblar topilmadi!"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1407,
                                                                            columnNumber: 33
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                            className: "text-[12px] text-emerald-700/80 dark:text-emerald-300/80",
                                                                            children: "Barcha savollarga toʻgʻri javob berdingiz."
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1410,
                                                                            columnNumber: 33
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1406,
                                                                    columnNumber: 31
                                                                }, this);
                                                            }
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "space-y-4",
                                                                children: filtered.map((item)=>{
                                                                    const aiState = aiExplanations[item.questionId];
                                                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: `rounded-2xl border bg-card p-4 sm:p-5 space-y-3 ${item.isCorrect ? 'border-emerald-500/30' : 'border-destructive/30'}`,
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "flex items-start justify-between gap-3",
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                        className: "flex items-start gap-2.5",
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: `grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold mt-0.5 ${item.isCorrect ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-destructive/15 text-destructive'}`,
                                                                                                children: item.questionNumber ?? '•'
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1430,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                                className: "text-[14px] sm:text-[15px] font-semibold text-foreground whitespace-pre-line",
                                                                                                children: item.question
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1439,
                                                                                                columnNumber: 41
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1429,
                                                                                        columnNumber: 39
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                        className: `shrink-0 rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${item.isCorrect ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-destructive/15 text-destructive'}`,
                                                                                        children: item.isCorrect ? 'Toʻgʻri' : 'Xato'
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1443,
                                                                                        columnNumber: 39
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1428,
                                                                                columnNumber: 37
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "grid gap-2.5 sm:grid-cols-2 text-[13px]",
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                        className: `rounded-xl border px-3.5 py-2.5 ${item.isCorrect ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-destructive/30 bg-destructive/10'}`,
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                                className: "text-[11px] font-bold uppercase tracking-wider text-muted-foreground",
                                                                                                children: "Sizning javobingiz"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1462,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                                className: "mt-0.5 font-semibold text-foreground",
                                                                                                children: item.selectedAnswer || 'Javob belgilanmagan'
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1465,
                                                                                                columnNumber: 41
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1455,
                                                                                        columnNumber: 39
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                        className: "uzbek-translation-box px-3.5 py-2.5",
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                                className: "uzbek-translation-label text-[11px] font-bold uppercase tracking-wider",
                                                                                                children: "Toʻgʻri javob"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1471,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                                className: "mt-0.5 font-semibold text-foreground font-japanese",
                                                                                                children: item.correctAnswer
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1474,
                                                                                                columnNumber: 41
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1470,
                                                                                        columnNumber: 39
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1454,
                                                                                columnNumber: 37
                                                                            }, this),
                                                                            (item.whyWrong || item.whyCorrect || item.relatedRule || item.explanationUz) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "uzbek-translation-box p-3.5 space-y-1.5 text-[13px] leading-relaxed",
                                                                                children: [
                                                                                    !item.isCorrect && item.whyWrong && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: "font-bold text-destructive",
                                                                                                children: "Nega xato: "
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1484,
                                                                                                columnNumber: 45
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: "text-foreground",
                                                                                                children: item.whyWrong
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1485,
                                                                                                columnNumber: 45
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1483,
                                                                                        columnNumber: 43
                                                                                    }, this),
                                                                                    item.whyCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: "uzbek-translation-label font-bold",
                                                                                                children: "Nega toʻgʻri: "
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1490,
                                                                                                columnNumber: 45
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: "text-foreground",
                                                                                                children: item.whyCorrect
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1491,
                                                                                                columnNumber: 45
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1489,
                                                                                        columnNumber: 43
                                                                                    }, this),
                                                                                    item.relatedRule && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: "font-bold text-primary",
                                                                                                children: "Tegishli qoida / soʻz: "
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1496,
                                                                                                columnNumber: 45
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                className: "text-foreground",
                                                                                                children: item.relatedRule
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                lineNumber: 1497,
                                                                                                columnNumber: 45
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1495,
                                                                                        columnNumber: 43
                                                                                    }, this),
                                                                                    item.explanationUz && !item.whyCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                        className: "text-foreground",
                                                                                        children: item.explanationUz
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1501,
                                                                                        columnNumber: 43
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1481,
                                                                                columnNumber: 39
                                                                            }, this),
                                                                            !item.isCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                children: !aiState ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                    type: "button",
                                                                                    onClick: ()=>handleAskAiExplainer(item.questionId, item.question, item.selectedAnswer || '', item.correctAnswer, item.explanationUz),
                                                                                    className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 text-xs font-semibold cursor-pointer transition-colors",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                                                            className: "h-3.5 w-3.5"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1522,
                                                                                            columnNumber: 45
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                            children: "AI Senseidan chuqurroq tushuntirish soʻrash"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1523,
                                                                                            columnNumber: 45
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1509,
                                                                                    columnNumber: 43
                                                                                }, this) : aiState.loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                    className: "p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 text-xs text-purple-700 dark:text-purple-300 flex items-center gap-2",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                                                            className: "h-4 w-4 animate-spin"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1527,
                                                                                            columnNumber: 45
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                            children: "AI Sensei tahlil qilmoqda..."
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1528,
                                                                                            columnNumber: 45
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1526,
                                                                                    columnNumber: 43
                                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                    className: "p-3.5 rounded-2xl bg-purple-500/5 border border-purple-500/20 text-xs space-y-1.5",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                            className: "flex items-center gap-1.5 font-bold text-purple-700 dark:text-purple-300",
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                                                                    className: "h-3.5 w-3.5"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                    lineNumber: 1533,
                                                                                                    columnNumber: 47
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                    children: "AI Sensei qoʻshimcha izohi"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                    lineNumber: 1534,
                                                                                                    columnNumber: 47
                                                                                                }, this)
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1532,
                                                                                            columnNumber: 45
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                            className: "text-foreground/90",
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                    className: "font-semibold text-destructive",
                                                                                                    children: "Xato sababi: "
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                    lineNumber: 1537,
                                                                                                    columnNumber: 47
                                                                                                }, this),
                                                                                                aiState.whyWrong
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1536,
                                                                                            columnNumber: 45
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                            className: "text-foreground/90",
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                    className: "font-semibold text-emerald-700 dark:text-emerald-400",
                                                                                                    children: "Qoida: "
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                    lineNumber: 1541,
                                                                                                    columnNumber: 47
                                                                                                }, this),
                                                                                                aiState.whyCorrect
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1540,
                                                                                            columnNumber: 45
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                            className: "text-foreground/90",
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                                    className: "font-semibold text-primary",
                                                                                                    children: "Maslahat: "
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                                    lineNumber: 1545,
                                                                                                    columnNumber: 47
                                                                                                }, this),
                                                                                                aiState.tip
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1544,
                                                                                            columnNumber: 45
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1531,
                                                                                    columnNumber: 43
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1507,
                                                                                columnNumber: 39
                                                                            }, this)
                                                                        ]
                                                                    }, item.questionId, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1422,
                                                                        columnNumber: 35
                                                                    }, this);
                                                                })
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1418,
                                                                columnNumber: 29
                                                            }, this);
                                                        })()
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1360,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1350,
                                            columnNumber: 19
                                        }, this),
                                        lesson.content.renshuu.length === 0 && publishedReviews.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-4",
                                            children: publishedReviews.map((rev)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ReviewCheckpointCard, {
                                                    review: rev
                                                }, rev.id, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1566,
                                                    columnNumber: 23
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1564,
                                            columnNumber: 19
                                        }, this),
                                        !quizSubmitted && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-8",
                                            children: lesson.content.renshuu.map((q, qIdx)=>{
                                                const selected = quizAnswers[q.id];
                                                const evaluated = evaluatedAnswerMap.get(q.id);
                                                const isCorrect = evaluated ? evaluated.isCorrect : false;
                                                const qNum = qIdx + 1;
                                                const reviewsHere = publishedReviews.filter((rev)=>qNum === lesson.content.renshuu.length ? rev.afterQuestionOrder >= qNum : rev.afterQuestionOrder === qNum);
                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "space-y-3",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-start justify-between gap-3",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "flex items-start gap-2.5",
                                                                            children: [
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                    className: "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-bold text-[12px] mt-0.5",
                                                                                    children: qNum
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1589,
                                                                                    columnNumber: 33
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                    className: "font-semibold text-foreground whitespace-pre-line text-[15px]",
                                                                                    children: q.question
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1592,
                                                                                    columnNumber: 33
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1588,
                                                                            columnNumber: 31
                                                                        }, this),
                                                                        q.type === 'AUDIO_LISTENING' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            onClick: ()=>playJapaneseAudio(q.question),
                                                                            className: "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer",
                                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                                className: "h-4 w-4"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1602,
                                                                                columnNumber: 35
                                                                            }, this)
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1597,
                                                                            columnNumber: 33
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1587,
                                                                    columnNumber: 29
                                                                }, this),
                                                                q.options && Array.isArray(q.options) && q.options.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "grid gap-2 pl-8",
                                                                    children: q.options.map((opt, optIdx)=>{
                                                                        const isThisSelected = selected === opt;
                                                                        const showFeedback = quizSubmitted && !!evaluated;
                                                                        const isThisCorrect = showFeedback && evaluated.correctAnswer === opt;
                                                                        let style = 'border-border bg-secondary/40 text-foreground hover:bg-secondary';
                                                                        if (isThisSelected) {
                                                                            style = 'border-primary bg-primary/15 text-primary font-bold';
                                                                        }
                                                                        if (showFeedback) {
                                                                            if (isThisCorrect) {
                                                                                style = 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold';
                                                                            } else if (isThisSelected && !isThisCorrect) {
                                                                                style = 'border-destructive bg-destructive/20 text-destructive font-bold';
                                                                            }
                                                                        }
                                                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            disabled: quizSubmitted,
                                                                            onClick: ()=>handleQuizOptionSelect(q.id, opt),
                                                                            className: `w-full text-left p-3 rounded-xl border text-[14px] transition-all flex items-center justify-between cursor-pointer ${style}`,
                                                                            children: [
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                    children: opt
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1634,
                                                                                    columnNumber: 39
                                                                                }, this),
                                                                                showFeedback && isThisCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                                                    className: "h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1636,
                                                                                    columnNumber: 41
                                                                                }, this),
                                                                                showFeedback && isThisSelected && !isThisCorrect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                                                                    className: "h-4 w-4 text-destructive shrink-0"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1639,
                                                                                    columnNumber: 41
                                                                                }, this)
                                                                            ]
                                                                        }, optIdx, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1627,
                                                                            columnNumber: 37
                                                                        }, this);
                                                                    })
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1608,
                                                                    columnNumber: 31
                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "pl-8",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                            type: "text",
                                                                            value: selected ?? '',
                                                                            disabled: quizSubmitted,
                                                                            onChange: (e)=>handleQuizOptionSelect(q.id, e.target.value),
                                                                            placeholder: "Javobingizni yozing...",
                                                                            className: `w-full rounded-xl border px-3 py-2.5 text-[14px] bg-secondary/40 text-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 ${quizSubmitted && evaluated ? isCorrect ? 'border-emerald-500 bg-emerald-500/10' : 'border-destructive bg-destructive/10' : 'border-border'}`
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1647,
                                                                            columnNumber: 33
                                                                        }, this),
                                                                        quizSubmitted && evaluated?.correctAnswer && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                            className: "mt-1.5 text-[12px] text-muted-foreground",
                                                                            children: [
                                                                                "Toʻgʻri javob:",
                                                                                ' ',
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                    className: "font-semibold text-emerald-600 dark:text-emerald-400",
                                                                                    children: evaluated.correctAnswer
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                    lineNumber: 1664,
                                                                                    columnNumber: 37
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1662,
                                                                            columnNumber: 35
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1646,
                                                                    columnNumber: 31
                                                                }, this),
                                                                quizSubmitted && (evaluated?.whyCorrect || evaluated?.explanationUz) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "ml-8 uzbek-translation-box p-3 text-[12px] leading-relaxed",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                            children: "Tushuntirish:"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1674,
                                                                            columnNumber: 33
                                                                        }, this),
                                                                        " ",
                                                                        evaluated.whyCorrect || evaluated.explanationUz
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1673,
                                                                    columnNumber: 31
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1586,
                                                            columnNumber: 27
                                                        }, this),
                                                        reviewsHere.map((rev)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ReviewCheckpointCard, {
                                                                review: rev
                                                            }, rev.id, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1680,
                                                                columnNumber: 29
                                                            }, this))
                                                    ]
                                                }, q.id, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1585,
                                                    columnNumber: 25
                                                }, this);
                                            })
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1572,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3",
                                            children: quizSubmitted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: retakeQuiz,
                                                        className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border text-[13px] font-semibold text-foreground hover:bg-secondary cursor-pointer transition-colors",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1696,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Qayta topshirish"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1697,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1691,
                                                        columnNumber: 23
                                                    }, this),
                                                    quizResult?.passed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                        href: nextLessonHref,
                                                        className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-[13px] shadow-md hover:bg-emerald-700 transition-colors",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: nextLessonLabel
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1704,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1705,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1700,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1690,
                                                columnNumber: 21
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                disabled: submittingQuiz || answeredQuizCount < lesson.content.renshuu.length,
                                                onClick: submitQuiz,
                                                className: "w-full py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-[14px] shadow-lg hover:bg-primary/90 disabled:opacity-50 transition-all cursor-pointer",
                                                children: submittingQuiz ? 'Natijalar tekshirilmoqda...' : 'Natijalarni tekshirish'
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 1710,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1688,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 1263,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 1262,
                                columnNumber: 13
                            }, this),
                            activeTab === 'kaiwa' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-6",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"], {
                                                        className: "h-6 w-6"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1730,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1729,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider",
                                                                    children: "AI Speaking Sensei"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1734,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[11px] text-muted-foreground",
                                                                    children: "2–5 daqiqalik muloqot"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1737,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1733,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                            className: "headline text-[20px] font-bold text-foreground mt-0.5",
                                                            children: lesson.kaiwaScenario?.topic || 'Dars mavzusiga mos interaktiv suhbat'
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1739,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1732,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1728,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-3 bg-secondary/40 p-4 rounded-2xl border border-border/50",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-[12px] font-bold uppercase text-muted-foreground tracking-wider",
                                                    children: "Suhbat maqsadi:"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1746,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-[14px] text-foreground leading-relaxed",
                                                    children: lesson.kaiwaScenario?.goal || 'Oʻzingizning ismingiz, kasbingiz va qayerdan ekanligingizni aytib suhbatdosh bilan tanishing.'
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1747,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1745,
                                            columnNumber: 17
                                        }, this),
                                        lesson.kaiwaScenario?.sampleDialog && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-[12px] font-bold uppercase text-muted-foreground tracking-wider",
                                                    children: "Namunaviy dialog:"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1754,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-3",
                                                    children: lesson.kaiwaScenario.sampleDialog.map((line, lIdx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "p-3.5 rounded-2xl bg-secondary/30 border border-border/60 space-y-1",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center justify-between",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-[12px] font-bold text-primary",
                                                                            children: [
                                                                                line.speaker,
                                                                                ":"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1761,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            onClick: ()=>playJapaneseAudio(line.text),
                                                                            className: "grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white cursor-pointer",
                                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                                className: "h-3.5 w-3.5"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1767,
                                                                                columnNumber: 31
                                                                            }, this)
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1762,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1760,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-[15px] font-bold text-foreground font-japanese",
                                                                    children: line.text
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1770,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-[12px] text-muted-foreground",
                                                                    children: line.uz
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1771,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, lIdx, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1759,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1757,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1753,
                                            columnNumber: 19
                                        }, this),
                                        !kaiwaStarted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "rounded-2xl bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-card p-6 sm:p-8 border border-purple-500/20 text-center space-y-4",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg mx-auto",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                        className: "h-8 w-8 animate-pulse"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1782,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1781,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                            className: "font-bold text-foreground text-lg sm:text-xl",
                                                            children: "AI Sensei bilan dars boʻyicha 5-qadamli muloqot"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1785,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed",
                                                            children: [
                                                                "Darsda oʻrgangan grammatika va soʻzlaringizni tekshiring. Har bir javobingiz tahlil qilinadi, xatolar tuzatiladi va yakunida sizga ",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                    children: "+20 tanga"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1789,
                                                                    columnNumber: 156
                                                                }, this),
                                                                " mukofot beriladi!"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1788,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1784,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "pt-2",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: startKaiwa,
                                                        className: "px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer inline-flex items-center gap-2",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1799,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Suhbatni boshlash (1/5 qadam)"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1800,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                                className: "h-4 w-4"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1801,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                        lineNumber: 1794,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1793,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1780,
                                            columnNumber: 19
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-6",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "rounded-2xl border border-border bg-secondary/30 p-4 space-y-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center justify-between text-xs font-semibold",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-purple-600 dark:text-purple-400 flex items-center gap-1.5",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"], {
                                                                            className: "h-4 w-4"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1811,
                                                                            columnNumber: 27
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            children: "AI Sensei Muloqoti"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1812,
                                                                            columnNumber: 27
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1810,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-muted-foreground",
                                                                    children: kaiwaSummary ? 'Yakunlandi 🎉' : `Qadam ${kaiwaStep} / 5`
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1814,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1809,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "h-2 w-full rounded-full bg-secondary overflow-hidden",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "h-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-500",
                                                                style: {
                                                                    width: kaiwaSummary ? '100%' : `${kaiwaStep / 5 * 100}%`
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1819,
                                                                columnNumber: 25
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1818,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1808,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-4 max-h-[500px] overflow-y-auto pr-1",
                                                    children: [
                                                        kaiwaMessages.map((msg, mIdx)=>{
                                                            const isAi = msg.sender === 'ai';
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: `flex gap-3 ${isAi ? 'justify-start' : 'justify-end'}`,
                                                                children: [
                                                                    isAi && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-purple-600 text-white text-xs font-bold shadow-xs mt-1",
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$bot$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Bot$3e$__["Bot"], {
                                                                            className: "h-5 w-5"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1840,
                                                                            columnNumber: 33
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1839,
                                                                        columnNumber: 31
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: `max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-2 text-sm ${isAi ? 'bg-secondary/40 border border-border text-foreground' : 'bg-primary text-primary-foreground font-japanese text-[15px]'}`,
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "flex items-center justify-between gap-3",
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                        className: `text-[11px] font-bold uppercase tracking-wider ${isAi ? 'text-purple-600 dark:text-purple-400' : 'text-primary-foreground/80'}`,
                                                                                        children: isAi ? 'Sensei' : 'Siz'
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1852,
                                                                                        columnNumber: 33
                                                                                    }, this),
                                                                                    isAi && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                        type: "button",
                                                                                        onClick: ()=>playJapaneseAudio(msg.japanese),
                                                                                        className: "text-muted-foreground hover:text-foreground cursor-pointer",
                                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$volume$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Volume2$3e$__["Volume2"], {
                                                                                            className: "h-4 w-4"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                            lineNumber: 1861,
                                                                                            columnNumber: 37
                                                                                        }, this)
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1856,
                                                                                        columnNumber: 35
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1851,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: `font-semibold ${isAi ? 'font-japanese text-[16px]' : ''}`,
                                                                                children: msg.japanese
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1866,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            isAi && msg.romaji && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: "text-xs font-mono text-muted-foreground",
                                                                                children: msg.romaji
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1871,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            isAi && msg.uzbek && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                                className: "text-xs text-muted-foreground/90 pt-1 border-t border-border/40",
                                                                                children: msg.uzbek
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1877,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            msg.correction && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 leading-relaxed",
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                                        children: "⚠️ Maslahat:"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                        lineNumber: 1885,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    " ",
                                                                                    msg.correction
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1884,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            msg.encouragement && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                className: "text-[11px] font-bold text-emerald-600 dark:text-emerald-400",
                                                                                children: [
                                                                                    "✨ ",
                                                                                    msg.encouragement
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 1891,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1844,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                ]
                                                            }, mIdx, true, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1834,
                                                                columnNumber: 27
                                                            }, this);
                                                        }),
                                                        kaiwaLoading && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex gap-3 items-center text-xs text-purple-600 dark:text-purple-400 py-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "grid h-8 w-8 place-items-center rounded-xl bg-purple-600/10",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                                        className: "h-4 w-4 animate-spin"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 1903,
                                                                        columnNumber: 29
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1902,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "Sensei javob bermoqda..."
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1905,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1901,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1829,
                                                    columnNumber: 21
                                                }, this),
                                                kaiwaSummary ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-card to-card p-6 sm:p-8 text-center space-y-4 animate-in zoom-in-95 duration-300",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                                    className: "h-4 w-4"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1914,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "Dars muloqoti muvaffaqiyatli yakunlandi!"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1915,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1913,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg mx-auto text-center",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "p-3 rounded-2xl bg-secondary/40 border border-border",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-xl font-bold text-foreground",
                                                                            children: [
                                                                                kaiwaSummary.accuracyPercent,
                                                                                "%"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1920,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-[11px] text-muted-foreground",
                                                                            children: "Aniq javoblar"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1923,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1919,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "p-3 rounded-2xl bg-secondary/40 border border-border",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-xl font-bold text-foreground",
                                                                            children: [
                                                                                kaiwaSummary.wordsUsedCount,
                                                                                " ta"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1926,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-[11px] text-muted-foreground",
                                                                            children: "Yangi soʻzlar"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1929,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1925,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 col-span-2 sm:col-span-1",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-xl font-bold text-amber-600 dark:text-amber-400",
                                                                            children: [
                                                                                "+",
                                                                                kaiwaRewardAwarded || kaiwaSummary.rewardCoins || 20,
                                                                                " 🪙"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1932,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "text-[11px] text-muted-foreground",
                                                                            children: "Tanga berildi!"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1935,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1931,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1918,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-sm text-foreground/90 max-w-md mx-auto leading-relaxed",
                                                            children: kaiwaSummary.feedback
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1939,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "pt-2",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                onClick: startKaiwa,
                                                                className: "px-6 py-2.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-all cursor-pointer",
                                                                children: "Qaytadan mashq qilish"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                lineNumber: 1944,
                                                                columnNumber: 27
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1943,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1912,
                                                    columnNumber: 23
                                                }, this) : /* User Input Box */ /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-3 pt-2",
                                                    children: [
                                                        lesson?.content?.kotoba && lesson.content.kotoba.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "space-y-1.5",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[11px] text-muted-foreground font-medium",
                                                                    children: "Yordamchi soʻzlar (bosib kiriting):"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1959,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex flex-wrap gap-1.5",
                                                                    children: lesson.content.kotoba.slice(0, 6).map((k)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            onClick: ()=>setKaiwaInput((prev)=>prev ? `${prev} ${k.word}` : k.word),
                                                                            className: "text-xs px-2.5 py-1 rounded-lg border border-border bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer",
                                                                            children: [
                                                                                k.word,
                                                                                " (",
                                                                                k.meaningUz,
                                                                                ")"
                                                                            ]
                                                                        }, k.id, true, {
                                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                            lineNumber: 1964,
                                                                            columnNumber: 33
                                                                        }, this))
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1962,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1958,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    type: "text",
                                                                    value: kaiwaInput,
                                                                    onChange: (e)=>setKaiwaInput(e.target.value),
                                                                    onKeyDown: (e)=>{
                                                                        if (e.key === 'Enter') {
                                                                            e.preventDefault();
                                                                            sendKaiwa();
                                                                        }
                                                                    },
                                                                    placeholder: "Yaponcha javobingizni yozing (masalan: はい、学生です)...",
                                                                    disabled: kaiwaLoading,
                                                                    className: "flex-1 rounded-2xl border border-border bg-secondary/30 px-4 py-3 text-sm sm:text-base text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-purple-500 focus:bg-card focus:ring-2 focus:ring-purple-500/10"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1980,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    type: "button",
                                                                    onClick: ()=>sendKaiwa(),
                                                                    disabled: kaiwaLoading || !kaiwaInput.trim(),
                                                                    className: "px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold text-sm shadow-md transition-all cursor-pointer inline-flex items-center gap-1.5",
                                                                    children: kaiwaLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 2001,
                                                                        columnNumber: 31
                                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                children: "Yuborish"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 2004,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                                                className: "h-4 w-4"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                                lineNumber: 2005,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                        lineNumber: 2003,
                                                                        columnNumber: 31
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                                    lineNumber: 1994,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 1979,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 1955,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 1806,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 1727,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 1726,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-[13px] text-muted-foreground font-medium",
                                        children: [
                                            "Hozirgi boʻlim: ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-foreground font-bold",
                                                children: sidebarTabs.find((t)=>t.key === activeTab)?.label
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 2021,
                                                columnNumber: 31
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2020,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-3 w-full sm:w-auto",
                                        children: nextTabKey ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>{
                                                markSectionCompleted(activeTab, nextTabKey);
                                            },
                                            className: "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#0071e3] text-white font-bold text-[14px] shadow-lg hover:bg-[#0077ed] transition-all cursor-pointer",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: [
                                                        "Keyingisi (",
                                                        sidebarTabs.find((t)=>t.key === nextTabKey)?.label,
                                                        ")"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2033,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2034,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 2026,
                                            columnNumber: 17
                                        }, this) : isCompleted ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            href: nextLessonHref,
                                            className: "w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-[14px] shadow-lg hover:bg-emerald-700 transition-all cursor-pointer",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2041,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: nextLessonLabel
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2042,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2043,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 2037,
                                            columnNumber: 17
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-secondary text-muted-foreground text-[13px] font-semibold border border-border/60",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                    className: "h-4 w-4"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2047,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "Keyingi dars uchun testdan 70%+ ball oling"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2048,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 2046,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2024,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2019,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 722,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: `shrink-0 transition-all duration-300 ${theaterMode ? 'w-full lg:w-[80px]' : 'w-full lg:w-72'}`,
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "rounded-3xl border border-border bg-card p-4 space-y-3 sticky top-6 shadow-sm",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: `flex items-center ${theaterMode ? 'lg:justify-center justify-between' : 'justify-between'} border-b border-border/60 pb-3`,
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {
                                                className: "h-4 w-4 text-primary"
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 2064,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                className: `text-[14px] font-bold text-foreground ${theaterMode ? 'lg:hidden' : ''}`,
                                                children: "Dars boʻlimlari"
                                            }, void 0, false, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 2065,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2063,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 2062,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: sidebarTabs.map((t)=>{
                                        const Icon = t.icon;
                                        const isActive = activeTab === t.key;
                                        const isTabDone = completedSections.includes(t.key);
                                        const unlocked = isStepUnlocked(t.key);
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            disabled: !unlocked,
                                            title: theaterMode ? t.label : undefined,
                                            onClick: ()=>{
                                                if (!unlocked) return;
                                                switchSectionTab(t.key);
                                                window.scrollTo({
                                                    top: 0,
                                                    behavior: 'smooth'
                                                });
                                            },
                                            className: `relative flex items-center transition-all duration-200 ${!unlocked ? 'bg-secondary/30 text-muted-foreground/50 cursor-not-allowed' : isActive ? 'bg-primary text-white shadow-md cursor-pointer' : isTabDone ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 cursor-pointer' : 'bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer'} ${theaterMode ? 'w-full justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold lg:justify-center lg:w-12 lg:h-12 lg:mx-auto lg:rounded-2xl lg:px-0 lg:py-0' : 'w-full justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold'}`,
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-2.5",
                                                    children: [
                                                        unlocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                                            className: `h-4 w-4 shrink-0 ${theaterMode ? 'lg:scale-110' : ''}`
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 2105,
                                                            columnNumber: 25
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                            className: `h-4 w-4 shrink-0 ${theaterMode ? 'lg:scale-110' : ''}`
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 2107,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: theaterMode ? 'lg:hidden' : '',
                                                            children: t.label
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 2109,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2103,
                                                    columnNumber: 21
                                                }, this),
                                                isTabDone && !isActive && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                            className: `h-3.5 w-3.5 stroke-[3] text-emerald-600 dark:text-emerald-400 shrink-0 ${theaterMode ? 'lg:hidden' : ''}`
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 2113,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: `absolute top-1 right-1 h-2.5 w-2.5 border-2 border-card rounded-full bg-emerald-500 hidden ${theaterMode ? 'lg:block' : ''}`
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                            lineNumber: 2115,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                    lineNumber: 2112,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, t.key, true, {
                                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                            lineNumber: 2079,
                                            columnNumber: 19
                                        }, this);
                                    })
                                }, void 0, false, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 2071,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2061,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2060,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 720,
                columnNumber: 7
            }, this),
            resultModalOpen && quizResult?.passed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(QuizResultModal, {
                result: quizResult,
                nextHref: nextLessonHref,
                nextLabel: nextLessonLabel,
                onRetry: retakeQuiz,
                onClose: ()=>{
                    setResultModalOpen(false);
                    window.setTimeout(()=>{
                        quizResultRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }, 60);
                }
            }, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2127,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 665,
        columnNumber: 5
    }, this);
}
_s(LessonPlayerPage, "Dscu6kPbM8QK7WhzV5+eMZsf4yU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLang"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useParams"]
    ];
});
_c = LessonPlayerPage;
function ReviewCheckpointCard({ review }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-5 space-y-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center justify-between gap-2",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2149,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: [
                                "Takrorlash boʻlimi (",
                                review.afterQuestionOrder,
                                "-savoldan keyin)"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2150,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 2148,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2147,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                className: "text-[16px] font-bold text-foreground",
                children: review.title
            }, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2154,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-[14px] text-foreground/90 whitespace-pre-line leading-relaxed",
                children: review.content
            }, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2155,
                columnNumber: 7
            }, this),
            (review.japaneseNote || review.uzbekNote) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid gap-2.5 sm:grid-cols-2 pt-1",
                children: [
                    review.japaneseNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "rounded-xl border border-border bg-card px-3.5 py-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-[11px] font-bold uppercase tracking-wider text-muted-foreground",
                                children: "Yaponcha eslatma"
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2163,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-1 text-[14px] font-semibold text-foreground font-japanese whitespace-pre-line",
                                children: review.japaneseNote
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2166,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2162,
                        columnNumber: 13
                    }, this),
                    review.uzbekNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "uzbek-translation-box px-3.5 py-2.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "uzbek-translation-label text-[11px] font-bold uppercase tracking-wider",
                                children: "Oʻzbekcha izoh"
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2173,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-1 text-[13px] font-medium text-foreground whitespace-pre-line",
                                children: review.uzbekNote
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2176,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2172,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2160,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 2146,
        columnNumber: 5
    }, this);
}
_c1 = ReviewCheckpointCard;
// ============================================================
// RENSHUU NATIJASI: bayram effekti, ball halqasi va natija kartasi
// ============================================================
const CONFETTI_COLORS = [
    '#FF5A1F',
    '#F5B942',
    '#22C55E',
    '#38BDF8',
    '#E879F9',
    '#F43F5E'
];
// Deterministik qiymat: SSR va klient renderi bir xil boʻlishi uchun
const seededRandom = (seed)=>{
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};
function ConfettiBurst() {
    _s1();
    const pieces = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"]({
        "ConfettiBurst.useMemo[pieces]": ()=>Array.from({
                length: 60
            }, {
                "ConfettiBurst.useMemo[pieces]": (_, i)=>({
                        left: `${(i * 37 + 11) % 100}%`,
                        delay: `${i % 10 * 0.11}s`,
                        duration: `${2.1 + i % 5 * 0.3}s`,
                        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                        drift: `${(i % 7 - 3) * 16}px`,
                        spin: `${180 + i * 73 % 540}deg`,
                        width: i % 3 === 0 ? 6 : 8,
                        height: i % 4 === 0 ? 12 : 8,
                        round: i % 5 === 0
                    })
            }["ConfettiBurst.useMemo[pieces]"])
    }["ConfettiBurst.useMemo[pieces]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "aria-hidden": true,
        className: "pointer-events-none absolute inset-0 overflow-hidden",
        children: pieces.map((p, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "confetti-piece",
                style: {
                    left: p.left,
                    width: p.width,
                    height: p.height,
                    backgroundColor: p.color,
                    borderRadius: p.round ? '9999px' : '2px',
                    animationDelay: p.delay,
                    animationDuration: p.duration,
                    '--drift': p.drift,
                    '--spin': p.spin
                }
            }, i, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2219,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 2217,
        columnNumber: 5
    }, this);
}
_s1(ConfettiBurst, "QJY4QKuHrMYZ6UmcGQtyg3YzW74=");
_c2 = ConfettiBurst;
function ScoreRing({ score, tone }) {
    _s2();
    const [progress, setProgress] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](0);
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "ScoreRing.useEffect": ()=>{
            const frame = requestAnimationFrame({
                "ScoreRing.useEffect.frame": ()=>setProgress(score)
            }["ScoreRing.useEffect.frame"]);
            return ({
                "ScoreRing.useEffect": ()=>cancelAnimationFrame(frame)
            })["ScoreRing.useEffect"];
        }
    }["ScoreRing.useEffect"], [
        score
    ]);
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - circumference * progress / 100;
    const stroke = tone === 'perfect' ? 'stroke-amber-300' : tone === 'passed' ? 'stroke-emerald-300' : 'stroke-rose-300';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "relative grid h-36 w-36 shrink-0 place-items-center",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                viewBox: "0 0 120 120",
                className: "h-36 w-36 -rotate-90",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                        cx: "60",
                        cy: "60",
                        r: radius,
                        fill: "none",
                        strokeWidth: "9",
                        className: "stroke-white/20"
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2268,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                        cx: "60",
                        cy: "60",
                        r: radius,
                        fill: "none",
                        strokeWidth: "9",
                        strokeLinecap: "round",
                        className: stroke,
                        strokeDasharray: circumference,
                        strokeDashoffset: offset,
                        style: {
                            transition: 'stroke-dashoffset 1.1s cubic-bezier(0.16, 1, 0.3, 1)'
                        }
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2269,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2267,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute inset-0 grid place-items-center text-center",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "text-[34px] font-black leading-none text-white",
                            children: [
                                score,
                                "%"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2284,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "mt-1 text-[10px] font-bold uppercase tracking-widest text-white/70",
                            children: "Natija"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2285,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                    lineNumber: 2283,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2282,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 2266,
        columnNumber: 5
    }, this);
}
_s2(ScoreRing, "ZVQpwjU6Dz5R8VBOzPsnxGRmMVo=");
_c3 = ScoreRing;
function QuizResultCard({ result, passedHref, passedLabel, onRetry }) {
    const { passed, perfect, earnedCoins } = result;
    const score = result.score ?? 0;
    const total = result.total ?? 0;
    const correct = result.correct ?? 0;
    const wrong = Math.max(0, total - correct);
    const hasQuestions = total > 0;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `relative overflow-hidden rounded-3xl border p-6 sm:p-8 text-white shadow-xl animate-in fade-in zoom-in-95 duration-500 ${perfect ? 'border-amber-300/40 bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500' : passed ? 'border-emerald-300/40 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600' : 'border-rose-300/40 bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600'}`,
        children: [
            perfect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ConfettiBurst, {}, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2327,
                columnNumber: 19
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative flex flex-col sm:flex-row items-center gap-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ScoreRing, {
                        score: score,
                        tone: perfect ? 'perfect' : passed ? 'passed' : 'failed'
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2330,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex-1 space-y-2 text-center sm:text-left",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur",
                                children: [
                                    perfect ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trophy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trophy$3e$__["Trophy"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2335,
                                        columnNumber: 15
                                    }, this) : passed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2337,
                                        columnNumber: 15
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$target$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Target$3e$__["Target"], {
                                        className: "h-3.5 w-3.5"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2339,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: perfect ? 'Mukammal natija' : passed ? 'Test topshirildi' : 'Qayta urinib koʻring'
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2341,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2333,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                className: "text-2xl sm:text-3xl font-black leading-tight",
                                children: perfect ? 'Tabriklaymiz! 🎉' : passed ? 'Dars muvaffaqiyatli yakunlandi!' : 'Hali yetarli emas'
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2344,
                                columnNumber: 11
                            }, this),
                            perfect && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "font-japanese text-[15px] text-white/90",
                                children: "おめでとうございます！"
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2349,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-white/85 leading-relaxed",
                                children: perfect ? `Barcha ${total} ta savolga toʻgʻri javob berdingiz. Zoʻr natija, davom eting!` : !hasQuestions ? 'Dars muvaffaqiyatli yakunlandi. Keyingi darsga oʻtishingiz mumkin.' : passed ? `${total} ta savoldan ${correct} tasiga toʻgʻri javob berdingiz. Keyingi darsga oʻtishingiz mumkin.` : `${total} ta savoldan ${correct} tasiga toʻgʻri javob berdingiz. Darsni yakunlash uchun kamida 70% ball kerak.`
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2352,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px] font-bold",
                                children: [
                                    hasQuestions && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "rounded-lg bg-white/15 px-2.5 py-1",
                                                children: [
                                                    "✓ ",
                                                    correct,
                                                    " toʻgʻri"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 2365,
                                                columnNumber: 17
                                            }, this),
                                            wrong > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "rounded-lg bg-white/15 px-2.5 py-1",
                                                children: [
                                                    "✕ ",
                                                    wrong,
                                                    " xato"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 2366,
                                                columnNumber: 31
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "rounded-lg bg-white/15 px-2.5 py-1",
                                                children: [
                                                    total,
                                                    " savol"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                                lineNumber: 2367,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2364,
                                        columnNumber: 15
                                    }, this),
                                    typeof earnedCoins === 'number' && earnedCoins > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "rounded-lg bg-amber-300/25 px-2.5 py-1 text-amber-100",
                                        children: [
                                            "+",
                                            earnedCoins,
                                            " 🪙 tanga"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2371,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2362,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2332,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2329,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-5 mt-5 border-t border-white/20",
                children: [
                    !passed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onRetry,
                        className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-[13px] font-bold text-slate-900 shadow-md hover:bg-white/90 active:scale-95 transition-all cursor-pointer",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                className: "h-4 w-4"
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2386,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Qayta topshirish"
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2387,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2381,
                        columnNumber: 11
                    }, this),
                    passed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: passedHref,
                        className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-[13px] font-bold text-slate-900 shadow-md hover:bg-white/90 active:scale-95 transition-all cursor-pointer",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: passedLabel
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2395,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                className: "h-4 w-4"
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2396,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2391,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2379,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 2318,
        columnNumber: 5
    }, this);
}
_c4 = QuizResultCard;
// Ekran boʻylab tepadan pastga quyiladigan uzluksiz konfetti yomgʻiri
function ConfettiRain() {
    _s3();
    const pieces = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"]({
        "ConfettiRain.useMemo[pieces]": ()=>Array.from({
                length: 140
            }, {
                "ConfettiRain.useMemo[pieces]": (_, i)=>{
                    const r1 = seededRandom(i + 1);
                    const r2 = seededRandom(i + 101);
                    const r3 = seededRandom(i + 201);
                    const r4 = seededRandom(i + 301);
                    const r5 = seededRandom(i + 401);
                    return {
                        left: `${r1 * 100}%`,
                        delay: `${r2 * 3.5}s`,
                        duration: `${2.8 + r3 * 3.4}s`,
                        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                        drift: `${(r4 - 0.5) * 260}px`,
                        spin: `${360 + r5 * 900}deg`,
                        width: 5 + Math.round(r2 * 6),
                        height: 8 + Math.round(r3 * 10),
                        round: i % 6 === 0
                    };
                }
            }["ConfettiRain.useMemo[pieces]"])
    }["ConfettiRain.useMemo[pieces]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "aria-hidden": true,
        className: "pointer-events-none absolute inset-0 overflow-hidden",
        children: pieces.map((p, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "confetti-piece confetti-continuous",
                style: {
                    left: p.left,
                    width: p.width,
                    height: p.height,
                    backgroundColor: p.color,
                    borderRadius: p.round ? '9999px' : '2px',
                    animationDelay: p.delay,
                    animationDuration: p.duration,
                    '--drift': p.drift,
                    '--spin': p.spin,
                    '--fall': '105vh'
                }
            }, i, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2432,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 2430,
        columnNumber: 5
    }, this);
}
_s3(ConfettiRain, "QJY4QKuHrMYZ6UmcGQtyg3YzW74=");
_c5 = ConfettiRain;
// Test yakunlanganda chiqadigan natija modali (oʻtilgan yoki oʻtilmagan)
function QuizResultModal({ result, nextHref, nextLabel, onRetry, onClose }) {
    _s4();
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "QuizResultModal.useEffect": ()=>{
            const previousOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            const onKeyDown = {
                "QuizResultModal.useEffect.onKeyDown": (e)=>{
                    if (e.key === 'Escape') onClose();
                }
            }["QuizResultModal.useEffect.onKeyDown"];
            window.addEventListener('keydown', onKeyDown);
            return ({
                "QuizResultModal.useEffect": ()=>{
                    document.body.style.overflow = previousOverflow;
                    window.removeEventListener('keydown', onKeyDown);
                }
            })["QuizResultModal.useEffect"];
        }
    }["QuizResultModal.useEffect"], [
        onClose
    ]);
    const { passed, perfect, earnedCoins } = result;
    const score = result.score;
    const correct = result.correct;
    const total = result.total;
    const hasQuestions = total !== null && total > 0 && correct !== null;
    const hasMistakes = hasQuestions && correct < total;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed inset-0 z-[80] flex items-center justify-center p-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300",
                onClick: onClose
            }, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2498,
                columnNumber: 7
            }, this),
            passed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ConfettiRain, {}, void 0, false, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2502,
                columnNumber: 18
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative z-10 w-full max-w-md overflow-hidden rounded-[28px] border border-border bg-card p-6 sm:p-8 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-300",
                children: [
                    passed && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ConfettiBurst, {}, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2505,
                        columnNumber: 20
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: onClose,
                        "aria-label": "Yopish",
                        className: "absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                            className: "h-4 w-4"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2512,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2506,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: `mx-auto grid h-20 w-20 place-items-center rounded-3xl text-white shadow-lg ${perfect ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/30' : passed ? 'bg-gradient-to-br from-emerald-400 to-teal-600 shadow-emerald-500/30' : 'bg-gradient-to-br from-rose-400 to-purple-600 shadow-rose-500/30'}`,
                        children: perfect ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trophy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trophy$3e$__["Trophy"], {
                            className: "h-10 w-10"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2525,
                            columnNumber: 13
                        }, this) : passed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                            className: "h-10 w-10"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2527,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$target$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Target$3e$__["Target"], {
                            className: "h-10 w-10"
                        }, void 0, false, {
                            fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                            lineNumber: 2529,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2515,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "mt-4 text-2xl font-black text-foreground",
                        children: perfect ? 'Mukammal natija! 🎉' : passed ? 'Dars yakunlandi! 🎉' : 'Test yakunlandi'
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2533,
                        columnNumber: 9
                    }, this),
                    passed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-1 font-japanese text-[15px] text-primary",
                        children: "おめでとうございます！"
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2537,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-1 text-[13px] font-semibold text-destructive",
                        children: "Ball yetarli emas — yana bir urinib koʻring!"
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2539,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-3 text-sm text-muted-foreground leading-relaxed",
                        children: perfect ? `Barcha ${total ?? 0} ta savolga toʻgʻri javob berdingiz. Siz haqiqiy senseisiz!` : passed ? hasQuestions ? `${total} ta savoldan ${correct} tasiga toʻgʻri javob berdingiz. Keyingi dars sizni kutmoqda!` : 'Dars muvaffaqiyatli yakunlandi. Keyingi dars sizni kutmoqda!' : `${total ?? 0} ta savoldan ${correct ?? 0} tasiga toʻgʻri javob berdingiz. Darsni yakunlash uchun kamida 70% ball kerak.`
                    }, void 0, false, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2544,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-4 flex items-center justify-center gap-2",
                        children: [
                            score !== null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: `rounded-2xl border px-4 py-2 ${passed ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`,
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: `text-xl font-black ${passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`,
                                    children: [
                                        score,
                                        "%"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                    lineNumber: 2563,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2556,
                                columnNumber: 13
                            }, this),
                            typeof earnedCoins === 'number' && earnedCoins > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "rounded-2xl bg-amber-500/10 border border-amber-500/20 px-4 py-2 text-lg font-black text-amber-600 dark:text-amber-400",
                                children: [
                                    "+",
                                    earnedCoins,
                                    " 🪙"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2573,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2554,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mt-6 space-y-2",
                        children: [
                            passed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: nextHref,
                                className: "flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg hover:bg-primary/90 active:scale-[0.98] transition-all",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: nextLabel
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2585,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowRight$3e$__["ArrowRight"], {
                                        className: "h-4 w-4"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2586,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2581,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onRetry,
                                className: "flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg hover:bg-primary/90 active:scale-[0.98] transition-all cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$rotate$2d$ccw$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RotateCcw$3e$__["RotateCcw"], {
                                        className: "h-4 w-4"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2594,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Qayta topshirish"
                                    }, void 0, false, {
                                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                        lineNumber: 2595,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2589,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onClose,
                                className: "w-full rounded-2xl px-5 py-2.5 text-[13px] font-semibold text-muted-foreground hover:bg-secondary transition-colors cursor-pointer",
                                children: hasMistakes ? 'Xatolar ustida ishlash' : 'Shu darsda qolish'
                            }, void 0, false, {
                                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                                lineNumber: 2598,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                        lineNumber: 2579,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
                lineNumber: 2504,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/[locale]/dashboard/courses/[courseId]/lessons/[lessonId]/page.tsx",
        lineNumber: 2497,
        columnNumber: 5
    }, this);
}
_s4(QuizResultModal, "OD7bBpZva5O2jO+Puf00hKivP7c=");
_c6 = QuizResultModal;
var _c, _c1, _c2, _c3, _c4, _c5, _c6;
__turbopack_context__.k.register(_c, "LessonPlayerPage");
__turbopack_context__.k.register(_c1, "ReviewCheckpointCard");
__turbopack_context__.k.register(_c2, "ConfettiBurst");
__turbopack_context__.k.register(_c3, "ScoreRing");
__turbopack_context__.k.register(_c4, "QuizResultCard");
__turbopack_context__.k.register(_c5, "ConfettiRain");
__turbopack_context__.k.register(_c6, "QuizResultModal");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/shared/lesson-video-player.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LessonVideoPlayer",
    ()=>LessonVideoPlayer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$video$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Video$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/video.mjs [app-client] (ecmascript) <export default as Video>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/video-utils.ts [app-client] (ecmascript)");
'use client';
;
;
;
function LessonVideoPlayer({ videoUrl, title, autoplay = false, className = '' }) {
    const ytEmbed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getYouTubeEmbedUrl"])(videoUrl, {
        autoplay
    });
    const resolvedSrc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getResolvedVideoUrl"])(videoUrl);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `relative aspect-video w-full bg-black overflow-hidden ${className}`,
        children: ytEmbed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("iframe", {
            src: ytEmbed,
            title: title,
            allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
            allowFullScreen: true,
            className: "h-full w-full border-0"
        }, void 0, false, {
            fileName: "[project]/components/shared/lesson-video-player.tsx",
            lineNumber: 24,
            columnNumber: 9
        }, this) : resolvedSrc ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("video", {
            controls: true,
            playsInline: true,
            autoPlay: autoplay,
            preload: "metadata",
            src: resolvedSrc,
            className: "h-full w-full object-contain",
            children: "Brauzeringiz ushbu videoni qoʻllab-quvvatlamaydi."
        }, void 0, false, {
            fileName: "[project]/components/shared/lesson-video-player.tsx",
            lineNumber: 32,
            columnNumber: 9
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "grid h-full w-full place-items-center text-white/70 text-xs p-4 text-center",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "space-y-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$video$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Video$3e$__["Video"], {
                        className: "h-7 w-7 mx-auto opacity-70"
                    }, void 0, false, {
                        fileName: "[project]/components/shared/lesson-video-player.tsx",
                        lineNumber: 45,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Ushbu dars uchun video mavjud emas."
                    }, void 0, false, {
                        fileName: "[project]/components/shared/lesson-video-player.tsx",
                        lineNumber: 46,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/shared/lesson-video-player.tsx",
                lineNumber: 44,
                columnNumber: 11
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/shared/lesson-video-player.tsx",
            lineNumber: 43,
            columnNumber: 9
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/shared/lesson-video-player.tsx",
        lineNumber: 22,
        columnNumber: 5
    }, this);
}
_c = LessonVideoPlayer;
var _c;
__turbopack_context__.k.register(_c, "LessonVideoPlayer");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/dashboard-cache.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fetchBeginnerVideoLessonsDeduped",
    ()=>fetchBeginnerVideoLessonsDeduped,
    "fetchCoursesDeduped",
    ()=>fetchCoursesDeduped,
    "fetchDashboardLevelDeduped",
    ()=>fetchDashboardLevelDeduped,
    "fetchStatsDeduped",
    ()=>fetchStatsDeduped,
    "getCachedDashboardLevel",
    ()=>getCachedDashboardLevel,
    "getCachedStats",
    ()=>getCachedStats,
    "invalidateDashboardCache",
    ()=>invalidateDashboardCache,
    "updateCachedStagePassed",
    ()=>updateCachedStagePassed
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$lesson$2d$path$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/lesson-path-data.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/video-utils.ts [app-client] (ecmascript)");
;
;
;
const CACHE_TTL_MS = 60_000;
let cachedStats = null;
let cachedCourses = null;
const levelCache = new Map();
const beginnerVideosCache = new Map();
const inflightBeginnerVideos = new Map();
let inflightStats = null;
let inflightCourses = null;
const inflightLevelMap = new Map();
function getCachedStats() {
    if (!cachedStats) return null;
    if (Date.now() - cachedStats.fetchedAt > CACHE_TTL_MS) return null;
    return cachedStats.data;
}
function getCachedDashboardLevel(level) {
    const entry = levelCache.get(level);
    if (!entry) return null;
    if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) return null;
    return entry;
}
function invalidateDashboardCache(level) {
    cachedStats = null;
    cachedCourses = null;
    beginnerVideosCache.clear();
    inflightBeginnerVideos.clear();
    if (level) {
        levelCache.delete(level);
        inflightLevelMap.delete(level);
    } else {
        levelCache.clear();
        inflightLevelMap.clear();
    }
}
function updateCachedStagePassed(level, stageNumber) {
    const existing = levelCache.get(level);
    if (!existing) return;
    const passedStages = Array.from(new Set([
        ...existing.passedStages,
        stageNumber
    ]));
    levelCache.set(level, {
        ...existing,
        passedStages,
        stages: existing.stages.map((s)=>s.stageNumber === stageNumber ? {
                ...s,
                stageTestPassed: true
            } : s)
    });
}
async function fetchStatsDeduped(force = false) {
    if (!force && cachedStats && Date.now() - cachedStats.fetchedAt <= CACHE_TTL_MS) {
        return cachedStats.data;
    }
    if (!inflightStats) {
        inflightStats = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getUserDashboardStats().then((res)=>{
            if (res) cachedStats = {
                data: res,
                fetchedAt: Date.now()
            };
            return res;
        }).catch(()=>null).finally(()=>{
            inflightStats = null;
        });
    }
    return inflightStats;
}
async function fetchCoursesDeduped(force = false) {
    if (!force && cachedCourses && Date.now() - cachedCourses.fetchedAt <= CACHE_TTL_MS) {
        return cachedCourses.data;
    }
    if (!inflightCourses) {
        inflightCourses = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getCourses().then((res)=>{
            cachedCourses = {
                data: res || [],
                fetchedAt: Date.now()
            };
            return res || [];
        }).finally(()=>{
            inflightCourses = null;
        });
    }
    return inflightCourses;
}
async function fetchDashboardLevelDeduped(level, lang, force = false) {
    const cacheKey = `${level}:${lang}`;
    if (!force) {
        const cached = getCachedDashboardLevel(level);
        if (cached) return cached;
    }
    const existingInflight = inflightLevelMap.get(cacheKey);
    if (existingInflight) {
        return existingInflight;
    }
    const promise = (async ()=>{
        const coursesRes = await fetchCoursesDeduped(force);
        const levelCourses = coursesRes.filter((c)=>c.level === level);
        const primaryCourse = levelCourses.find((c)=>c.isMain) || levelCourses[0] || null;
        const rawLessons = [];
        let courseSlug = null;
        let stageReviews = undefined;
        let serverPassedStages = [];
        if (primaryCourse) {
            const details = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getCourseDetails(primaryCourse.slug || primaryCourse.id).catch(()=>null);
            courseSlug = details?.slug || primaryCourse.slug || primaryCourse.id;
            stageReviews = details?.stageReviews;
            serverPassedStages = details?.passedStageNumbers || [];
            if (details?.modules) {
                for (const mod of details.modules){
                    for (const lesson of mod.lessons || []){
                        rawLessons.push({
                            id: lesson.id,
                            title: lesson.title,
                            japaneseTitle: lesson.japaneseTitle,
                            isCompleted: Boolean(lesson.isCompleted),
                            isCurrent: lesson.status === 'CURRENT',
                            isLocked: Boolean(lesson.isLocked),
                            completedSections: lesson.completedSections || [],
                            href: `/${lang}/dashboard/courses/${courseSlug}/lessons/${lesson.id}`,
                            courseSlug
                        });
                    }
                }
            }
        }
        let storedPassed = [];
        if ("TURBOPACK compile-time truthy", 1) {
            try {
                const raw = localStorage.getItem(`minna_passed_stages_${level}`);
                storedPassed = raw ? JSON.parse(raw) : [];
            } catch  {
                storedPassed = [];
            }
        }
        const passedStages = Array.from(new Set([
            ...storedPassed,
            ...serverPassedStages
        ]));
        const stages = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$lesson$2d$path$2d$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildStagesFromLessons"])(level, rawLessons, passedStages, stageReviews);
        const payload = {
            stages,
            courseSlug,
            passedStages,
            stageReviews,
            fetchedAt: Date.now()
        };
        levelCache.set(level, payload);
        return payload;
    })().finally(()=>{
        inflightLevelMap.delete(cacheKey);
    });
    inflightLevelMap.set(cacheKey, promise);
    return promise;
}
async function fetchBeginnerVideoLessonsDeduped(lang, force = false) {
    const cacheKey = lang || 'uz';
    if (!force) {
        const cached = beginnerVideosCache.get(cacheKey);
        if (cached && Date.now() - cached.fetchedAt <= CACHE_TTL_MS) {
            return cached.data;
        }
    }
    const existing = inflightBeginnerVideos.get(cacheKey);
    if (existing) {
        return existing;
    }
    const promise = (async ()=>{
        const courses = await fetchCoursesDeduped(force);
        const beginnerCourses = courses.filter((c)=>c.level === 'BEGINNER');
        if (beginnerCourses.length === 0) {
            beginnerVideosCache.set(cacheKey, {
                data: [],
                fetchedAt: Date.now()
            });
            return [];
        }
        const detailsList = await Promise.all(beginnerCourses.map((c)=>__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getCourseDetails(c.slug || c.id).catch(()=>null)));
        const items = [];
        for (const details of detailsList){
            if (!details?.modules) continue;
            const cSlug = details.slug || details.id;
            for (const mod of details.modules){
                const modScript = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["inferKanaScriptFromText"])(mod.title);
                for (const lesson of mod.lessons || []){
                    const lessonHasVideo = Boolean(lesson.videoUrl || lesson.hasVideo);
                    if (!lessonHasVideo) continue;
                    const lessonScript = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$video$2d$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["inferKanaScriptFromText"])(lesson.title);
                    const script = lessonScript !== 'BOTH' ? lessonScript : modScript;
                    items.push({
                        id: lesson.id,
                        courseId: details.id,
                        courseSlug: cSlug,
                        courseTitle: details.title,
                        moduleId: mod.id,
                        moduleTitle: mod.title,
                        order: lesson.order,
                        title: lesson.title,
                        japaneseTitle: lesson.japaneseTitle,
                        summary: lesson.summary ?? null,
                        videoUrl: lesson.videoUrl ?? null,
                        hasVideo: lessonHasVideo,
                        isLocked: Boolean(lesson.isLocked),
                        isFree: Boolean(lesson.isFree),
                        isCompleted: Boolean(lesson.isCompleted),
                        script,
                        href: `/${cacheKey}/dashboard/courses/${cSlug}/lessons/${lesson.id}`
                    });
                }
            }
        }
        beginnerVideosCache.set(cacheKey, {
            data: items,
            fetchedAt: Date.now()
        });
        return items;
    })().finally(()=>{
        inflightBeginnerVideos.delete(cacheKey);
    });
    inflightBeginnerVideos.set(cacheKey, promise);
    return promise;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/video-utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getResolvedVideoUrl",
    ()=>getResolvedVideoUrl,
    "getYouTubeEmbedUrl",
    ()=>getYouTubeEmbedUrl,
    "hasPlayableVideo",
    ()=>hasPlayableVideo,
    "inferKanaScriptFromText",
    ()=>inferKanaScriptFromText
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript)");
;
function getYouTubeEmbedUrl(url, options) {
    if (!url) return null;
    const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]{11}).*/;
    const match = url.match(regExp);
    if (!match || !match[1]) return null;
    const params = options?.autoplay ? '?autoplay=1&rel=0' : '?rel=0';
    return `https://www.youtube-nocookie.com/embed/${match[1]}${params}`;
}
function getResolvedVideoUrl(url) {
    if (!url) return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        return trimmed;
    }
    return `${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["API_ORIGIN"]}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}
function hasPlayableVideo(url) {
    return Boolean(getYouTubeEmbedUrl(url) || getResolvedVideoUrl(url));
}
function inferKanaScriptFromText(text) {
    const lower = (text || '').toLowerCase();
    const hasHiragana = lower.includes('hiragana') || lower.includes('ひらがな');
    const hasKatakana = lower.includes('katakana') || lower.includes('カタカナ');
    if (hasHiragana && !hasKatakana) return 'HIRAGANA';
    if (hasKatakana && !hasHiragana) return 'KATAKANA';
    return 'BOTH';
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_00aa4qm._.js.map
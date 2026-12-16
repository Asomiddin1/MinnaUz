(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "API_ORIGIN",
    ()=>API_ORIGIN,
    "API_URL",
    ()=>API_URL,
    "api",
    ()=>api,
    "getMediaUrl",
    ()=>getMediaUrl
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
function resolveApiUrl() {
    const rawApiUrl = ("TURBOPACK compile-time value", "http://localhost:3001/api") || 'http://localhost:3001/api';
    const cleanBaseUrl = rawApiUrl.replace(/\/+$/, '');
    const base = cleanBaseUrl.endsWith('/api') ? cleanBaseUrl : `${cleanBaseUrl}/api`;
    if ("TURBOPACK compile-time truthy", 1) {
        const currentHost = window.location.hostname;
        // If accessing via LAN IP (e.g. 192.168.x.x on mobile), replace localhost with device hostname
        if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
            try {
                const parsed = new URL(base);
                if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
                    parsed.hostname = currentHost;
                    return parsed.toString().replace(/\/+$/, '');
                }
            } catch  {}
        }
    }
    return base;
}
const API_URL = resolveApiUrl();
const API_ORIGIN = API_URL.replace(/\/api$/, '');
function getMediaUrl(url) {
    if (!url) return '';
    const trimmed = url.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
        return trimmed;
    }
    // Backend upload path (e.g. /uploads/... or uploads/...)
    if (trimmed.startsWith('/uploads/') || trimmed.startsWith('uploads/')) {
        const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
        return `${API_ORIGIN}${cleanPath}`;
    }
    // Next.js local public static assets (e.g. /planbanner_bg.png, /auth_bg.jpg, /logo.png)
    if (trimmed.startsWith('/')) {
        return trimmed;
    }
    return `${API_ORIGIN}/${trimmed}`;
}
class ApiClient {
    refreshPromise = null;
    getAuthHeader(token) {
        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
        ;
        const authToken = token === undefined ? localStorage.getItem('minna_access_token') : token;
        return authToken ? {
            Authorization: `Bearer ${authToken}`
        } : {};
    }
    async tryRefreshTokens() {
        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
        ;
        const refreshToken = localStorage.getItem('minna_refresh_token');
        if (!refreshToken) return false;
        if (!this.refreshPromise) {
            this.refreshPromise = (async ()=>{
                try {
                    const res = await fetch(`${API_URL}/auth/refresh`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            refreshToken
                        })
                    });
                    if (!res.ok) return false;
                    const data = await res.json();
                    if (!data.accessToken || !data.refreshToken) return false;
                    localStorage.setItem('minna_access_token', data.accessToken);
                    localStorage.setItem('minna_refresh_token', data.refreshToken);
                    return true;
                } catch  {
                    return false;
                } finally{
                    this.refreshPromise = null;
                }
            })();
        }
        return this.refreshPromise;
    }
    async request(endpoint, options = {}, isRetry = false) {
        const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
        const url = `${API_URL}${cleanEndpoint}`;
        const requestToken = ("TURBOPACK compile-time truthy", 1) ? localStorage.getItem('minna_access_token') : "TURBOPACK unreachable";
        const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
        const headers = {
            ...isFormData ? {} : {
                'Content-Type': 'application/json'
            },
            ...options.headers || {},
            ...this.getAuthHeader(requestToken)
        };
        if (isFormData && headers['Content-Type']) {
            delete headers['Content-Type'];
        }
        const res = await fetch(url, {
            ...options,
            headers
        });
        const data = await res.json().catch(()=>({}));
        if (!res.ok) {
            if (res.status === 401 && ("TURBOPACK compile-time value", "object") !== 'undefined') {
                const currentToken = localStorage.getItem('minna_access_token');
                const hadToken = !!requestToken;
                const isAuthEndpoint = cleanEndpoint.includes('/auth/otp') || cleanEndpoint.includes('/auth/google') || cleanEndpoint.includes('/auth/refresh');
                // Do not clear a newer session created while this request was in flight.
                const isCurrentSession = requestToken === currentToken;
                if (hadToken && isCurrentSession && !isAuthEndpoint) {
                    if (!isRetry && await this.tryRefreshTokens()) {
                        return this.request(endpoint, options, true);
                    }
                    localStorage.removeItem('minna_access_token');
                    localStorage.removeItem('minna_refresh_token');
                    localStorage.removeItem('minna_user');
                    const lang = localStorage.getItem('minna-lang') || 'uz';
                    if (!window.location.pathname.includes('/auth/login')) {
                        window.location.href = `/${lang}/auth/login?revoked=true`;
                    }
                }
            }
            const message = data.message || (Array.isArray(data.message) ? data.message.join(', ') : 'Server xatoligi');
            throw new Error(message);
        }
        return data;
    }
    // === AUTH APIS ===
    async sendOtp(email) {
        return this.request('/auth/otp/send', {
            method: 'POST',
            body: JSON.stringify({
                email
            })
        });
    }
    async verifyOtp(email, code, deviceName) {
        return this.request('/auth/otp/verify', {
            method: 'POST',
            body: JSON.stringify({
                email,
                code,
                deviceName
            })
        });
    }
    async googleAuth(token, deviceName) {
        return this.request('/auth/google', {
            method: 'POST',
            body: JSON.stringify({
                token,
                deviceName
            })
        });
    }
    async getMe() {
        return this.request('/auth/me');
    }
    async getDevices() {
        return this.request('/auth/devices');
    }
    async revokeDevice(deviceId) {
        return this.request(`/auth/devices/${deviceId}`, {
            method: 'DELETE'
        });
    }
    // === MCP OAUTH 2.1 CONSENT & GRANTS ===
    async getOAuthConsentInfo(queryString) {
        return this.request(`/oauth/consent/info?${queryString}`);
    }
    async approveOAuthConsent(payload) {
        return this.request('/oauth/consent/approve', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    }
    async denyOAuthConsent(payload) {
        return this.request('/oauth/consent/deny', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    }
    async getOAuthGrants() {
        return this.request('/oauth/grants');
    }
    async revokeOAuthGrant(grantId) {
        return this.request(`/oauth/grants/${grantId}`, {
            method: 'DELETE'
        });
    }
    async logout() {
        try {
            await this.request('/auth/logout', {
                method: 'POST'
            });
        } catch  {
        // ignore
        } finally{
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.removeItem('minna_access_token');
                localStorage.removeItem('minna_refresh_token');
                localStorage.removeItem('minna_user');
            }
        }
    }
    // === PROFILE AVATAR MANAGEMENT ===
    async uploadAvatar(file) {
        try {
            const direct = await this.directUpload(file, 'avatars');
            return await this.request('/auth/avatar/url', {
                method: 'POST',
                body: JSON.stringify({
                    avatarUrl: direct.url
                })
            });
        } catch (directErr) {
            console.warn('Direct avatar upload failed, falling back to server upload:', directErr);
            const formData = new FormData();
            formData.append('file', file);
            return this.request('/auth/avatar', {
                method: 'POST',
                body: formData
            });
        }
    }
    async selectGoogleAvatar() {
        return this.request('/auth/avatar/google', {
            method: 'POST'
        });
    }
    async removeAvatar() {
        return this.request('/auth/avatar', {
            method: 'DELETE'
        });
    }
    async updateProfile(data) {
        return this.request('/auth/profile', {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    // === STUDENT COURSES & LESSONS ===
    async getUserDashboardStats() {
        return this.request('/courses/user/stats');
    }
    async logStudyTime(minutes = 1) {
        return this.request('/courses/user/study-time', {
            method: 'POST',
            body: JSON.stringify({
                minutes
            })
        });
    }
    async getStudyPlan() {
        return this.request('/courses/user/study-plan');
    }
    async saveStudyPlan(data) {
        return this.request('/courses/user/study-plan', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async completeOnboarding(data) {
        return this.request('/courses/user/onboarding', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async selectMainCourse(courseId) {
        return this.request('/courses/user/main-course', {
            method: 'POST',
            body: JSON.stringify({
                courseId
            })
        });
    }
    async getDailyQuests() {
        return this.request('/courses/user/daily-quests');
    }
    async claimDailyQuest(questId) {
        return this.request(`/courses/user/daily-quests/${questId}/claim`, {
            method: 'POST'
        });
    }
    async getWeeklyLeaderboard() {
        return this.request('/courses/leaderboard/weekly');
    }
    // === NOTIFICATIONS API ===
    async getUserNotifications() {
        return this.request('/notifications');
    }
    async getNotificationById(id) {
        return this.request(`/notifications/${id}`);
    }
    async getUnreadNotificationCount() {
        return this.request('/notifications/unread-count');
    }
    async markNotificationRead(id) {
        return this.request(`/notifications/${id}/read`, {
            method: 'POST'
        });
    }
    async markAllNotificationsRead() {
        return this.request('/notifications/read-all', {
            method: 'POST'
        });
    }
    async getAllNotificationsAdmin() {
        return this.request('/notifications/admin');
    }
    async createNotification(data) {
        return this.request('/notifications/admin', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async deleteNotification(id) {
        return this.request(`/notifications/admin/${id}`, {
            method: 'DELETE'
        });
    }
    async getCourses() {
        return this.request('/courses');
    }
    async getCourseDetails(courseIdOrSlug) {
        return this.request(`/courses/${courseIdOrSlug}`);
    }
    async getLesson(courseId, lessonId) {
        return this.request(`/courses/${courseId}/lessons/${lessonId}`);
    }
    async updateLessonProgress(courseId, lessonId, data) {
        return this.request(`/courses/${courseId}/lessons/${lessonId}/progress`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async submitLessonQuiz(courseId, lessonId, data) {
        return this.request(`/courses/${courseId}/lessons/${lessonId}/renshuu/submit`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async getLessonQuizAttempts(courseId, lessonId) {
        return this.request(`/courses/${courseId}/lessons/${lessonId}/renshuu/attempts`);
    }
    async submitStageReview(courseId, stageNumber, data) {
        return this.request(`/courses/${courseId}/stages/${stageNumber}/submit`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async getKanaProgress() {
        return this.request('/courses/user/kana-progress');
    }
    async saveKanaProgress(data) {
        return this.request('/courses/user/kana-progress', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async saveKanaProgressBatch(items) {
        return this.request('/courses/user/kana-progress/batch', {
            method: 'POST',
            body: JSON.stringify({
                items
            })
        });
    }
    // === VOCABULARY & FLASHCARDS APIS ===
    async getAllVocab() {
        return this.request('/courses/vocab/all');
    }
    async getVocabStats() {
        return this.request('/courses/vocab/stats');
    }
    async toggleVocabFlashcard(kotobaId, status) {
        return this.request('/courses/vocab/flashcards', {
            method: 'POST',
            body: JSON.stringify({
                kotobaId,
                status
            })
        });
    }
    async batchAddVocabFlashcards(kotobaIds, status) {
        return this.request('/courses/vocab/flashcards/batch', {
            method: 'POST',
            body: JSON.stringify({
                kotobaIds,
                status
            })
        });
    }
    async removeVocabFlashcard(kotobaId) {
        return this.request(`/courses/vocab/flashcards/${kotobaId}`, {
            method: 'DELETE'
        });
    }
    async batchRemoveVocabFlashcards(kotobaIds) {
        return this.request('/courses/vocab/flashcards/batch-remove', {
            method: 'POST',
            body: JSON.stringify({
                kotobaIds
            })
        });
    }
    // === KANJI & FLASHCARDS APIS ===
    async getAllKanji() {
        return this.request('/courses/kanji/all');
    }
    async getKanjiStats() {
        return this.request('/courses/kanji/stats');
    }
    async toggleKanjiFlashcard(kanjiId, status) {
        return this.request('/courses/kanji/flashcards', {
            method: 'POST',
            body: JSON.stringify({
                kanjiId,
                status
            })
        });
    }
    async batchAddKanjiFlashcards(kanjiIds, status) {
        return this.request('/courses/kanji/flashcards/batch', {
            method: 'POST',
            body: JSON.stringify({
                kanjiIds,
                status
            })
        });
    }
    async removeKanjiFlashcard(kanjiId) {
        return this.request(`/courses/kanji/flashcards/${kanjiId}`, {
            method: 'DELETE'
        });
    }
    async batchRemoveKanjiFlashcards(kanjiIds) {
        return this.request('/courses/kanji/flashcards/batch-remove', {
            method: 'POST',
            body: JSON.stringify({
                kanjiIds
            })
        });
    }
    // === GLOBAL SEARCH API ===
    async globalSearch(query) {
        const params = new URLSearchParams();
        if (query) params.set('q', query);
        return this.request(`/search?${params.toString()}`);
    }
    // === ADMIN PANEL APIS ===
    async getAdminUserStats() {
        return this.request('/admin/users/stats');
    }
    async getAdminUsers(params = {}) {
        const query = new URLSearchParams();
        if (params.search) query.set('search', params.search);
        if (params.role) query.set('role', params.role);
        if (params.page) query.set('page', String(params.page));
        if (params.limit) query.set('limit', String(params.limit));
        const queryString = query.toString();
        const endpoint = queryString ? `/admin/users?${queryString}` : '/admin/users';
        return this.request(endpoint);
    }
    async getAdminUser(id) {
        return this.request(`/admin/users/${id}`);
    }
    async createAdminUser(data) {
        return this.request('/admin/users', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateAdminUser(id, data) {
        return this.request(`/admin/users/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminUser(id) {
        return this.request(`/admin/users/${id}`, {
            method: 'DELETE'
        });
    }
    async revokeAdminUserDevice(userId, deviceId) {
        return this.request(`/admin/users/${userId}/devices/${deviceId}`, {
            method: 'DELETE'
        });
    }
    // === ADMIN COURSES CRUD ===
    async getAdminCourses() {
        return this.request('/admin/courses');
    }
    async getAdminCourse(id) {
        return this.request(`/admin/courses/${id}`);
    }
    async createAdminCourse(data) {
        return this.request('/admin/courses', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateAdminCourse(id, data) {
        return this.request(`/admin/courses/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminCourse(id) {
        return this.request(`/admin/courses/${id}`, {
            method: 'DELETE'
        });
    }
    // Admin Modules
    async createAdminModule(courseId, data) {
        return this.request(`/admin/courses/${courseId}/modules`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateAdminModule(courseId, moduleId, data) {
        return this.request(`/admin/courses/${courseId}/modules/${moduleId}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminModule(courseId, moduleId) {
        return this.request(`/admin/courses/${courseId}/modules/${moduleId}`, {
            method: 'DELETE'
        });
    }
    // Admin Lessons
    async createAdminLesson(courseId, moduleId, data) {
        return this.request(`/admin/courses/${courseId}/modules/${moduleId}/lessons`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateAdminLesson(courseId, lessonId, data) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminLesson(courseId, lessonId) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}`, {
            method: 'DELETE'
        });
    }
    // Admin Lesson Content
    async getAdminLessonContent(courseId, lessonId) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/content`);
    }
    async saveAdminKotoba(courseId, lessonId, data) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/kotoba`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminKotoba(courseId, lessonId, id) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/kotoba/${id}`, {
            method: 'DELETE'
        });
    }
    async saveAdminBunpou(courseId, lessonId, data) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/bunpou`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminBunpou(courseId, lessonId, id) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/bunpou/${id}`, {
            method: 'DELETE'
        });
    }
    async saveAdminKanji(courseId, lessonId, data) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/kanji`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminKanji(courseId, lessonId, id) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/kanji/${id}`, {
            method: 'DELETE'
        });
    }
    async saveAdminRenshuu(courseId, lessonId, data) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/renshuu`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminRenshuu(courseId, lessonId, id) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/renshuu/${id}`, {
            method: 'DELETE'
        });
    }
    async getAdminLessonReviews(courseId, lessonId) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/reviews`);
    }
    async saveAdminLessonReview(courseId, lessonId, data) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/reviews`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async reorderAdminLessonReviews(courseId, lessonId, reviewIds) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/reviews/reorder`, {
            method: 'POST',
            body: JSON.stringify({
                reviewIds
            })
        });
    }
    async deleteAdminLessonReview(courseId, lessonId, id) {
        return this.request(`/admin/courses/${courseId}/lessons/${lessonId}/reviews/${id}`, {
            method: 'DELETE'
        });
    }
    async getAdminStageReviews(courseId) {
        return this.request(`/admin/courses/${courseId}/stage-reviews`);
    }
    async saveAdminStageReview(courseId, data) {
        return this.request(`/admin/courses/${courseId}/stage-reviews`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminStageReview(courseId, id) {
        return this.request(`/admin/courses/${courseId}/stage-reviews/${id}`, {
            method: 'DELETE'
        });
    }
    // === FILE UPLOADS (CLOUDFLARE R2 DIRECT UPLOAD + FALLBACK) ===
    async directUpload(file, category, onProgress) {
        // 1. Presigned upload URL olish
        const presigned = await this.request('/upload/presigned-url', {
            method: 'POST',
            body: JSON.stringify({
                filename: file.name,
                mimetype: file.type || 'application/octet-stream',
                size: file.size,
                category
            })
        });
        // 2. Direct PUT to Cloudflare R2 via XMLHttpRequest (progress event qo\'llab-quvvatlash uchun)
        await new Promise((resolve, reject)=>{
            const xhr = new XMLHttpRequest();
            xhr.open('PUT', presigned.uploadUrl);
            xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
            if (xhr.upload && onProgress) {
                xhr.upload.onprogress = (e)=>{
                    if (e.lengthComputable) {
                        const percent = Math.round(e.loaded / e.total * 100);
                        onProgress(percent);
                    }
                };
            }
            xhr.onload = ()=>{
                if (xhr.status >= 200 && xhr.status < 300) {
                    if (onProgress) onProgress(100);
                    resolve();
                } else {
                    reject(new Error(`Cloudflare R2 ga yuklashda xatolik yuz berdi (HTTP ${xhr.status})`));
                }
            };
            xhr.onerror = ()=>{
                reject(new Error('Cloudflare R2 ga yuklashda tarmoq xatosi yuz berdi'));
            };
            xhr.send(file);
        });
        // 3. Backend tasdiqlashi (COMPLETED holatiga o'tkazish)
        const completed = await this.request('/upload/complete', {
            method: 'POST',
            body: JSON.stringify({
                fileId: presigned.fileId
            })
        });
        const finalUrl = completed.url || presigned.publicUrl || presigned.objectKey;
        return {
            success: true,
            fileId: completed.fileId,
            objectKey: completed.objectKey,
            url: finalUrl,
            originalName: file.name,
            size: file.size,
            filename: file.name,
            isPublic: completed.isPublic
        };
    }
    async getFileDownloadUrl(fileId) {
        return this.request(`/upload/file/${fileId}/download-url`);
    }
    async uploadVideo(file, onProgress) {
        try {
            return await this.directUpload(file, 'videos', onProgress);
        } catch (directErr) {
            console.warn('Direct upload to R2 failed, falling back to server upload:', directErr);
            const formData = new FormData();
            formData.append('file', file);
            return this.request('/upload/video', {
                method: 'POST',
                body: formData
            });
        }
    }
    // === JLPT TESTS & MOCK EXAMS ===
    async getJlptTests(params) {
        const query = new URLSearchParams();
        if (params?.level) query.set('level', params.level);
        if (params?.category) query.set('category', params.category);
        const qs = query.toString() ? `?${query.toString()}` : '';
        return this.request(`/tests${qs}`);
    }
    async getJlptTestStats() {
        return this.request('/tests/stats');
    }
    async getJlptTestHistory(limit) {
        const qs = limit ? `?limit=${limit}` : '';
        return this.request(`/tests/history${qs}`);
    }
    async getJlptTestBySlug(slug) {
        return this.request(`/tests/${slug}`);
    }
    async submitJlptTest(testId, data) {
        return this.request(`/tests/${testId}/submit`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async getJlptTestResult(resultId) {
        return this.request(`/tests/results/${resultId}`);
    }
    // === ADMIN JLPT TESTS & QUESTIONS ===
    async adminGetTests() {
        return this.request('/admin/tests');
    }
    async adminGetTest(id) {
        return this.request(`/admin/tests/${id}`);
    }
    async adminCreateTest(data) {
        return this.request('/admin/tests', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async adminUpdateTest(id, data) {
        return this.request(`/admin/tests/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async adminDeleteTest(id) {
        return this.request(`/admin/tests/${id}`, {
            method: 'DELETE'
        });
    }
    async adminDuplicateTest(id) {
        return this.request(`/admin/tests/${id}/duplicate`, {
            method: 'POST'
        });
    }
    async adminBulkImportQuestions(testId, data) {
        return this.request(`/admin/tests/${testId}/questions/bulk`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async adminReorderQuestions(testId, questionIds) {
        return this.request(`/admin/tests/${testId}/questions/reorder`, {
            method: 'PATCH',
            body: JSON.stringify({
                questionIds
            })
        });
    }
    async adminAddQuestion(testId, data) {
        return this.request(`/admin/tests/${testId}/questions`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async adminUpdateQuestion(questionId, data) {
        return this.request(`/admin/tests/questions/${questionId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async adminDeleteQuestion(questionId) {
        return this.request(`/admin/tests/questions/${questionId}`, {
            method: 'DELETE'
        });
    }
    async adminVerifyQuestion(questionId, data) {
        return this.request(`/admin/tests/questions/${questionId}/verify`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async uploadAudio(file, onProgress) {
        try {
            return await this.directUpload(file, 'audio', onProgress);
        } catch (directErr) {
            console.warn('Direct audio upload to R2 failed, falling back to server upload:', directErr);
            const formData = new FormData();
            formData.append('file', file);
            return this.request('/upload/audio', {
                method: 'POST',
                body: formData
            });
        }
    }
    async uploadImage(file, onProgress) {
        try {
            return await this.directUpload(file, 'images', onProgress);
        } catch (directErr) {
            console.warn('Direct image upload to R2 failed, falling back to server upload:', directErr);
            const formData = new FormData();
            formData.append('file', file);
            return this.request('/upload/image', {
                method: 'POST',
                body: formData
            });
        }
    }
    // === SHOP & COINS ===
    async getStoreItems() {
        return this.request('/shop/items');
    }
    async getUserInventory() {
        return this.request('/shop/inventory');
    }
    async purchaseStoreItem(itemId) {
        return this.request(`/shop/purchase/${itemId}`, {
            method: 'POST'
        });
    }
    async equipAvatarFrame(frameKey) {
        return this.request('/shop/equip-frame', {
            method: 'POST',
            body: JSON.stringify({
                frameKey
            })
        });
    }
    async getStoreDiagnostics() {
        return this.request('/shop/diagnostics');
    }
    async getUserCoins() {
        return this.request('/coins/balance');
    }
    async getCoinHistory() {
        return this.request('/coins/history');
    }
    async dailyCheckin() {
        return this.request('/coins/daily-checkin', {
            method: 'POST'
        });
    }
    async claimSocialReward(channel) {
        return this.request('/coins/social-reward', {
            method: 'POST',
            body: JSON.stringify({
                channel
            })
        });
    }
    // === ADMIN SHOP API ===
    async adminGetStoreStats() {
        return this.request('/admin/shop/stats');
    }
    async adminGetStoreItems() {
        return this.request('/admin/shop/items');
    }
    async adminCreateStoreItem(data) {
        return this.request('/admin/shop/items', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async adminUpdateStoreItem(id, data) {
        return this.request(`/admin/shop/items/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async adminDeleteStoreItem(id) {
        return this.request(`/admin/shop/items/${id}`, {
            method: 'DELETE'
        });
    }
    async adminGetStorePurchases() {
        return this.request('/admin/shop/purchases');
    }
    // === SUBSCRIPTIONS & BILLING API ===
    async getSubscriptionPlans() {
        return this.request('/subscriptions/plans');
    }
    async getMySubscription() {
        return this.request('/subscriptions/my-status');
    }
    async validateSubscriptionCode(code, tier) {
        return this.request('/subscriptions/validate-code', {
            method: 'POST',
            body: JSON.stringify({
                code,
                tier
            })
        });
    }
    async checkoutSubscription(data) {
        return this.request('/subscriptions/checkout', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async simulatePayment(transactionId) {
        return this.request('/subscriptions/simulate-payment', {
            method: 'POST',
            body: JSON.stringify({
                transactionId
            })
        });
    }
    async cancelSubscription() {
        return this.request('/subscriptions/cancel', {
            method: 'POST'
        });
    }
    // === ADMIN SUBSCRIPTIONS API ===
    async adminGetSubscriptions(page = 1, limit = 20, status) {
        const q = new URLSearchParams({
            page: String(page),
            limit: String(limit)
        });
        if (status) q.append('status', status);
        return this.request(`/admin/subscriptions?${q.toString()}`);
    }
    async adminGetSubscriptionStats() {
        return this.request('/admin/subscriptions/stats');
    }
    async adminGrantSubscription(data) {
        return this.request('/admin/subscriptions/grant', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    // === ADMIN PLANS CRUD ===
    async adminGetAllPlans() {
        return this.request('/admin/subscriptions/plans');
    }
    async adminCreatePlan(data) {
        return this.request('/admin/subscriptions/plans', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async adminUpdatePlan(id, data) {
        return this.request(`/admin/subscriptions/plans/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async adminDeletePlan(id) {
        return this.request(`/admin/subscriptions/plans/${id}`, {
            method: 'DELETE'
        });
    }
    async adminTogglePlan(id) {
        return this.request(`/admin/subscriptions/plans/${id}/toggle`, {
            method: 'PATCH'
        });
    }
    // === ADMIN USER SUBSCRIPTIONS CRUD ===
    async adminUpdateUserSubscription(id, data) {
        return this.request(`/admin/subscriptions/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async adminExtendUserSubscription(id, days) {
        return this.request(`/admin/subscriptions/${id}/extend`, {
            method: 'POST',
            body: JSON.stringify({
                days
            })
        });
    }
    async adminDeleteUserSubscription(id) {
        return this.request(`/admin/subscriptions/${id}`, {
            method: 'DELETE'
        });
    }
    // === AI API ===
    async translate(text, direction) {
        return this.request('/ai/translate', {
            method: 'POST',
            body: JSON.stringify({
                text,
                direction
            })
        });
    }
    async sendKaiwaMessage(data) {
        return this.request('/ai/kaiwa', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async explainMistake(data) {
        return this.request('/ai/explain-mistake', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async generateDokkai(data) {
        return this.request('/ai/generate-dokkai', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    // ==========================================
    // TEACHER PORTAL METHODS
    // ==========================================
    async getTeacherStats() {
        return this.request('/teacher/stats');
    }
    async getTeacherCourses() {
        return this.request('/teacher/courses');
    }
    async getTeacherCourse(id) {
        return this.request(`/teacher/courses/${id}`);
    }
    async updateTeacherCourse(id, data) {
        return this.request(`/teacher/courses/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async createTeacherModule(courseId, data) {
        return this.request(`/teacher/courses/${courseId}/modules`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherModule(courseId, moduleId, data) {
        return this.request(`/teacher/courses/${courseId}/modules/${moduleId}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherModule(courseId, moduleId) {
        return this.request(`/teacher/courses/${courseId}/modules/${moduleId}`, {
            method: 'DELETE'
        });
    }
    async createTeacherLesson(courseId, moduleId, data) {
        return this.request(`/teacher/courses/${courseId}/modules/${moduleId}/lessons`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherLesson(courseId, lessonId, data) {
        return this.request(`/teacher/courses/${courseId}/lessons/${lessonId}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async requestDeleteTeacherLesson(courseId, lessonId, reason) {
        return this.request(`/teacher/courses/${courseId}/lessons/${lessonId}/request-delete`, {
            method: 'POST',
            body: JSON.stringify({
                reason
            })
        });
    }
    async cancelDeleteTeacherLesson(courseId, lessonId) {
        return this.request(`/teacher/courses/${courseId}/lessons/${lessonId}/cancel-delete`, {
            method: 'POST'
        });
    }
    async getTeacherLessonContent(lessonId) {
        return this.request(`/teacher/courses/lessons/${lessonId}/content`);
    }
    async addTeacherKotoba(lessonId, data) {
        return this.request(`/teacher/courses/lessons/${lessonId}/kotoba`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherKotoba(id, data) {
        return this.request(`/teacher/courses/lessons/kotoba/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherKotoba(id) {
        return this.request(`/teacher/courses/lessons/kotoba/${id}`, {
            method: 'DELETE'
        });
    }
    async addTeacherBunpou(lessonId, data) {
        return this.request(`/teacher/courses/lessons/${lessonId}/bunpou`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherBunpou(id, data) {
        return this.request(`/teacher/courses/lessons/bunpou/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherBunpou(id) {
        return this.request(`/teacher/courses/lessons/bunpou/${id}`, {
            method: 'DELETE'
        });
    }
    async addTeacherKanji(lessonId, data) {
        return this.request(`/teacher/courses/lessons/${lessonId}/kanji`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherKanji(id, data) {
        return this.request(`/teacher/courses/lessons/kanji/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherKanji(id) {
        return this.request(`/teacher/courses/lessons/kanji/${id}`, {
            method: 'DELETE'
        });
    }
    async addTeacherRenshuu(lessonId, data) {
        return this.request(`/teacher/courses/lessons/${lessonId}/renshuu`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherRenshuu(id, data) {
        return this.request(`/teacher/courses/lessons/renshuu/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherRenshuu(id) {
        return this.request(`/teacher/courses/lessons/renshuu/${id}`, {
            method: 'DELETE'
        });
    }
    async getTeacherStudents(params) {
        const query = new URLSearchParams();
        if (params?.courseId) query.set('courseId', params.courseId);
        if (params?.search) query.set('search', params.search);
        const qs = query.toString() ? `?${query.toString()}` : '';
        return this.request(`/teacher/students${qs}`);
    }
    async getTeacherStudentDetail(studentId) {
        return this.request(`/teacher/students/${studentId}`);
    }
    async sendTeacherFeedback(data) {
        return this.request('/teacher/students/feedback', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async getTeacherFeedbacks(studentId) {
        const qs = studentId ? `?studentId=${studentId}` : '';
        return this.request(`/teacher/feedbacks${qs}`);
    }
    async sendTeacherAnnouncement(data) {
        return this.request('/teacher/announcements', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async getTeacherTests() {
        return this.request('/teacher/tests');
    }
    async getTeacherTest(id) {
        return this.request(`/teacher/tests/${id}`);
    }
    async createTeacherTest(data) {
        return this.request('/teacher/tests', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherTest(id, data) {
        return this.request(`/teacher/tests/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherTest(id) {
        return this.request(`/teacher/tests/${id}`, {
            method: 'DELETE'
        });
    }
    async createTeacherQuestion(testId, data) {
        return this.request(`/teacher/tests/${testId}/questions`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateTeacherQuestion(questionId, data) {
        return this.request(`/teacher/tests/questions/${questionId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async deleteTeacherQuestion(questionId) {
        return this.request(`/teacher/tests/questions/${questionId}`, {
            method: 'DELETE'
        });
    }
    // ==========================================
    // ADMIN TEACHERS MANAGEMENT METHODS
    // ==========================================
    async getAdminTeachers() {
        return this.request('/admin/teachers');
    }
    async assignAdminTeacherRole(userId) {
        return this.request(`/admin/teachers/${userId}/assign-role`, {
            method: 'POST'
        });
    }
    async removeAdminTeacherRole(userId) {
        return this.request(`/admin/teachers/${userId}/remove-role`, {
            method: 'POST'
        });
    }
    async assignAdminCourseToTeacher(courseId, teacherId) {
        return this.request('/admin/teachers/assign-course', {
            method: 'PATCH',
            body: JSON.stringify({
                courseId,
                teacherId
            })
        });
    }
    async getAdminDeletionRequests() {
        return this.request('/admin/teachers/deletion-requests');
    }
    async approveAdminDeletionRequest(lessonId) {
        return this.request(`/admin/teachers/deletion-requests/${lessonId}/approve`, {
            method: 'POST'
        });
    }
    async rejectAdminDeletionRequest(lessonId) {
        return this.request(`/admin/teachers/deletion-requests/${lessonId}/reject`, {
            method: 'POST'
        });
    }
    // ==========================================
    // MEDIA VIDEOS & MULTI-LANGUAGE SUBTITLES
    // ==========================================
    async getMediaVideos(params) {
        const query = new URLSearchParams();
        if (params?.category && params.category !== 'ALL') query.set('category', params.category);
        if (params?.level && params.level !== 'ALL') query.set('level', params.level);
        if (params?.search?.trim()) query.set('search', params.search.trim());
        const qs = query.toString() ? `?${query.toString()}` : '';
        return this.request(`/videos${qs}`);
    }
    async getMediaVideo(idOrSlug) {
        return this.request(`/videos/${encodeURIComponent(idOrSlug)}`);
    }
    async saveMediaVideoProgress(videoId, data) {
        return this.request(`/videos/${videoId}/progress`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async lookupVideoWord(data) {
        return this.request('/videos/vocabulary/lookup', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async getMyPersonalVocabulary(params) {
        const query = new URLSearchParams();
        if (params?.videoId) query.set('videoId', params.videoId);
        if (params?.status && params.status !== 'ALL') query.set('status', params.status);
        if (params?.search?.trim()) query.set('search', params.search.trim());
        const qs = query.toString() ? `?${query.toString()}` : '';
        return this.request(`/videos/my-vocabulary${qs}`);
    }
    async saveMyPersonalVocabulary(data) {
        return this.request('/videos/my-vocabulary', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateMyPersonalVocabulary(id, data) {
        return this.request(`/videos/my-vocabulary/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteMyPersonalVocabulary(id) {
        return this.request(`/videos/my-vocabulary/${id}`, {
            method: 'DELETE'
        });
    }
    async getAdminYouTubeMeta(url, options) {
        const query = new URLSearchParams({
            url
        });
        if (options?.excludeId) query.set('excludeId', options.excludeId);
        if (options?.refresh) query.set('refresh', 'true');
        return this.request(`/admin/videos/youtube-meta?${query.toString()}`);
    }
    async suggestAdminVideoMetadata(data) {
        return this.request('/admin/videos/ai-suggest-metadata', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async extractAdminVideoLearningPoints(videoId, data) {
        return this.request(`/admin/videos/${videoId}/ai-extract-learning-points`, {
            method: 'POST',
            body: JSON.stringify(data || {})
        });
    }
    async getAdminMediaVideos() {
        return this.request('/admin/videos');
    }
    async getAdminMediaVideo(id) {
        return this.request(`/admin/videos/${id}`);
    }
    async createAdminMediaVideo(data) {
        return this.request('/admin/videos', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async updateAdminMediaVideo(id, data) {
        return this.request(`/admin/videos/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
    async deleteAdminMediaVideo(id) {
        return this.request(`/admin/videos/${id}`, {
            method: 'DELETE'
        });
    }
    async upsertAdminSubtitleTrack(videoId, language, data) {
        return this.request(`/admin/videos/${videoId}/subtitles/${language}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
    async importAdminSubtitleTrack(videoId, language, data) {
        return this.request(`/admin/videos/${videoId}/subtitles/${language}/import`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async fetchAdminFreeTranscript(videoId, data) {
        return this.request(`/admin/videos/${videoId}/subtitles/fetch-freetranscript`, {
            method: 'POST',
            body: JSON.stringify(data || {})
        });
    }
    async aiTranslateAdminSubtitles(videoId, data) {
        return this.request(`/admin/videos/${videoId}/subtitles/ai-translate`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    async saveAdminSubtitleMatrix(videoId, rows) {
        return this.request(`/admin/videos/${videoId}/subtitles-matrix`, {
            method: 'PUT',
            body: JSON.stringify({
                rows
            })
        });
    }
    async deleteAdminSubtitleTrack(videoId, language) {
        return this.request(`/admin/videos/${videoId}/subtitles/${language}`, {
            method: 'DELETE'
        });
    }
    async saveAdminVideoVocabulary(videoId, items) {
        return this.request(`/admin/videos/${videoId}/vocabulary`, {
            method: 'PUT',
            body: JSON.stringify({
                items
            })
        });
    }
}
const api = new ApiClient();
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/auth-context.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const AuthContext = /*#__PURE__*/ __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"](undefined);
function AuthProvider({ children }) {
    _s();
    const [user, setUser] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](null);
    const [devices, setDevices] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"]([]);
    const [isLoading, setIsLoading] = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"](true);
    const sessionCheckRef = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"](null);
    // Restore user from localStorage and verify with /auth/me on mount + heartbeat check
    __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"]({
        "AuthProvider.useEffect": ()=>{
            const checkSession = {
                "AuthProvider.useEffect.checkSession": async ()=>{
                    if (sessionCheckRef.current) return sessionCheckRef.current;
                    sessionCheckRef.current = ({
                        "AuthProvider.useEffect.checkSession": async ()=>{
                            const token = localStorage.getItem('minna_access_token');
                            const savedUser = localStorage.getItem('minna_user');
                            if (token && savedUser) {
                                try {
                                    const freshUser = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getMe();
                                    if (localStorage.getItem('minna_access_token') === token) {
                                        setUser(freshUser);
                                        localStorage.setItem('minna_user', JSON.stringify(freshUser));
                                    }
                                } catch  {
                                    // A stale check must not clear a session created while it was in flight.
                                    if (localStorage.getItem('minna_access_token') === token) {
                                        setUser(null);
                                    }
                                }
                            }
                        }
                    })["AuthProvider.useEffect.checkSession"]();
                    try {
                        await sessionCheckRef.current;
                    } finally{
                        sessionCheckRef.current = null;
                    }
                }
            }["AuthProvider.useEffect.checkSession"];
            const initAuth = {
                "AuthProvider.useEffect.initAuth": async ()=>{
                    try {
                        const savedUser = localStorage.getItem('minna_user');
                        const token = localStorage.getItem('minna_access_token');
                        if (savedUser && token) {
                            setUser(JSON.parse(savedUser));
                            await checkSession();
                        }
                    } catch (e) {
                        console.error('Auth initialization error:', e);
                    } finally{
                        setIsLoading(false);
                    }
                }
            }["AuthProvider.useEffect.initAuth"];
            initAuth();
            // Check session on tab focus and every 15 seconds
            const handleFocus = {
                "AuthProvider.useEffect.handleFocus": ()=>checkSession()
            }["AuthProvider.useEffect.handleFocus"];
            window.addEventListener('focus', handleFocus);
            const interval = setInterval(checkSession, 15000);
            return ({
                "AuthProvider.useEffect": ()=>{
                    window.removeEventListener('focus', handleFocus);
                    clearInterval(interval);
                }
            })["AuthProvider.useEffect"];
        }
    }["AuthProvider.useEffect"], []);
    const saveAuthSession = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[saveAuthSession]": (authData)=>{
            setUser(authData.user);
            localStorage.setItem('minna_access_token', authData.accessToken);
            localStorage.setItem('minna_refresh_token', authData.refreshToken);
            localStorage.setItem('minna_user', JSON.stringify(authData.user));
            if ("TURBOPACK compile-time truthy", 1) {
                if (authData.needsOnboarding) {
                    sessionStorage.setItem('minna_needs_onboarding', 'true');
                } else {
                    sessionStorage.removeItem('minna_needs_onboarding');
                }
            }
        }
    }["AuthProvider.useCallback[saveAuthSession]"], []);
    const sendOtp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[sendOtp]": async (email)=>{
            return __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].sendOtp(email);
        }
    }["AuthProvider.useCallback[sendOtp]"], []);
    const loginWithOtp = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[loginWithOtp]": async (email, code)=>{
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].verifyOtp(email, code);
            saveAuthSession(res);
            return res;
        }
    }["AuthProvider.useCallback[loginWithOtp]"], [
        saveAuthSession
    ]);
    const loginWithGoogle = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[loginWithGoogle]": async (token)=>{
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].googleAuth(token);
            saveAuthSession(res);
            return res;
        }
    }["AuthProvider.useCallback[loginWithGoogle]"], [
        saveAuthSession
    ]);
    const logout = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[logout]": async ()=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].logout();
            setUser(null);
            setDevices([]);
        }
    }["AuthProvider.useCallback[logout]"], []);
    const fetchDevices = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[fetchDevices]": async ()=>{
            try {
                const activeDevices = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].getDevices();
                setDevices(activeDevices);
            } catch (e) {
                console.error('Failed to fetch devices:', e);
            }
        }
    }["AuthProvider.useCallback[fetchDevices]"], []);
    const revokeDevice = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[revokeDevice]": async (deviceId)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].revokeDevice(deviceId);
            setDevices({
                "AuthProvider.useCallback[revokeDevice]": (prev)=>prev.filter({
                        "AuthProvider.useCallback[revokeDevice]": (d)=>d.deviceId !== deviceId
                    }["AuthProvider.useCallback[revokeDevice]"])
            }["AuthProvider.useCallback[revokeDevice]"]);
        }
    }["AuthProvider.useCallback[revokeDevice]"], []);
    const updateUser = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[updateUser]": (updated)=>{
            setUser({
                "AuthProvider.useCallback[updateUser]": (prev)=>{
                    if (!prev) return prev;
                    const next = {
                        ...prev,
                        ...updated
                    };
                    localStorage.setItem('minna_user', JSON.stringify(next));
                    return next;
                }
            }["AuthProvider.useCallback[updateUser]"]);
        }
    }["AuthProvider.useCallback[updateUser]"], []);
    const uploadAvatar = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[uploadAvatar]": async (file)=>{
            const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].uploadAvatar(file);
            setUser(updated);
            localStorage.setItem('minna_user', JSON.stringify(updated));
            return updated;
        }
    }["AuthProvider.useCallback[uploadAvatar]"], []);
    const selectGoogleAvatar = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[selectGoogleAvatar]": async ()=>{
            const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].selectGoogleAvatar();
            setUser(updated);
            localStorage.setItem('minna_user', JSON.stringify(updated));
            return updated;
        }
    }["AuthProvider.useCallback[selectGoogleAvatar]"], []);
    const removeAvatar = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[removeAvatar]": async ()=>{
            const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].removeAvatar();
            setUser(updated);
            localStorage.setItem('minna_user', JSON.stringify(updated));
            return updated;
        }
    }["AuthProvider.useCallback[removeAvatar]"], []);
    const updateProfile = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[updateProfile]": async (data)=>{
            const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].updateProfile(data);
            setUser(updated);
            localStorage.setItem('minna_user', JSON.stringify(updated));
            return updated;
        }
    }["AuthProvider.useCallback[updateProfile]"], []);
    const equipFrame = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"]({
        "AuthProvider.useCallback[equipFrame]": async (frameKey)=>{
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"].equipAvatarFrame(frameKey);
            setUser({
                "AuthProvider.useCallback[equipFrame]": (prev)=>{
                    if (!prev) return null;
                    const updated = {
                        ...prev,
                        avatarFrame: res.avatarFrame
                    };
                    localStorage.setItem('minna_user', JSON.stringify(updated));
                    return updated;
                }
            }["AuthProvider.useCallback[equipFrame]"]);
        }
    }["AuthProvider.useCallback[equipFrame]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            isAuthenticated: !!user,
            isLoading,
            devices,
            sendOtp,
            loginWithOtp,
            loginWithGoogle,
            logout,
            fetchDevices,
            revokeDevice,
            updateUser,
            uploadAvatar,
            selectGoogleAvatar,
            removeAvatar,
            updateProfile,
            equipFrame
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/lib/auth-context.tsx",
        lineNumber: 192,
        columnNumber: 5
    }, this);
}
_s(AuthProvider, "lL07x5dhMzwW84tGCcC6Uxvkz5A=");
_c = AuthProvider;
function useAuth() {
    _s1();
    const context = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"](AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
_s1(useAuth, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/hooks.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useReveal",
    ()=>useReveal,
    "useScrollProgress",
    ()=>useScrollProgress,
    "useScrollbarAutohide",
    ()=>useScrollbarAutohide,
    "useTheme",
    ()=>useTheme
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature();
'use client';
;
const STORAGE_KEY = 'minna-theme';
const THEME_EVENT = 'minna-theme-change';
let cachedTheme = null;
function subscribeTheme(callback) {
    const onStorage = (e)=>{
        if (e.key === STORAGE_KEY) {
            cachedTheme = e.newValue === 'light' ? 'light' : 'dark';
            callback();
        }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(THEME_EVENT, callback);
    return ()=>{
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(THEME_EVENT, callback);
    };
}
function getThemeSnapshot() {
    if (cachedTheme !== null) return cachedTheme;
    try {
        cachedTheme = window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch  {
        cachedTheme = 'dark';
    }
    return cachedTheme;
}
function useTheme() {
    _s();
    const theme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"])(subscribeTheme, getThemeSnapshot, {
        "useTheme.useSyncExternalStore[theme]": ()=>'dark'
    }["useTheme.useSyncExternalStore[theme]"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useTheme.useEffect": ()=>{
            const root = document.documentElement;
            root.classList.toggle('dark', theme === 'dark');
            root.style.colorScheme = theme;
        }
    }["useTheme.useEffect"], [
        theme
    ]);
    const setTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useTheme.useCallback[setTheme]": (next)=>{
            const root = document.documentElement;
            cachedTheme = next;
            try {
                window.localStorage.setItem(STORAGE_KEY, next);
            } catch  {
            // ignore storage errors
            }
            root.classList.toggle('dark', next === 'dark');
            root.style.colorScheme = next;
            window.dispatchEvent(new Event(THEME_EVENT));
        }
    }["useTheme.useCallback[setTheme]"], []);
    const toggle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useTheme.useCallback[toggle]": ()=>{
            const next = getThemeSnapshot() === 'dark' ? 'light' : 'dark';
            setTheme(next);
        }
    }["useTheme.useCallback[toggle]"], [
        setTheme
    ]);
    return {
        theme,
        setTheme,
        toggle
    };
}
_s(useTheme, "8a5M2jsZezWPxJ9t/b/Baf4oFdg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"]
    ];
});
function useScrollbarAutohide() {
    _s1();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useScrollbarAutohide.useEffect": ()=>{
            let timer;
            const onScroll = {
                "useScrollbarAutohide.useEffect.onScroll": ()=>{
                    document.documentElement.classList.add('scrolling');
                    window.clearTimeout(timer);
                    timer = window.setTimeout({
                        "useScrollbarAutohide.useEffect.onScroll": ()=>document.documentElement.classList.remove('scrolling')
                    }["useScrollbarAutohide.useEffect.onScroll"], 900);
                }
            }["useScrollbarAutohide.useEffect.onScroll"];
            window.addEventListener('scroll', onScroll, {
                passive: true
            });
            return ({
                "useScrollbarAutohide.useEffect": ()=>{
                    window.removeEventListener('scroll', onScroll);
                    window.clearTimeout(timer);
                }
            })["useScrollbarAutohide.useEffect"];
        }
    }["useScrollbarAutohide.useEffect"], []);
}
_s1(useScrollbarAutohide, "OD7bBpZva5O2jO+Puf00hKivP7c=");
function useReveal(delay = 0) {
    _s2();
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useReveal.useEffect": ()=>{
            const node = ref.current;
            if (!node) return;
            const observer = new IntersectionObserver({
                "useReveal.useEffect": ([entry])=>{
                    if (entry.isIntersecting) {
                        window.setTimeout({
                            "useReveal.useEffect": ()=>node.classList.add('is-visible')
                        }["useReveal.useEffect"], delay);
                        observer.disconnect();
                    }
                }
            }["useReveal.useEffect"], {
                threshold: 0.15,
                rootMargin: '0px 0px -8% 0px'
            });
            observer.observe(node);
            return ({
                "useReveal.useEffect": ()=>observer.disconnect()
            })["useReveal.useEffect"];
        }
    }["useReveal.useEffect"], [
        delay
    ]);
    return ref;
}
_s2(useReveal, "8uVE59eA/r6b92xF80p7sH8rXLk=");
function useScrollProgress() {
    _s3();
    const [progress, setProgress] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useScrollProgress.useEffect": ()=>{
            const onScroll = {
                "useScrollProgress.useEffect.onScroll": ()=>{
                    const max = document.documentElement.scrollHeight - window.innerHeight;
                    setProgress(max > 0 ? window.scrollY / max : 0);
                }
            }["useScrollProgress.useEffect.onScroll"];
            onScroll();
            window.addEventListener('scroll', onScroll, {
                passive: true
            });
            return ({
                "useScrollProgress.useEffect": ()=>window.removeEventListener('scroll', onScroll)
            })["useScrollProgress.useEffect"];
        }
    }["useScrollProgress.useEffect"], []);
    return progress;
}
_s3(useScrollProgress, "ZVQpwjU6Dz5R8VBOzPsnxGRmMVo=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/i18n.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LangProvider",
    ()=>LangProvider,
    "dictionaries",
    ()=>dictionaries,
    "languages",
    ()=>languages,
    "normalizeLang",
    ()=>normalizeLang,
    "useLang",
    ()=>useLang
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$uz$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/i18n/locales/uz.json.[json].cjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$ru$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/i18n/locales/ru.json.[json].cjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$en$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/i18n/locales/en.json.[json].cjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$ja$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/i18n/locales/ja.json.[json].cjs [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
const dictionaries = {
    uz: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$uz$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    ru: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$ru$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    en: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$en$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    ja: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$ja$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    jp: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$ja$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
};
const languages = [
    {
        code: 'uz',
        label: 'UZ',
        full: "O'zbekcha",
        flag: '🇺🇿'
    },
    {
        code: 'ru',
        label: 'RU',
        full: 'Русский',
        flag: '🇷🇺'
    },
    {
        code: 'en',
        label: 'EN',
        full: 'English',
        flag: '🇬🇧'
    },
    {
        code: 'ja',
        label: 'JA',
        full: '日本語',
        flag: '🇯🇵'
    }
];
const STORAGE_KEY = 'minna-lang';
const normalizeLang = (code)=>{
    if (!code) return 'uz';
    const lower = code.toLowerCase();
    if (lower === 'jp' || lower === 'ja') return 'ja';
    if (lower === 'ru') return 'ru';
    if (lower === 'en') return 'en';
    return 'uz';
};
const LangContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    lang: 'uz',
    setLang: ()=>{},
    t: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$uz$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
});
function LangProvider({ children, initialLang }) {
    _s();
    const safeInitial = normalizeLang(initialLang);
    const [lang, setLang] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(safeInitial);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LangProvider.useEffect": ()=>{
            if (initialLang) {
                const target = normalizeLang(initialLang);
                if (target !== lang) {
                    setLang(target);
                }
            }
        }
    }["LangProvider.useEffect"], [
        initialLang
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LangProvider.useEffect": ()=>{
            if (!initialLang) {
                const stored = window.localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const target = normalizeLang(stored);
                    if (target !== lang) {
                        setLang(target);
                    }
                }
            }
        }
    }["LangProvider.useEffect"], [
        initialLang
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LangProvider.useEffect": ()=>{
            const normalized = normalizeLang(lang);
            window.localStorage.setItem(STORAGE_KEY, normalized);
            document.documentElement.lang = normalized;
        }
    }["LangProvider.useEffect"], [
        lang
    ]);
    const activeDict = dictionaries[normalizeLang(lang)] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$i18n$2f$locales$2f$uz$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LangContext.Provider, {
        value: {
            lang,
            setLang,
            t: activeDict
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/lib/i18n.tsx",
        lineNumber: 85,
        columnNumber: 5
    }, this);
}
_s(LangProvider, "g9paFo/Y033IE7PXFbBDhjcFTK4=");
_c = LangProvider;
const useLang = ()=>{
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(LangContext);
};
_s1(useLang, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "LangProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/i18n/locales/en.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = JSON.parse("{\"onboarding\":{\"wizard\":{\"back\":\"Back\",\"next\":\"Next\",\"step\":\"{current} / {total}\",\"welcome\":{\"badge\":\"Meet Minna\",\"title\":\"Hi! I'm Minna. Let's build your plan together.\",\"sub\":\"A few short questions — then your home, courses and practice adapt to you.\",\"nameLabel\":\"Your name (optional)\",\"namePlaceholder\":\"For example, Aziza\",\"start\":\"Let's start\",\"perk1\":\"Personal level\",\"perk2\":\"Matched course\",\"perk3\":\"Daily plan\"},\"japan\":{\"eyebrow\":\"Question 1\",\"title\":\"What draws you to Japan?\",\"sub\":\"This shapes your daily practice and recommendations.\",\"options\":{\"career\":\"Work and career\",\"culture\":\"Anime, manga and culture\",\"study\":\"University and study\",\"travel\":\"Travel and life\",\"family\":\"Family and friends\",\"language\":\"Mastering the language\"}},\"goal\":{\"eyebrow\":\"Question 2\",\"title\":\"What is your main goal in Japanese?\",\"sub\":\"Your goal sets your weekly rhythm.\",\"options\":{\"jlpt\":\"JLPT certificate\",\"work\":\"Working in Japan\",\"anime\":\"Anime without subtitles\",\"travel\":\"Traveling freely\",\"university\":\"A Japanese university\",\"communication\":\"Everyday conversation\"}},\"level\":{\"eyebrow\":\"Question 3\",\"title\":\"Where are you now?\",\"sub\":\"Be honest — we'll pick the right starting point.\",\"options\":{\"beginner\":\"Starting from zero\",\"kana\":\"I know kana\",\"n5\":\"I'm at N5\",\"n4\":\"I'm at N4\",\"n3\":\"N3 or above\"},\"beginnerDesc\":\"Hiragana and katakana are new to me.\",\"kanaDesc\":\"I can read, but grammar is new.\",\"n5Desc\":\"Basic grammar and 100+ kanji.\",\"n4Desc\":\"I understand everyday conversation.\",\"n3Desc\":\"I read complex texts.\"},\"pace\":{\"eyebrow\":\"Question 4\",\"title\":\"How much time can you give each week?\",\"sub\":\"Your plan fits your schedule — you can change it later.\",\"hours\":\"{hours} hrs\",\"daily\":\"About {minutes} min/day\",\"light\":\"Light\",\"balanced\":\"Balanced\",\"serious\":\"Serious\",\"intense\":\"Intense\",\"rhythmTitle\":\"When do you prefer to study?\",\"rhythms\":{\"morning\":\"Morning\",\"afternoon\":\"Afternoon\",\"evening\":\"Evening\",\"night\":\"Night\",\"flexible\":\"Flexible\"}},\"result\":{\"eyebrow\":\"Ready!\",\"title\":\"Your personal plan is ready\",\"sub\":\"Minna will keep adapting it to you every day.\",\"levelLabel\":\"Target level\",\"courseLabel\":\"Main course\",\"weeklyLabel\":\"Weekly\",\"dailyLabel\":\"Daily\",\"monthsLabel\":\"Timeline\",\"months\":\"{count} mo\",\"changeLevel\":\"Change level\",\"summaryTitle\":\"Why this plan?\",\"summary\":\"It was chosen from your goal and available time. You can switch your main course later from the courses section.\",\"submit\":\"Start my plan\",\"saving\":\"Saving...\",\"error\":\"Could not save your plan. Please try again.\",\"greeting\":\"Welcome, {name}!\",\"greetingAnon\":\"Welcome!\",\"autoNote\":\"The level was recommended from your current knowledge.\"}},\"hero\":{\"greetingMorning\":\"Good morning\",\"greetingDay\":\"Good afternoon\",\"greetingEvening\":\"Good evening\",\"greetingNight\":\"Good night\",\"sub\":\"A small step today becomes a big result tomorrow. Minna is with you.\",\"level\":\"Your level\",\"mainCourse\":\"Main course\",\"weeklyGoal\":\"Weekly goal\",\"streak\":\"Streak\",\"coins\":\"Coins\",\"continue\":\"Continue lesson\",\"startCourse\":\"Start course\",\"changeCourse\":\"Change course\",\"changeLevel\":\"Change level\",\"roadmap\":\"Level roadmap\",\"roadmapSub\":\"You are here\",\"today\":\"Today's mission\",\"todaySub\":\"Three small tasks — keep your streak alive today.\",\"missionLesson\":\"Complete one lesson\",\"missionWords\":\"Learn 10 new words\",\"missionTest\":\"Finish one exercise or test\",\"missionDone\":\"Done\",\"missionTodo\":\"To do\",\"missionOpen\":\"Start\",\"examCountdown\":\"Until the JLPT exam\",\"days\":\"days\",\"weeklyRhythm\":\"Weekly rhythm\",\"thisWeek\":\"This week\",\"goalOf\":\"{done} / {goal} hrs\",\"nextLesson\":\"Next lesson\",\"openPlan\":\"Adjust plan\",\"allCourses\":\"All courses\",\"levelProgress\":\"Level progress\",\"planReady\":\"Plan active\",\"seePlan\":\"See plan\",\"goalPrefix\":\"Goal\",\"rhythmPrefix\":\"Rhythm\",\"motivation\":\"20 minutes a day is 120 hours a year. Minna tracks your progress.\",\"missionComplete\":\"All missions complete!\",\"missionProgress\":\"{done} / {total} done\"},\"courses\":{\"mainBadge\":\"Main course\",\"makeMain\":\"Make main course\",\"mainHint\":\"Your home will adapt to this course\",\"changing\":\"Changing...\",\"changed\":\"{title} is now your main course\",\"changeError\":\"Could not change the course. Please try again.\",\"yourLevel\":\"Your level\",\"filterHint\":\"All courses are open — switch your level any time.\",\"allCourses\":\"All courses\",\"mainCourseAction\":\"Main course\",\"selectMainAria\":\"Set course as main\"}},\"nav\":{\"levels\":\"Levels\",\"practice\":\"Practice\",\"kids\":\"Kids\",\"premium\":\"Premium\",\"schools\":\"Schools\",\"getStarted\":\"Get started\",\"language\":\"Language\"},\"hero\":{\"titleA\":\"Japanese, from\",\"titleB\":\"to fluent.\",\"sub\":\"One platform for every JLPT level. Real exam tests, video lessons, and AI that hears your pronunciation — built in Tashkent for Uzbek learners.\",\"cta1\":\"Start free\",\"cta2\":\"Take a placement test →\",\"stats\":[\"active learners\",\"JLPT levels\",\"speech accuracy\",\"exam questions\"]},\"levels\":{\"eyebrow\":\"The path\",\"heading\":\"Five levels. One continuous line.\",\"kanji\":\"Kanji\",\"words\":\"Vocabulary\",\"hours\":\"Study hours\",\"items\":[{\"title\":\"The first hundred days\",\"blurb\":\"Hiragana, katakana and 103 kanji. By the end you order lunch, introduce yourself, and read a train sign without panic.\"},{\"title\":\"Everyday Japanese\",\"blurb\":\"Plain form, te-form chains and casual speech. You follow slow conversations about familiar topics and write short messages.\"},{\"title\":\"The bridge level\",\"blurb\":\"Where most learners stall — so we spend the most time here. Keigo basics, newspaper headlines, and natural listening speed.\"},{\"title\":\"Work-ready\",\"blurb\":\"Business email, interview Japanese, and reading full articles. The level most Japanese employers ask for.\"},{\"title\":\"No subtitles\",\"blurb\":\"Abstract essays, dialects, academic listening. You stop translating in your head and start thinking in Japanese.\"}]},\"practice\":{\"eyebrow\":\"Practice\",\"heading\":\"Everything you need on exam day. Nothing you don't.\",\"speech\":{\"eyebrow\":\"AI pronunciation\",\"title\":\"It listens like a teacher does.\",\"body\":\"Say the phrase. We score pitch accent, vowel length and rhythm — then tell you exactly which mora slipped.\"},\"streak\":{\"eyebrow\":\"Daily streak\",\"title\":\"Twelve minutes beats twelve hours.\",\"strong\":\"27-day streak.\",\"body\":\"XP carries across lessons, tests and mini-games.\"},\"tests\":{\"eyebrow\":\"Test bank\",\"title\":\"Real JLPT conditions.\",\"body\":\"2,800 questions written to the official blueprint, timed to the minute, scored the way Japan scores them.\",\"rows\":[\"Language knowledge\",\"Reading\",\"Listening\"]},\"video\":{\"eyebrow\":\"Video lessons\",\"title\":\"Taught by people who passed.\",\"body\":\"412 lessons in Uzbek and Russian, from kana strokes to keigo, with transcripts you can search mid-sentence.\"}},\"kids\":{\"eyebrow\":\"Minna ABC · ages 8–13\",\"heading\":\"Kids don't study. They play, and it sticks.\",\"body\":\"Phonics first, then illustrated stories that reuse every character a child has already met. Parents get a weekly note on what changed — not a chart nobody reads.\",\"caption\":\"Stroke order, traced with a finger. 46 characters, one week.\",\"items\":[[\"Phonics\",\"Sound before symbol, so reading starts on day one.\"],[\"Story mode\",\"38 illustrated readers, each unlocking the next.\"],[\"Handwriting\",\"Guided strokes with instant correction.\"]]},\"premium\":{\"eyebrow\":\"Premium\",\"heading\":\"Pay once a year. Forget it exists.\",\"monthly\":\"Monthly\",\"yearly\":\"Yearly\",\"perYear\":\"year\",\"perMonth\":\"mo\",\"free\":\"Free\",\"trial\":\"Start 7-day trial\",\"choose\":\"Choose\",\"footnote\":\"Pass your level with us and the next year of Premium is free. Cancel any time in Settings.\",\"plans\":[{\"note\":\"Everything you need to start\",\"features\":[\"N5 lesson track\",\"3 practice tests a month\",\"Streaks and XP\",\"Community answers\"]},{\"note\":\"The whole library, no ads\",\"features\":[\"All five JLPT levels\",\"Full 2,800-question test bank\",\"AI speech scoring, unlimited\",\"412 video lessons, offline\",\"Mini-games unlocked\",\"Certificate on completion\"]},{\"note\":\"Up to four learners\",\"features\":[\"Everything in SUPERMINNA\",\"Minna ABC for kids\",\"Parent progress digest\",\"Shared billing\"]}]},\"schools\":{\"eyebrow\":\"For schools\",\"heading\":\"One dashboard for every classroom you run.\",\"demo\":\"Request a demo\",\"overview\":\"Cohort overview\",\"updated\":\"Autumn 2026 · updated 4 min ago\",\"columns\":[\"Center\",\"City\",\"Learners\",\"Track\",\"Pass rate\"],\"cities\":[\"Tashkent\",\"Samarkand\",\"Bukhara\",\"Nationwide\"],\"mixed\":\"Mixed\"},\"footer\":{\"heading\":\"Your first Japanese word is free.\",\"cta1\":\"Start free\",\"cta2\":\"See the levels\",\"tagline\":\"Japanese for Uzbekistan. Built in Tashkent.\",\"columns\":[{\"title\":\"Learn\",\"links\":[\"JLPT N5\",\"JLPT N4\",\"JLPT N3\",\"JLPT N2\",\"JLPT N1\",\"Minna ABC\"]},{\"title\":\"Product\",\"links\":[\"Practice tests\",\"Video lessons\",\"Speech scoring\",\"Mini-games\"]},{\"title\":\"Company\",\"links\":[\"About us\",\"Results\",\"Support center\",\"Contact\"]},{\"title\":\"Legal\",\"links\":[\"Terms\",\"Public offer\",\"Privacy\",\"Payments\"]}],\"rights\":\"© 2026 Minna.Uz. All rights reserved.\",\"address\":\"Tashkent, Uzbekistan · ogabekqodirov2005@gmail.com\"},\"auth\":{\"back\":\"Home\",\"title\":\"Welcome!\",\"sub\":\"Sign in or create your account in a minute — no password needed.\",\"brandLine1\":\"Your path to Japan\",\"brandLine2\":\"starts here.\",\"brandSub\":\"Sign in or register — your streak, levels, tests and AI teacher in one place.\",\"badge\":\"Japanese & JLPT platform\",\"perks\":[\"Structured N5 → N1 program\",\"Unlimited AI Sensei conversation\",\"Synced across all your devices\"],\"foxLine\":\"Let's learn together!\",\"freeNote\":\"Sign-up is free — no card required.\",\"devCode\":\"Dev code:\",\"google\":\"Continue with Google\",\"or\":\"or\",\"emailLabel\":\"Email\",\"emailPlaceholder\":\"you@example.com\",\"emailInvalid\":\"Enter a valid email address.\",\"sendCode\":\"Send me a code\",\"sending\":\"Sending…\",\"codeTitle\":\"Check your inbox\",\"codeSub\":\"We sent a six-digit code to\",\"codeIncomplete\":\"Enter all six digits.\",\"codeWrong\":\"That code is not right. Try again.\",\"verify\":\"Verify and continue\",\"verifying\":\"Verifying…\",\"resend\":\"Send a new code\",\"resendIn\":\"You can ask for a new code in\",\"seconds\":\"s\",\"changeEmail\":\"Use a different email\",\"successTitle\":\"You're in.\",\"successSub\":\"Taking you to your dashboard…\",\"terms\":\"By continuing you agree to the Terms and Privacy Policy.\",\"callbackLoading\":\"Signing in with Google...\",\"callbackChecking\":\"Checking your session, please wait\",\"callbackError\":\"Login error\",\"backToLogin\":\"Back to login\"},\"notFound\":{\"title\":\"This page went missing.\",\"sub\":\"The link is broken or the page has moved.\",\"home\":\"Back to home\"},\"dash\":{\"search\":\"Search…\",\"collapse\":\"Collapse sidebar\",\"menu\":\"Menu\",\"nav\":[\"Home\",\"Courses\",\"JLPT\",\"Premium\",\"Profile\"],\"tabs\":[\"Home\",\"Vocabulary\",\"Games\",\"Dokkai\",\"Kanji\",\"Store\",\"Translator\",\"AI tutor\",\"Premium\"],\"pageTitle\":\"Home\",\"expand\":\"Focus mode\",\"soon\":{\"title\":\"This section is on the way\",\"body\":\"We are still building it. Meanwhile, keep your streak going from Home.\",\"back\":\"Back to Home\"},\"goal\":{\"title\":\"You're close to your goal.\",\"level\":\"Level\",\"continue\":\"Continue\"},\"admin\":\"Admin panel\",\"logout\":\"Sign out\",\"hero\":{\"chip\":\"Today's goal\",\"title\":\"Ready for the JLPT?\",\"sub\":\"Learn Japanese from N5 to N1 with real exam tests and daily drills.\",\"cta1\":\"Open lesson\",\"cta2\":\"Plan my week\"},\"levelLabels\":[\"Beginner level\",\"Basic level\",\"Intermediate level\",\"Upper level\",\"Highest level\"],\"calendar\":{\"title\":\"Calendar\",\"streakDays\":\"{streakDays}-day streak\",\"streakUnit\":\"-day streak\",\"weekdays\":[\"Mo\",\"Tu\",\"We\",\"Th\",\"Fr\",\"Sa\",\"Su\"],\"months\":[\"January\",\"February\",\"March\",\"April\",\"May\",\"June\",\"July\",\"August\",\"September\",\"October\",\"November\",\"December\"],\"done\":\"Completed\",\"missed\":\"Missed\",\"today\":\"Today\",\"activeDays\":\"Active days: {active}/{total}\",\"bannerTitle\":\"Daily streak calendar\",\"currentStreak\":\"Current streak: {streakDays} days\",\"prev\":\"Previous month\",\"next\":\"Next month\"},\"progress\":{\"title\":\"Overall progress\",\"period\":\"This week\",\"todayLabel\":\"Today's study time\",\"goalLabel\":\"Weekly goal\"},\"stats\":{\"streak\":\"Streak (days)\",\"wordsLearned\":\"Words learned\",\"lessonsCompleted\":\"Completed lessons\",\"levelGoal\":\"preparation\",\"daysSuffix\":\"days\",\"itemsSuffix\":\"items\"},\"countdown\":{\"untilExam\":\"Until JLPT {season} Exam\",\"title\":\"Time is ticking! Keep reinforcing your knowledge regularly.\",\"officialDate\":\"Official exam date:\",\"mockTestBtn\":\"Mock Test\",\"units\":{\"days\":\"DAYS\",\"hours\":\"HRS\",\"minutes\":\"MIN\",\"seconds\":\"SEC\"}},\"banner\":{\"weeklyGoalTag\":\"Weekly Goal\",\"weeklyGoalTitle\":\"How is your weekly plan going?\",\"weeklyGoalDesc\":\"You completed {percent}% of your goal this week. You are very close to reaching it!\",\"details\":\"Details\",\"dismiss\":\"Dismiss banner\",\"prevSlide\":\"Previous slide\",\"nextSlide\":\"Next slide\",\"slide\":\"Slide\",\"announcement\":\"Announcement\",\"go\":\"Go\",\"understood\":\"Got it\"},\"activeCourse\":{\"badge\":\"Current Course\",\"defaultTitle\":\"Minna no Nihongo I (N5)\",\"lessonsCount\":\"{completed} / {total} Lessons\",\"nextLesson\":\"Next lesson:\",\"defaultNextLesson\":\"Lesson 1: Introduction & Basics\",\"defaultCategory\":\"Grammar\",\"progress\":\"Course progress\",\"goToLesson\":\"Go to lesson\"},\"testsWidget\":{\"eyebrow\":\"Exam\",\"title\":\"JLPT Mock Tests\",\"all\":\"All\",\"allTestsBtn\":\"All tests\",\"examTitle\":\"JLPT {season} Exam\",\"daysRemaining\":\"{days} days left\",\"historyTitle\":\"Test history\",\"attempts\":\"{count} attempts\",\"emptyTitle\":\"You haven't taken a mock test yet\",\"emptyDesc\":\"Take a practice test matching the real exam format and test your skills.\",\"takeTestBtn\":\"Take test\",\"today\":\"Today\",\"yesterday\":\"Yesterday\",\"daysAgo\":\"{days} days ago\",\"minutes\":\"min\",\"passed\":\"Passed\",\"failed\":\"Failed\",\"viewResults\":\"View results and analysis\"},\"progressWidget\":{\"title\":\"Overall progress\",\"period\":\"This week\",\"todayStudyTime\":\"Today's study time\",\"hourUnit\":\"h\",\"minUnit\":\"m\",\"weeklyGoal\":\"Weekly goal ({hours} hrs)\"},\"studyPlanModal\":{\"titleWelcome\":\"Welcome · Onboarding\",\"titleEdit\":\"Personal Study Plan\",\"stepSuffix\":\" step\",\"step1Title\":\"Choose your target JLPT level\",\"step2Title\":\"How many hours per week will you study?\",\"step3Title\":\"Target timeline and exam\",\"step1Desc\":\"Select the level you want to reach. Dashboard and lessons will adapt to it:\",\"step2Desc\":\"Consistency is the key to success. Choose a comfortable pace:\",\"step3Desc\":\"When do you plan to take the exam?\",\"recommended\":\"Recommended\",\"approxHours\":\"≈ {hours} hrs\",\"summaryTitle\":\"Your final plan\",\"summaryGoal\":\"Target\",\"summaryWeekly\":\"Weekly\",\"summaryDaily\":\"Daily\",\"hoursSuffix\":\"hrs\",\"minSuffix\":\"min\",\"back\":\"Back\",\"next\":\"Next\",\"saving\":\"Saving...\",\"savePlan\":\"Confirm plan\"},\"courses\":{\"title\":\"Continue where you stopped\",\"items\":[[\"Hiragana in a week\",\"Lesson 6 of 12\"],[\"N5 kanji · set 3\",\"Lesson 2 of 9\"],[\"N4 listening\",\"Lesson 8 of 14\"]]}},\"profile\":{\"title\":\"Profile\",\"joined\":\"With Minna since\",\"edit\":\"Edit profile\",\"stats\":[[\"Tests taken\",\"24\"],[\"Passed\",\"19\"],[\"Average score\",\"142/180\"],[\"Longest streak\",\"41 days\"]],\"history\":{\"title\":\"Test history\",\"sub\":\"Every attempt, scored the way the JLPT scores it.\",\"filters\":[\"All\",\"Passed\",\"Failed\"],\"columns\":[\"Date\",\"Test\",\"Level\",\"Score\",\"Result\",\"Time\"],\"passed\":\"Passed\",\"failed\":\"Failed\",\"empty\":\"No attempts in this filter yet.\",\"more\":\"Show more\",\"names\":[\"Full mock exam\",\"Language knowledge\",\"Listening\",\"Reading\",\"Kanji sprint\",\"Grammar drill\"]},\"devices\":{\"title\":\"Devices\",\"sub\":\"Places where your account is signed in.\",\"current\":\"This device\",\"lastActive\":\"Last active\",\"now\":\"now\",\"revoke\":\"Sign out\",\"revokeAll\":\"Sign out of all other devices\",\"empty\":\"No other devices are signed in.\"}},\"video\":{\"title\":\"Video lessons\",\"sub\":\"Watch, read the subtitles in your language, repeat out loud.\",\"search\":\"Search lessons\",\"all\":\"All\",\"empty\":\"Nothing matches that search.\",\"lessons\":\"lessons\",\"minutes\":\"min\",\"views\":\"views\",\"back\":\"All videos\",\"watchNext\":\"Watch next\",\"transcript\":{\"title\":\"Subtitles\",\"sub\":\"Tap a line to jump there.\",\"bilingual\":\"Show Japanese too\",\"auto\":\"Follow playback\",\"empty\":\"Subtitles for this lesson are being prepared.\"}},\"plans\":{\"title\":\"Premium\",\"sub\":\"One subscription. Every level, every test, every video.\",\"monthly\":\"Monthly\",\"yearly\":\"Yearly\",\"save\":\"save 20%\",\"perMonth\":\"/mo\",\"billedYearly\":\"billed yearly\",\"currency\":\"UZS\",\"current\":\"Current plan\",\"choose\":\"Upgrade\",\"popular\":\"Most popular\",\"names\":[\"Free\",\"Premium\",\"Family\"],\"notes\":[\"Enough to find out if Japanese is for you\",\"The whole library, no limits, no ads\",\"Up to four learners on one bill\"],\"highlights\":[[\"N5 lessons\",\"3 tests a month\",\"Streaks and XP\"],[\"All five JLPT levels\",\"2,800-question test bank\",\"AI speech scoring\",\"Offline video\"],[\"Everything in Premium\",\"Minna ABC for kids\",\"Parent digest\",\"Shared billing\"]],\"compare\":{\"title\":\"What you get\",\"columns\":[\"Feature\",\"Free\",\"Premium\",\"Family\"],\"rows\":[\"JLPT levels N5–N1\",\"Video lessons with subtitles\",\"Full mock exams\",\"AI speech scoring\",\"Offline downloads\",\"Kids track (Minna ABC)\",\"Up to 4 accounts\",\"Certificate on completion\"]},\"guarantee\":\"Pass your level with us and the next year is free. Cancel any time.\",\"faq\":{\"title\":\"Questions\",\"items\":[[\"Can I cancel whenever I want?\",\"Yes. Cancel in Settings and you keep access until the paid period ends.\"],[\"How do I pay?\",\"Uzcard, Humo and Visa through Payme or Click. Payment is charged in UZS.\"],[\"Does Family need separate emails?\",\"Each learner signs in with their own email, but the bill stays on one card.\"],[\"What happens to my progress if I downgrade?\",\"Nothing is deleted. Locked lessons simply wait until you upgrade again.\"]]}},\"common\":{\"cancel\":\"Cancel\",\"save\":\"Save\",\"confirm\":\"Confirm\",\"delete\":\"Delete\",\"close\":\"Close\",\"back\":\"Back\",\"loading\":\"Loading...\",\"success\":\"Success\",\"error\":\"Error\",\"next\":\"Next\",\"prev\":\"Previous\",\"all\":\"All\",\"search\":\"Search...\",\"filter\":\"Filter\",\"retry\":\"Retry\",\"open\":\"Open\",\"select\":\"Select\",\"start\":\"Start\",\"viewAll\":\"View all\",\"days\":\"days\",\"items\":\"items\",\"verified\":\"Verified\"},\"sidebar\":{\"home\":\"Home\",\"courses\":\"Courses\",\"jlpt\":\"JLPT\",\"premium\":\"Premium\",\"profile\":\"Profile\",\"collapse\":\"Collapse sidebar\",\"expand\":\"Expand sidebar\",\"logout\":\"Log Out\",\"admin\":\"Admin Panel\",\"teacher\":\"Teacher Portal\"},\"vocab\":{\"title\":\"Japanese Vocabulary\",\"subtitle\":\"Learn all new words from courses and master them with interactive flashcards.\",\"catalog\":\"Vocab Catalog\",\"flashcards\":\"Flashcard Training\",\"openWords\":\"Available Words\",\"openWordsCount\":\"{count} available words\",\"learning\":\"Learning\",\"mastered\":\"Mastered\",\"saved\":\"Total Saved\",\"proBannerTitle\":\"{count} more advanced words available\",\"proBannerDesc\":\"Unlock all vocabulary from Minna no Nihongo and advanced courses with a Pro subscription.\",\"proBtn\":\"Get Pro\",\"loading\":\"Loading vocabulary...\",\"searchPlaceholder\":\"Search Japanese word, furigana, romaji, or meaning...\",\"clearSearch\":\"Clear\",\"batchAdd\":\"Add All\",\"batchAddTooltip\":\"Add all listed words to your Flashcard deck\",\"batchRemove\":\"Remove All\",\"batchRemoveTooltip\":\"Remove all listed words from your Flashcard deck\",\"levelLabel\":\"Level:\",\"allLevels\":\"All\",\"collectionLabel\":\"Deck:\",\"statusAll\":\"All\",\"statusSaved\":\"In Deck\",\"statusLearning\":\"🟡 Learning\",\"statusMastered\":\"🟢 Mastered\",\"statusUnsaved\":\"➕ Not Added\",\"foundWords\":\"Words found:\",\"styleBadge\":\"Jisho Minimalist View\",\"emptyCatalogTitle\":\"No words found\",\"emptyCatalogDesc\":\"Try adjusting your search query or reset filters.\",\"listenAudio\":\"Listen to pronunciation\",\"lessonBadge\":\"{level} • Lesson {order}\",\"exampleSentence\":\"Sample sentence:\",\"listenExample\":\"Listen to example\",\"showExample\":\"Show example sentence\",\"hideExample\":\"Hide example sentence\",\"btnMastered\":\"Mastered\",\"btnLearning\":\"Learning\",\"btnAddToFlashcards\":\"Flashcard\",\"tooltipMastered\":\"Marked as mastered. Click to move back to learning.\",\"tooltipLearning\":\"Currently learning. Click to mark as mastered.\",\"tooltipAdd\":\"Add to Flashcard deck\",\"removeFromCollection\":\"Remove from deck\",\"emptyFlashcardsTitle\":\"No words in this category yet\",\"emptyFlashcardsDesc\":\"Go to the Vocab Catalog and click «➕ Flashcard» on any words to review them here.\",\"goToCatalog\":\"Go to Vocab Catalog\",\"wordsCountSuffix\":\"words\",\"shuffle\":\"Shuffle\",\"flipHint\":\"Tap card to flip and view meaning 👆\",\"confirmHint\":\"Rate your recall below 👇\",\"frontLabel\":\"Front side\",\"btnStillLearning\":\"Still learning\",\"btnLearned\":\"I know this!\",\"btnPrev\":\"Previous\",\"btnNext\":\"Next\"},\"kanji\":{\"title\":\"Kanji (漢字) Laboratory\",\"subtitle\":\"Stroke order animations, calligraphy drawing canvas, and flashcard review system.\",\"catalog\":\"Kanji Catalog\",\"flashcards\":\"Kanji Flashcards\",\"openKanji\":\"Available Kanji\",\"openKanjiCount\":\"{count} available kanji\",\"learning\":\"Learning\",\"mastered\":\"Mastered\",\"saved\":\"Total Saved\",\"proBannerTitle\":\"{count} more advanced Kanji available\",\"proBannerDesc\":\"Unlock all Kanji from Minna no Nihongo and JLPT levels with a Pro subscription.\",\"proBtn\":\"Get Pro\",\"loading\":\"Loading kanji...\",\"searchPlaceholder\":\"Search kanji, onyomi, kunyomi, or meaning...\",\"clearSearch\":\"Clear\",\"batchAdd\":\"Add All\",\"batchAddTooltip\":\"Add all listed Kanji to your Flashcard deck\",\"batchRemove\":\"Remove All\",\"batchRemoveTooltip\":\"Remove all listed Kanji from your Flashcard deck\",\"levelLabel\":\"Level:\",\"allLevels\":\"All\",\"collectionLabel\":\"Deck:\",\"statusAll\":\"All\",\"statusSaved\":\"In Deck\",\"statusLearning\":\"🟡 Learning\",\"statusMastered\":\"🟢 Mastered\",\"statusUnsaved\":\"➕ Not Added\",\"btnMastered\":\"Mastered\",\"btnLearning\":\"Learning\",\"btnAddToFlashcards\":\"Flashcard\",\"foundKanji\":\"Kanji found:\",\"clickHint\":\"Click any Kanji to view stroke order animation or practice drawing\",\"emptyCatalogTitle\":\"No Kanji found\",\"emptyCatalogDesc\":\"Try adjusting your search query or reset filters.\",\"strokesCount\":\"{count} strokes\",\"btnDraw\":\"Practice\",\"drawTooltip\":\"Stroke animation & drawing canvas\",\"emptyFlashcardsTitle\":\"No Kanji in this category yet\",\"emptyFlashcardsDesc\":\"Go to the Kanji Catalog and click «➕ Flashcard» on any character to review here.\",\"goToCatalog\":\"Go to Kanji Catalog\",\"kanjiCountSuffix\":\"kanji\",\"shuffle\":\"Shuffle\",\"radicalLabel\":\"Radical:\",\"flipHint\":\"Tap card to flip and view readings 👆\",\"confirmHint\":\"Rate your recall below 👇\",\"frontLabel\":\"Front side\",\"btnStillLearning\":\"Still learning\",\"btnLearned\":\"I know this!\",\"btnPrev\":\"Previous\",\"btnNext\":\"Next\",\"removeFromCollection\":\"Remove from deck\",\"modalTitleFallback\":\"Kanji Laboratory\",\"tabAnimation\":\"Stroke Order Animation\",\"tabDrawing\":\"Draw It Yourself\",\"onyomiLabel\":\"Onyomi (音)\",\"kunyomiLabel\":\"Kunyomi (訓)\",\"listenTooltip\":\"Listen\",\"radicalFull\":\"Radical:\",\"sampleWords\":\"Sample Words\",\"sampleWordsEmpty\":\"Sample words will be available soon.\",\"animPrev\":\"Previous stroke\",\"animNext\":\"Next stroke\",\"animRestart\":\"Restart animation\",\"animPause\":\"Pause\",\"animPlay\":\"Play\",\"animSpeed\":\"Speed:\",\"animNumbersOn\":\"Numbers: On\",\"animNumbersOff\":\"Numbers: Off\",\"canvasCongrats\":\"Great practice! 🎉\",\"canvasStrokesDrawn\":\"You drew this kanji with {count} strokes\",\"canvasClose\":\"Close\",\"canvasUndo\":\"Undo stroke\",\"canvasClear\":\"Clear canvas\",\"canvasOutlineOn\":\"Guide: On\",\"canvasOutlineOff\":\"From memory\",\"canvasCheck\":\"Check\",\"canvasInkBlack\":\"Black ink (Sumi)\",\"canvasInkBlue\":\"Blue\",\"canvasInkRed\":\"Red\",\"canvasWidthThin\":\"Thin\",\"canvasWidthMedium\":\"Medium\",\"canvasWidthThick\":\"Thick\"},\"dokkai\":{\"title\":\"Dokkai Reading\",\"subtitle\":\"Practice reading Japanese articles, news, and JLPT passages with furigana.\",\"articles\":\"Articles\",\"furigana\":\"Furigana\",\"questions\":\"Comprehension Questions\",\"checkAnswer\":\"Check Answer\",\"correct\":\"Correct!\",\"incorrect\":\"Incorrect, review the text.\",\"explanation\":\"Explanation\"},\"ai\":{\"title\":\"AI Sensei\",\"subtitle\":\"Practice speaking Japanese with real-time AI pronunciation feedback.\",\"badge\":\"Emotional AI\",\"faceToFace\":\"Face-to-Face Conversation\",\"liveVoiceChat\":\"Speak directly with AI Sensei. Be careful, make mistakes and their temper might rise!\",\"startSpeaking\":\"Start Speaking\",\"stopSpeaking\":\"Stop Speaking\",\"listening\":\"Listening...\",\"feedback\":\"AI Feedback\"},\"translate\":{\"title\":\"AI Translator\",\"subtitle\":\"Intelligent Japanese-Uzbek translation with grammar and furigana breakdown.\",\"placeholder\":\"Enter text to translate...\",\"translateBtn\":\"Translate\",\"translating\":\"Translating...\",\"copy\":\"Copy\",\"copied\":\"Copied!\",\"swap\":\"Swap languages\",\"breakdown\":\"Grammar & Vocabulary Breakdown\"},\"store\":{\"title\":\"Coin Store\",\"subtitle\":\"Spend your earned coins on avatar frames, streak freezes, and study boosters.\",\"balance\":\"Your Balance\",\"frames\":\"Avatar Frames\",\"freezes\":\"Streak Freezes\",\"boosters\":\"XP Boosters\",\"buy\":\"Purchase\",\"bought\":\"Purchased\",\"equip\":\"Equip\",\"equipped\":\"Equipped\",\"unequip\":\"Unequip\",\"insufficientCoins\":\"Not enough coins\"},\"games\":{\"title\":\"Language Mini-Games\",\"subtitle\":\"Sharpen your memory with quick kana and vocabulary mini-games.\",\"speedMatch\":\"Speed Match\",\"kanjiBattle\":\"Kanji Battle\",\"kanaDash\":\"Kana Dash\",\"leaderboard\":\"Leaderboard\",\"play\":\"Play\",\"score\":\"Score\",\"bestScore\":\"Best Score\",\"playAgain\":\"Play Again\"},\"courses\":{\"title\":\"Courses\",\"subtitle\":\"Structured video lessons from N5 to N1 taught by top instructors.\",\"modules\":\"Modules\",\"lessons\":\"Lessons\",\"duration\":\"Duration\",\"startLesson\":\"Start Lesson\",\"completed\":\"Completed\",\"homework\":\"Homework & Quizzes\",\"notes\":\"Lesson Notes\"},\"coursesPage\":{\"badge\":\"Standard JLPT Curriculum\",\"title\":\"Japanese Language Courses & Lessons\",\"subtitle\":\"A 5-step fully interactive learning system based on the global Minna no Nihongo textbook: Vocabulary (Kotoba), Grammar (Bunpou), Kanji, Exercises (Renshuu), and AI conversation.\",\"totalCourses\":\"Total Courses\",\"totalCoursesUnit\":\"{count}\",\"lessonsCount\":\"Total Lessons\",\"lessonsCountUnit\":\"{count}+ lessons\",\"avgProgress\":\"Average Progress\",\"allLevels\":\"All Levels\",\"coursesAvailable\":\"{count} courses available\",\"modulesCount\":\"{count} modules\",\"lessonsCountShort\":\"{count} lessons\",\"defaultDescription\":\"Interactive course designed for systematic and effective Japanese language acquisition.\",\"authorLabel\":\"Instructor:\",\"authorFallback\":\"MinnaUz Sensei (Official)\",\"progressLabel\":\"Progress\",\"recommendedBeginners\":\"Recommended for beginners\",\"btnContinue\":\"Continue\",\"btnStart\":\"Start Course\",\"detail\":{\"loading\":\"Loading course details...\",\"notFound\":\"Course not found\",\"backToCourses\":\"Back to Courses\",\"allCoursesLink\":\"All Courses\",\"lessonsCompleted\":\"{completed} / {total} lessons completed\",\"overallProgress\":\"Overall Progress\",\"moduleTag\":\"Module\",\"moduleCompleted\":\"Completed: {completed} / {total} lessons\",\"colNumber\":\"#\",\"colTopic\":\"Lesson Topic\",\"colStatus\":\"Status\",\"colAction\":\"Action\",\"statusCompleted\":\"Completed\",\"statusActive\":\"Active\",\"statusPro\":\"Pro Access\",\"statusLocked\":\"Locked\",\"btnUnlockPro\":\"Unlock with Pro\",\"btnLocked\":\"Locked\",\"lockedTooltip\":\"Complete the previous lesson to unlock this one\",\"btnReview\":\"Review\",\"btnStartLesson\":\"Start\"}},\"dashboardHeader\":{\"menuLabel\":\"Menu\",\"searchPlaceholder\":\"Search vocab, kanji, sections...\",\"searchTitle\":\"Universal Search (Cmd+K / Ctrl+K)\",\"coinsTooltip\":\"Minna Coin Balance — Go to Store\",\"themeToggle\":\"Toggle theme\",\"fullscreen\":\"Fullscreen\"},\"globalSearch\":{\"placeholder\":\"Search platform: lessons, words, kanji, tests...\",\"catAll\":\"All\",\"catLessons\":\"📚 Lessons\",\"catVocab\":\"📖 Vocab\",\"catKanji\":\"🈸 Kanji\",\"catTests\":\"📝 Tests\",\"catPages\":\"🧭 Pages\",\"orderLesson\":\"Lesson {order}\",\"minutes\":\"{minutes} mins\",\"pageBadge\":\"Page\",\"emptyTitle\":\"No results found\",\"emptyDescQuery\":\"No results found for \\\"{query}\\\". Try searching with different keywords.\",\"emptyDescNoQuery\":\"Type to start searching.\",\"btnGo\":\"Open\",\"navigateHint\":\"navigate\",\"selectHint\":\"select\",\"resultsCount\":\"{count} results\"},\"tests\":{\"title\":\"JLPT Mock Exams\",\"subtitle\":\"Full-length exam simulations timed and scored according to official JLPT standards.\",\"mockExam\":\"Full Mock Exam\",\"timeRemaining\":\"Time Remaining\",\"question\":\"Question\",\"next\":\"Next Question\",\"prev\":\"Previous Question\",\"finish\":\"Finish & Submit\",\"resultTitle\":\"Exam Results\",\"scoreLabel\":\"Your Score\",\"passed\":\"Passed!\",\"failed\":\"Failed\",\"reviewAnswers\":\"Review Answers\"},\"testsPage\":{\"badge\":\"Official JLPT 2026 Mock Exams\",\"title\":\"Full JLPT Mock Exams\",\"subtitle\":\"Full test simulation modeled after the official Japanese exam in 3 modules: 1. Vocabulary & Kanji, 2. Grammar & Reading, and 3. Listening (Choukai).\",\"nextExam\":\"Next JLPT\",\"daysUnit\":\"days\",\"statsTaken\":\"Mocks Taken\",\"statsTakenUnit\":\"tests\",\"statsAvg\":\"Average Score\",\"statsPassed\":\"Passed\",\"statsPassedUnit\":\"exams\",\"tabExams\":\"Mock Exams\",\"tabHistory\":\"My Test History\",\"historyLoading\":\"Loading test history...\",\"historyEmptyTitle\":\"No tests taken yet\",\"historyEmptyDesc\":\"You haven't taken any mock exams yet. Choose one from the list and test your skills!\",\"btnViewExams\":\"View Exams\",\"statusPassed\":\"Passed\",\"statusFailed\":\"Failed\",\"minutesUnit\":\"mins\",\"dateLabel\":\"Date\",\"scoreUnit\":\"pts\",\"percentCorrect\":\"{pct}% correct\",\"btnViewAnalysis\":\"View Analysis\",\"btnRetake\":\"Retake\",\"allLevels\":\"All Levels\",\"examsLoading\":\"Loading mock exams...\",\"examsEmptyTitle\":\"No exams found\",\"examsEmptyDesc\":\"No mock exams available for the selected level. Try clearing the filter.\",\"btnShowAllLevels\":\"Show All Levels\",\"tagPro\":\"PRO\",\"tagFree\":\"Free\",\"badgeAudio\":\"Audio\",\"minutesShort\":\"mins\",\"questionsCount\":\"{count} questions\",\"passingRequirement\":\"Pass: {pass} pts (out of {total})\",\"btnAnalysis\":\"Review\",\"tooltipPreviousResult\":\"View previous result\",\"btnProLock\":\"Pro Subscription 🔒\",\"btnStart\":\"Start\",\"proModal\":{\"title\":\"Pro Subscription Required\",\"subtitle\":\"This JLPT Mock Exam is part of our Pro plan. Unlock all levels, audio tracks, and detailed question breakdowns with Pro.\",\"benefit1\":\"Full access to all N5 – N1 Mock Exams\",\"benefit2\":\"Complete Choukai audio recordings & explanations\",\"benefit3\":\"Personal error analysis & exam certificate\",\"btnUpgrade\":\"Activate Pro Subscription\",\"btnCancel\":\"Cancel for now\"}},\"admin\":{\"sidebar\":{\"title\":\"Admin Panel\",\"dashboard\":\"Dashboard\",\"banners\":\"Banners\",\"courses\":\"Courses & Lessons\",\"videos\":\"Media & Videos\",\"teachers\":\"Teachers\",\"tests\":\"JLPT Tests\",\"shop\":\"Digital Store\",\"subscriptions\":\"Subscriptions & VIP\",\"users\":\"Users\",\"notifications\":\"Notifications\",\"studentPanel\":\"Student Dashboard\",\"collapse\":\"Collapse sidebar\",\"expand\":\"Expand sidebar\",\"logout\":\"Log Out\"},\"header\":{\"title\":\"Admin\",\"studentPanel\":\"Student Dashboard\",\"breadcrumbs\":{\"dashboard\":\"Dashboard\",\"dashboardSub\":\"Platform metrics and general overview\",\"users\":\"Users\",\"usersSub\":\"Manage all students, teachers, and admins\",\"courses\":\"Courses\",\"coursesSub\":\"Lessons and learning modules\",\"videos\":\"Media & Videos\",\"videosSub\":\"Podcasts, anime, songs & multi-language subtitles\",\"tests\":\"JLPT Tests\",\"testsSub\":\"Exam questions database\",\"shop\":\"Digital Store\",\"shopSub\":\"Store items and profile avatar frames\",\"subscriptions\":\"Subscriptions & VIP\",\"subscriptionsSub\":\"PRO members and revenue history\",\"banners\":\"Banners\",\"bannersSub\":\"Announcements and promotional banners\",\"notifications\":\"Notifications\",\"notificationsSub\":\"Broadcast announcements to users\"}},\"overview\":{\"title\":\"Control Panel\",\"welcome\":\"Welcome back\",\"subtitle\":\"Platform statistics and user activity overview:\",\"refresh\":\"Refresh\",\"totalUsers\":\"Total Users\",\"todayRegistered\":\"Registered Today\",\"proUsers\":\"PRO Members\",\"activeCourses\":\"Active Courses\",\"recentUsers\":\"Recent Users\",\"viewAll\":\"View All\",\"tableUser\":\"User\",\"tableRole\":\"Role\",\"tableCoins\":\"Coins\",\"tableStatus\":\"Status\",\"tableJoined\":\"Joined Date\",\"tableActions\":\"Actions\",\"active\":\"Active\",\"blocked\":\"Blocked\",\"noUsers\":\"No users found\",\"roles\":{\"superAdmin\":\"Super Admin\",\"admin\":\"Admin\",\"teacher\":\"Teacher\",\"student\":\"Student\"}},\"common\":{\"save\":\"Save\",\"cancel\":\"Cancel\",\"delete\":\"Delete\",\"edit\":\"Edit\",\"create\":\"Create\",\"search\":\"Search...\",\"filter\":\"Filter\",\"actions\":\"Actions\",\"status\":\"Status\",\"success\":\"Saved successfully!\",\"error\":\"An error occurred\"},\"users\":{\"title\":\"User Management\",\"subtitle\":\"Manage all students, teachers, and administrators\",\"searchPlaceholder\":\"Search by name or email...\",\"allRoles\":\"All roles\",\"filter\":\"Filter\",\"addUser\":\"Add User\",\"name\":\"Full Name\",\"email\":\"Email Address\",\"role\":\"Role\",\"avatar\":\"Avatar\",\"verified\":\"Email Verified\",\"editUser\":\"Edit User\",\"deleteUser\":\"Delete User\",\"deleteConfirm\":\"Are you sure you want to delete this user?\",\"devices\":\"Devices\",\"activeSessions\":\"Active Sessions\",\"save\":\"Save\",\"cancel\":\"Cancel\",\"delete\":\"Delete\",\"submitting\":\"Saving...\",\"totalCount\":\"Total Users\"},\"courses\":{\"title\":\"Course Management\",\"subtitle\":\"Manage video courses, lessons, and learning modules\",\"createCourse\":\"Create Course\",\"editCourse\":\"Edit Course\",\"deleteCourse\":\"Delete Course\",\"courseTitle\":\"Course Title\",\"level\":\"Level\",\"description\":\"Description\",\"price\":\"Price\",\"teacher\":\"Instructor\",\"selectTeacher\":\"Select Instructor\",\"allTeachers\":\"All Instructors\",\"isFree\":\"Free Course\",\"isPublished\":\"Published\",\"thumbnail\":\"Course Thumbnail (URL or Upload)\",\"lessonsCount\":\"Lessons Count\",\"manageModules\":\"Modules & Lessons\",\"emptyCourses\":\"No courses available yet.\"},\"tests\":{\"title\":\"JLPT Test Management\",\"subtitle\":\"Manage mock exams and practice question databases\",\"createTest\":\"Create Test\",\"editTest\":\"Edit Test\",\"deleteTest\":\"Delete Test\",\"testTitle\":\"Test Title\",\"level\":\"Level\",\"duration\":\"Duration (minutes)\",\"passingScore\":\"Passing Score\",\"category\":\"Category\",\"mockExam\":\"Full Mock Exam\",\"practice\":\"Practice Quiz\",\"questionsCount\":\"Questions Count\",\"manageQuestions\":\"Manage Questions\",\"emptyTests\":\"No tests available yet.\"},\"subscriptions\":{\"title\":\"Subscriptions & VIP\",\"subtitle\":\"Manage PRO members and payment transactions\",\"activeSubs\":\"Active PRO Members\",\"grantPro\":\"Grant PRO Access\",\"userEmail\":\"User Email\",\"durationDays\":\"Duration (days)\",\"planType\":\"Plan Type\",\"monthly\":\"Monthly\",\"yearly\":\"Yearly\",\"lifetime\":\"Lifetime\",\"save\":\"Activate Subscription\"},\"banners\":{\"title\":\"Banner Management\",\"subtitle\":\"Announcement and promotional banners\",\"createBanner\":\"New Banner\",\"bannerTitle\":\"Title\",\"description\":\"Description\",\"image\":\"Image\",\"btnText\":\"Button Text\",\"btnUrl\":\"Target URL\",\"isActive\":\"Active\",\"save\":\"Save\"},\"shop\":{\"title\":\"Digital Store Management\",\"subtitle\":\"Manage avatar frames and store perks\",\"createItem\":\"Create Item\",\"itemName\":\"Item Name\",\"priceCoins\":\"Price (Coins)\",\"category\":\"Category\",\"frames\":\"Avatar Frames\",\"perks\":\"Perks\"},\"notifications\":{\"title\":\"Notification Broadcasts\",\"subtitle\":\"Broadcast announcements to users\",\"create\":\"Compose Notification\",\"subject\":\"Subject\",\"message\":\"Message Body\",\"audience\":\"Audience\",\"allUsers\":\"All Users\",\"proUsers\":\"PRO Users Only\",\"send\":\"Broadcast\"}},\"profilePage\":{\"title\":\"Profile & Settings\",\"subtitle\":\"Manage your personal information, study pace, and device security.\",\"badge\":\"Personal Cabinet\",\"refresh\":\"Refresh\",\"editProfile\":\"Edit Profile\",\"changeAvatar\":\"Change Avatar\",\"studyPlan\":\"Study Plan\",\"activeDevices\":\"Connected Devices\",\"deviceSessions\":\"Session History\",\"revokeAll\":\"Revoke All Other Devices\",\"revoke\":\"Revoke\",\"thisDevice\":\"Current Device\",\"planTitle\":\"JLPT Goal\",\"weeklyGoal\":\"Weekly Study Goal\",\"minutesPerDay\":\"min/day\",\"successUpdated\":\"Profile updated successfully!\",\"userInfo\":{\"avatarTip\":\"Change profile picture\",\"noName\":\"Name not specified\",\"edit\":\"Edit\",\"saved\":\"Saved\",\"role\":\"Role\",\"subStatus\":\"Subscription Status\",\"loading\":\"Loading...\",\"activeDays\":\"Active ({days} days remaining)\",\"standard\":\"Standard\",\"freeTier\":\"Free Tier\",\"manageSub\":\"Manage\",\"upgradePro\":\"Upgrade to Pro 👑\",\"mainGoal\":\"Main Goal\",\"jlptCert\":\"JLPT {level} Certificate\"},\"studyPlanSection\":{\"title\":\"Personal Study Plan\",\"desc\":\"Weekly study hours, daily schedule, and JLPT exam preparation pace.\",\"editPlan\":\"Edit Plan\",\"targetLevel\":\"Target Level\",\"targetMonths\":\"{months}-month plan\",\"weeklyTime\":\"Weekly Time\",\"hoursPerWeek\":\"hrs / week\",\"dailyPace\":\"~{mins} mins daily\",\"jlptExam\":\"JLPT Exam\",\"daysLeft\":\"days left\"},\"devicesSection\":{\"title\":\"Connected Devices\",\"limitDesc\":\"A maximum of 3 devices can be active simultaneously on a single account.\",\"empty\":\"Loading devices or none available...\",\"unknownDevice\":\"Unknown Device\",\"currentDevice\":\"Current Device\",\"active\":\"Active\",\"revokeSession\":\"Revoke Session\"},\"actions\":{\"logout\":\"Log Out\"},\"editModal\":{\"title\":\"Edit Profile\",\"subtitle\":\"Update your first and last name\",\"nameLabel\":\"Full Name\",\"placeholder\":\"e.g. Asomiddin Karshiyev\",\"errRequired\":\"Full name is required\",\"errTooLong\":\"Name must not exceed 80 characters\",\"errGeneral\":\"An error occurred while updating profile\",\"cancel\":\"Cancel\",\"save\":\"Save Changes\",\"saving\":\"Saving...\"},\"framesCard\":{\"badge\":\"Profile Flair\",\"activeBadge\":\"Active Frame Equipped\",\"title\":\"Avatar Frames & Flair\",\"subtitle\":\"Decorate your profile with frames from the store and stand out across the platform.\",\"goToStore\":\"Go to Store\",\"toastEquipped\":\"\\\"{name}\\\" equipped successfully!\",\"toastUnequipped\":\"Frame removed (default view).\",\"toastError\":\"Failed to update frame\",\"livePreview\":\"Live Preview\",\"defaultFrameName\":\"Default (No Frame)\",\"defaultFrameDesc\":\"Standard profile ring\",\"currentlyEquipped\":\"Currently Equipped\",\"equipping\":\"Equipping...\",\"unequip\":\"Remove Frame\",\"equip\":\"Equip to Profile\",\"buyInStore\":\"Buy in Store\",\"collectionTitle\":\"Available Frames Collection\",\"resetDefault\":\"Reset to Default\",\"standard\":\"Default\",\"standardNoFrame\":\"Standard No Frame\",\"standardActive\":\"(Active)\",\"standardDesc\":\"No special decorations\",\"tagActive\":\"Active\",\"tagOwned\":\"Owned\",\"tagInStore\":\"In Store\",\"frames\":{\"FRAME_SAKURA\":{\"name\":\"Sakura Blossom\",\"desc\":\"Japanese spring and delicate cherry blossom petals\"},\"FRAME_SAMURAI\":{\"name\":\"Samurai Blade\",\"desc\":\"Golden metal and katana, symbol of valor\"},\"FRAME_SHOGUN\":{\"name\":\"Shogun Imperial Crown\",\"desc\":\"Supreme imperial crown and glorious honor\"},\"FRAME_CYBERPUNK\":{\"name\":\"Neon Tokyo\",\"desc\":\"Futuristic neon Tokyo cyberpunk aesthetics\"},\"FRAME_FIRE\":{\"name\":\"Fiery Dragon\",\"desc\":\"Blazing power and fiery triumph\"}}},\"avatarModal\":{\"title\":\"Customize Profile Picture\",\"subtitle\":\"Select a picture and click \\\"Save\\\"\",\"userFallback\":\"User\",\"sizeError\":\"Image size must not exceed 5MB\",\"formatError\":\"Only JPEG, PNG, or WEBP formats are accepted\",\"savedUpload\":\"Profile picture saved successfully!\",\"savedGoogle\":\"Google avatar selected successfully!\",\"savedRemove\":\"Picture removed, reverted to default!\",\"errorGeneral\":\"An error occurred during the action\",\"pendingChange\":\"Pending Change (Unsaved)\",\"currentGoogle\":\"Current: Google Picture\",\"currentUpload\":\"Current: Uploaded Picture\",\"currentDefault\":\"Current: Default Gradient\",\"uploadTitle\":\"Upload new picture from device\",\"uploadSub\":\"JPEG, PNG, or WEBP (max 5MB)\",\"uploadSelected\":\"Selected: {name}\",\"badgeSelected\":\"Selected\",\"btnChoose\":\"Choose →\",\"googleTitle\":\"Google Profile Picture\",\"googleSub\":\"Use your Google account avatar\",\"removeTitle\":\"Remove Picture\",\"removeSub\":\"Revert to initial letter gradient\",\"btnReset\":\"Reset\",\"btnCancel\":\"Cancel\",\"btnSave\":\"Save\",\"saving\":\"Saving...\"}},\"lessonRoom\":{\"syllabus\":\"Course Syllabus\",\"vocabulary\":\"Vocabulary (Kotoba)\",\"grammar\":\"Grammar (Bunpou)\",\"practice\":\"Practice (Renshuu)\",\"subtitles\":\"Subtitles\",\"nextLesson\":\"Next Lesson\",\"prevLesson\":\"Previous Lesson\",\"completeAndContinue\":\"Complete & Next\",\"completed\":\"Lesson Completed\",\"notes\":\"Lesson Notes\"},\"examRoom\":{\"title\":\"JLPT Mock Exam Simulator\",\"timeLeft\":\"Time Left\",\"section1\":\"1. Language Knowledge & Kanji\",\"section2\":\"2. Grammar & Reading\",\"section3\":\"3. Listening\",\"submitExam\":\"Submit Exam\",\"confirmSubmit\":\"Are you sure you want to finish and submit your exam?\",\"scoreResult\":\"Your Result\",\"passed\":\"Congratulations! You passed! 🎉\",\"failed\":\"Unfortunately, you did not pass this time.\",\"reviewAnswers\":\"Review Answers\",\"backToTests\":\"Back to Test List\"},\"teacher\":{\"sidebar\":{\"dashboard\":\"Dashboard\",\"courses\":\"My Courses & Lessons\",\"tests\":\"Tests & Questions\",\"students\":\"My Students\",\"announcements\":\"Announcements\"},\"header\":{\"dashboard\":\"Teacher Dashboard\",\"dashboardSub\":\"Statistics, activity, and quick actions\",\"courses\":\"My Courses & Lessons\",\"coursesSub\":\"Manage your assigned courses, modules, and learning materials\",\"tests\":\"Tests & Questions\",\"testsSub\":\"Mock exams and course question banks\",\"students\":\"My Students\",\"studentsSub\":\"Student progress tracking and feedback\",\"announcements\":\"Announcements\",\"announcementsSub\":\"Broadcast news and notices to enrolled students\"}},\"landing\":{\"nav\":{\"demo\":\"Trial lesson\",\"katakana\":\"Name in Japanese\",\"levels\":\"Levels\",\"pricing\":\"Pricing\",\"faq\":\"FAQ\",\"login\":\"Sign in\"},\"hero\":{\"eyebrow\":\"日本語を、みんなで\",\"badge\":\"Japanese & JLPT Learning Platform\",\"titleStart\":\"Your road to Japan starts with \",\"titleHighlight\":\"language\",\"titleEnd\":\"\",\"sub\":\"Structured JLPT N5–N1 preparation. 10 minutes a day: lessons, Kitsune AI speaking, and realistic mock exams.\",\"ctaPrimary\":\"Start for free\",\"ctaSecondary\":\"Try for 1 minute\",\"goalLabel\":\"Today's goal\",\"goalValue\":\"10 minutes\",\"levelRange\":\"JLPT N5 → N1\",\"wordMeaning\":\"arigatou · thank you\",\"streakBadge\":\"Daily streak\",\"trustItems\":[\"N5 → N1 curriculum\",\"Kitsune AI speaking\",\"JLPT mock exams\",\"Uzbek & Russian support\"]},\"levels\":{\"heading\":\"Every level — a new summit\",\"sub\":\"From your very first kana to fluent business Japanese. Click any step to explore its roadmap.\",\"activeNote\":\"Courses and mock tests are live on the platform. Select any level to inspect details.\",\"kanjiLabel\":\"Kanji\",\"wordsLabel\":\"Vocabulary\",\"hoursLabel\":\"Study hours\",\"startBtn\":\"Start at this level\",\"readyLabel\":\"Ready\",\"soonLabel\":\"Coming soon\",\"grammarLabel\":\"Grammar & Tests\"},\"promo\":{\"cardTop\":\"2 mo Premium\",\"cardJp\":\"合格おめでとう\",\"heading\":\"Passed the JLPT? Get 2 months of Premium free!\",\"body\":\"Studied with Minna.uz and earned your JLPT certificate? Send it to us and unlock 2 full months of Premium at no cost.\",\"cta\":\"Submit certificate\",\"modalTitle\":\"Submit your JLPT certificate\",\"modalBody\":\"Congratulations! Send a photo or PDF of your official JLPT certificate to our support team and receive 2 months of Premium within 24 hours.\",\"modalSteps\":[\"Prepare your certificate photo and your Minna.uz account email\",\"Send via Telegram (@Mira1_08) or email ogabekqodirov2005@gmail.com\",\"Once verified, 60 days of Premium are added free of charge\"],\"modalClose\":\"Close\",\"telegramBtn\":\"Send on Telegram\"},\"bento\":{\"heading\":\"Learn without boredom\",\"sub\":\"Game mechanics, spaced repetition, and AI coaching turn Japanese study into a daily habit you enjoy.\",\"cards\":{\"games\":{\"title\":\"Learn through games\",\"body\":\"Master words and kanji by playing. It feels like a game, never a chore.\"},\"mock\":{\"title\":\"JLPT mock exams\",\"body\":\"True exam format: vocabulary, grammar, reading, and listening under real timers.\"},\"video\":{\"title\":\"Video + 3-language subtitles\",\"body\":\"Watch Japanese lessons with instant Uzbek, Russian, or English subtitles.\"},\"kitsune\":{\"title\":\"Speak with Kitsune Sensei\",\"body\":\"24/7 AI speaking practice (kaiwa) — build confidence with zero pressure.\",\"q1\":\"お名前は？\",\"a1\":\"マディナです。\",\"q2\":\"いいですね！\"},\"coins\":{\"title\":\"Earn coins, unlock rewards\",\"body\":\"Collect coins as you study and spend them in the Minna store.\",\"shopBtn\":\"Store\",\"buyBtn\":\"Redeem\"},\"vocab\":{\"title\":\"Memorize vocabulary faster\",\"body\":\"Smart flashcards focus extra review time on the words you find tricky.\",\"meaning\":\"manabu · to learn\"}}},\"why\":{\"eyebrow\":\"Why Minna.uz?\",\"heading\":\"Playful like a game. Thorough like an academy.\",\"sub\":\"Daily habit loops inspired by Duolingo paired with structured JLPT mentorship.\",\"items\":[{\"badge\":\"Daily habit\",\"title\":\"10-minute micro-lessons\",\"body\":\"Short, memorable exercises replace long lectures. Keep your streak alive and earn XP every day.\"},{\"badge\":\"Smart feedback\",\"title\":\"AI that fixes mistakes live\",\"body\":\"Kitsune Sensei analyzes your pronunciation, pitch, and grammar in real time.\"},{\"badge\":\"Clear goal\",\"title\":\"From zero to JLPT certified\",\"body\":\"Every lesson brings you closer to studying, scholarships, or working in Japan.\"}]},\"countdown\":{\"headingSuffix\":\" JLPT is coming up\",\"daysLabel\":\"days left\",\"datePrefix\":\"Next official exam date:\",\"cta\":\"Start preparing today\"},\"flashcard\":{\"heading\":\"Flip the card\",\"sub\":\"Test yourself on your first Japanese words right now\",\"wordCounter\":\"word\",\"guessHint\":\"Guess the meaning\",\"showMeaning\":\"Show meaning\",\"showWord\":\"Show Japanese\",\"listen\":\"Listen\",\"cards\":[{\"jp\":\"こんにちは\",\"reading\":\"konnichiwa\",\"meaning\":\"Hello\",\"example\":\"こんにちは、お元気ですか？\"},{\"jp\":\"ありがとう\",\"reading\":\"arigatou\",\"meaning\":\"Thank you\",\"example\":\"手伝ってくれてありがとう！\"},{\"jp\":\"頑張って\",\"reading\":\"ganbatte\",\"meaning\":\"Good luck / Do your best\",\"example\":\"試験、頑張ってね！\"},{\"jp\":\"日本語\",\"reading\":\"nihongo\",\"meaning\":\"Japanese language\",\"example\":\"日本語を勉強しています。\"},{\"jp\":\"夢\",\"reading\":\"yume\",\"meaning\":\"Dream\",\"example\":\"私の夢は日本へ行くことです。\"}]},\"katakana\":{\"heading\":\"Your name in Japanese\",\"sub\":\"Type in Latin letters\",\"placeholder\":\"e.g. Madina\",\"copy\":\"Copy\",\"copied\":\"Copied!\",\"listen\":\"Pronounce\",\"footnote\":\"Phonetic Katakana approximation. Screenshot and share it with friends.\"},\"pricing\":{\"heading\":\"Choose your plan\",\"sub\":\"Start free and upgrade to Monthly Pro or Learn with a Teacher whenever you're ready.\",\"popularTag\":\"With a teacher\",\"giftLabel\":\"Gift: \\\"Shogun Imperator Toji\\\" golden profile frame\",\"plans\":{\"free\":{\"title\":\"Free\",\"price\":\"0 UZS\",\"period\":\"/ forever\",\"desc\":\"Starter plan to begin Japanese independently and explore the platform.\",\"features\":[\"Complete Hiragana & Katakana scripts\",\"Minna no Nihongo N5 (lessons 1–5)\",\"Core vocabulary & grammar drills\",\"Daily AI Sensei trial questions\"],\"cta\":\"Start for free\"},\"monthly\":{\"title\":\"Monthly Pro\",\"price\":\"99,000 UZS\",\"period\":\"/ month\",\"desc\":\"50% off — 99,000 UZS instead of 199,000 UZS. Full access to everything on the site.\",\"features\":[\"All JLPT N5, N4, N3 lessons\",\"All audio & video lessons\",\"Unlimited AI Speaking (Kaiwa) practice\",\"All mini-games & exercises\",\"Mock exams & leaderboard\",\"Downloadable PDF study guides\",\"Daily-updated vocabulary database\",\"Ad-free experience\"],\"cta\":\"Choose Monthly Pro\"},\"annual\":{\"title\":\"Learn with a Teacher\",\"price\":\"1,000,000 UZS\",\"period\":\"/ month\",\"desc\":\"Everything included plus a personal teacher — intensive preparation every month.\",\"features\":[\"Live online lessons with a personal teacher\",\"Individual study plan with your teacher\",\"Weekly progress review with your teacher\",\"Everything in Monthly Pro\",\"Unlimited AI Speaking (Kaiwa) practice\",\"All audio & video lessons\",\"Downloadable PDF study guides\",\"Study & work in Japan consultation\",\"Priority 24/7 support\"],\"cta\":\"Start with a Teacher\"}},\"tableHeaders\":[\"Feature\",\"Free\",\"Monthly Pro\",\"With a Teacher\"],\"rows\":[[\"Hiragana & Katakana\",\"✓\",\"✓\",\"✓\"],[\"N5 starter lessons (1–5)\",\"✓\",\"✓\",\"✓\"],[\"All lessons & videos\",\"—\",\"✓\",\"✓\"],[\"JLPT mock exams\",\"—\",\"✓\",\"✓\"],[\"Kitsune AI Sensei\",\"Trial\",\"Unlimited\",\"Unlimited\"],[\"PDF guides\",\"—\",\"✓\",\"✓\"],[\"Lessons with a personal teacher\",\"—\",\"—\",\"✓\"]],\"payments\":\"Payme · Click · Uzum Bank · Visa · Mastercard\"},\"faq\":{\"heading\":\"Frequently asked questions\",\"items\":[{\"q\":\"Can I start from complete zero?\",\"a\":\"Yes. Courses begin from step one — Hiragana and Katakana writing and reading.\"},{\"q\":\"How long does it take to reach JLPT N5?\",\"a\":\"About 300–350 hours of study. Practicing 30–60 minutes daily prepares most learners within 4–6 months.\"},{\"q\":\"How do I pay?\",\"a\":\"You can pay securely in seconds with Payme, Click, Uzum Bank, Visa, or Mastercard.\"},{\"q\":\"Can I use the platform without paying?\",\"a\":\"Yes. The Free plan gives ongoing access to Kana lessons, N5 starter lessons, and daily practice.\"},{\"q\":\"How do store coins and promo vouchers work?\",\"a\":\"Coins earned from lessons and tests can be redeemed in the store for discount vouchers toward any Pro or VIP plan.\"}]},\"bottomCta\":{\"heading\":\"Dreams can wait. Your first word is today.\",\"sub\":\"Join thousands of learners and speak your first Japanese phrase in 1 minute.\",\"cta\":\"Start for free\"},\"footer\":{\"tagline\":\"Japanese learning platform for Uzbekistan. Built in Tashkent.\",\"platformTitle\":\"Platform\",\"contactTitle\":\"Contact\",\"legalTitle\":\"Legal\",\"platformLinks\":[{\"label\":\"Games\",\"href\":\"#features\"},{\"label\":\"Mock tests\",\"href\":\"#levels\"},{\"label\":\"Video lessons\",\"href\":\"#features\"},{\"label\":\"Kitsune Sensei\",\"href\":\"#features\"},{\"label\":\"Pricing\",\"href\":\"#pricing\"}],\"contactItems\":{\"email\":\"ogabekqodirov2005@gmail.com\",\"telegramLabel\":\"Contact: @Mira1_08\",\"telegramHref\":\"https://t.me/Mira1_08\",\"channelLabel\":\"Channel: @yapontilini_organamiz\",\"channelHref\":\"https://t.me/yapontilini_organamiz\",\"city\":\"Tashkent, Uzbekistan\"},\"legalLinks\":[{\"label\":\"Terms of service\",\"href\":\"#faq\"},{\"label\":\"Public offer\",\"href\":\"#pricing\"},{\"label\":\"Privacy policy\",\"href\":\"#faq\"},{\"label\":\"Payment terms\",\"href\":\"#pricing\"}],\"rights\":\"© 2026 Minna.uz. All rights reserved.\",\"telegramFloating\":\"Telegram\"}}}");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/i18n/locales/ja.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = JSON.parse("{\"onboarding\":{\"wizard\":{\"back\":\"戻る\",\"next\":\"次へ\",\"step\":\"{current} / {total}\",\"welcome\":{\"badge\":\"Minnaへようこそ\",\"title\":\"こんにちは！Minnaです。一緒に学習計画を作りましょう。\",\"sub\":\"いくつかの短い質問に答えると、ホーム、コース、練習があなた専用に最適化されます。\",\"nameLabel\":\"お名前（任意）\",\"namePlaceholder\":\"例: アジザ\",\"start\":\"はじめましょう\",\"perk1\":\"パーソナルレベル\",\"perk2\":\"最適なコース\",\"perk3\":\"日々の計画\"},\"japan\":{\"eyebrow\":\"質問 1\",\"title\":\"日本に興味を持ったきっかけは？\",\"sub\":\"この回答をもとに毎日の練習とおすすめが構成されます。\",\"options\":{\"career\":\"仕事・キャリア\",\"culture\":\"アニメ・マンガ・文化\",\"study\":\"大学・留学\",\"travel\":\"旅行・生活\",\"family\":\"家族・友人\",\"language\":\"言語習得\"}},\"goal\":{\"eyebrow\":\"質問 2\",\"title\":\"日本語の主な目標は何ですか？\",\"sub\":\"目標によって週の学習リズムが決まります。\",\"options\":{\"jlpt\":\"JLPT合格\",\"work\":\"日本での就労\",\"anime\":\"字幕なしでアニメ鑑賞\",\"travel\":\"自由な日本旅行\",\"university\":\"日本の大学進学\",\"communication\":\"日常会話\"}},\"level\":{\"eyebrow\":\"質問 3\",\"title\":\"現在のレベルはどこですか？\",\"sub\":\"素直にお答えください。最適なスタート地点を設定します。\",\"options\":{\"beginner\":\"完全な初心者\",\"kana\":\"かなが読める\",\"n5\":\"N5レベル\",\"n4\":\"N4レベル\",\"n3\":\"N3以上\"},\"beginnerDesc\":\"ひらがな・カタカナもこれから学習します。\",\"kanaDesc\":\"文字は読めますが文法は初めてです。\",\"n5Desc\":\"基礎文法と100以上の漢字がわかります。\",\"n4Desc\":\"日常会話を理解できます。\",\"n3Desc\":\"複雑な文章も読めます。\"},\"pace\":{\"eyebrow\":\"質問 4\",\"title\":\"週にどれくらい時間を使えますか？\",\"sub\":\"スケジュールに合わせて設定されます（後で変更可能）。\",\"hours\":\"週 {hours} 時間\",\"daily\":\"1日約 {minutes} 分\",\"light\":\"マイペース\",\"balanced\":\"バランス良く\",\"serious\":\"しっかり\",\"intense\":\"集中集中\",\"rhythmTitle\":\"どの時間帯が都合良いですか？\",\"rhythms\":{\"morning\":\"朝\",\"afternoon\":\"昼\",\"evening\":\"夕方・夜\",\"night\":\"深夜\",\"flexible\":\"柔軟に\"}},\"result\":{\"eyebrow\":\"準備完了！\",\"title\":\"あなた専用の学習計画が完成しました\",\"sub\":\"Minnaが毎日あなたに合わせてサポートします。\",\"levelLabel\":\"目標レベル\",\"courseLabel\":\"メインコース\",\"weeklyLabel\":\"週間目標\",\"dailyLabel\":\"日間目標\",\"monthsLabel\":\"達成期間\",\"months\":\"{count} ヶ月\",\"changeLevel\":\"レベルを変更\",\"summaryTitle\":\"この計画の理由\",\"summary\":\"あなたの目標と利用可能時間に基づいて自動選定されました。メインコースはコース一覧からいつでも変更できます。\",\"submit\":\"学習計画を開始する\",\"saving\":\"保存中...\",\"error\":\"計画の保存に失敗しました。もう一度お試しください。\",\"greeting\":\"ようこそ、{name}さん！\",\"greetingAnon\":\"ようこそ！\",\"autoNote\":\"現在の知識に基づいてレベルが推せんされました。\"}},\"hero\":{\"greetingMorning\":\"おはようございます\",\"greetingDay\":\"こんにちは\",\"greetingEvening\":\"こんばんは\",\"greetingNight\":\"お疲れ様です\",\"sub\":\"今日の小さな一歩が明日の大きな成果に。Minnaが一緒にいます。\",\"level\":\"あなたのレベル\",\"mainCourse\":\"メインコース\",\"weeklyGoal\":\"週間目標\",\"streak\":\"連続日数\",\"coins\":\"コイン\",\"continue\":\"レッスンを続ける\",\"startCourse\":\"コースを開始\",\"changeCourse\":\"コースを変更\",\"changeLevel\":\"レベル変更\",\"roadmap\":\"レベルロードマップ\",\"roadmapSub\":\"現在地\",\"today\":\"今日のミッション\",\"todaySub\":\"3つの小さなタスクでストリークを維持しましょう。\",\"missionLesson\":\"レッスンを1つ完了する\",\"missionWords\":\"新しい単語を10個覚える\",\"missionTest\":\"演習またはテストを1つ解く\",\"missionDone\":\"完了\",\"missionTodo\":\"未完了\",\"missionOpen\":\"スタート\",\"examCountdown\":\"JLPT試験まで\",\"days\":\"日\",\"weeklyRhythm\":\"週間リズム\",\"thisWeek\":\"今週\",\"goalOf\":\"{done} / {goal} 時間\",\"nextLesson\":\"次のレッスン\",\"openPlan\":\"計画を調整\",\"allCourses\":\"全コース一覧\",\"levelProgress\":\"レベル進捗\",\"planReady\":\"計画が有効です\",\"seePlan\":\"計画を見る\",\"goalPrefix\":\"目標\",\"rhythmPrefix\":\"リズム\",\"motivation\":\"1日20分で年間120時間。Minnaが進捗をしっかり見守ります。\",\"missionComplete\":\"今日の全ミッション完了！\",\"missionProgress\":\"{done} / {total} 完了\"},\"courses\":{\"mainBadge\":\"メインコース\",\"makeMain\":\"メインコースにする\",\"mainHint\":\"ホーム画面がこのコースに切り替わります\",\"changing\":\"変更中...\",\"changed\":\"{title} をメインコースに設定しました\",\"changeError\":\"コースの変更に失敗しました。もう一度お試しください。\",\"yourLevel\":\"あなたのレベル\",\"filterHint\":\"全コースにアクセス可能です。いつでも切り替えられます。\",\"allCourses\":\"全コース\",\"mainCourseAction\":\"メインコース\",\"selectMainAria\":\"コースをメインに設定\"}},\"nav\":{\"levels\":\"レベル\",\"practice\":\"練習\",\"kids\":\"キッズ\",\"premium\":\"プレミアム\",\"schools\":\"教育機関向け\",\"getStarted\":\"始める\",\"language\":\"言語\"},\"hero\":{\"titleA\":\"ゼロから\",\"titleB\":\"流暢な日本語へ。\",\"sub\":\"JLPTの全レベルに対応したオールインワン学習プラットフォーム。本番形式の模擬試験、ビデオ講座、AIによる発音判定を搭載。\",\"cta1\":\"無料で始める\",\"cta2\":\"レベルチェックテストを受ける →\",\"stats\":[\"人のアクティブ学習者\",\"つのJLPTレベル\",\"の発音精度\",\"問の試験問題\"]},\"levels\":{\"eyebrow\":\"ロードマップ\",\"heading\":\"5つのレベル、確かなステップ。\",\"kanji\":\"漢字\",\"words\":\"語彙\",\"hours\":\"学習時間\",\"items\":[{\"title\":\"最初の100日\",\"blurb\":\"ひらがな、カタカナ、そして103の基本漢字。食事の注文、自己紹介、駅の案内表示が読めるようになります。\"},{\"title\":\"日常会話\",\"blurb\":\"普通形、テ形接続、カジュアルな会話。身近なトピックのゆっくりした会話を理解し、簡単なメッセージが書けます。\"},{\"title\":\"中級への架け橋\",\"blurb\":\"多くの学習者がつまずく重要なステップ。敬語の基礎、ニュースの見出し、自然なスピードでの聞き取りをマスターします。\"},{\"title\":\"ビジネス対応\",\"blurb\":\"ビジネスメール、面接の受け答え、記事の読解。日本の企業が最も求める実用的なレベルです。\"},{\"title\":\"字幕なしで理解\",\"blurb\":\"論説文、方言、学術的な講義の理解。頭の中で翻訳せず、日本語のまま思考できるようになります。\"}]},\"practice\":{\"eyebrow\":\"実践トレーニング\",\"heading\":\"試験当日に必要なすべてを、無駄なく凝縮。\",\"speech\":{\"eyebrow\":\"AI発音判定\",\"title\":\"まるで専任講師のように聞き取る。\",\"body\":\"フレーズを発声してください。ピッチアクセント、母音の長さ、リズムをリアルタイムで分析し、改善点を的確に指摘します。\"},\"streak\":{\"eyebrow\":\"連続学習記録\",\"title\":\"毎日の12分が、週末の12時間を超える。\",\"strong\":\"27日連続達成中。\",\"body\":\"レッスン、テスト、ミニゲームで獲得したXPが毎日のモチベーションに繋がります。\"},\"tests\":{\"eyebrow\":\"問題バンク\",\"title\":\"JLPT本番同様の環境。\",\"body\":\"公式出題基準に沿った2,800問を収録。制限時間管理から採点基準まで本番を完全再現。\",\"rows\":[\"言語知識\",\"読解\",\"聴解\"]},\"video\":{\"eyebrow\":\"ビデオ講座\",\"title\":\"合格実績を持つ講師陣が解説。\",\"body\":\"文字の書き順から敬語まで412本の講座を収録。字幕内のテキスト検索にも対応しています。\"}},\"kids\":{\"eyebrow\":\"Minna ABC · 8〜13歳対象\",\"heading\":\"勉強ではなく、遊び感覚で自然と身につく。\",\"body\":\"文字より先に「音」から始め、既習の文字を活用した絵本ストーリーで定着。保護者向けに毎週の成長レポートをお届けします。\",\"caption\":\"指でなぞる書き順練習。1週間で46文字をマスター。\",\"items\":[[\"フォニックス\",\"文字の前に音から。初日から声に出して読めるようになります。\"],[\"ストーリーモード\",\"次の章が待ち遠しくなる、38編のイラスト付きリーダー。\"],[\"運筆・書き順\",\"ガイド線と即時判定で、正しい書き順が身につきます。\"]]},\"premium\":{\"eyebrow\":\"プレミアムプラン\",\"heading\":\"年額払いで、いつでも好きなだけ学べる。\",\"monthly\":\"月額\",\"yearly\":\"年額\",\"perYear\":\"年\",\"perMonth\":\"月\",\"free\":\"無料\",\"trial\":\"7日間の無料体験を始める\",\"choose\":\"プランを選択\",\"footnote\":\"目標レベルに合格した場合、翌年のプレミアムは無料。いつでも設定から解約可能です。\",\"plans\":[{\"note\":\"学習スタートに最適な基本プラン\",\"features\":[\"N5レッスンコース\",\"月3回の模擬試験\",\"連続記録とXP獲得\",\"コミュニティQ&A\"]},{\"note\":\"全ライブラリが無制限・広告なし\",\"features\":[\"JLPT全5レベルに対応\",\"2,800問の全問題バンク\",\"無制限のAI発音判定\",\"412本のビデオ講座（オフライン対応）\",\"全ミニゲームのアンロック\",\"コース修了証の発行\"]},{\"note\":\"最大4名まで利用可能なファミリープラン\",\"features\":[\"SUPERMINNAの全機能\",\"子ども向けMinna ABC\",\"保護者向け進度レポート\",\"一括請求\"]}]},\"schools\":{\"eyebrow\":\"教育機関・スクール向け\",\"heading\":\"すべてのクラスをひとつのダッシュボードで管理。\",\"demo\":\"デモをリクエスト\",\"overview\":\"クラス受講状況\",\"updated\":\"2026年秋 · 4分前に更新\",\"columns\":[\"スクール名\",\"所在地\",\"受講生数\",\"コース\",\"合格率\"],\"cities\":[\"タシュケント\",\"サマルカンド\",\"ブハラ\",\"全国\"],\"mixed\":\"混合\"},\"footer\":{\"heading\":\"最初の一歩は、ここから。\",\"cta1\":\"無料で始める\",\"cta2\":\"レベル一覧を見る\",\"tagline\":\"世界中の学習者のための日本語教育プラットフォーム。\",\"columns\":[{\"title\":\"学習\",\"links\":[\"JLPT N5\",\"JLPT N4\",\"JLPT N3\",\"JLPT N2\",\"JLPT N1\",\"Minna ABC\"]},{\"title\":\"製品\",\"links\":[\"模擬試験\",\"動画講座\",\"発音判定\",\"ミニゲーム\"]},{\"title\":\"企業情報\",\"links\":[\"会社概要\",\"合格実績\",\"サポートセンター\",\"お問い合わせ\"]},{\"title\":\"法的表記\",\"links\":[\"利用規約\",\"特定商取引法に基づく表記\",\"プライバシーポリシー\",\"決済について\"]}],\"rights\":\"© 2026 Minna.Uz. All rights reserved.\",\"address\":\"Tashkent, Uzbekistan · ogabekqodirov2005@gmail.com\"},\"auth\":{\"back\":\"ホーム\",\"title\":\"ようこそ！\",\"sub\":\"パスワード不要。1分でログインまたは新規登録できます。\",\"brandLine1\":\"日本への道は\",\"brandLine2\":\"ここから。\",\"brandSub\":\"ログインも新規登録も — 連続記録、レベル、テスト、AI講師がひとつに。\",\"badge\":\"日本語・JLPTプラットフォーム\",\"perks\":[\"N5〜N1の体系的なプログラム\",\"AI先生との会話し放題\",\"すべての端末で同期\"],\"foxLine\":\"いっしょに がんばろう！\",\"freeNote\":\"登録は無料 — カード不要です。\",\"devCode\":\"開発用コード：\",\"google\":\"Googleでログイン\",\"or\":\"または\",\"emailLabel\":\"メールアドレス\",\"emailPlaceholder\":\"you@example.com\",\"emailInvalid\":\"有効なメールアドレスを入力してください。\",\"sendCode\":\"認証コードを送信\",\"sending\":\"送信中…\",\"codeTitle\":\"受信トレイをご確認ください\",\"codeSub\":\"6桁の認証コードを以下のアドレスに送信しました:\",\"codeIncomplete\":\"6桁の数字をすべて入力してください。\",\"codeWrong\":\"コードが正しくありません。再入力してください。\",\"verify\":\"認証して続ける\",\"verifying\":\"認証中…\",\"resend\":\"コードを再送信\",\"resendIn\":\"再送信可能まであと\",\"seconds\":\"秒\",\"changeEmail\":\"別のメールアドレスを使用\",\"successTitle\":\"ログイン完了\",\"successSub\":\"ダッシュボードに移動しています…\",\"terms\":\"続けることで、利用規約およびプライバシーポリシーに同意したものとみなされます。\",\"callbackLoading\":\"Googleアカウントでログイン中...\",\"callbackChecking\":\"セッションを確認しています。少々お待ちください\",\"callbackError\":\"ログインエラー\",\"backToLogin\":\"ログイン画面に戻る\"},\"notFound\":{\"title\":\"ページが見つかりません。\",\"sub\":\"リンクが無効であるか、ページが移動された可能性があります。\",\"home\":\"ホームに戻る\"},\"dash\":{\"search\":\"検索…\",\"collapse\":\"サイドバーを折りたたむ\",\"menu\":\"メニュー\",\"nav\":[\"ホーム\",\"コース\",\"JLPT\",\"プレミアム\",\"プロフィール\"],\"tabs\":[\"ホーム\",\"語彙\",\"ゲーム\",\"読解\",\"漢字\",\"ショップ\",\"翻訳ツール\",\"AI講師\",\"プレミアム\"],\"pageTitle\":\"ホーム\",\"expand\":\"フォーカスモード\",\"soon\":{\"title\":\"この機能は近日公開予定です\",\"body\":\"現在準備中です。ホームから毎日の学習を続けましょう。\",\"back\":\"ホームに戻る\"},\"goal\":{\"title\":\"目標達成まであと少し！\",\"level\":\"レベル\",\"continue\":\"続ける\"},\"admin\":\"管理者パネル\",\"logout\":\"ログアウト\",\"hero\":{\"chip\":\"今日の目標\",\"title\":\"JLPT合格への準備はできていますか？\",\"sub\":\"本番形式のテストと毎日のドリルで、N5からN1まで段階的に日本語をマスター。\",\"cta1\":\"レッスンを開始\",\"cta2\":\"今週の計画を立てる\"},\"levelLabels\":[\"入門レベル\",\"基礎レベル\",\"中級レベル\",\"上級レベル\",\"最上級レベル\"],\"calendar\":{\"title\":\"学習カレンダー\",\"streakDays\":\"{streakDays}日連続\",\"streakUnit\":\"日連続\",\"weekdays\":[\"月\",\"火\",\"水\",\"木\",\"金\",\"土\",\"日\"],\"months\":[\"1月\",\"2月\",\"3月\",\"4月\",\"5月\",\"6月\",\"7月\",\"8月\",\"9月\",\"10月\",\"11月\",\"12月\"],\"done\":\"完了\",\"missed\":\"未達成\",\"today\":\"今日\",\"activeDays\":\"アクティブ日数: {active}/{total}\",\"bannerTitle\":\"毎日の連続記録カレンダー\",\"currentStreak\":\"現在の連続記録: {streakDays}日\",\"prev\":\"前月\",\"next\":\"次月\"},\"progress\":{\"title\":\"全体の進捗\",\"period\":\"今週\",\"todayLabel\":\"本日の学習時間\",\"goalLabel\":\"週間目標\"},\"stats\":{\"streak\":\"連続日数\",\"wordsLearned\":\"学習した単語\",\"lessonsCompleted\":\"完了したレッスン\",\"levelGoal\":\"対策\",\"daysSuffix\":\"日\",\"itemsSuffix\":\"語\"},\"countdown\":{\"untilExam\":\"JLPT {season} 試験まで\",\"title\":\"時間は刻々と進んでいます！定期的に復習しましょう。\",\"officialDate\":\"公式試験日:\",\"mockTestBtn\":\"模擬テスト\",\"units\":{\"days\":\"日\",\"hours\":\"時間\",\"minutes\":\"分\",\"seconds\":\"秒\"}},\"banner\":{\"weeklyGoalTag\":\"週間目標\",\"weeklyGoalTitle\":\"週間計画の進捗はいかがですか？\",\"weeklyGoalDesc\":\"今週の計画の{percent}%を達成しました。目標達成まであと少しです！\",\"details\":\"詳細を見る\",\"dismiss\":\"バナーを閉じる\",\"prevSlide\":\"前のスライド\",\"nextSlide\":\"次のスライド\",\"slide\":\"スライド\",\"announcement\":\"お知らせ\",\"go\":\"移動\",\"understood\":\"了解\"},\"activeCourse\":{\"badge\":\"現在のコース\",\"defaultTitle\":\"みんなの日本語 I (N5)\",\"lessonsCount\":\"{completed} / {total} レッスン\",\"nextLesson\":\"次のレッスン:\",\"defaultNextLesson\":\"第1課: はじめましてと基本\",\"defaultCategory\":\"文法\",\"progress\":\"コース進捗率\",\"goToLesson\":\"レッスンへ進む\"},\"testsWidget\":{\"eyebrow\":\"試験\",\"title\":\"JLPT 模擬テスト\",\"all\":\"すべて\",\"allTestsBtn\":\"すべてのテスト\",\"examTitle\":\"JLPT {season} 試験\",\"daysRemaining\":\"残り{days}日\",\"historyTitle\":\"受験履歴\",\"attempts\":\"{count}回の受験\",\"emptyTitle\":\"まだ模擬テストを受けていません\",\"emptyDesc\":\"本番形式のテストを解いて実力を試してみましょう。\",\"takeTestBtn\":\"テストを受ける\",\"today\":\"今日\",\"yesterday\":\"昨日\",\"daysAgo\":\"{days}日前\",\"minutes\":\"分\",\"passed\":\"合格\",\"failed\":\"不合格\",\"viewResults\":\"結果と分析を見る\"},\"progressWidget\":{\"title\":\"全体の進捗\",\"period\":\"今週\",\"todayStudyTime\":\"本日の学習時間\",\"hourUnit\":\"h\",\"minUnit\":\"m\",\"weeklyGoal\":\"週間目標 ({hours}時間)\"},\"studyPlanModal\":{\"titleWelcome\":\"ようこそ · オンボーディング\",\"titleEdit\":\"学習プラン設定\",\"stepSuffix\":\"ステップ\",\"step1Title\":\"目標のJLPTレベルを選択\",\"step2Title\":\"週に何時間勉強しますか？\",\"step3Title\":\"目標期間と試験日程\",\"step1Desc\":\"目指すレベルを選択してください。ダッシュボードや教材が最適化されます:\",\"step2Desc\":\"継続は力なり。無理のないペースを選びましょう:\",\"step3Desc\":\"いつ頃試験を受ける予定ですか？\",\"recommended\":\"おすすめ\",\"approxHours\":\"≈ {hours}時間\",\"summaryTitle\":\"あなたの最終プラン\",\"summaryGoal\":\"目標\",\"summaryWeekly\":\"週間\",\"summaryDaily\":\"1日あたり\",\"hoursSuffix\":\"時間\",\"minSuffix\":\"分\",\"back\":\"戻る\",\"next\":\"次へ\",\"saving\":\"保存中...\",\"savePlan\":\"プランを確定する\"},\"courses\":{\"title\":\"前回の続きから再開\",\"items\":[[\"1週間でマスターするひらがな\",\"全12回中 第6回\"],[\"N5漢字 · 第3セット\",\"全9回中 第2回\"],[\"N4聴解トレーニング\",\"全14回中 第8回\"]]}},\"profile\":{\"title\":\"プロフィール\",\"joined\":\"登録日:\",\"edit\":\"プロフィールを編集\",\"stats\":[[\"受験回数\",\"24回\"],[\"合格回数\",\"19回\"],[\"平均スコア\",\"142/180点\"],[\"最長連続日数\",\"41日\"]],\"history\":{\"title\":\"テスト履歴\",\"sub\":\"すべての受験結果はJLPT基準で自動採点されています。\",\"filters\":[\"すべて\",\"合格\",\"不合格\"],\"columns\":[\"日時\",\"テスト名\",\"レベル\",\"スコア\",\"結果\",\"所要時間\"],\"passed\":\"合格\",\"failed\":\"不合格\",\"empty\":\"該当する履歴はありません。\",\"more\":\"もっと見る\",\"names\":[\"総合模擬試験\",\"言語知識\",\"聴解\",\"読解\",\"漢字スプリント\",\"文法ドリル\"]},\"devices\":{\"title\":\"ログイン中のデバイス\",\"sub\":\"現在ログイン中の端末一覧。\",\"current\":\"このデバイス\",\"lastActive\":\"最終アクセス\",\"now\":\"現在\",\"revoke\":\"ログアウト\",\"revokeAll\":\"他の全デバイスからログアウト\",\"empty\":\"他のデバイスはありません。\"}},\"video\":{\"title\":\"ビデオ講座\",\"sub\":\"動画を見て、字幕を読み、声に出してリピートしましょう。\",\"search\":\"レッスンを検索\",\"all\":\"すべて\",\"empty\":\"該当するレッスンが見つかりませんでした。\",\"lessons\":\"レッスン\",\"minutes\":\"分\",\"views\":\"回再生\",\"back\":\"すべての動画\",\"watchNext\":\"次のレッスン\",\"transcript\":{\"title\":\"スクリプト / 字幕\",\"sub\":\"行をタップするとその位置にスキップします。\",\"bilingual\":\"日本語テキストも表示\",\"auto\":\"再生に合わせて追従\",\"empty\":\"このレッスンの字幕は準備中です。\"}},\"plans\":{\"title\":\"プレミアム\",\"sub\":\"すべてのレベル、すべての試験、すべての動画が見放題。\",\"monthly\":\"月払い\",\"yearly\":\"年払い\",\"save\":\"20%お得\",\"perMonth\":\"/月\",\"billedYearly\":\"年額一括払い\",\"currency\":\"UZS\",\"current\":\"現在のプラン\",\"choose\":\"アップグレード\",\"popular\":\"一番人気\",\"names\":[\"無料プラン\",\"プレミアム\",\"ファミリー\"],\"notes\":[\"まずは気軽に日本語学習を始めたい方に\",\"すべての講座・機能を広告なしで利用可能\",\"最大4つのアカウントで共有可能\"],\"highlights\":[[\"N5基本レッスン\",\"月3回のテスト\",\"連続記録とXP獲得\"],[\"全5レベル完全対応\",\"2,800問の問題バンク\",\"AI発音判定（無制限）\",\"動画オフライン保存\"],[\"プレミアムの全機能\",\"子ども向けMinna ABC\",\"保護者向けダイジェスト\",\"一括請求\"]],\"compare\":{\"title\":\"プラン比較\",\"columns\":[\"機能\",\"無料\",\"プレミアム\",\"ファミリー\"],\"rows\":[\"JLPT N5〜N1対応\",\"字幕付きビデオ講座\",\"本番形式の模擬試験\",\"AI発音判定\",\"オフラインダウンロード\",\"子ども向けコース (Minna ABC)\",\"最大4アカウント\",\"修了認定証\"]},\"guarantee\":\"受講したレベルに合格すれば、翌年のプレミアムが無料。いつでも解約可能です。\",\"faq\":{\"title\":\"よくある質問\",\"items\":[[\"いつでも解約できますか？\",\"はい。設定からいつでも解約でき、有効期間終了までご利用いただけます。\"],[\"支払い方法は何がありますか？\",\"Uzcard、Humo、Visaに対応しており、PaymeまたはClickで決済できます。\"],[\"ファミリープランは別々のメールアドレスが必要ですか？\",\"はい。各自のメールアドレスでログインできますが、請求はひとつにまとまります。\"],[\"ダウングレードした場合、学習進度はどうなりますか？\",\"データが削除されることはありません。再登録時にそのまま再開できます。\"]]}},\"common\":{\"cancel\":\"キャンセル\",\"save\":\"保存\",\"confirm\":\"確認\",\"delete\":\"削除\",\"close\":\"閉じる\",\"back\":\"戻る\",\"loading\":\"読み込み中...\",\"success\":\"成功\",\"error\":\"エラー\",\"next\":\"次へ\",\"prev\":\"前へ\",\"all\":\"すべて\",\"search\":\"検索...\",\"filter\":\"絞り込み\",\"retry\":\"再試行\",\"open\":\"開く\",\"select\":\"選択\",\"start\":\"開始\",\"viewAll\":\"すべて見る\",\"days\":\"日\",\"items\":\"件\",\"verified\":\"確認済み\"},\"sidebar\":{\"home\":\"ホーム\",\"courses\":\"コース\",\"jlpt\":\"JLPT\",\"premium\":\"プレミアム\",\"profile\":\"プロフィール\",\"collapse\":\"サイドバーを閉じる\",\"expand\":\"サイドバーを開く\",\"logout\":\"ログアウト\",\"admin\":\"管理者パネル\",\"teacher\":\"先生ポータル\"},\"vocab\":{\"title\":\"日本語単語帳\",\"subtitle\":\"各講座の新出単語を効率的に学習し、フラッシュカードで記憶に定着させましょう。\",\"catalog\":\"単語一覧\",\"flashcards\":\"フラッシュカード学習\",\"openWords\":\"開放中の単語\",\"openWordsCount\":\"{count}語が利用可能\",\"learning\":\"学習中\",\"mastered\":\"習得済み\",\"saved\":\"保存済み総数\",\"proBannerTitle\":\"さらに{count}件の上級レッスン単語があります\",\"proBannerDesc\":\"『みんなの日本語』および上級講座のすべての単語を開放するには、Proプランに登録してください。\",\"proBtn\":\"Proプラン\",\"loading\":\"単語データを読み込み中...\",\"searchPlaceholder\":\"単語、ふりがな、ローマ字、意味で検索...\",\"clearSearch\":\"クリア\",\"batchAdd\":\"すべて追加\",\"batchAddTooltip\":\"表示中のすべての単語をフラッシュカードに追加します\",\"batchRemove\":\"すべて解除\",\"batchRemoveTooltip\":\"表示中のすべての単語をフラッシュカードから解除します\",\"levelLabel\":\"レベル:\",\"allLevels\":\"すべて\",\"collectionLabel\":\"コレクション:\",\"statusAll\":\"すべて\",\"statusSaved\":\"保存済み\",\"statusLearning\":\"🟡 学習中\",\"statusMastered\":\"🟢 習得済み\",\"statusUnsaved\":\"➕ 未追加\",\"foundWords\":\"見つかった単語:\",\"styleBadge\":\"Jishoスタイル表示\",\"emptyCatalogTitle\":\"該当する単語が見つかりません\",\"emptyCatalogDesc\":\"検索キーワードを変更するか、フィルターをリセットしてください。\",\"listenAudio\":\"発音を聞く\",\"lessonBadge\":\"{level} • 第{order}課\",\"exampleSentence\":\"例文:\",\"listenExample\":\"例文を聞く\",\"showExample\":\"例文を表示\",\"hideExample\":\"例文を閉じる\",\"btnMastered\":\"習得済み\",\"btnLearning\":\"学習中\",\"btnAddToFlashcards\":\"カード追加\",\"tooltipMastered\":\"習得済みに設定されています。クリックで学習中に戻します。\",\"tooltipLearning\":\"学習中です。クリックで習得済みに設定します。\",\"tooltipAdd\":\"フラッシュカードに追加\",\"removeFromCollection\":\"デッキから削除\",\"emptyFlashcardsTitle\":\"このカテゴリーにはまだ単語がありません\",\"emptyFlashcardsDesc\":\"単語一覧から「➕ カード追加」をクリックして、ここで復習しましょう。\",\"goToCatalog\":\"単語一覧へ\",\"wordsCountSuffix\":\"語\",\"shuffle\":\"シャッフル\",\"flipHint\":\"カードをタップして意味を確認 👆\",\"confirmHint\":\"理解度を選択してください 👇\",\"frontLabel\":\"表面\",\"btnStillLearning\":\"復習が必要\",\"btnLearned\":\"覚えた！\",\"btnPrev\":\"前へ\",\"btnNext\":\"次へ\"},\"kanji\":{\"title\":\"漢字（Kanji）ラボ\",\"subtitle\":\"筆順（書き順）アニメーション、書き取り練習キャンバス、フラッシュカード暗記システム。\",\"catalog\":\"漢字一覧\",\"flashcards\":\"漢字フラッシュカード\",\"openKanji\":\"開放中の漢字\",\"openKanjiCount\":\"{count}字が利用可能\",\"learning\":\"学習中\",\"mastered\":\"習得済み\",\"saved\":\"保存済み総数\",\"proBannerTitle\":\"さらに{count}件の上級漢字があります\",\"proBannerDesc\":\"『みんなの日本語』およびJLPT全レベルの漢字をすべて開放するには、Proプランに登録してください。\",\"proBtn\":\"Proプラン\",\"loading\":\"漢字データを読み込み中...\",\"searchPlaceholder\":\"漢字、音読み、訓読み、意味で検索...\",\"clearSearch\":\"クリア\",\"batchAdd\":\"すべて追加\",\"batchAddTooltip\":\"表示中のすべての漢字をフラッシュカードに追加します\",\"batchRemove\":\"すべて解除\",\"batchRemoveTooltip\":\"表示中のすべての漢字をフラッシュカードから解除します\",\"levelLabel\":\"レベル:\",\"allLevels\":\"すべて\",\"collectionLabel\":\"コレクション:\",\"statusAll\":\"すべて\",\"statusSaved\":\"保存済み\",\"statusLearning\":\"🟡 学習中\",\"statusMastered\":\"🟢 習得済み\",\"statusUnsaved\":\"➕ 未追加\",\"btnMastered\":\"習得済み\",\"btnLearning\":\"学習中\",\"btnAddToFlashcards\":\"暗記カード\",\"foundKanji\":\"見つかった漢字:\",\"clickHint\":\"漢字をクリックして書き順アニメーションや筆記練習を行えます\",\"emptyCatalogTitle\":\"該当する漢字が見つかりません\",\"emptyCatalogDesc\":\"検索キーワードを変更するか、フィルターをリセットしてください。\",\"strokesCount\":\"{count}画\",\"btnDraw\":\"書く\",\"drawTooltip\":\"書き順アニメーションと練習キャンバス\",\"emptyFlashcardsTitle\":\"このカテゴリーにはまだ漢字がありません\",\"emptyFlashcardsDesc\":\"漢字一覧から「➕ カード追加」をクリックして、ここで復習しましょう。\",\"goToCatalog\":\"漢字一覧へ\",\"kanjiCountSuffix\":\"字\",\"shuffle\":\"シャッフル\",\"radicalLabel\":\"部首:\",\"flipHint\":\"カードをタップして読みと意味を確認 👆\",\"confirmHint\":\"理解度を選択してください 👇\",\"frontLabel\":\"表面\",\"btnStillLearning\":\"復習が必要\",\"btnLearned\":\"覚えた！\",\"btnPrev\":\"前へ\",\"btnNext\":\"次へ\",\"removeFromCollection\":\"デッキから削除\",\"modalTitleFallback\":\"漢字ラボ\",\"tabAnimation\":\"書き順アニメーション\",\"tabDrawing\":\"自分で書く\",\"onyomiLabel\":\"音読み (音)\",\"kunyomiLabel\":\"訓読み (訓)\",\"listenTooltip\":\"発音を聞く\",\"radicalFull\":\"部首:\",\"sampleWords\":\"用例・熟語\",\"sampleWordsEmpty\":\"用例は近日中に追加されます。\",\"animPrev\":\"前の画\",\"animNext\":\"次の画\",\"animRestart\":\"最初から再生\",\"animPause\":\"一時停止\",\"animPlay\":\"再生\",\"animSpeed\":\"速度:\",\"animNumbersOn\":\"画数番号: 表示\",\"animNumbersOff\":\"画数番号: 非表示\",\"canvasCongrats\":\"素晴らしい練習です！ 🎉\",\"canvasStrokesDrawn\":\"{count}画で書き終えました\",\"canvasClose\":\"閉じる\",\"canvasUndo\":\"1画戻す\",\"canvasClear\":\"クリア\",\"canvasOutlineOn\":\"お手本: 表示\",\"canvasOutlineOff\":\"記憶で書く\",\"canvasCheck\":\"確認\",\"canvasInkBlack\":\"黒墨 (墨汁)\",\"canvasInkBlue\":\"青\",\"canvasInkRed\":\"赤\",\"canvasWidthThin\":\"細い\",\"canvasWidthMedium\":\"普通\",\"canvasWidthThick\":\"太い\"},\"dokkai\":{\"title\":\"読解トレーニング\",\"subtitle\":\"ふりがな付きの日本語記事、ニュース、JLPT長文を読んで読解力をアップ。\",\"articles\":\"記事一覧\",\"furigana\":\"ふりがな\",\"questions\":\"読解問題\",\"checkAnswer\":\"回答を確認\",\"correct\":\"正解です！\",\"incorrect\":\"不正解です。本文をもう一度確認しましょう。\",\"explanation\":\"解説\"},\"ai\":{\"title\":\"AI先生（センスイ）\",\"subtitle\":\"AIとリアルタイムで日本語会話。発音の正確さを即座にフィードバック。\",\"badge\":\"感情対応AI\",\"faceToFace\":\"対面リアルタイム会話\",\"liveVoiceChat\":\"AI講師と直接音声で会話できます。間違えると怒り出すかも？気をつけて！\",\"startSpeaking\":\"会話を開始\",\"stopSpeaking\":\"終了\",\"listening\":\"聞き取り中...\",\"feedback\":\"AIフィードバック\"},\"translate\":{\"title\":\"AI翻訳ツール\",\"subtitle\":\"日本語・ウズベク語・英語・ロシア語に対応。文法解説とふりがな付きスマート翻訳。\",\"placeholder\":\"翻訳したいテキストを入力...\",\"translateBtn\":\"翻訳する\",\"translating\":\"翻訳中...\",\"copy\":\"コピー\",\"copied\":\"コピー完了！\",\"swap\":\"言語を切り替え\",\"breakdown\":\"文法・単語の解説\"},\"store\":{\"title\":\"コインショップ\",\"subtitle\":\"獲得したコインで、アバターフレーム、連続記録フリーズ、学習ブースターをゲット。\",\"balance\":\"所持コイン\",\"frames\":\"アバターフレーム\",\"freezes\":\"ストリーク・フリーズ\",\"boosters\":\"XPブースター\",\"buy\":\"購入する\",\"bought\":\"購入済み\",\"equip\":\"装着\",\"equipped\":\"装着中\",\"unequip\":\"外す\",\"insufficientCoins\":\"コインが不足しています\"},\"games\":{\"title\":\"言語ミニゲーム\",\"subtitle\":\"スピード感のあるミニゲームで、かなや語彙の瞬発力を鍛えよう。\",\"speedMatch\":\"スピードマッチ\",\"kanjiBattle\":\"漢字バトル\",\"kanaDash\":\"かなダッシュ\",\"leaderboard\":\"ランキング\",\"play\":\"プレイ\",\"score\":\"スコア\",\"bestScore\":\"最高スコア\",\"playAgain\":\"もう一度プレイ\"},\"courses\":{\"title\":\"コース一覧\",\"subtitle\":\"実績ある講師陣による、N5からN1までの体系的な動画レッスン。\",\"modules\":\"モジュール\",\"lessons\":\"レッスン\",\"duration\":\"再生時間\",\"startLesson\":\"レッスンを開始\",\"completed\":\"受講完了\",\"homework\":\"課題・確認テスト\",\"notes\":\"講義ノート\"},\"coursesPage\":{\"badge\":\"JLPT 標準学習カリキュラム\",\"title\":\"日本語講座・テキスト一覧\",\"subtitle\":\"世界標準テキスト『みんなの日本語』に準拠した5段階の完全インタラクティブ学習：単語（言葉）、文法、漢字、練習問題、AI会話。\",\"totalCourses\":\"総コース数\",\"totalCoursesUnit\":\"{count}コース\",\"lessonsCount\":\"総レッスン数\",\"lessonsCountUnit\":\"{count}以上のレッスン\",\"avgProgress\":\"平均進捗率\",\"allLevels\":\"すべてのレベル\",\"coursesAvailable\":\"{count}つのコースが利用可能\",\"modulesCount\":\"{count}モジュール\",\"lessonsCountShort\":\"{count}レッスン\",\"defaultDescription\":\"日本語を着実にステップアップして習得するための実践的インタラクティブ講座。\",\"authorLabel\":\"講師:\",\"authorFallback\":\"MinnaUz 先生 (公式)\",\"progressLabel\":\"進捗度\",\"recommendedBeginners\":\"初級者におすすめ\",\"btnContinue\":\"学習を続ける\",\"btnStart\":\"コースを開始\",\"detail\":{\"loading\":\"コース情報を読み込み中...\",\"notFound\":\"コースが見つかりません\",\"backToCourses\":\"コース一覧に戻る\",\"allCoursesLink\":\"すべてのコース\",\"lessonsCompleted\":\"{completed} / {total} レッスン修了\",\"overallProgress\":\"総合進捗率\",\"moduleTag\":\"モジュール\",\"moduleCompleted\":\"修了状況: {completed} / {total} レッスン\",\"colNumber\":\"No.\",\"colTopic\":\"レッスンのテーマ\",\"colStatus\":\"ステータス\",\"colAction\":\"操作\",\"statusCompleted\":\"修了済み\",\"statusActive\":\"学習中\",\"statusPro\":\"Pro限定\",\"statusLocked\":\"未開放\",\"btnUnlockPro\":\"Proで受講\",\"btnLocked\":\"ロック中\",\"lockedTooltip\":\"前のレッスンを完了すると開放されます\",\"btnReview\":\"復習する\",\"btnStartLesson\":\"開始\"}},\"dashboardHeader\":{\"menuLabel\":\"メニュー\",\"searchPlaceholder\":\"単語、漢字、ページを検索...\",\"searchTitle\":\"クイック検索 (Cmd+K / Ctrl+K)\",\"coinsTooltip\":\"Minnaコイン残高 — ショップへ\",\"themeToggle\":\"テーマ切替\",\"fullscreen\":\"全画面表示\"},\"globalSearch\":{\"placeholder\":\"プラットフォームを検索: レッスン、単語、漢字、テスト...\",\"catAll\":\"すべて\",\"catLessons\":\"📚 レッスン\",\"catVocab\":\"📖 単語\",\"catKanji\":\"🈸 漢字\",\"catTests\":\"📝 テスト\",\"catPages\":\"🧭 ページ\",\"orderLesson\":\"第{order}課\",\"minutes\":\"{minutes}分\",\"pageBadge\":\"ページ\",\"emptyTitle\":\"見つかりませんでした\",\"emptyDescQuery\":\"「{query}」に一致する結果は見つかりませんでした。別のキーワードでお試しください。\",\"emptyDescNoQuery\":\"検索キーワードを入力してください。\",\"btnGo\":\"開く\",\"navigateHint\":\"移動\",\"selectHint\":\"選択\",\"resultsCount\":\"{count}件の一致\"},\"tests\":{\"title\":\"JLPT模擬試験\",\"subtitle\":\"本番JLPT基準に基づいた時間配分と配点で実施されるフルレングス模擬試験。\",\"mockExam\":\"フル模擬試験\",\"timeRemaining\":\"残り時間\",\"question\":\"問題\",\"next\":\"次の問題\",\"prev\":\"前の問題\",\"finish\":\"終了して提出\",\"resultTitle\":\"試験結果\",\"scoreLabel\":\"獲得スコア\",\"passed\":\"合格！\",\"failed\":\"不合格\",\"reviewAnswers\":\"解答と解説を確認\"},\"testsPage\":{\"badge\":\"JLPT 2026 公式模擬試験\",\"title\":\"JLPT 完全模擬試験\",\"subtitle\":\"実際の日本での本試験に合わせた3つの公式構成：1. 言語知識（文字・語彙）、2. 文法・読解、3. 聴解（ちょうかい）。\",\"nextExam\":\"次回JLPT試験\",\"daysUnit\":\"日\",\"statsTaken\":\"受験済み模試\",\"statsTakenUnit\":\"回\",\"statsAvg\":\"平均得点率\",\"statsPassed\":\"合格数\",\"statsPassedUnit\":\"試験\",\"tabExams\":\"模擬試験一覧\",\"tabHistory\":\"受験履歴\",\"historyLoading\":\"受験履歴を読み込み中...\",\"historyEmptyTitle\":\"受験した試験はありません\",\"historyEmptyDesc\":\"まだ模擬試験を受験していません。試験一覧から選択して実力を試してみましょう！\",\"btnViewExams\":\"模擬試験を見る\",\"statusPassed\":\"合格\",\"statusFailed\":\"不合格\",\"minutesUnit\":\"分\",\"dateLabel\":\"日時\",\"scoreUnit\":\"点\",\"percentCorrect\":\"{pct}% 正解\",\"btnViewAnalysis\":\"解説・分析を見る\",\"btnRetake\":\"再受験\",\"allLevels\":\"すべてのレベル\",\"examsLoading\":\"模擬試験を読み込み中...\",\"examsEmptyTitle\":\"試験が見つかりません\",\"examsEmptyDesc\":\"選択されたレベルの模擬試験はありません。絞り込みを解除してみてください。\",\"btnShowAllLevels\":\"すべてのレベルを表示\",\"tagPro\":\"PRO\",\"tagFree\":\"無料\",\"badgeAudio\":\"音声\",\"minutesShort\":\"分\",\"questionsCount\":\"{count} 問\",\"passingRequirement\":\"合格基準: {pass} 点 ({total} 点満点)\",\"btnAnalysis\":\"分析\",\"tooltipPreviousResult\":\"前回の結果を見る\",\"btnProLock\":\"Proプラン限定 🔒\",\"btnStart\":\"開始する\",\"proModal\":{\"title\":\"Proプランへの登録が必要です\",\"subtitle\":\"このJLPT模擬試験はPro会員限定です。全レベルの完全模試と詳細な解説を利用するにはProにアップグレードしてください。\",\"benefit1\":\"N5からN1までの全模擬試験が受け放題\",\"benefit2\":\"完全な聴解音声とスクリプト解説\",\"benefit3\":\"苦手分野の分析とデジタル修了証\",\"btnUpgrade\":\"Proプランにアップグレード\",\"btnCancel\":\"キャンセル\"}},\"admin\":{\"sidebar\":{\"title\":\"管理者パネル\",\"dashboard\":\"ダッシュボード\",\"banners\":\"バナー管理\",\"courses\":\"コース・レッスン\",\"videos\":\"メディア・動画\",\"teachers\":\"先生一覧\",\"tests\":\"JLPT試験\",\"shop\":\"ショップ管理\",\"subscriptions\":\"サブスク・VIP\",\"users\":\"ユーザー一覧\",\"notifications\":\"お知らせ配信\",\"studentPanel\":\"受講生画面へ\",\"collapse\":\"サイドバーを折りたたむ\",\"expand\":\"サイドバーを展開\",\"logout\":\"ログアウト\"},\"header\":{\"title\":\"管理者\",\"studentPanel\":\"受講生画面へ\",\"breadcrumbs\":{\"dashboard\":\"ダッシュボード\",\"dashboardSub\":\"プラットフォーム統計と全体指標\",\"users\":\"ユーザー一覧\",\"usersSub\":\"受講生・講師・管理者の管理\",\"courses\":\"コース一覧\",\"coursesSub\":\"レッスンおよび講座モジュール\",\"videos\":\"メディア・動画\",\"videosSub\":\"ポッドキャスト・アニメ・曲・多言語字幕\",\"tests\":\"JLPT模擬試験\",\"testsSub\":\"出題問題データベース\",\"shop\":\"ショップ管理\",\"shopSub\":\"アバターフレーム・商品管理\",\"subscriptions\":\"サブスク・VIP\",\"subscriptionsSub\":\"PRO会員と決済履歴\",\"banners\":\"バナー管理\",\"bannersSub\":\"告知バナー・プロモーション管理\",\"notifications\":\"お知らせ配信\",\"notificationsSub\":\"全ユーザー向け通知の一斉配信\"}},\"overview\":{\"title\":\"管理者ダッシュボード\",\"welcome\":\"おかえりなさい\",\"subtitle\":\"プラットフォーム利用状況と主要メトリクス:\",\"refresh\":\"更新\",\"totalUsers\":\"総ユーザー数\",\"todayRegistered\":\"本日の新規登録\",\"proUsers\":\"PRO有料会員\",\"activeCourses\":\"公開中コース\",\"recentUsers\":\"最新登録ユーザー\",\"viewAll\":\"すべて表示\",\"tableUser\":\"ユーザー\",\"tableRole\":\"権限\",\"tableCoins\":\"コイン\",\"tableStatus\":\"ステータス\",\"tableJoined\":\"登録日\",\"tableActions\":\"操作\",\"active\":\"有効\",\"blocked\":\"停止中\",\"noUsers\":\"ユーザーが見つかりません\",\"roles\":{\"superAdmin\":\"最高管理者\",\"admin\":\"管理者\",\"teacher\":\"講師\",\"student\":\"受講生\"}},\"common\":{\"save\":\"保存\",\"cancel\":\"キャンセル\",\"delete\":\"削除\",\"edit\":\"編集\",\"create\":\"新規作成\",\"search\":\"検索...\",\"filter\":\"絞り込み\",\"actions\":\"操作\",\"status\":\"状態\",\"success\":\"正常に保存されました！\",\"error\":\"エラーが発生しました\"},\"users\":{\"title\":\"ユーザー管理\",\"subtitle\":\"受講生・講師・管理者の管理と権限設定\",\"searchPlaceholder\":\"名前またはメールアドレスで検索...\",\"allRoles\":\"すべての権限\",\"filter\":\"絞り込み\",\"addUser\":\"ユーザー追加\",\"name\":\"氏名\",\"email\":\"メールアドレス\",\"role\":\"権限\",\"avatar\":\"アバター\",\"verified\":\"メール認証済み\",\"editUser\":\"ユーザー編集\",\"deleteUser\":\"ユーザー削除\",\"deleteConfirm\":\"このユーザーを本当に削除しますか？\",\"devices\":\"ログイン端末\",\"activeSessions\":\"アクティブセッション\",\"save\":\"保存\",\"cancel\":\"キャンセル\",\"delete\":\"削除\",\"submitting\":\"保存中...\",\"totalCount\":\"総ユーザー数\"},\"courses\":{\"title\":\"コース管理\",\"subtitle\":\"動画講座・レッスン・モジュールの管理\",\"createCourse\":\"新規コース作成\",\"editCourse\":\"コース編集\",\"deleteCourse\":\"コース削除\",\"courseTitle\":\"コース名\",\"level\":\"対象レベル\",\"description\":\"コース概要\",\"price\":\"価格\",\"teacher\":\"担当講師\",\"selectTeacher\":\"講師を選択\",\"allTeachers\":\"すべての講師\",\"isFree\":\"無料コース\",\"isPublished\":\"公開済み\",\"thumbnail\":\"サムネイル画像 (URLまたはアップロード)\",\"lessonsCount\":\"レッスン数\",\"manageModules\":\"モジュール・レッスン管理\",\"emptyCourses\":\"登録されたコースはまだありません。\"},\"tests\":{\"title\":\"JLPT試験問題管理\",\"subtitle\":\"模擬試験および練習問題データベース\",\"createTest\":\"新規テスト作成\",\"editTest\":\"テスト編集\",\"deleteTest\":\"テスト削除\",\"testTitle\":\"テスト名\",\"level\":\"JLPTレベル\",\"duration\":\"試験時間 (分)\",\"passingScore\":\"合格基準点\",\"category\":\"種別\",\"mockExam\":\"フル模擬試験\",\"practice\":\"練習問題\",\"questionsCount\":\"問題数\",\"manageQuestions\":\"問題編集\",\"emptyTests\":\"登録されたテストはまだありません。\"},\"subscriptions\":{\"title\":\"サブスクリプション・VIP管理\",\"subtitle\":\"PRO会員および決済履歴の管理\",\"activeSubs\":\"アクティブPRO会員\",\"grantPro\":\"PRO権限を手動付与\",\"userEmail\":\"ユーザーメール\",\"durationDays\":\"有効期間 (日数)\",\"planType\":\"プラン種別\",\"monthly\":\"月額プラン\",\"yearly\":\"年額プラン\",\"lifetime\":\"無期限\",\"save\":\"サブスクを有効化\"},\"banners\":{\"title\":\"バナー管理\",\"subtitle\":\"トップページやお知らせバナーの管理\",\"createBanner\":\"新規バナー作成\",\"bannerTitle\":\"タイトル\",\"description\":\"説明文\",\"image\":\"画像\",\"btnText\":\"ボタン文字\",\"btnUrl\":\"遷移先URL\",\"isActive\":\"有効\",\"save\":\"保存\"},\"shop\":{\"title\":\"デジタルショップ管理\",\"subtitle\":\"アバターフレーム・商品・特典の管理\",\"createItem\":\"新規商品追加\",\"itemName\":\"商品名\",\"priceCoins\":\"必要コイン数\",\"category\":\"カテゴリ\",\"frames\":\"アバターフレーム\",\"perks\":\"特典\"},\"notifications\":{\"title\":\"一斉お知らせ配信\",\"subtitle\":\"ユーザーへの一斉通知配信\",\"create\":\"お知らせ作成\",\"subject\":\"件名\",\"message\":\"本文\",\"audience\":\"配信対象\",\"allUsers\":\"全ユーザー\",\"proUsers\":\"PRO会員のみ\",\"send\":\"送信\"}},\"profilePage\":{\"title\":\"プロフィール＆設定\",\"subtitle\":\"個人情報、学習進捗、接続端末のセキュリティを一括管理。\",\"badge\":\"マイページ\",\"refresh\":\"更新\",\"editProfile\":\"プロフィール編集\",\"changeAvatar\":\"アバター変更\",\"studyPlan\":\"学習プラン\",\"activeDevices\":\"接続端末一覧\",\"deviceSessions\":\"セッション履歴\",\"revokeAll\":\"他のすべての端末からログアウト\",\"revoke\":\"ログアウト\",\"thisDevice\":\"この端末\",\"planTitle\":\"目標JLPTレベル\",\"weeklyGoal\":\"週間目標時間\",\"minutesPerDay\":\"分/日\",\"successUpdated\":\"プロフィール情報を保存しました！\",\"userInfo\":{\"avatarTip\":\"プロフィール画像を変更\",\"noName\":\"名前未設定\",\"edit\":\"編集\",\"saved\":\"保存完了\",\"role\":\"権限\",\"subStatus\":\"サブスクリプション状況\",\"loading\":\"読み込み中...\",\"activeDays\":\"有効 (残り{days}日)\",\"standard\":\"スタンダード\",\"freeTier\":\"無料プラン\",\"manageSub\":\"プラン管理\",\"upgradePro\":\"Proに登録 👑\",\"mainGoal\":\"主な目標\",\"jlptCert\":\"JLPT {level} 認定証\"},\"studyPlanSection\":{\"title\":\"パーソナル学習プラン\",\"desc\":\"週間学習時間、1日の目標、JLPT試験合格への学習ペース。\",\"editPlan\":\"プランを編集\",\"targetLevel\":\"目標レベル\",\"targetMonths\":\"{months}ヶ月プラン\",\"weeklyTime\":\"週間学習時間\",\"hoursPerWeek\":\"時間 / 週\",\"dailyPace\":\"1日 約{mins}分\",\"jlptExam\":\"JLPT試験\",\"daysLeft\":\"日残り\"},\"devicesSection\":{\"title\":\"接続端末一覧\",\"limitDesc\":\"1つのアカウントで同時にログインできるのは最大3台までです。\",\"empty\":\"端末情報を読み込み中、またはありません...\",\"unknownDevice\":\"不明な端末\",\"currentDevice\":\"現在の端末\",\"active\":\"最終アクセス\",\"revokeSession\":\"接続を解除\"},\"actions\":{\"logout\":\"ログアウト\"},\"editModal\":{\"title\":\"プロフィール編集\",\"subtitle\":\"お名前を更新してください\",\"nameLabel\":\"氏名\",\"placeholder\":\"例: 山田 太郎\",\"errRequired\":\"氏名を入力してください\",\"errTooLong\":\"名前は80文字以内で入力してください\",\"errGeneral\":\"更新中にエラーが発生しました\",\"cancel\":\"キャンセル\",\"save\":\"保存\",\"saving\":\"保存中...\"},\"framesCard\":{\"badge\":\"プロフィール装飾\",\"activeBadge\":\"フレーム適用中\",\"title\":\"アバターフレーム＆装飾\",\"subtitle\":\"ショップで手に入れたフレームでプロフィールを彩りましょう。\",\"goToStore\":\"ショップへ\",\"toastEquipped\":\"「{name}」を装着しました！\",\"toastUnequipped\":\"フレームを解除しました（通常表示）。\",\"toastError\":\"フレームの更新に失敗しました\",\"livePreview\":\"プレビュー\",\"defaultFrameName\":\"通常（フレームなし）\",\"defaultFrameDesc\":\"標準プロフィールリング\",\"currentlyEquipped\":\"装着中\",\"equipping\":\"設定中...\",\"unequip\":\"フレームを外す\",\"equip\":\"プロフィールに装着\",\"buyInStore\":\"ショップで購入\",\"collectionTitle\":\"所持・利用可能なフレーム一覧\",\"resetDefault\":\"標準に戻す\",\"standard\":\"通常\",\"standardNoFrame\":\"標準フレームなし\",\"standardActive\":\"(適用中)\",\"standardDesc\":\"特殊効果なし\",\"tagActive\":\"適用中\",\"tagOwned\":\"所持\",\"tagInStore\":\"ショップ\",\"frames\":{\"FRAME_SAKURA\":{\"name\":\"桜の花びら\",\"desc\":\"春を彩る日本の伝統的な桜の花びらフレーム\"},\"FRAME_SAMURAI\":{\"name\":\"侍の刀\",\"desc\":\"黄金の金属と日本刀、勇気と武士道の象徴\"},\"FRAME_SHOGUN\":{\"name\":\"将軍の王冠\",\"desc\":\"最高峰の栄誉と黄金の輝きを放つ将軍の冠\"},\"FRAME_CYBERPUNK\":{\"name\":\"ネオ東京\",\"desc\":\"近未来のサイバーパンク・ネオンライト\"},\"FRAME_FIRE\":{\"name\":\"紅蓮の龍\",\"desc\":\"燃え盛る炎と圧倒的な力を持つ龍のオーラ\"}}},\"avatarModal\":{\"title\":\"プロフィール画像の設定\",\"subtitle\":\"画像を選択して「保存」をクリックしてください\",\"userFallback\":\"ユーザー\",\"sizeError\":\"画像サイズは5MB以下にしてください\",\"formatError\":\"JPEG、PNG、WEBP形式の画像のみ対応しています\",\"savedUpload\":\"プロフィール画像を保存しました！\",\"savedGoogle\":\"Googleプロフィール画像を設定しました！\",\"savedRemove\":\"画像を削除し、初期状態に戻しました！\",\"errorGeneral\":\"処理中にエラーが発生しました\",\"pendingChange\":\"未保存の変更\",\"currentGoogle\":\"現在: Google画像\",\"currentUpload\":\"現在: アップロード画像\",\"currentDefault\":\"現在: デフォルトグラデーション\",\"uploadTitle\":\"端末から画像をアップロード\",\"uploadSub\":\"JPEG, PNG, WEBP (最大5MB)\",\"uploadSelected\":\"選択済み: {name}\",\"badgeSelected\":\"選択済み\",\"btnChoose\":\"選択 →\",\"googleTitle\":\"Googleプロフィール画像\",\"googleSub\":\"Googleアカウントのアイコンを使用\",\"removeTitle\":\"画像を削除\",\"removeSub\":\"イニシャルグラデーションに戻す\",\"btnReset\":\"リセット\",\"btnCancel\":\"キャンセル\",\"btnSave\":\"保存\",\"saving\":\"保存中...\"}},\"lessonRoom\":{\"syllabus\":\"講座カリキュラム\",\"vocabulary\":\"語彙・単語 (言葉)\",\"grammar\":\"文法解説\",\"practice\":\"練習問題\",\"subtitles\":\"字幕・テキスト\",\"nextLesson\":\"次のレッスン\",\"prevLesson\":\"前のレッスン\",\"completeAndContinue\":\"完了して次へ\",\"completed\":\"レッスン完了\",\"notes\":\"受講ノート\"},\"examRoom\":{\"title\":\"JLPT本番形式 模擬試験\",\"timeLeft\":\"残り時間\",\"section1\":\"1. 言語知識（文字・語彙）\",\"section2\":\"2. 読解・文法\",\"section3\":\"3. 聴解（リスニング）\",\"submitExam\":\"解答を提出する\",\"confirmSubmit\":\"試験を終了して結果を送信しますか？\",\"scoreResult\":\"試験結果\",\"passed\":\"合格おめでとうございます！ 🎉\",\"failed\":\"残念ながら今回は基準点に届きませんでした。\",\"reviewAnswers\":\"解答解説を確認\",\"backToTests\":\"試験一覧へ戻る\"},\"teacher\":{\"sidebar\":{\"dashboard\":\"ダッシュボード\",\"courses\":\"担当コースとレッスン\",\"tests\":\"テストと問題\",\"students\":\"受講生一覧\",\"announcements\":\"お知らせ配信\"},\"header\":{\"dashboard\":\"先生ダッシュボード\",\"dashboardSub\":\"統計、学習状況、クイック操作\",\"courses\":\"担当コースとレッスン\",\"coursesSub\":\"担当コース、モジュール、教材の管理\",\"tests\":\"テストと問題\",\"testsSub\":\"模擬試験および問題バンクの管理\",\"students\":\"受講生一覧\",\"studentsSub\":\"受講生の学習進捗確認とフィードバック\",\"announcements\":\"お知らせ配信\",\"announcementsSub\":\"受講生へのお知らせ・通知の一斉配信\"}},\"landing\":{\"nav\":{\"demo\":\"体験レッスン\",\"katakana\":\"日本語で名前\",\"levels\":\"レベル\",\"pricing\":\"料金プラン\",\"faq\":\"よくある質問\",\"login\":\"ログイン\"},\"hero\":{\"eyebrow\":\"日本語を、みんなで\",\"badge\":\"日本語・JLPT学習プラットフォーム\",\"titleStart\":\"日本への道は、\",\"titleHighlight\":\"ことば\",\"titleEnd\":\"から始まる\",\"sub\":\"JLPT N5〜N1の体系的な対策。1日10分から：レッスン、Kitsune AI会話練習、模擬試験をひとつに。\",\"ctaPrimary\":\"無料で始める\",\"ctaSecondary\":\"1分だけ試してみる\",\"goalLabel\":\"今日の目標\",\"goalValue\":\"10分\",\"levelRange\":\"JLPT N5 → N1\",\"wordMeaning\":\"arigatou · ありがとう\",\"streakBadge\":\"連続学習\",\"trustItems\":[\"N5 → N1 体系カリキュラム\",\"Kitsune AI 会話練習\",\"JLPT模擬試験\",\"ウズベク語・ロシア語対応\"]},\"levels\":{\"heading\":\"すべてのレベルが、次の頂上へ\",\"sub\":\"ひらがな・カタカナの基礎からビジネス日本語まで。各ステップをクリックして詳細を確認できます。\",\"activeNote\":\"コースと模擬試験を公開中。各レベルを選択して学習内容をご覧ください。\",\"kanjiLabel\":\"漢字\",\"wordsLabel\":\"語彙数\",\"hoursLabel\":\"学習時間\",\"startBtn\":\"このレベルから始める\",\"readyLabel\":\"公開中\",\"soonLabel\":\"近日公開\",\"grammarLabel\":\"文法・模試\"},\"promo\":{\"cardTop\":\"Premium 2ヶ月分\",\"cardJp\":\"合格おめでとう\",\"heading\":\"JLPTに合格しましたか？Premiumを2ヶ月無料プレゼント！\",\"body\":\"Minna.uzで学習してJLPTに合格された方は、合格証書をお送りください。2ヶ月分のPremiumを無料で進呈します。\",\"cta\":\"合格証書を送る\",\"modalTitle\":\"JLPT合格証書の提出方法\",\"modalBody\":\"合格おめでとうございます！公式の合格証書の写真またはPDFをサポートまでお送りいただくと、24時間以内に2ヶ月分のPremiumを有効化します。\",\"modalSteps\":[\"合格証書の写真とMinna.uz登録メールアドレスをご準備ください\",\"Telegram (@Mira1_08) または ogabekqodirov2005@gmail.com へ送信してください\",\"確認後、60日分のPremiumを無料で付与いたします\"],\"modalClose\":\"閉じる\",\"telegramBtn\":\"Telegramで送る\"},\"bento\":{\"heading\":\"飽きずに楽しく学べる\",\"sub\":\"ゲーム要素、スマート復習、AI会話が毎日の学習を楽しい習慣に変えます。\",\"cards\":{\"games\":{\"title\":\"ゲームで覚える\",\"body\":\"単語や漢字を遊びながら習得。勉強ではなくゲームのように続けられます。\"},\"mock\":{\"title\":\"JLPT模擬試験\",\"body\":\"本番と同じ形式で語彙・文法・読解・聴解をタイマー付きで演習。\"},\"video\":{\"title\":\"動画＋3言語字幕\",\"body\":\"ウズベク語・ロシア語・英語の字幕を切り替えながら動画で理解。\"},\"kitsune\":{\"title\":\"Kitsune Senseiと会話\",\"body\":\"AI先生との会話練習（会話）：恥ずかしがらずに24時間いつでも発話練習。\",\"q1\":\"お名前は？\",\"a1\":\"マディナです。\",\"q2\":\"いいですね！\"},\"coins\":{\"title\":\"コインを集めてショップで交換\",\"body\":\"学習するほどコインが貯まり、ショップで特典と交換できます。\",\"shopBtn\":\"ショップ\",\"buyBtn\":\"交換する\"},\"vocab\":{\"title\":\"語彙を素早く確実に定着\",\"body\":\"フラッシュカードで反復し、苦手な単語を優先的に復習します。\",\"meaning\":\"manabu · 学ぶ\"}}},\"why\":{\"eyebrow\":\"なぜ Minna.uz？\",\"heading\":\"ゲームのように楽しく。専門校のように本格的。\",\"sub\":\"毎日の継続を促す仕組みと、確かなJLPT指導メソッドを融合しました。\",\"items\":[{\"badge\":\"毎日の習慣\",\"title\":\"10分のマイクロ学習\",\"body\":\"長い講義の代わりに短く集中できる演習。連続記録（Streak）とXPを貯めよう。\"},{\"badge\":\"AI分析\",\"title\":\"間違いをその場でアドバイス\",\"body\":\"Kitsune Senseiが発音・アクセント・文法の誤りをリアルタイムで丁寧に解説。\"},{\"badge\":\"明確なゴール\",\"title\":\"ゼロからJLPT合格へ\",\"body\":\"毎日の積み重ねが、日本留学や就職のチャンスへとつながります。\"}]},\"countdown\":{\"headingSuffix\":\"のJLPTに向けて準備しよう\",\"daysLabel\":\"残り日数\",\"datePrefix\":\"次回の公式試験予定日：\",\"cta\":\"今日から対策を始める\"},\"flashcard\":{\"heading\":\"カードをめくってみよう\",\"sub\":\"最初の日本語単語を今すぐ体験\",\"wordCounter\":\"語\",\"guessHint\":\"意味を当ててみよう\",\"showMeaning\":\"意味を見る\",\"showWord\":\"単語に戻る\",\"listen\":\"発音を聞く\",\"cards\":[{\"jp\":\"こんにちは\",\"reading\":\"konnichiwa\",\"meaning\":\"こんにちは (Salom)\",\"example\":\"こんにちは、お元気ですか？\"},{\"jp\":\"ありがとう\",\"reading\":\"arigatou\",\"meaning\":\"ありがとう (Rahmat)\",\"example\":\"手伝ってくれてありがとう！\"},{\"jp\":\"頑張って\",\"reading\":\"ganbatte\",\"meaning\":\"頑張って (Omad)\",\"example\":\"試験、頑張ってね！\"},{\"jp\":\"日本語\",\"reading\":\"nihongo\",\"meaning\":\"日本語 (Yapon tili)\",\"example\":\"日本語を勉強しています。\"},{\"jp\":\"夢\",\"reading\":\"yume\",\"meaning\":\"夢 (Orzu)\",\"example\":\"私の夢は日本へ行くことです。\"}]},\"katakana\":{\"heading\":\"あなたの名前をカタカナで\",\"sub\":\"ローマ字で入力してください\",\"placeholder\":\"例：Madina\",\"copy\":\"コピー\",\"copied\":\"コピーしました！\",\"listen\":\"読み上げ\",\"footnote\":\"カタカナによる音声表記です。スクリーンショットして友達にシェアしよう。\"},\"pricing\":{\"heading\":\"最適なプランを選択\",\"sub\":\"まずは無料プランから。いつでも月額Proや講師と学ぶプランにアップグレードできます。\",\"popularTag\":\"講師と一緒\",\"giftLabel\":\"特典：「Shogun Imperator Toji」ゴールドフレーム\",\"plans\":{\"free\":{\"title\":\"無料プラン (Free)\",\"price\":\"0 スム\",\"period\":\"/ ずっと\",\"desc\":\"プラットフォームを体験しながら、基礎から日本語を始めるためのプラン。\",\"features\":[\"ひらがな・カタカナ完全対応\",\"みんなの日本語 N5（1〜5課）\",\"基本単語・文法演習\",\"毎日のAI先生体験質問\"],\"cta\":\"無料で始める\"},\"monthly\":{\"title\":\"月額 Pro\",\"price\":\"99,000 スム\",\"period\":\"/ 月\",\"desc\":\"199,000 スムが50%OFFの99,000 スム。サイトのすべての機能を利用できます。\",\"features\":[\"JLPT N5・N4・N3 全レッスン\",\"全音声・動画レッスン\",\"AI会話練習（Kaiwa）無制限\",\"全ミニゲーム・演習\",\"模擬試験・ランキング\",\"ダウンロード可能なPDF教材\",\"毎日更新される語彙データベース\",\"広告なしインターフェース\"],\"cta\":\"月額 Pro を選ぶ\"},\"annual\":{\"title\":\"講師と学ぶ\",\"price\":\"1,000,000 スム\",\"period\":\"/ 月\",\"desc\":\"すべて込み＋専属講師で、毎月集中的にしっかり対策できます。\",\"features\":[\"専属講師によるライブオンラインレッスン\",\"講師と作る個別学習プラン\",\"毎週の進捗チェックと講師による分析\",\"月額 Pro のすべての機能\",\"AI会話練習（Kaiwa）無制限\",\"全音声・動画レッスン\",\"ダウンロード可能なPDF教材\",\"日本留学・就職相談\",\"24/7 優先サポート\"],\"cta\":\"講師と始める\"}},\"tableHeaders\":[\"機能\",\"無料\",\"月額 Pro\",\"講師と一緒\"],\"rows\":[[\"ひらがな・カタカナ\",\"✓\",\"✓\",\"✓\"],[\"N5入門レッスン（1〜5課）\",\"✓\",\"✓\",\"✓\"],[\"全レッスン・動画\",\"—\",\"✓\",\"✓\"],[\"JLPT模擬試験\",\"—\",\"✓\",\"✓\"],[\"Kitsune AI 先生\",\"体験版\",\"無制限\",\"無制限\"],[\"PDF教材\",\"—\",\"✓\",\"✓\"],[\"専属講師によるレッスン\",\"—\",\"—\",\"✓\"]],\"payments\":\"Payme · Click · Uzum Bank · Visa · Mastercard\"},\"faq\":{\"heading\":\"よくある質問\",\"items\":[{\"q\":\"まったくの初心者でも始められますか？\",\"a\":\"はい。ひらがな・カタカナの文字と発音から段階的に学べます。\"},{\"q\":\"N5レベルまでどれくらいかかりますか？\",\"a\":\"約300〜350時間の学習が目安です。毎日30〜60分続けると4〜6ヶ月で受験レベルに到達できます。\"},{\"q\":\"支払い方法は何がありますか？\",\"a\":\"Payme、Click、Uzum Bank、Visa、Mastercardに対応しています。\"},{\"q\":\"無料のまま使い続けることはできますか？\",\"a\":\"はい。無料プランで五十音やN5入門レッスン、基本練習を引き続きご利用いただけます。\"},{\"q\":\"ストアコインや割引コードはどのように使いますか？\",\"a\":\"レッスンやテストで貯めたコインをストアで割引バウチャーに交換し、プラン購入時に適用できます。\"}]},\"bottomCta\":{\"heading\":\"夢は待ってくれる。最初の一言は今日から。\",\"sub\":\"今すぐ無料登録して、最初の日本語を楽しく始めましょう。\",\"cta\":\"無料で始める\"},\"footer\":{\"tagline\":\"ウズベキスタンのための日本語学習プラットフォーム。タシケント発。\",\"platformTitle\":\"プラットフォーム\",\"contactTitle\":\"お問い合わせ\",\"legalTitle\":\"規約・ポリシー\",\"platformLinks\":[{\"label\":\"ゲーム学習\",\"href\":\"#features\"},{\"label\":\"模擬試験\",\"href\":\"#levels\"},{\"label\":\"動画レッスン\",\"href\":\"#features\"},{\"label\":\"Kitsune Sensei\",\"href\":\"#features\"},{\"label\":\"料金プラン\",\"href\":\"#pricing\"}],\"contactItems\":{\"email\":\"ogabekqodirov2005@gmail.com\",\"telegramLabel\":\"お問い合わせ: @Mira1_08\",\"telegramHref\":\"https://t.me/Mira1_08\",\"channelLabel\":\"チャンネル: @yapontilini_organamiz\",\"channelHref\":\"https://t.me/yapontilini_organamiz\",\"city\":\"タシケント・ウズベキスタン\"},\"legalLinks\":[{\"label\":\"利用規約\",\"href\":\"#faq\"},{\"label\":\"特定商取引法表記\",\"href\":\"#pricing\"},{\"label\":\"プライバシーポリシー\",\"href\":\"#faq\"},{\"label\":\"お支払いについて\",\"href\":\"#pricing\"}],\"rights\":\"© 2026 Minna.uz. All rights reserved.\",\"telegramFloating\":\"Telegram\"}}}");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/i18n/locales/ru.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = JSON.parse("{\"onboarding\":{\"wizard\":{\"back\":\"Назад\",\"next\":\"Далее\",\"step\":\"{current} / {total}\",\"welcome\":{\"badge\":\"Знакомство с Minna\",\"title\":\"Привет! Я Minna. Составим ваш план вместе.\",\"sub\":\"Несколько коротких вопросов — и главная страница, курсы и практика подстроятся под вас.\",\"nameLabel\":\"Ваше имя (необязательно)\",\"namePlaceholder\":\"Например, Азиза\",\"start\":\"Начнём\",\"perk1\":\"Личный уровень\",\"perk2\":\"Подходящий курс\",\"perk3\":\"План на каждый день\"},\"japan\":{\"eyebrow\":\"Вопрос 1\",\"title\":\"Что вас привлекает в Японии?\",\"sub\":\"Этот ответ формирует ваши ежедневные упражнения и рекомендации.\",\"options\":{\"career\":\"Работа и карьера\",\"culture\":\"Аниме, манга и культура\",\"study\":\"Университет и учёба\",\"travel\":\"Путешествия и жизнь\",\"family\":\"Семья и друзья\",\"language\":\"Освоение языка\"}},\"goal\":{\"eyebrow\":\"Вопрос 2\",\"title\":\"Какая у вас главная цель в японском?\",\"sub\":\"Цель определяет ваш недельный ритм.\",\"options\":{\"jlpt\":\"Сертификат JLPT\",\"work\":\"Работа в Японии\",\"anime\":\"Аниме без субтитров\",\"travel\":\"Свободные путешествия\",\"university\":\"Японский университет\",\"communication\":\"Повседневное общение\"}},\"level\":{\"eyebrow\":\"Вопрос 3\",\"title\":\"Где вы сейчас?\",\"sub\":\"Отвечайте честно — мы подберём правильную точку старта.\",\"options\":{\"beginner\":\"Начинаю с нуля\",\"kana\":\"Знаю кану\",\"n5\":\"У меня уровень N5\",\"n4\":\"У меня уровень N4\",\"n3\":\"N3 или выше\"},\"beginnerDesc\":\"Хирагана и катакана для меня новые.\",\"kanaDesc\":\"Читаю, но грамматика новая.\",\"n5Desc\":\"Базовая грамматика и 100+ кандзи.\",\"n4Desc\":\"Понимаю повседневную речь.\",\"n3Desc\":\"Читаю сложные тексты.\"},\"pace\":{\"eyebrow\":\"Вопрос 4\",\"title\":\"Сколько времени вы готовы уделять в неделю?\",\"sub\":\"План подстроится под вашу занятость — позже его можно изменить.\",\"hours\":\"{hours} ч\",\"daily\":\"Около {minutes} мин в день\",\"light\":\"Легкий\",\"balanced\":\"Сбалансированный\",\"serious\":\"Серьёзный\",\"intense\":\"Интенсивный\",\"rhythmTitle\":\"Какое время вам удобно?\",\"rhythms\":{\"morning\":\"Утром\",\"afternoon\":\"Днём\",\"evening\":\"Вечером\",\"night\":\"Ночью\",\"flexible\":\"Гибко\"}},\"result\":{\"eyebrow\":\"Готово!\",\"title\":\"Ваш личный план готов\",\"sub\":\"Minna будет адаптировать его под вас каждый день.\",\"levelLabel\":\"Целевой уровень\",\"courseLabel\":\"Основной курс\",\"weeklyLabel\":\"В неделю\",\"dailyLabel\":\"В день\",\"monthsLabel\":\"Срок\",\"months\":\"{count} мес.\",\"changeLevel\":\"Изменить уровень\",\"summaryTitle\":\"Почему этот план?\",\"summary\":\"Он подобран по вашей цели и доступному времени. Позже основной курс можно сменить в разделе курсов.\",\"submit\":\"Начать план\",\"saving\":\"Сохраняем...\",\"error\":\"Не удалось сохранить план. Попробуйте ещё раз.\",\"greeting\":\"Добро пожаловать, {name}!\",\"greetingAnon\":\"Добро пожаловать!\",\"autoNote\":\"Уровень рекомендован на основе ваших текущих знаний.\"}},\"hero\":{\"greetingMorning\":\"Доброе утро\",\"greetingDay\":\"Добрый день\",\"greetingEvening\":\"Добрый вечер\",\"greetingNight\":\"Доброй ночи\",\"sub\":\"Маленький шаг сегодня — большой результат завтра. Minna рядом.\",\"level\":\"Ваш уровень\",\"mainCourse\":\"Основной курс\",\"weeklyGoal\":\"Цель на неделю\",\"streak\":\"Серия\",\"coins\":\"Монеты\",\"continue\":\"Продолжить урок\",\"startCourse\":\"Начать курс\",\"changeCourse\":\"Сменить курс\",\"changeLevel\":\"Изменить уровень\",\"roadmap\":\"Путь по уровням\",\"roadmapSub\":\"Вы здесь\",\"today\":\"Миссия на сегодня\",\"todaySub\":\"Три маленьких задачи — сохраните серию.\",\"missionLesson\":\"Завершите один урок\",\"missionWords\":\"Выучите 10 новых слов\",\"missionTest\":\"Пройдите одно упражнение или тест\",\"missionDone\":\"Выполнено\",\"missionTodo\":\"Не выполнено\",\"missionOpen\":\"Начать\",\"examCountdown\":\"До экзамена JLPT\",\"days\":\"дней\",\"weeklyRhythm\":\"Недельный ритм\",\"thisWeek\":\"Эта неделя\",\"goalOf\":\"{done} / {goal} ч\",\"nextLesson\":\"Следующий урок\",\"openPlan\":\"Настроить план\",\"allCourses\":\"Все курсы\",\"levelProgress\":\"Прогресс уровня\",\"planReady\":\"План активен\",\"seePlan\":\"Смотреть план\",\"goalPrefix\":\"Цель\",\"rhythmPrefix\":\"Ритм\",\"motivation\":\"20 минут в день — это 120 часов в год. Minna следит за прогрессом.\",\"missionComplete\":\"Все миссии выполнены!\",\"missionProgress\":\"{done} / {total} выполнено\"},\"courses\":{\"mainBadge\":\"Основной курс\",\"makeMain\":\"Сделать основным\",\"mainHint\":\"Главная страница подстроится под этот курс\",\"changing\":\"Меняем...\",\"changed\":\"{title} назначен основным курсом\",\"changeError\":\"Не удалось сменить курс. Попробуйте ещё раз.\",\"yourLevel\":\"Ваш уровень\",\"filterHint\":\"Все курсы открыты — меняйте уровень в любое время.\",\"allCourses\":\"Все курсы\",\"mainCourseAction\":\"Основной курс\",\"selectMainAria\":\"Назначить курс основным\"}},\"nav\":{\"levels\":\"Уровни\",\"practice\":\"Практика\",\"kids\":\"Детям\",\"premium\":\"Премиум\",\"schools\":\"Центрам\",\"getStarted\":\"Начать\",\"language\":\"Язык\"},\"hero\":{\"titleA\":\"Японский:\",\"titleB\":\"до свободной речи.\",\"sub\":\"Одна платформа для всех уровней JLPT. Настоящие экзаменационные тесты, видеоуроки и ИИ, который слышит ваше произношение — сделано в Ташкенте.\",\"cta1\":\"Начать бесплатно\",\"cta2\":\"Пройти тест на уровень →\",\"stats\":[\"активных учеников\",\"уровней JLPT\",\"точность речи\",\"вопросов экзамена\"]},\"levels\":{\"eyebrow\":\"Путь\",\"heading\":\"Пять уровней. Одна непрерывная линия.\",\"kanji\":\"Кандзи\",\"words\":\"Словарь\",\"hours\":\"Часов занятий\",\"items\":[{\"title\":\"Первые сто дней\",\"blurb\":\"Хирагана, катакана и 103 кандзи. В конце вы закажете обед, представитесь и спокойно прочитаете вывеску на вокзале.\"},{\"title\":\"Повседневный японский\",\"blurb\":\"Простая форма, цепочки те-формы и разговорная речь. Вы понимаете медленный разговор на знакомые темы и пишете короткие сообщения.\"},{\"title\":\"Переходный уровень\",\"blurb\":\"Здесь застревает большинство — поэтому ему мы уделяем больше всего времени. Основы кэйго, заголовки газет и естественная скорость речи.\"},{\"title\":\"Готов к работе\",\"blurb\":\"Деловая переписка, японский для собеседования и чтение полных статей. Уровень, который чаще всего просят работодатели.\"},{\"title\":\"Без субтитров\",\"blurb\":\"Абстрактные эссе, диалекты, академическое аудирование. Вы перестаёте переводить в голове и начинаете думать по-японски.\"}]},\"practice\":{\"eyebrow\":\"Практика\",\"heading\":\"Всё, что нужно в день экзамена. И ничего лишнего.\",\"speech\":{\"eyebrow\":\"ИИ-произношение\",\"title\":\"Слушает так же, как преподаватель.\",\"body\":\"Произнесите фразу. Мы оцениваем тон, долготу гласных и ритм — и точно укажем, на какой море вы сбились.\"},\"streak\":{\"eyebrow\":\"Ежедневная серия\",\"title\":\"Двенадцать минут лучше двенадцати часов.\",\"strong\":\"Серия 27 дней.\",\"body\":\"XP копится в уроках, тестах и мини-играх.\"},\"tests\":{\"eyebrow\":\"Банк тестов\",\"title\":\"Настоящие условия JLPT.\",\"body\":\"2 800 вопросов по официальной структуре, тайминг до минуты, подсчёт баллов по японской методике.\",\"rows\":[\"Знание языка\",\"Чтение\",\"Аудирование\"]},\"video\":{\"eyebrow\":\"Видеоуроки\",\"title\":\"Преподают те, кто сам сдал.\",\"body\":\"412 уроков на узбекском и русском языках — от черт каны до кэйго, с поиском прямо по тексту субтитров.\"}},\"kids\":{\"eyebrow\":\"Minna ABC · 8–13 лет\",\"heading\":\"Дети не учатся. Они играют — и запоминают.\",\"body\":\"Сначала звук, потом иллюстрированные истории, где каждый знак уже знаком ребёнку. Родителям приходит недельный отчёт — понятный, а не таблица, в которую никто не смотрит.\",\"caption\":\"Порядок черт, рисуем пальцем. 46 знаков за одну неделю.\",\"items\":[[\"Фоника\",\"Сначала звук, потом знак — чтение с первого дня.\"],[\"Режим историй\",\"38 иллюстрированных книг, каждая открывает следующую.\"],[\"Прописи\",\"Направляющие линии и мгновенное исправление ошибок.\"]]},\"premium\":{\"eyebrow\":\"Премиум\",\"heading\":\"Оплатите раз в год. И забудьте.\",\"monthly\":\"Ежемесячно\",\"yearly\":\"Ежегодно\",\"perYear\":\"год\",\"perMonth\":\"мес\",\"free\":\"Бесплатно\",\"trial\":\"Попробовать 7 дней\",\"choose\":\"Выбрать\",\"footnote\":\"Сдайте свой уровень с нами — следующий год Премиума бесплатно. Отмена в любой момент в настройках.\",\"plans\":[{\"note\":\"Всё необходимое для старта\",\"features\":[\"Уроки уровня N5\",\"3 пробных теста в месяц\",\"Серии и очки опыта (XP)\",\"Ответы сообщества\"]},{\"note\":\"Вся библиотека без рекламы\",\"features\":[\"Все пять уровней JLPT\",\"Полная база из 2 800 вопросов\",\"Безлимитная оценка речи ИИ\",\"412 видеоуроков офлайн\",\"Доступ ко всем мини-играм\",\"Сертификат об окончании\"]},{\"note\":\"До четырёх учеников\",\"features\":[\"Всё из тарифа SUPERMINNA\",\"Minna ABC для детей\",\"Отчёт родителям об успеваемости\",\"Один общий счёт\"]}]},\"schools\":{\"eyebrow\":\"Школам и центрам\",\"heading\":\"Единая панель для каждого класса, который вы ведёте.\",\"demo\":\"Запросить демо\",\"overview\":\"Обзор потоков\",\"updated\":\"Осень 2026 · обновлено 4 мин назад\",\"columns\":[\"Центр\",\"Город\",\"Ученики\",\"Направление\",\"Процент сдачи\"],\"cities\":[\"Ташкент\",\"Самарканд\",\"Бухара\",\"По всей республике\"],\"mixed\":\"Смешанный\"},\"footer\":{\"heading\":\"Первое японское слово — бесплатно.\",\"cta1\":\"Начать бесплатно\",\"cta2\":\"Посмотреть уровни\",\"tagline\":\"Японский язык для Узбекистана. Создано в Ташкенте.\",\"columns\":[{\"title\":\"Обучение\",\"links\":[\"JLPT N5\",\"JLPT N4\",\"JLPT N3\",\"JLPT N2\",\"JLPT N1\",\"Minna ABC\"]},{\"title\":\"Продукт\",\"links\":[\"Пробные тесты\",\"Видеоуроки\",\"Оценка речи\",\"Мини-игры\"]},{\"title\":\"О нас\",\"links\":[\"О платформе\",\"Результаты\",\"Поддержка\",\"Контакты\"]},{\"title\":\"Документы\",\"links\":[\"Правила\",\"Оферта\",\"Конфиденциальность\",\"Оплата\"]}],\"rights\":\"© 2026 Minna.Uz. Все права защищены.\",\"address\":\"Ташкент, Узбекистан · ogabekqodirov2005@gmail.com\"},\"auth\":{\"back\":\"Главная\",\"title\":\"Добро пожаловать!\",\"sub\":\"Войдите или зарегистрируйтесь за минуту — без пароля.\",\"brandLine1\":\"Путь в Японию\",\"brandLine2\":\"начинается здесь.\",\"brandSub\":\"Войдите или зарегистрируйтесь — серия, уровни, тесты и AI-учитель в одном месте.\",\"badge\":\"Платформа японского языка и JLPT\",\"perks\":[\"Системная программа от N5 до N1\",\"Безлимитный разговор с AI Sensei\",\"Синхронизация на всех устройствах\"],\"foxLine\":\"Учимся вместе!\",\"freeNote\":\"Регистрация бесплатная — карта не нужна.\",\"devCode\":\"Dev-код:\",\"google\":\"Войти через Google\",\"or\":\"или\",\"emailLabel\":\"Email\",\"emailPlaceholder\":\"you@example.com\",\"emailInvalid\":\"Введите корректный адрес электронной почты.\",\"sendCode\":\"Получить код\",\"sending\":\"Отправка…\",\"codeTitle\":\"Проверьте почту\",\"codeSub\":\"Мы отправили шестизначный код на\",\"codeIncomplete\":\"Введите все шесть цифр.\",\"codeWrong\":\"Неверный код. Попробуйте снова.\",\"verify\":\"Подтвердить и войти\",\"verifying\":\"Проверка…\",\"resend\":\"Отправить код снова\",\"resendIn\":\"Запросить новый код можно через\",\"seconds\":\"сек\",\"changeEmail\":\"Использовать другой email\",\"successTitle\":\"Вы вошли.\",\"successSub\":\"Перенаправляем в личный кабинет…\",\"terms\":\"Продолжая, вы соглашаетесь с Условиями и Политикой конфиденциальности.\",\"callbackLoading\":\"Вход через Google...\",\"callbackChecking\":\"Проверка вашей сессии, пожалуйста подождите\",\"callbackError\":\"Ошибка при входе\",\"backToLogin\":\"Вернуться на страницу входа\"},\"notFound\":{\"title\":\"Страница не найдена.\",\"sub\":\"Ссылка устарела или страница была перемещена.\",\"home\":\"На главную\"},\"dash\":{\"search\":\"Поиск…\",\"collapse\":\"Свернуть панель\",\"menu\":\"Меню\",\"nav\":[\"Главная\",\"Курсы\",\"JLPT\",\"Премиум\",\"Профиль\"],\"tabs\":[\"Главная\",\"Словарь\",\"Игры\",\"Доккай\",\"Кандзи\",\"Магазин\",\"Переводчик\",\"ИИ-репетитор\",\"Премиум\"],\"pageTitle\":\"Главная\",\"expand\":\"Режим фокуса\",\"soon\":{\"title\":\"Этот раздел скоро откроется\",\"body\":\"Мы уже готовим его. А пока продолжайте серию на Главной.\",\"back\":\"На Главную\"},\"goal\":{\"title\":\"Вы близко к цели.\",\"level\":\"Уровень\",\"continue\":\"Продолжить\"},\"admin\":\"Панель администратора\",\"logout\":\"Выйти\",\"hero\":{\"chip\":\"Цель на сегодня\",\"title\":\"Готовы к смене уровня?\",\"sub\":\"Японский от N5 до N1 с реальными экзаменационными тестами и ежедневными практиками.\",\"cta1\":\"Открыть урок\",\"cta2\":\"Спланировать неделю\"},\"levelLabels\":[\"Начальный уровень\",\"Базовый уровень\",\"Средний уровень\",\"Продвинутый уровень\",\"Высший уровень\"],\"calendar\":{\"title\":\"Календарь\",\"streakDays\":\"Серия: {streakDays} дн.\",\"streakUnit\":\"дней подряд\",\"weekdays\":[\"Пн\",\"Вт\",\"Ср\",\"Чт\",\"Пт\",\"Сб\",\"Вс\"],\"months\":[\"Январь\",\"Февраль\",\"Март\",\"Апрель\",\"Май\",\"Июнь\",\"Июль\",\"Август\",\"Сентябрь\",\"Октябрь\",\"Ноябрь\",\"Декабрь\"],\"done\":\"Выполнено\",\"missed\":\"Пропущено\",\"today\":\"Сегодня\",\"activeDays\":\"Активные дни: {active}/{total}\",\"bannerTitle\":\"Календарь ежедневной серии\",\"currentStreak\":\"Текущая серия: {streakDays} дн.\",\"prev\":\"Предыдущий месяц\",\"next\":\"Следующий месяц\"},\"progress\":{\"title\":\"Общий прогресс\",\"period\":\"На этой неделе\",\"todayLabel\":\"Время учебы сегодня\",\"goalLabel\":\"Цель на неделю\"},\"stats\":{\"streak\":\"Серия (дней)\",\"wordsLearned\":\"Выученные слова\",\"lessonsCompleted\":\"Завершённые уроки\",\"levelGoal\":\"подготовка\",\"daysSuffix\":\"дн.\",\"itemsSuffix\":\"слов\"},\"countdown\":{\"untilExam\":\"До экзамена JLPT {season}\",\"title\":\"Время идёт! Регулярно закрепляйте свои знания.\",\"officialDate\":\"Официальная дата экзамена:\",\"mockTestBtn\":\"Пробный тест\",\"units\":{\"days\":\"ДЕНЬ\",\"hours\":\"ЧАС\",\"minutes\":\"МИН\",\"seconds\":\"СЕК\"}},\"banner\":{\"weeklyGoalTag\":\"Цель на неделю\",\"weeklyGoalTitle\":\"Как продвигается ваш недельный план?\",\"weeklyGoalDesc\":\"Вы выполнили {percent}% от недельного плана. До поставленной цели осталось совсем немного!\",\"details\":\"Подробнее\",\"dismiss\":\"Закрыть баннер\",\"prevSlide\":\"Предыдущий слайд\",\"nextSlide\":\"Следующий слайд\",\"slide\":\"Слайд\",\"announcement\":\"Объявление\",\"go\":\"Перейти\",\"understood\":\"Понятно\"},\"activeCourse\":{\"badge\":\"Текущий курс\",\"defaultTitle\":\"Minna no Nihongo I (N5)\",\"lessonsCount\":\"{completed} / {total} Уроков\",\"nextLesson\":\"Следующий урок:\",\"defaultNextLesson\":\"Урок 1: Знакомство и основы\",\"defaultCategory\":\"Грамматика\",\"progress\":\"Освоение курса\",\"goToLesson\":\"Перейти к уроку\"},\"testsWidget\":{\"eyebrow\":\"Экзамен\",\"title\":\"Пробные тесты JLPT\",\"all\":\"Все\",\"allTestsBtn\":\"Все тесты\",\"examTitle\":\"Экзамен JLPT {season}\",\"daysRemaining\":\"Осталось {days} дн.\",\"historyTitle\":\"История сданных тестов\",\"attempts\":\"{count} попыток\",\"emptyTitle\":\"Вы ещё не проходили пробный тест\",\"emptyDesc\":\"Пройдите тест формата реального экзамена и проверьте свои знания.\",\"takeTestBtn\":\"Пройти тест\",\"today\":\"Сегодня\",\"yesterday\":\"Вчера\",\"daysAgo\":\"{days} дн. назад\",\"minutes\":\"мин\",\"passed\":\"Сдал\",\"failed\":\"Не сдал\",\"viewResults\":\"Посмотреть результаты и анализ\"},\"progressWidget\":{\"title\":\"Общий прогресс\",\"period\":\"На этой неделе\",\"todayStudyTime\":\"Время учёбы сегодня\",\"hourUnit\":\"ч\",\"minUnit\":\"м\",\"weeklyGoal\":\"Цель на неделю ({hours} ч)\"},\"studyPlanModal\":{\"titleWelcome\":\"Добро пожаловать · Онбординг\",\"titleEdit\":\"Индивидуальный план\",\"stepSuffix\":\" шаг\",\"step1Title\":\"Выберите целевой уровень JLPT\",\"step2Title\":\"Сколько часов в неделю вы готовы учиться?\",\"step3Title\":\"Срок подготовки и экзамен\",\"step1Desc\":\"Укажите уровень, который хотите достичь. Dashboard и уроки адаптируются под него:\",\"step2Desc\":\"Регулярность — залог успеха. Выберите комфортный для вас темп:\",\"step3Desc\":\"Когда вы планируете сдавать экзамен?\",\"recommended\":\"Рекомендуется\",\"approxHours\":\"≈ {hours} часов\",\"summaryTitle\":\"Ваш итоговый план\",\"summaryGoal\":\"Цель\",\"summaryWeekly\":\"В неделю\",\"summaryDaily\":\"В день\",\"hoursSuffix\":\"ч\",\"minSuffix\":\"мин\",\"back\":\"Назад\",\"next\":\"Далее\",\"saving\":\"Сохранение...\",\"savePlan\":\"Подтвердить план\"},\"courses\":{\"title\":\"Продолжить с того места, где остановились\",\"items\":[[\"Хирагана за неделю\",\"Урок 6 из 12\"],[\"Кандзи N5 · набор 3\",\"Урок 2 из 9\"],[\"Аудирование N4\",\"Урок 8 из 14\"]]}},\"profile\":{\"title\":\"Профиль\",\"joined\":\"С Minna с\",\"edit\":\"Редактировать профиль\",\"stats\":[[\"Сдано тестов\",\"24\"],[\"Успешно\",\"19\"],[\"Средний балл\",\"142/180\"],[\"Самая долгая серия\",\"41 день\"]],\"history\":{\"title\":\"История тестов\",\"sub\":\"Каждая попытка оценена по стандарту JLPT.\",\"filters\":[\"Все\",\"Сдано\",\"Не сдано\"],\"columns\":[\"Дата\",\"Тест\",\"Уровень\",\"Балл\",\"Результат\",\"Время\"],\"passed\":\"Сдано\",\"failed\":\"Не сдано\",\"empty\":\"В этой категории пока нет попыток.\",\"more\":\"Показать больше\",\"names\":[\"Полный пробный экзамен\",\"Знание языка\",\"Аудирование\",\"Чтение\",\"Кандзи-спринт\",\"Грамматический дрилл\"]},\"devices\":{\"title\":\"Устройства\",\"sub\":\"Список устройств, где выполнен вход в аккаунт.\",\"current\":\"Это устройство\",\"lastActive\":\"Активность\",\"now\":\"сейчас\",\"revoke\":\"Выйти\",\"revokeAll\":\"Выйти со всех остальных устройств\",\"empty\":\"Других активных устройств нет.\"}},\"video\":{\"title\":\"Видеоуроки\",\"sub\":\"Смотрите, читайте субтитры на вашем языке, повторяйте вслух.\",\"search\":\"Поиск уроков\",\"all\":\"Все\",\"empty\":\"По этому запросу ничего не найдено.\",\"lessons\":\"уроков\",\"minutes\":\"мин\",\"views\":\"просмотров\",\"back\":\"Все видео\",\"watchNext\":\"Следующее видео\",\"transcript\":{\"title\":\"Субтитры\",\"sub\":\"Нажмите на строку, чтобы перейти к этому моменту.\",\"bilingual\":\"Показывать и японский текст\",\"auto\":\"Следовать за воспроизведением\",\"empty\":\"Субтитры для этого урока готовятся.\"}},\"plans\":{\"title\":\"Премиум\",\"sub\":\"Одна подписка. Все уровни, все тесты, все видео.\",\"monthly\":\"Ежемесячно\",\"yearly\":\"Ежегодно\",\"save\":\"скидка 20%\",\"perMonth\":\"/мес\",\"billedYearly\":\"списание раз в год\",\"currency\":\"сум\",\"current\":\"Текущий тариф\",\"choose\":\"Перейти\",\"popular\":\"Популярный выбор\",\"names\":[\"Бесплатный\",\"Премиум\",\"Семейный\"],\"notes\":[\"Достаточно, чтобы понять, подходит ли вам японский\",\"Вся библиотека без ограничений и рекламы\",\"До четырех учеников в одном аккаунте\"],\"highlights\":[[\"Уроки N5\",\"3 теста в месяц\",\"Серии и опыт XP\"],[\"Все 5 уровней JLPT\",\"База из 2 800 вопросов\",\"Оценка речи с ИИ\",\"Офлайн видео\"],[\"Все возможности Премиума\",\"Minna ABC для детей\",\"Еженедельный дайджест родителям\",\"Общий счет\"]],\"compare\":{\"title\":\"Что входит в подписку\",\"columns\":[\"Возможности\",\"Бесплатно\",\"Премиум\",\"Семейный\"],\"rows\":[\"Уровни JLPT N5–N1\",\"Видеоуроки с субтитрами\",\"Полные пробные экзамены\",\"Оценка произношения ИИ\",\"Офлайн загрузка\",\"Детский трек (Minna ABC)\",\"До 4 профилей\",\"Сертификат об окончании\"]},\"guarantee\":\"Сдайте свой уровень с нами — следующий год бесплатно. Отмена в любой момент.\",\"faq\":{\"title\":\"Вопросы\",\"items\":[[\"Можно отменить в любое время?\",\"Да. Отмена в настройках, доступ сохраняется до конца оплаченного периода.\"],[\"Как оплатить?\",\"Uzcard, Humo и Visa через Payme или Click. Списание в сумах.\"],[\"Нужны ли отдельные email для семейного тарифа?\",\"Каждый ученик входит со своим email, а счёт остаётся один.\"],[\"Что будет с прогрессом при понижении тарифа?\",\"Ничего не удаляется. Закрытые уроки просто ждут возобновления подписки.\"]]}},\"common\":{\"cancel\":\"Отмена\",\"save\":\"Сохранить\",\"confirm\":\"Подтвердить\",\"delete\":\"Удалить\",\"close\":\"Закрыть\",\"back\":\"Назад\",\"loading\":\"Загрузка...\",\"success\":\"Успешно\",\"error\":\"Ошибка\",\"next\":\"Далее\",\"prev\":\"Назад\",\"all\":\"Все\",\"search\":\"Поиск...\",\"filter\":\"Фильтр\",\"retry\":\"Повторить\",\"open\":\"Открыть\",\"select\":\"Выбрать\",\"start\":\"Начать\",\"viewAll\":\"Смотреть все\",\"days\":\"дней\",\"items\":\"шт\",\"verified\":\"Подтверждено\"},\"sidebar\":{\"home\":\"Главная\",\"courses\":\"Курсы\",\"jlpt\":\"JLPT\",\"premium\":\"Премиум\",\"profile\":\"Профиль\",\"collapse\":\"Свернуть панель\",\"expand\":\"Развернуть панель\",\"logout\":\"Выйти\",\"admin\":\"Панель администратора\",\"teacher\":\"Панель учителя\"},\"vocab\":{\"title\":\"Словарь японского языка\",\"subtitle\":\"Учите новые слова из курсов и закрепляйте их с помощью интерактивных карточек Flashcards.\",\"catalog\":\"Словарь\",\"flashcards\":\"Карточки Flashcards\",\"openWords\":\"Открытые слова\",\"openWordsCount\":\"{count} доступных слов\",\"learning\":\"На изучении\",\"mastered\":\"Выучено\",\"saved\":\"Всего в наборе\",\"proBannerTitle\":\"Еще {count} слов доступны в продвинутых курсах\",\"proBannerDesc\":\"Оформите подписку Pro, чтобы получить полный доступ ко всем словам курсов Minna no Nihongo.\",\"proBtn\":\"Pro Подписка\",\"loading\":\"Загрузка словаря...\",\"searchPlaceholder\":\"Поиск по японскому слову, фуригане, ромадзи или переводу...\",\"clearSearch\":\"Очистить\",\"batchAdd\":\"Добавить все\",\"batchAddTooltip\":\"Добавить все слова из списка в карточки Flashcards\",\"batchRemove\":\"Удалить все\",\"batchRemoveTooltip\":\"Удалить все слова из списка из карточек Flashcards\",\"levelLabel\":\"Уровень:\",\"allLevels\":\"Все\",\"collectionLabel\":\"Набор:\",\"statusAll\":\"Все\",\"statusSaved\":\"В наборе\",\"statusLearning\":\"🟡 Изучаю\",\"statusMastered\":\"🟢 Выучено\",\"statusUnsaved\":\"➕ Не добавлено\",\"foundWords\":\"Найдено слов:\",\"styleBadge\":\"В стиле Jisho\",\"emptyCatalogTitle\":\"Слов не найдено\",\"emptyCatalogDesc\":\"Попробуйте изменить поисковый запрос или сбросить фильтры.\",\"listenAudio\":\"Слушать произношение\",\"lessonBadge\":\"{level} • Урок {order}\",\"exampleSentence\":\"Пример предложения:\",\"listenExample\":\"Слушать пример\",\"showExample\":\"Показать пример\",\"hideExample\":\"Скрыть пример\",\"btnMastered\":\"Выучено\",\"btnLearning\":\"Изучаю\",\"btnAddToFlashcards\":\"Карточка\",\"tooltipMastered\":\"Отмечено как выученное. Нажмите, чтобы вернуть в изучение.\",\"tooltipLearning\":\"В процессе изучения. Нажмите, чтобы отметить как выученное.\",\"tooltipAdd\":\"Добавить в набор карточек\",\"removeFromCollection\":\"Удалить из набора\",\"emptyFlashcardsTitle\":\"В этой категории пока нет слов\",\"emptyFlashcardsDesc\":\"Перейдите в словарь и добавьте слова кнопкой «➕ Карточка», чтобы практиковать их здесь.\",\"goToCatalog\":\"Перейти в словарь\",\"wordsCountSuffix\":\"слов\",\"shuffle\":\"Перемешать\",\"flipHint\":\"Нажмите, чтобы увидеть значение 👆\",\"confirmHint\":\"Подтвердите знание слова 👇\",\"frontLabel\":\"Лицевая сторона\",\"btnStillLearning\":\"Еще учу\",\"btnLearned\":\"Знаю!\",\"btnPrev\":\"Назад\",\"btnNext\":\"Вперед\"},\"kanji\":{\"title\":\"Лаборатория кандзи (漢字)\",\"subtitle\":\"Порядок начертания иероглифов, практика каллиграфии и система запоминания через карточки Flashcards.\",\"catalog\":\"Справочник кандзи\",\"flashcards\":\"Карточки кандзи\",\"openKanji\":\"Открытые кандзи\",\"openKanjiCount\":\"{count} доступных кандзи\",\"learning\":\"На изучении\",\"mastered\":\"Выучено\",\"saved\":\"Всего в наборе\",\"proBannerTitle\":\"Еще {count} кандзи доступны на старших уровнях\",\"proBannerDesc\":\"Оформите подписку Pro, чтобы разблокировать все кандзи программы Minna no Nihongo и JLPT.\",\"proBtn\":\"Pro Подписка\",\"loading\":\"Загрузка кандзи...\",\"searchPlaceholder\":\"Поиск по кандзи, онъёми, кунъёми или значению...\",\"clearSearch\":\"Очистить\",\"batchAdd\":\"Добавить все\",\"batchAddTooltip\":\"Добавить все кандзи из списка в карточки Flashcards\",\"batchRemove\":\"Удалить все\",\"batchRemoveTooltip\":\"Удалить все кандзи из списка из карточек Flashcards\",\"levelLabel\":\"Уровень:\",\"allLevels\":\"Все\",\"collectionLabel\":\"Набор:\",\"statusAll\":\"Все\",\"statusSaved\":\"В наборе\",\"statusLearning\":\"🟡 Изучаю\",\"statusMastered\":\"🟢 Выучено\",\"statusUnsaved\":\"➕ Не добавлено\",\"btnMastered\":\"Выучено\",\"btnLearning\":\"Учится\",\"btnAddToFlashcards\":\"Карточка\",\"foundKanji\":\"Найдено кандзи:\",\"clickHint\":\"Нажмите на кандзи для просмотра анимации или практики начертания\",\"emptyCatalogTitle\":\"Кандзи не найдены\",\"emptyCatalogDesc\":\"Попробуйте изменить поисковый запрос или сбросить фильтры.\",\"strokesCount\":\"Черты: {count}\",\"btnDraw\":\"Чертить\",\"drawTooltip\":\"Анимация и доска для начертания\",\"emptyFlashcardsTitle\":\"В этой категории пока нет кандзи\",\"emptyFlashcardsDesc\":\"Перейдите в каталог кандзи и добавьте иероглифы кнопкой «➕ Карточка», чтобы повторять их здесь.\",\"goToCatalog\":\"Перейти в каталог кандзи\",\"kanjiCountSuffix\":\"кандзи\",\"shuffle\":\"Перемешать\",\"radicalLabel\":\"Радикал:\",\"flipHint\":\"Нажмите, чтобы увидеть чтение и значение 👆\",\"confirmHint\":\"Подтвердите знание иероглифа 👇\",\"frontLabel\":\"Лицевая сторона\",\"btnStillLearning\":\"Еще учу\",\"btnLearned\":\"Знаю!\",\"btnPrev\":\"Назад\",\"btnNext\":\"Вперед\",\"removeFromCollection\":\"Удалить из набора\",\"modalTitleFallback\":\"Лаборатория иероглифов\",\"tabAnimation\":\"Анимация начертания\",\"tabDrawing\":\"Писать самостоятельно\",\"onyomiLabel\":\"Онъёми (音)\",\"kunyomiLabel\":\"Кунъёми (訓)\",\"listenTooltip\":\"Слушать\",\"radicalFull\":\"Радикал (ключ):\",\"sampleWords\":\"Примеры слов\",\"sampleWordsEmpty\":\"Примеры слов скоро появятся.\",\"animPrev\":\"Предыдущая черта\",\"animNext\":\"Следующая черта\",\"animRestart\":\"Начать сначала\",\"animPause\":\"Пауза\",\"animPlay\":\"Воспроизвести\",\"animSpeed\":\"Скорость:\",\"animNumbersOn\":\"Номера черт: Вкл\",\"animNumbersOff\":\"Номера черт: Выкл\",\"canvasCongrats\":\"Отличная практика! 🎉\",\"canvasStrokesDrawn\":\"Вы начертили иероглиф из {count} черт\",\"canvasClose\":\"Закрыть\",\"canvasUndo\":\"Отменить черту\",\"canvasClear\":\"Очистить\",\"canvasOutlineOn\":\"Шаблон: Вкл\",\"canvasOutlineOff\":\"По памяти\",\"canvasCheck\":\"Проверить\",\"canvasInkBlack\":\"Черная тушь (Суми)\",\"canvasInkBlue\":\"Синий\",\"canvasInkRed\":\"Красный\",\"canvasWidthThin\":\"Тонкая\",\"canvasWidthMedium\":\"Средняя\",\"canvasWidthThick\":\"Толстая\"},\"dokkai\":{\"title\":\"Доккай (Чтение)\",\"subtitle\":\"Читайте статьи, новости и тексты JLPT с фуриганой и проверяйте понимание.\",\"articles\":\"Тексты\",\"furigana\":\"Фуригана\",\"questions\":\"Вопросы к тексту\",\"checkAnswer\":\"Проверить ответ\",\"correct\":\"Правильно!\",\"incorrect\":\"Неправильно, перечитайте фрагмент.\",\"explanation\":\"Объяснение\"},\"ai\":{\"title\":\"ИИ-Сэнсэй\",\"subtitle\":\"Разговорная практика японского языка с мгновенной оценкой вашего произношения.\",\"badge\":\"Эмоциональный ИИ\",\"faceToFace\":\"Разговор лицом к лицу\",\"liveVoiceChat\":\"Голосовое общение с искусственным интеллектом. Осторожно, при ошибках он может разозлиться!\",\"startSpeaking\":\"Начать говорить\",\"stopSpeaking\":\"Завершить\",\"listening\":\"Слушаю вас...\",\"feedback\":\"Оценка ИИ\"},\"translate\":{\"title\":\"ИИ-Переводчик\",\"subtitle\":\"Умный японско-узбекский и русский перевод с разбором грамматики и фуриганой.\",\"placeholder\":\"Введите текст для перевода...\",\"translateBtn\":\"Перевести\",\"translating\":\"Переводим...\",\"copy\":\"Скопировать\",\"copied\":\"Скопировано!\",\"swap\":\"Поменять языки\",\"breakdown\":\"Разбор грамматики и слов\"},\"store\":{\"title\":\"Магазин монет\",\"subtitle\":\"Обменивайте заработанные монеты на рамки профиля, заморозки серий и бустеры.\",\"balance\":\"Ваш баланс\",\"frames\":\"Рамки аватара\",\"freezes\":\"Заморозки серии\",\"boosters\":\"XP Бустеры\",\"buy\":\"Купить\",\"bought\":\"Куплено\",\"equip\":\"Надеть\",\"equipped\":\"Надето\",\"unequip\":\"Снять\",\"insufficientCoins\":\"Недостаточно монет\"},\"games\":{\"title\":\"Языковые мини-игры\",\"subtitle\":\"Закрепляйте кану и слова в быстрых интерактивных мини-играх.\",\"speedMatch\":\"Быстрое совпадение\",\"kanjiBattle\":\"Битва Кандзи\",\"kanaDash\":\"Гонка Каны\",\"leaderboard\":\"Таблица лидеров\",\"play\":\"Играть\",\"score\":\"Счет\",\"bestScore\":\"Рекорд\",\"playAgain\":\"Играть снова\"},\"courses\":{\"title\":\"Курсы\",\"subtitle\":\"Структурированные видеоуроки от N5 до N1 от лучших преподавателей.\",\"modules\":\"Модули\",\"lessons\":\"Уроки\",\"duration\":\"Длительность\",\"startLesson\":\"Начать урок\",\"completed\":\"Завершено\",\"homework\":\"Задания и тесты\",\"notes\":\"Конспекты уроков\"},\"coursesPage\":{\"badge\":\"Стандартная программа подготовки JLPT\",\"title\":\"Курсы японского языка и учебники\",\"subtitle\":\"5-ступенчатая интерактивная система на базе всемирно известного учебника Minna no Nihongo: Словарь (Kotoba), Грамматика (Bunpou), Кандзи, Упражнения (Renshuu) и разговор с ИИ.\",\"totalCourses\":\"Всего курсов\",\"totalCoursesUnit\":\"{count}\",\"lessonsCount\":\"Количество уроков\",\"lessonsCountUnit\":\"{count}+ уроков\",\"avgProgress\":\"Средний прогресс\",\"allLevels\":\"Все уровни\",\"coursesAvailable\":\"Доступно курсов: {count}\",\"modulesCount\":\"Модулей: {count}\",\"lessonsCountShort\":\"Уроков: {count}\",\"defaultDescription\":\"Интерактивный курс для эффективного и последовательного изучения японского языка.\",\"authorLabel\":\"Автор:\",\"authorFallback\":\"MinnaUz Sensei (Официальный)\",\"progressLabel\":\"Прогресс\",\"recommendedBeginners\":\"Рекомендуется для начинающих\",\"btnContinue\":\"Продолжить\",\"btnStart\":\"Начать курс\",\"detail\":{\"loading\":\"Загрузка информации о курсе...\",\"notFound\":\"Курс не найден\",\"backToCourses\":\"Вернуться к списку курсов\",\"allCoursesLink\":\"Все курсы\",\"lessonsCompleted\":\"Завершено уроков: {completed} из {total}\",\"overallProgress\":\"Общий прогресс\",\"moduleTag\":\"Модуль\",\"moduleCompleted\":\"Завершено: {completed} из {total} уроков\",\"colNumber\":\"№\",\"colTopic\":\"Тема урока\",\"colStatus\":\"Статус\",\"colAction\":\"Действие\",\"statusCompleted\":\"Пройден\",\"statusActive\":\"Текущий\",\"statusPro\":\"Pro Подписка\",\"statusLocked\":\"Закрыт\",\"btnUnlockPro\":\"Открыть в Pro\",\"btnLocked\":\"Заблокирован\",\"lockedTooltip\":\"Завершите предыдущий урок, чтобы открыть этот\",\"btnReview\":\"Повторить\",\"btnStartLesson\":\"Начать\"}},\"dashboardHeader\":{\"menuLabel\":\"Меню\",\"searchPlaceholder\":\"Поиск по словарю, кандзи, разделам...\",\"searchTitle\":\"Универсальный поиск (Cmd+K / Ctrl+K)\",\"coinsTooltip\":\"Баланс Minna Coin — Перейти в магазин\",\"themeToggle\":\"Переключить тему\",\"fullscreen\":\"На весь экран\"},\"globalSearch\":{\"placeholder\":\"Поиск по платформе: уроки, слова, кандзи, тесты...\",\"catAll\":\"Все\",\"catLessons\":\"📚 Уроки\",\"catVocab\":\"📖 Словарь\",\"catKanji\":\"🈸 Кандзи\",\"catTests\":\"📝 Тесты\",\"catPages\":\"🧭 Разделы\",\"orderLesson\":\"{order} урок\",\"minutes\":\"{minutes} мин\",\"pageBadge\":\"Раздел\",\"emptyTitle\":\"Ничего не найдено\",\"emptyDescQuery\":\"По запросу «{query}» ничего не найдено. Попробуйте другой запрос.\",\"emptyDescNoQuery\":\"Введите поисковый запрос.\",\"btnGo\":\"Перейти\",\"navigateHint\":\"навигация\",\"selectHint\":\"выбрать\",\"resultsCount\":\"Результатов: {count}\"},\"tests\":{\"title\":\"Пробные экзамены JLPT\",\"subtitle\":\"Полная симуляция официального экзамена JLPT с таймером и подсчетом баллов.\",\"mockExam\":\"Полный пробный экзамен\",\"timeRemaining\":\"Осталось времени\",\"question\":\"Вопрос\",\"next\":\"Следующий вопрос\",\"prev\":\"Предыдущий вопрос\",\"finish\":\"Завершить и сдать\",\"resultTitle\":\"Результаты экзамена\",\"scoreLabel\":\"Набранные баллы\",\"passed\":\"Экзамен сдан!\",\"failed\":\"Не сдано\",\"reviewAnswers\":\"Анализ ответов\"},\"testsPage\":{\"badge\":\"Официальные Mock-экзамены JLPT 2026\",\"title\":\"Полные Mock-экзамены JLPT\",\"subtitle\":\"Полная симуляция по стандарту экзамена в Японии из 3 модулей: 1. Словарь и Кандзи, 2. Грамматика и Чтение, 3. Аудирование (Choukai).\",\"nextExam\":\"Следующий JLPT\",\"daysUnit\":\"дн.\",\"statsTaken\":\"Сдано тестов\",\"statsTakenUnit\":\"тестов\",\"statsAvg\":\"Средний балл\",\"statsPassed\":\"Успешно\",\"statsPassedUnit\":\"экзаменов\",\"tabExams\":\"Mock-экзамены\",\"tabHistory\":\"История результатов\",\"historyLoading\":\"История тестов загружается...\",\"historyEmptyTitle\":\"Сданных тестов пока нет\",\"historyEmptyDesc\":\"Вы еще не проходили пробные тесты. Выберите один из списка экзаменов и проверьте свои знания!\",\"btnViewExams\":\"Посмотреть экзамены\",\"statusPassed\":\"Сдан\",\"statusFailed\":\"Не сдан\",\"minutesUnit\":\"мин\",\"dateLabel\":\"Дата\",\"scoreUnit\":\"баллов\",\"percentCorrect\":\"{pct}% верно\",\"btnViewAnalysis\":\"Посмотреть анализ\",\"btnRetake\":\"Пересдать\",\"allLevels\":\"Все уровни\",\"examsLoading\":\"Mock-экзамены загружаются...\",\"examsEmptyTitle\":\"Экзамены не найдены\",\"examsEmptyDesc\":\"Для выбранного уровня экзамены отсутствуют. Попробуйте сбросить фильтр.\",\"btnShowAllLevels\":\"Показать все уровни\",\"tagPro\":\"PRO\",\"tagFree\":\"Бесплатно\",\"badgeAudio\":\"Аудио\",\"minutesShort\":\"мин\",\"questionsCount\":\"{count} вопросов\",\"passingRequirement\":\"Проходной: {pass} из {total}\",\"btnAnalysis\":\"Анализ\",\"tooltipPreviousResult\":\"Посмотреть предыдущий результат\",\"btnProLock\":\"Pro Подписка 🔒\",\"btnStart\":\"Начать\",\"proModal\":{\"title\":\"Требуется Pro Подписка\",\"subtitle\":\"Этот пробный экзамен JLPT доступен по платному тарифу. Активируйте Pro, чтобы сдавать экзамены всех уровней и получить детальный разбор ошибок.\",\"benefit1\":\"Доступ ко всем Mock-экзаменам N5 – N1\",\"benefit2\":\"Полные аудиозаписи Choukai и пояснения\",\"benefit3\":\"Индивидуальный анализ ошибок и сертификат\",\"btnUpgrade\":\"Активировать Pro подписку\",\"btnCancel\":\"Отмена\"}},\"admin\":{\"sidebar\":{\"title\":\"Панель управления\",\"dashboard\":\"Панель управления\",\"banners\":\"Баннеры\",\"courses\":\"Курсы и уроки\",\"videos\":\"Медиа и Видео\",\"teachers\":\"Учителя\",\"tests\":\"JLPT Тесты\",\"shop\":\"Цифровой магазин\",\"subscriptions\":\"Подписки и VIP\",\"users\":\"Пользователи\",\"notifications\":\"Уведомления\",\"studentPanel\":\"Панель ученика\",\"collapse\":\"Свернуть панель\",\"expand\":\"Развернуть панель\",\"logout\":\"Выйти\"},\"header\":{\"title\":\"Админ\",\"studentPanel\":\"Панель ученика\",\"breadcrumbs\":{\"dashboard\":\"Панель управления\",\"dashboardSub\":\"Статистика платформы и ключевые показатели\",\"users\":\"Пользователи\",\"usersSub\":\"Управление учениками, преподавателями и администраторами\",\"courses\":\"Курсы\",\"coursesSub\":\"Уроки и учебные модули\",\"videos\":\"Медиа и Видео\",\"videosSub\":\"Подкасты, аниме, песни и субтитры\",\"tests\":\"Тесты JLPT\",\"testsSub\":\"База экзаменационных заданий\",\"shop\":\"Цифровой магазин\",\"shopSub\":\"Управление товарами и рамками профилей\",\"subscriptions\":\"Подписки и VIP\",\"subscriptionsSub\":\"PRO пользователи и история оплат\",\"banners\":\"Баннеры\",\"bannersSub\":\"Управление баннерами и акциями\",\"notifications\":\"Уведомления\",\"notificationsSub\":\"Отправка массовых уведомлений\"}},\"overview\":{\"title\":\"Панель Управления\",\"welcome\":\"Добро пожаловать\",\"subtitle\":\"Показатели платформы и статус пользователей:\",\"refresh\":\"Обновить\",\"totalUsers\":\"Всего пользователей\",\"todayRegistered\":\"Зарегистрировано сегодня\",\"proUsers\":\"PRO подписчики\",\"activeCourses\":\"Активные курсы\",\"recentUsers\":\"Последние пользователи\",\"viewAll\":\"Посмотреть всех\",\"tableUser\":\"Пользователь\",\"tableRole\":\"Роль\",\"tableCoins\":\"Монеты\",\"tableStatus\":\"Статус\",\"tableJoined\":\"Дата регистрации\",\"tableActions\":\"Действия\",\"active\":\"Активен\",\"blocked\":\"Заблокирован\",\"noUsers\":\"Пользователи не найдены\",\"roles\":{\"superAdmin\":\"Главный админ\",\"admin\":\"Админ\",\"teacher\":\"Учитель\",\"student\":\"Ученик\"}},\"common\":{\"save\":\"Сохранить\",\"cancel\":\"Отмена\",\"delete\":\"Удалить\",\"edit\":\"Редактировать\",\"create\":\"Создать\",\"search\":\"Поиск...\",\"filter\":\"Фильтр\",\"actions\":\"Действия\",\"status\":\"Статус\",\"success\":\"Успешно сохранено!\",\"error\":\"Произошла ошибка\"},\"users\":{\"title\":\"Управление пользователями\",\"subtitle\":\"Управление учениками, преподавателями и администраторами\",\"searchPlaceholder\":\"Поиск по имени или email...\",\"allRoles\":\"Все роли\",\"filter\":\"Фильтр\",\"addUser\":\"Добавить пользователя\",\"name\":\"Имя и фамилия\",\"email\":\"Email адрес\",\"role\":\"Роль\",\"avatar\":\"Аватар\",\"verified\":\"Email подтвержден\",\"editUser\":\"Редактировать пользователя\",\"deleteUser\":\"Удалить пользователя\",\"deleteConfirm\":\"Вы действительно хотите удалить этого пользователя?\",\"devices\":\"Устройства\",\"activeSessions\":\"Активные сессии\",\"save\":\"Сохранить\",\"cancel\":\"Отмена\",\"delete\":\"Удалить\",\"submitting\":\"Сохранение...\",\"totalCount\":\"Всего пользователей\"},\"courses\":{\"title\":\"Управление курсами\",\"subtitle\":\"Все видеокурсы, уроки и учебные модули\",\"createCourse\":\"Создать курс\",\"editCourse\":\"Редактировать курс\",\"deleteCourse\":\"Удалить курс\",\"courseTitle\":\"Название курса\",\"level\":\"Уровень\",\"description\":\"Описание курса\",\"price\":\"Цена (сум)\",\"teacher\":\"Преподаватель\",\"selectTeacher\":\"Выберите преподавателя\",\"allTeachers\":\"Все преподаватели\",\"isFree\":\"Бесплатный курс\",\"isPublished\":\"Опубликован на платформе\",\"thumbnail\":\"Обложка курса (URL или загрузка)\",\"lessonsCount\":\"Количество уроков\",\"manageModules\":\"Модули и уроки\",\"emptyCourses\":\"Курсов пока нет.\"},\"tests\":{\"title\":\"Управление тестами JLPT\",\"subtitle\":\"База экзаменационных заданий и пробных тестов\",\"createTest\":\"Создать тест\",\"editTest\":\"Редактировать тест\",\"deleteTest\":\"Удалить тест\",\"testTitle\":\"Название теста\",\"level\":\"Уровень\",\"duration\":\"Длительность (минут)\",\"passingScore\":\"Проходной балл\",\"category\":\"Категория\",\"mockExam\":\"Пробный экзамен (Полный)\",\"practice\":\"Тренировочный тест\",\"questionsCount\":\"Количество вопросов\",\"manageQuestions\":\"Редактировать вопросы\",\"emptyTests\":\"Тестов пока нет.\"},\"subscriptions\":{\"title\":\"Подписки и VIP\",\"subtitle\":\"PRO подписчики и история платежей\",\"activeSubs\":\"Активные PRO подписчики\",\"grantPro\":\"Выдать PRO подписку\",\"userEmail\":\"Email пользователя\",\"durationDays\":\"Срок (дней)\",\"planType\":\"Тип тарифа\",\"monthly\":\"Месячный\",\"yearly\":\"Годовой\",\"lifetime\":\"Бессрочный\",\"save\":\"Активировать подписку\"},\"banners\":{\"title\":\"Управление баннерами\",\"subtitle\":\"Рекламные баннеры на главной странице и в приложении\",\"createBanner\":\"Новый баннер\",\"bannerTitle\":\"Заголовок\",\"description\":\"Описание\",\"image\":\"Изображение\",\"btnText\":\"Текст кнопки\",\"btnUrl\":\"Ссылка URL\",\"isActive\":\"Активен\",\"save\":\"Сохранить\"},\"shop\":{\"title\":\"Управление магазином\",\"subtitle\":\"Товары, аватары и рамки профиля\",\"createItem\":\"Новый товар\",\"itemName\":\"Название\",\"priceCoins\":\"Цена (монеты)\",\"category\":\"Категория\",\"frames\":\"Рамки аватара\",\"perks\":\"Привилегии\"},\"notifications\":{\"title\":\"Управление уведомлениями\",\"subtitle\":\"Массовая рассылка уведомлений пользователям\",\"create\":\"Создать рассылку\",\"subject\":\"Тема\",\"message\":\"Текст сообщения\",\"audience\":\"Получатели\",\"allUsers\":\"Все пользователи\",\"proUsers\":\"Только PRO пользователи\",\"send\":\"Отправить\"}},\"profilePage\":{\"title\":\"Профиль и Настройки\",\"subtitle\":\"Управляйте личными данными, темпом обучения и безопасностью устройств.\",\"badge\":\"Личный кабинет\",\"refresh\":\"Обновить\",\"editProfile\":\"Редактировать профиль\",\"changeAvatar\":\"Сменить аватар\",\"studyPlan\":\"План обучения\",\"activeDevices\":\"Подключенные устройства\",\"deviceSessions\":\"История сессий\",\"revokeAll\":\"Выйти со всех устройств\",\"revoke\":\"Отключить\",\"thisDevice\":\"Это устройство\",\"planTitle\":\"Цель по JLPT\",\"weeklyGoal\":\"Недельная цель обучения\",\"minutesPerDay\":\"мин/день\",\"successUpdated\":\"Данные профиля успешно сохранены!\",\"userInfo\":{\"avatarTip\":\"Изменить фото профиля\",\"noName\":\"Имя не указано\",\"edit\":\"Редактировать\",\"saved\":\"Сохранено\",\"role\":\"Роль\",\"subStatus\":\"Статус подписки\",\"loading\":\"Загрузка...\",\"activeDays\":\"Активно (осталось {days} дн.)\",\"standard\":\"Стандартный\",\"freeTier\":\"Бесплатный тариф\",\"manageSub\":\"Управление\",\"upgradePro\":\"Перейти на Pro 👑\",\"mainGoal\":\"Главная цель\",\"jlptCert\":\"Сертификат JLPT {level}\"},\"studyPlanSection\":{\"title\":\"Индивидуальный План Обучения\",\"desc\":\"Часы занятий в неделю, ежедневный план и темп подготовки к экзамену JLPT.\",\"editPlan\":\"Изменить план\",\"targetLevel\":\"Целевой Уровень\",\"targetMonths\":\"План на {months} мес.\",\"weeklyTime\":\"Время в неделю\",\"hoursPerWeek\":\"ч / неделя\",\"dailyPace\":\"~{mins} мин в день\",\"jlptExam\":\"Экзамен JLPT\",\"daysLeft\":\"дн. осталось\"},\"devicesSection\":{\"title\":\"Подключенные Устройства\",\"limitDesc\":\"В одном аккаунте одновременно может быть активно не более 3 устройств.\",\"empty\":\"Устройства загружаются или отсутствуют...\",\"unknownDevice\":\"Неизвестное устройство\",\"currentDevice\":\"Текущее устройство\",\"active\":\"Активность\",\"revokeSession\":\"Завершить сеанс\"},\"actions\":{\"logout\":\"Выйти из системы\"},\"editModal\":{\"title\":\"Редактировать профиль\",\"subtitle\":\"Обновите имя и фамилию\",\"nameLabel\":\"Полное имя\",\"placeholder\":\"Например: Асомиддин Каршиев\",\"errRequired\":\"Имя и фамилия обязательны\",\"errTooLong\":\"Длина имени не должна превышать 80 символов\",\"errGeneral\":\"Ошибка при обновлении имени\",\"cancel\":\"Отмена\",\"save\":\"Сохранить\",\"saving\":\"Сохранение...\"},\"framesCard\":{\"badge\":\"Украшения Профиля\",\"activeBadge\":\"Установлена рамка\",\"title\":\"Рамки Аватара и Оформление\",\"subtitle\":\"Украсьте свой профиль рамками из магазина и выделитесь на платформе.\",\"goToStore\":\"В магазин\",\"toastEquipped\":\"Рамка «{name}» успешно установлена!\",\"toastUnequipped\":\"Рамка снята (стандартный вид).\",\"toastError\":\"Ошибка при смене рамки\",\"livePreview\":\"Предпросмотр\",\"defaultFrameName\":\"Обычный (без рамки)\",\"defaultFrameDesc\":\"Стандартное кольцо профиля\",\"currentlyEquipped\":\"Сейчас установлено\",\"equipping\":\"Установка...\",\"unequip\":\"Снять рамку\",\"equip\":\"Установить на профиль\",\"buyInStore\":\"Купить в магазине\",\"collectionTitle\":\"Коллекция доступных рамок\",\"resetDefault\":\"Сбросить на стандарт\",\"standard\":\"Обычный\",\"standardNoFrame\":\"Стандартная без рамки\",\"standardActive\":\"(Активно)\",\"standardDesc\":\"Без специальных эффектов\",\"tagActive\":\"Активно\",\"tagOwned\":\"Куплено\",\"tagInStore\":\"В магазине\",\"frames\":{\"FRAME_SAKURA\":{\"name\":\"Весенняя Сакура\",\"desc\":\"Японская весна и нежные лепестки сакуры\"},\"FRAME_SAMURAI\":{\"name\":\"Меч Самурая\",\"desc\":\"Золотой металл и катана — символ доблести\"},\"FRAME_SHOGUN\":{\"name\":\"Императорская Корона Сегуна\",\"desc\":\"Высшая императорская корона и сияние славы\"},\"FRAME_CYBERPUNK\":{\"name\":\"Неоновый Токио\",\"desc\":\"Футуристическая кибер-эстетика Токио\"},\"FRAME_FIRE\":{\"name\":\"Огненный Дракон\",\"desc\":\"Пламенная мощь и несокрушимая победа\"}}},\"avatarModal\":{\"title\":\"Настройка фото профиля\",\"subtitle\":\"Выберите фото и нажмите «Сохранить»\",\"userFallback\":\"Пользователь\",\"sizeError\":\"Размер изображения не должен превышать 5МБ\",\"formatError\":\"Поддерживаются только форматы JPEG, PNG или WEBP\",\"savedUpload\":\"Фото профиля успешно сохранено!\",\"savedGoogle\":\"Фото из Google успешно выбрано!\",\"savedRemove\":\"Фото удалено, возвращен стандартный вид!\",\"errorGeneral\":\"Произошла ошибка при выполнении действия\",\"pendingChange\":\"Несохраненные изменения\",\"currentGoogle\":\"Текущее: фото Google\",\"currentUpload\":\"Текущее: загруженное фото\",\"currentDefault\":\"Текущее: стандартный градиент\",\"uploadTitle\":\"Загрузить фото с устройства\",\"uploadSub\":\"JPEG, PNG или WEBP (макс. 5МБ)\",\"uploadSelected\":\"Выбрано: {name}\",\"badgeSelected\":\"Выбрано\",\"btnChoose\":\"Выбрать →\",\"googleTitle\":\"Фото профиля Google\",\"googleSub\":\"Использовать фото из вашего Google-аккаунта\",\"removeTitle\":\"Удалить фото\",\"removeSub\":\"Вернуться к стандартному аватару с инициалами\",\"btnReset\":\"Сбросить\",\"btnCancel\":\"Отмена\",\"btnSave\":\"Сохранить\",\"saving\":\"Сохранение...\"}},\"lessonRoom\":{\"syllabus\":\"Программа курса\",\"vocabulary\":\"Словарь (Kotoba)\",\"grammar\":\"Грамматика (Bunpou)\",\"practice\":\"Упражнения (Renshuu)\",\"subtitles\":\"Субтитры\",\"nextLesson\":\"Следующий урок\",\"prevLesson\":\"Предыдущий урок\",\"completeAndContinue\":\"Завершить и продолжить\",\"completed\":\"Урок завершен\",\"notes\":\"Заметки к уроку\"},\"examRoom\":{\"title\":\"Пробный экзамен JLPT\",\"timeLeft\":\"Оставшееся время\",\"section1\":\"1. Словарный запас и иероглифы\",\"section2\":\"2. Грамматика и чтение\",\"section3\":\"3. Аудирование\",\"submitExam\":\"Сдать экзамен\",\"confirmSubmit\":\"Вы действительно хотите завершить и сдать экзамен?\",\"scoreResult\":\"Ваш результат\",\"passed\":\"Поздравляем! Вы сдали экзамен! 🎉\",\"failed\":\"К сожалению, вы не набрали проходной балл.\",\"reviewAnswers\":\"Разбор ответов\",\"backToTests\":\"Вернуться к списку тестов\"},\"teacher\":{\"sidebar\":{\"dashboard\":\"Панель управления\",\"courses\":\"Мои курсы и уроки\",\"tests\":\"Тесты и вопросы\",\"students\":\"Мои ученики\",\"announcements\":\"Отправка объявлений\"},\"header\":{\"dashboard\":\"Панель управления учителя\",\"dashboardSub\":\"Статистика, активность и быстрые действия\",\"courses\":\"Мои курсы и уроки\",\"coursesSub\":\"Назначенные вам курсы, модули и учебные материалы\",\"tests\":\"Тесты и вопросы\",\"testsSub\":\"База пробных экзаменов и вопросов к курсам\",\"students\":\"Мои ученики\",\"studentsSub\":\"Прогресс освоения учеников и выставление оценок\",\"announcements\":\"Отправка объявлений\",\"announcementsSub\":\"Отправка новостей и уведомлений ученикам курса\"}},\"landing\":{\"nav\":{\"demo\":\"Пробный урок\",\"katakana\":\"Имя на японском\",\"levels\":\"Уровни\",\"pricing\":\"Тарифы\",\"faq\":\"Вопросы\",\"login\":\"Войти\"},\"hero\":{\"eyebrow\":\"日本語を、みんなで\",\"badge\":\"Платформа японского языка и JLPT\",\"titleStart\":\"Путь в Японию \",\"titleHighlight\":\"начинается\",\"titleEnd\":\" с языка\",\"sub\":\"Системная подготовка от JLPT N5 до N1. 10 минут в день: уроки, AI-разговор с Kitsune и пробные тесты.\",\"ctaPrimary\":\"Начать бесплатно\",\"ctaSecondary\":\"Попробовать 1 минуту\",\"goalLabel\":\"Цель на сегодня\",\"goalValue\":\"10 минут\",\"levelRange\":\"JLPT N5 → N1\",\"wordMeaning\":\"arigatou · спасибо\",\"streakBadge\":\"Серия дней\",\"trustItems\":[\"Программа N5 → N1\",\"Kitsune AI разговор\",\"Пробные тесты JLPT\",\"На узбекском и русском\"]},\"levels\":{\"heading\":\"Каждый уровень — новая вершина\",\"sub\":\"От первой азбуки до свободного делового общения. Нажмите на любую ступень, чтобы увидеть программу.\",\"activeNote\":\"Курсы и пробные тесты доступны на платформе. Нажмите на уровень для подробностей.\",\"kanjiLabel\":\"Кандзи\",\"wordsLabel\":\"Словарь\",\"hoursLabel\":\"Часов обучения\",\"startBtn\":\"Начать с этого уровня\",\"readyLabel\":\"Готово\",\"soonLabel\":\"Скоро\",\"grammarLabel\":\"Грамматика и тесты\"},\"promo\":{\"cardTop\":\"2 мес. Премиум\",\"cardJp\":\"合格おめでとう\",\"heading\":\"Сдали JLPT? Дарим 2 месяца Премиума!\",\"body\":\"Подготовились с Minna.uz и получили сертификат JLPT? Отправьте его нам и пользуйтесь всеми возможностями Премиума 2 месяца бесплатно.\",\"cta\":\"Отправить сертификат\",\"modalTitle\":\"Отправка сертификата JLPT\",\"modalBody\":\"Поздравляем с результатом! Отправьте фото или PDF официального сертификата JLPT в поддержку — мы активируем 2 месяца Премиум в течение 24 часов.\",\"modalSteps\":[\"Подготовьте фото сертификата и email вашего аккаунта Minna.uz\",\"Отправьте в Telegram (@Mira1_08) или на ogabekqodirov2005@gmail.com\",\"После проверки мы бесплатно добавим 60 дней Премиум\"],\"modalClose\":\"Закрыть\",\"telegramBtn\":\"Отправить в Telegram\"},\"bento\":{\"heading\":\"Учитесь без скуки\",\"sub\":\"Игровая механика, умное повторение и искусственный интеллект превращают обучение в увлекательную привычку.\",\"cards\":{\"games\":{\"title\":\"Учитесь через игры\",\"body\":\"Запоминайте слова и кандзи играя. Не скучная зубрёжка, а настоящая игра.\"},\"mock\":{\"title\":\"Пробные тесты JLPT\",\"body\":\"В формате реального экзамена: лексика, грамматика, чтение и аудирование с таймером.\"},\"video\":{\"title\":\"Видео + субтитры на 3 языках\",\"body\":\"Смотрите уроки и переключайтесь между узбекскими, русскими и английскими субтитрами.\"},\"kitsune\":{\"title\":\"Общайтесь с Kitsune Sensei\",\"body\":\"Разговорная практика (kaiwa) с AI-учителем 24/7 — говорите без стеснения.\",\"q1\":\"お名前は？\",\"a1\":\"マディナです。\",\"q2\":\"いいですね！\"},\"coins\":{\"title\":\"Собирайте монеты и покупайте бонусы\",\"body\":\"Получайте монеты за уроки и обменивайте их на награды в магазине платформы.\",\"shopBtn\":\"Магазин\",\"buyBtn\":\"Купить\"},\"vocab\":{\"title\":\"Запоминайте слова быстро\",\"body\":\"Повторяйте по карточкам: система уделяет больше внимания сложным словам.\",\"meaning\":\"manabu · изучать\"}}},\"why\":{\"eyebrow\":\"Почему Minna.uz?\",\"heading\":\"Увлекательно как игра. Результативно как академия.\",\"sub\":\"Ежедневная мотивация в стиле Duolingo и сильная методика подготовки к JLPT в одном месте.\",\"items\":[{\"badge\":\"Привычка\",\"title\":\"Микро-уроки по 10 минут\",\"body\":\"Вместо длинных лекций — короткие интерактивные задания. Копите серию дней (streak) и XP.\"},{\"badge\":\"Умный разбор\",\"title\":\"AI мгновенно исправляет ошибки\",\"body\":\"Kitsune Sensei в реальном времени оценивает произношение, интонацию и грамматику.\"},{\"badge\":\"Чёткий путь\",\"title\":\"С нуля до сертификата JLPT\",\"body\":\"Каждый шаг приближает вас к учёбе, гранту или престижной работе в Японии.\"}]},\"countdown\":{\"headingSuffix\":\" — готовьтесь к JLPT\",\"daysLabel\":\"дней осталось\",\"datePrefix\":\"Ближайшая дата официального экзамена:\",\"cta\":\"Начать подготовку сегодня\"},\"flashcard\":{\"heading\":\"Переверните карточку\",\"sub\":\"Попробуйте выучить первые японские слова прямо сейчас\",\"wordCounter\":\"слово\",\"guessHint\":\"Угадайте значение\",\"showMeaning\":\"Показать перевод\",\"showWord\":\"Показать слово\",\"listen\":\"Прослушать\",\"cards\":[{\"jp\":\"こんにちは\",\"reading\":\"konnichiwa\",\"meaning\":\"Здравствуйте\",\"example\":\"こんにちは、お元気ですか？\"},{\"jp\":\"ありがとう\",\"reading\":\"arigatou\",\"meaning\":\"Спасибо\",\"example\":\"手伝ってくれてありがとう！\"},{\"jp\":\"頑張って\",\"reading\":\"ganbatte\",\"meaning\":\"Удачи / Держись\",\"example\":\"試験、頑張ってね！\"},{\"jp\":\"日本語\",\"reading\":\"nihongo\",\"meaning\":\"Японский язык\",\"example\":\"日本語を勉強しています。\"},{\"jp\":\"夢\",\"reading\":\"yume\",\"meaning\":\"Мечта\",\"example\":\"私の夢は日本へ行くことです。\"}]},\"katakana\":{\"heading\":\"Ваше имя по-японски\",\"sub\":\"Напишите латиницей\",\"placeholder\":\"Например: Madina\",\"copy\":\"Копировать\",\"copied\":\"Скопировано!\",\"listen\":\"Озвучить\",\"footnote\":\"Катакана, примерная фонетическая запись. Сделайте скриншот и отправьте друзьям.\"},\"pricing\":{\"heading\":\"Выберите подходящий тариф\",\"sub\":\"Начните бесплатно и переходите на Месячный Pro или Обучение с учителем в любое время.\",\"popularTag\":\"С учителем\",\"giftLabel\":\"Подарок: золотая рамка \\\"Shogun Imperator Toji\\\"\",\"plans\":{\"free\":{\"title\":\"Бесплатно (Free)\",\"price\":\"0 сум\",\"period\":\"/ навсегда\",\"desc\":\"Стартовый тариф для самостоятельного начала и знакомства с платформой.\",\"features\":[\"Полная азбука Хирагана и Катакана\",\"Minna no Nihongo N5 (вводные уроки 1–5)\",\"Базовый словарь и грамматика\",\"Ежедневные пробные вопросы AI Sensei\"],\"cta\":\"Начать бесплатно\"},\"monthly\":{\"title\":\"Месячный Pro\",\"price\":\"99 000 сум\",\"period\":\"/ месяц\",\"desc\":\"Скидка 50% — вместо 199 000 сум. Полный доступ ко всем возможностям сайта.\",\"features\":[\"Все уроки JLPT N5, N4, N3\",\"Все аудио и видео уроки\",\"Безлимитная практика AI Speaking (Kaiwa)\",\"Все мини-игры и упражнения\",\"Mock-тесты и система рейтинга\",\"PDF-пособия для скачивания\",\"Ежедневно обновляемая база лексики\",\"Интерфейс без рекламы\"],\"cta\":\"Выбрать Месячный Pro\"},\"annual\":{\"title\":\"Обучение с учителем\",\"price\":\"1 000 000 сум\",\"period\":\"/ месяц\",\"desc\":\"Всё включено плюс личный учитель — интенсивная подготовка каждый месяц.\",\"features\":[\"Живые онлайн-уроки с личным учителем\",\"Индивидуальный учебный план с учителем\",\"Еженедельный контроль и разбор с учителем\",\"Все возможности Месячного Pro\",\"Безлимитная практика AI Speaking (Kaiwa)\",\"Все аудио и видео уроки\",\"PDF-пособия для скачивания\",\"Консультация по учёбе и работе в Японии\",\"Приоритетная поддержка 24/7\"],\"cta\":\"Начать с учителем\"}},\"tableHeaders\":[\"Возможность\",\"Бесплатно\",\"Месячный Pro\",\"С учителем\"],\"rows\":[[\"Хирагана и Катакана\",\"✓\",\"✓\",\"✓\"],[\"Вводные уроки N5 (1–5)\",\"✓\",\"✓\",\"✓\"],[\"Все уроки и видео\",\"—\",\"✓\",\"✓\"],[\"Пробные тесты JLPT\",\"—\",\"✓\",\"✓\"],[\"Kitsune AI Sensei\",\"Пробный\",\"Безлимит\",\"Безлимит\"],[\"PDF-пособия\",\"—\",\"✓\",\"✓\"],[\"Уроки с личным учителем\",\"—\",\"—\",\"✓\"]],\"payments\":\"Payme · Click · Uzum Bank · Visa · Mastercard\"},\"faq\":{\"heading\":\"Частые вопросы\",\"items\":[{\"q\":\"Можно ли начать с нуля?\",\"a\":\"Да. Обучение начинается с самого начала — с изучения азбук Хирагана и Катакана.\"},{\"q\":\"За сколько времени можно достичь уровня N5?\",\"a\":\"В среднем требуется около 300–350 часов практики. Занимаясь по 30–60 минут в день, вы подготовитесь за 4–6 месяцев.\"},{\"q\":\"Как можно оплатить?\",\"a\":\"Доступна мгновенная оплата через Payme, Click, Uzum Bank, а также картами Visa и Mastercard.\"},{\"q\":\"Можно ли пользоваться бесплатно?\",\"a\":\"Да. На бесплатном тарифе всегда открыты азбука, вводные уроки N5 и базовые упражнения.\"},{\"q\":\"Как работают монеты магазина и промокоды?\",\"a\":\"Заработанные за уроки и тесты монеты можно обменять в магазине на скидочный ваучер и применить при оплате подписки.\"}]},\"bottomCta\":{\"heading\":\"Мечта подождёт. Первое слово — уже сегодня.\",\"sub\":\"Зарегистрируйтесь бесплатно и выучите первое японское слово за 1 минуту.\",\"cta\":\"Начать бесплатно\"},\"footer\":{\"tagline\":\"Платформа японского языка для Узбекистана. Сделано в Ташкенте.\",\"platformTitle\":\"Платформа\",\"contactTitle\":\"Контакты\",\"legalTitle\":\"Документы\",\"platformLinks\":[{\"label\":\"Игры\",\"href\":\"#features\"},{\"label\":\"Пробные тесты\",\"href\":\"#levels\"},{\"label\":\"Видеоуроки\",\"href\":\"#features\"},{\"label\":\"Kitsune Sensei\",\"href\":\"#features\"},{\"label\":\"Тарифы\",\"href\":\"#pricing\"}],\"contactItems\":{\"email\":\"ogabekqodirov2005@gmail.com\",\"telegramLabel\":\"Связаться: @Mira1_08\",\"telegramHref\":\"https://t.me/Mira1_08\",\"channelLabel\":\"Канал: @yapontilini_organamiz\",\"channelHref\":\"https://t.me/yapontilini_organamiz\",\"city\":\"Ташкент, Узбекистан\"},\"legalLinks\":[{\"label\":\"Правила использования\",\"href\":\"#faq\"},{\"label\":\"Публичная оферта\",\"href\":\"#pricing\"},{\"label\":\"Конфиденциальность\",\"href\":\"#faq\"},{\"label\":\"Условия оплаты\",\"href\":\"#pricing\"}],\"rights\":\"© 2026 Minna.uz. Все права защищены.\",\"telegramFloating\":\"Telegram\"}}}");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/i18n/locales/uz.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = JSON.parse("{\"onboarding\":{\"wizard\":{\"back\":\"Orqaga\",\"next\":\"Keyingisi\",\"step\":\"{current} / {total}\",\"welcome\":{\"badge\":\"Minna bilan tanishuv\",\"title\":\"Salom! Men Minna. Rejangizni birga tuzamiz.\",\"sub\":\"Bir necha qisqa savol — shundan soʻng bosh sahifa, kurslar va mashqlar aynan sizga moslashadi.\",\"nameLabel\":\"Ismingiz (ixtiyoriy)\",\"namePlaceholder\":\"Masalan, Aziza\",\"start\":\"Boshlaymiz\",\"perk1\":\"Shaxsiy daraja\",\"perk2\":\"Mos kurs\",\"perk3\":\"Kunlik reja\"},\"japan\":{\"eyebrow\":\"1-savol\",\"title\":\"Yaponiya sizni nima uchun qiziqtiradi?\",\"sub\":\"Bu javob kundalik mashqlaringiz va tavsiyalaringizni shakllantiradi.\",\"options\":{\"career\":\"Ish va karyera\",\"culture\":\"Anime, manga va madaniyat\",\"study\":\"Universitet va taʼlim\",\"travel\":\"Sayohat va hayot\",\"family\":\"Oila va doʻstlar\",\"language\":\"Tilni oʻzlashtirish\"}},\"goal\":{\"eyebrow\":\"2-savol\",\"title\":\"Yapon tilidan asosiy maqsadingiz nima?\",\"sub\":\"Maqsad sizning haftalik ritmingizni belgilaydi.\",\"options\":{\"jlpt\":\"JLPT sertifikati\",\"work\":\"Yaponiyada ishlash\",\"anime\":\"Subtitrsiz anime\",\"travel\":\"Erkin sayohat\",\"university\":\"Yapon universiteti\",\"communication\":\"Kundalik muloqot\"}},\"level\":{\"eyebrow\":\"3-savol\",\"title\":\"Hozir qayerdasiz?\",\"sub\":\"Halol javob bering — biz eng mos boshlangʻich nuqtani tanlaymiz.\",\"options\":{\"beginner\":\"Noldan boshlayman\",\"kana\":\"Kana bilaman\",\"n5\":\"N5 darajadaman\",\"n4\":\"N4 darajadaman\",\"n3\":\"N3 yoki yuqori\"},\"beginnerDesc\":\"Hiragana va katakana ham yangi.\",\"kanaDesc\":\"Oʻqiy olaman, lekin grammatika yangi.\",\"n5Desc\":\"Asosiy grammatika va 100+ kanji.\",\"n4Desc\":\"Kundalik suhbatni tushunaman.\",\"n3Desc\":\"Murakkab matnlarni oʻqiyman.\"},\"pace\":{\"eyebrow\":\"4-savol\",\"title\":\"Haftada qancha vaqt ajratasiz?\",\"sub\":\"Reja sizning bandligingizga moslashadi — keyin oʻzgartirish mumkin.\",\"hours\":\"{hours} soat\",\"daily\":\"Kuniga ~{minutes} daqiqa\",\"light\":\"Yengil\",\"balanced\":\"Muvozanatli\",\"serious\":\"Jiddiy\",\"intense\":\"Intensiv\",\"rhythmTitle\":\"Qaysi vaqt sizga qulay?\",\"rhythms\":{\"morning\":\"Ertalab\",\"afternoon\":\"Kunduzi\",\"evening\":\"Kechqurun\",\"night\":\"Tunda\",\"flexible\":\"Moslashuvchan\"}},\"result\":{\"eyebrow\":\"Tayyor!\",\"title\":\"Sizning shaxsiy rejangiz tayyor\",\"sub\":\"Minna bu rejani har kuni sizga moslab boradi.\",\"levelLabel\":\"Maqsad daraja\",\"courseLabel\":\"Asosiy kurs\",\"weeklyLabel\":\"Haftalik\",\"dailyLabel\":\"Kunlik\",\"monthsLabel\":\"Muddat\",\"months\":\"{count} oy\",\"changeLevel\":\"Darajani oʻzgartirish\",\"summaryTitle\":\"Nega shu reja?\",\"summary\":\"Sizning maqsadingiz va vaqtingiz asosida tanlandi. Keyinchalik kurslar boʻlimidan asosiy kursni almashtirishingiz mumkin.\",\"submit\":\"Rejani boshlash\",\"saving\":\"Saqlanmoqda...\",\"error\":\"Rejani saqlashda xatolik yuz berdi. Qayta urinib koʻring.\",\"greeting\":\"Xush kelibsiz, {name}!\",\"greetingAnon\":\"Xush kelibsiz!\",\"autoNote\":\"Daraja joriy bilimingizga qarab tavsiya etildi.\"}},\"hero\":{\"greetingMorning\":\"Xayrli tong\",\"greetingDay\":\"Xayrli kun\",\"greetingEvening\":\"Xayrli kech\",\"greetingNight\":\"Xayrli tun\",\"sub\":\"Bugun kichik bir qadam — ertaga katta natija. Minna siz bilan.\",\"level\":\"Sizning darajangiz\",\"mainCourse\":\"Asosiy kurs\",\"weeklyGoal\":\"Haftalik maqsad\",\"streak\":\"Seriya\",\"coins\":\"Tangalar\",\"continue\":\"Darsni davom ettirish\",\"startCourse\":\"Kursni boshlash\",\"changeCourse\":\"Kursni almashtirish\",\"changeLevel\":\"Darajani oʻzgartirish\",\"roadmap\":\"Daraja yoʻli\",\"roadmapSub\":\"Siz shu yerdasiz\",\"today\":\"Bugungi missiya\",\"todaySub\":\"Uchta kichik vazifa — bugun ham seriyani saqlang.\",\"missionLesson\":\"Bitta darsni yakunlang\",\"missionWords\":\"10 ta yangi soʻz yodlang\",\"missionTest\":\"Bitta mashq yoki test yeching\",\"missionDone\":\"Bajarildi\",\"missionTodo\":\"Bajarilmagan\",\"missionOpen\":\"Boshlash\",\"examCountdown\":\"JLPT imtihonigacha\",\"days\":\"kun\",\"weeklyRhythm\":\"Haftalik ritm\",\"thisWeek\":\"Bu hafta\",\"goalOf\":\"{done} / {goal} soat\",\"nextLesson\":\"Navbatdagi dars\",\"openPlan\":\"Rejani sozlash\",\"allCourses\":\"Barcha kurslar\",\"levelProgress\":\"Daraja progressi\",\"planReady\":\"Reja faol\",\"seePlan\":\"Rejani koʻrish\",\"goalPrefix\":\"Maqsad\",\"rhythmPrefix\":\"Ritm\",\"motivation\":\"Har kuni 20 daqiqa — bir yilda 120 soat. Minna sizni kuzatib boradi.\",\"missionComplete\":\"Barcha missiyalar bajarildi!\",\"missionProgress\":\"{done} / {total} bajarildi\"},\"courses\":{\"mainBadge\":\"Asosiy kurs\",\"makeMain\":\"Asosiy kurs qilish\",\"mainHint\":\"Bosh sahifa shu kursga moslashadi\",\"changing\":\"Almashtirilmoqda...\",\"changed\":\"{title} asosiy kurs qilib belgilandi\",\"changeError\":\"Kursni almashtirib boʻlmadi. Qayta urinib koʻring.\",\"yourLevel\":\"Sizning darajangiz\",\"filterHint\":\"Barcha kurslar ochiq — darajangizni xohlagan vaqtda almashtiring.\",\"allCourses\":\"Barcha kurslar\",\"mainCourseAction\":\"Asosiy kurs\",\"selectMainAria\":\"Kursni asosiy qilib belgilash\"}},\"nav\":{\"levels\":\"Darajalar\",\"practice\":\"Mashq\",\"kids\":\"Bolalar\",\"premium\":\"Premium\",\"schools\":\"Markazlar\",\"getStarted\":\"Boshlash\",\"language\":\"Til\"},\"hero\":{\"titleA\":\"Yapon tili:\",\"titleB\":\"dan erkin nutqqa.\",\"sub\":\"Har bir JLPT darajasi uchun yagona platforma. Haqiqiy imtihon testlari, video darslar va talaffuzingizni eshitadigan sun'iy intellekt — Toshkentda, o'zbek o'quvchilari uchun yaratilgan.\",\"cta1\":\"Bepul boshlash\",\"cta2\":\"Daraja testini yeching →\",\"stats\":[\"faol oʻquvchi\",\"JLPT darajasi\",\"talaffuz aniqligi\",\"imtihon savoli\"]},\"levels\":{\"eyebrow\":\"Yoʻl\",\"heading\":\"Besh daraja. Bitta uzluksiz yoʻl.\",\"kanji\":\"Kanji\",\"words\":\"Soʻz boyligi\",\"hours\":\"Oʻquv soati\",\"items\":[{\"title\":\"Birinchi yuz kun\",\"blurb\":\"Hiragana, katakana va 103 ta kanji. Oxirida ovqat buyurtma qilasiz, o'zingizni tanishtirasiz va poyezd yozuvini bemalol o'qiysiz.\"},{\"title\":\"Kundalik yapon tili\",\"blurb\":\"Oddiy shakl, te-forma zanjirlari va norasmiy nutq. Tanish mavzudagi sekin suhbatni tushunasiz va qisqa xabar yozasiz.\"},{\"title\":\"Koʻprik daraja\",\"blurb\":\"Aksariyat o'quvchi shu yerda to'xtaydi — shuning uchun eng ko'p vaqtni shu yerga ajratamiz. Keigo asoslari, gazeta sarlavhalari va tabiiy tinglash tezligi.\"},{\"title\":\"Ishga tayyor\",\"blurb\":\"Biznes xat, suhbat uchun yapon tili va to'liq maqolalarni o'qish. Yapon ish beruvchilari eng ko'p so'raydigan daraja.\"},{\"title\":\"Subtitrsiz\",\"blurb\":\"Mavhum esselar, shevalar, akademik tinglash. Endi ichingizda tarjima qilmay, yapon tilida o'ylaysiz.\"}]},\"practice\":{\"eyebrow\":\"Mashq\",\"heading\":\"Imtihon kuni kerak boʻlgan hamma narsa. Ortiqchasi yoʻq.\",\"speech\":{\"eyebrow\":\"AI talaffuz\",\"title\":\"U xuddi ustoz kabi tinglaydi.\",\"body\":\"Iborani ayting. Biz ohang, cho'ziqlik va ritmni baholaymiz — so'ng qaysi mora xato ketganini aniq aytamiz.\"},\"streak\":{\"eyebrow\":\"Kunlik seriya\",\"title\":\"Oʻn ikki daqiqa oʻn ikki soatdan afzal.\",\"strong\":\"27 kunlik seriya.\",\"body\":\"XP darslar, testlar va mini-oʻyinlar boʻylab yigʻiladi.\"},\"tests\":{\"eyebrow\":\"Test bazasi\",\"title\":\"Haqiqiy JLPT sharoiti.\",\"body\":\"Rasmiy tuzilma asosida yozilgan 2 800 ta savol, daqiqagacha vaqt cheklovi va Yaponiyadagidek baholash.\",\"rows\":[\"Til bilimi\",\"Oʻqish\",\"Tinglash\"]},\"video\":{\"eyebrow\":\"Video darslar\",\"title\":\"Imtihondan oʻtganlar oʻrgatadi.\",\"body\":\"O'zbek va rus tilida 412 ta dars — kana chiziqlaridan keigogacha, gap o'rtasidan qidiriladigan transkript bilan.\"}},\"kids\":{\"eyebrow\":\"Minna ABC · 8–13 yosh\",\"heading\":\"Bolalar oʻqimaydi. Ular oʻynaydi va esda qoladi.\",\"body\":\"Avval tovush, keyin bola tanigan har bir belgini qayta ishlatadigan rasmli hikoyalar. Ota-onaga haftalik xabar keladi — hech kim o'qimaydigan jadval emas.\",\"caption\":\"Chiziq tartibi, barmoq bilan chiziladi. 46 ta belgi, bir hafta.\",\"items\":[[\"Tovush\",\"Belgidan oldin tovush — o'qish birinchi kundan boshlanadi.\"],[\"Hikoya rejimi\",\"Rasmli 38 ta kitobcha, har biri keyingisini ochadi.\"],[\"Husnixat\",\"Yoʻnaltirilgan chiziqlar va bir zumda tuzatish.\"]]},\"premium\":{\"eyebrow\":\"Premium\",\"heading\":\"Yiliga bir marta toʻlang. Keyin unuting.\",\"monthly\":\"Oylik\",\"yearly\":\"Yillik\",\"perYear\":\"yil\",\"perMonth\":\"oy\",\"free\":\"Bepul\",\"trial\":\"7 kunlik sinovni boshlash\",\"choose\":\"Tanlash:\",\"footnote\":\"Biz bilan darajangizni topshiring — keyingi yilgi Premium bepul. Sozlamalardan istalgan payt bekor qilish mumkin.\",\"plans\":[{\"note\":\"Boshlash uchun kerak boʻlgan hamma narsa\",\"features\":[\"N5 dars yoʻnalishi\",\"Oyiga 3 ta sinov testi\",\"Seriyalar va XP\",\"Hamjamiyat javoblari\"]},{\"note\":\"Butun kutubxona, reklamasiz\",\"features\":[\"Barcha besh JLPT darajasi\",\"2 800 ta savoldan iborat toʻliq baza\",\"AI talaffuz baholash, cheksiz\",\"412 ta video dars, oflayn\",\"Barcha mini-oʻyinlar\",\"Tugatganlik sertifikati\"]},{\"note\":\"Toʻrttagacha oʻquvchi uchun\",\"features\":[\"SUPERMINNAʼdagi hamma narsa\",\"Bolalar uchun Minna ABC\",\"Ota-ona uchun hisobot\",\"Yagona toʻlov\"]}]},\"schools\":{\"eyebrow\":\"Markazlar uchun\",\"heading\":\"Siz boshqarayotgan har bir sinf uchun bitta boshqaruv paneli.\",\"demo\":\"Demo soʻrash\",\"overview\":\"Guruhlar koʻrinishi\",\"updated\":\"Kuz 2026 · 4 daqiqa oldin yangilandi\",\"columns\":[\"Markaz\",\"Shahar\",\"Oʻquvchilar\",\"Yoʻnalish\",\"Topshirish koʻrsatkichi\"],\"cities\":[\"Toshkent\",\"Samarqand\",\"Buxoro\",\"Respublika boʻylab\"],\"mixed\":\"Aralash\"},\"footer\":{\"heading\":\"Birinchi yapon soʻzingiz — bepul.\",\"cta1\":\"Bepul boshlash\",\"cta2\":\"Darajalarni koʻrish\",\"tagline\":\"Oʻzbekiston uchun yapon tili. Toshkentda yaratilgan.\",\"columns\":[{\"title\":\"Oʻrganish\",\"links\":[\"JLPT N5\",\"JLPT N4\",\"JLPT N3\",\"JLPT N2\",\"JLPT N1\",\"Minna ABC\"]},{\"title\":\"Mahsulot\",\"links\":[\"Sinov testlari\",\"Video darslar\",\"Nutqni baholash\",\"Mini-oʻyinlar\"]},{\"title\":\"Kompaniya\",\"links\":[\"Biz haqimizda\",\"Natijalar\",\"Yordam markazi\",\"Bogʻlanish\"]},{\"title\":\"Huquqiy\",\"links\":[\"Qoidalar\",\"Ommaviy oferta\",\"Maxfiylik\",\"Toʻlovlar\"]}],\"rights\":\"© 2026 Minna.Uz. Barcha huquqlar himoyalangan.\",\"address\":\"Toshkent, Oʻzbekiston · ogabekqodirov2005@gmail.com\"},\"auth\":{\"back\":\"Bosh sahifa\",\"title\":\"Xush kelibsiz!\",\"sub\":\"Kiring yoki bir daqiqada roʻyxatdan oʻting — parol kerak emas.\",\"brandLine1\":\"Yaponiyaga yoʻl\",\"brandLine2\":\"shu yerdan boshlanadi.\",\"brandSub\":\"Roʻyxatdan oʻting yoki kiring — seriyangiz, darajalaringiz, testlaringiz va AI ustozingiz bitta joyda.\",\"badge\":\"Yapon tili va JLPT platformasi\",\"perks\":[\"N5 dan N1 gacha tizimli dastur\",\"Cheksiz AI Sensei suhbati\",\"Har qurilmada sinxron\"],\"foxLine\":\"Birga oʻrganamiz!\",\"freeNote\":\"Roʻyxatdan oʻtish bepul — karta talab qilinmaydi.\",\"devCode\":\"Dev kod:\",\"google\":\"Google orqali kirish\",\"or\":\"yoki\",\"emailLabel\":\"Email\",\"emailPlaceholder\":\"siz@misol.uz\",\"emailInvalid\":\"Toʻgʻri email manzilini kiriting.\",\"sendCode\":\"Menga kod yuboring\",\"sending\":\"Yuborilmoqda…\",\"codeTitle\":\"Xatlaringizni tekshiring\",\"codeSub\":\"Biz olti xonali kodni yubordik:\",\"codeIncomplete\":\"Olti xonali kodni toʻliq kiriting.\",\"codeWrong\":\"Kod notoʻgʻri. Qaytadan urinib koʻring.\",\"verify\":\"Tasdiqlash va davom etish\",\"verifying\":\"Tekshirilmoqda…\",\"resend\":\"Yangi kod yuborish\",\"resendIn\":\"Yangi kodni soʻrashingiz mumkin:\",\"seconds\":\"soniya\",\"changeEmail\":\"Boshqa email ishlatish\",\"successTitle\":\"Muvaffaqiyatli kirdingiz.\",\"successSub\":\"Sizni panelga oʻtkazmoqdamiz…\",\"terms\":\"Davom etish orqali Foydalanish shartlari va Maxfiylik siyosatiga rozilik bildirasiz.\",\"callbackLoading\":\"Google orqali ulanmoqda...\",\"callbackChecking\":\"Sessiyangiz tekshirilmoqda, iltimos kuting\",\"callbackError\":\"Kirishda xatolik\",\"backToLogin\":\"Login sahifasiga qaytish\"},\"notFound\":{\"title\":\"Bu sahifa topilmadi.\",\"sub\":\"Havola notoʻgʻri yoki sahifa koʻchirilgan.\",\"home\":\"Bosh sahifaga qaytish\"},\"dash\":{\"search\":\"Qidirish…\",\"collapse\":\"Yon panelni yopish\",\"menu\":\"Menyu\",\"nav\":[\"Bosh sahifa\",\"Kurslar\",\"JLPT\",\"Premium\",\"Profil\"],\"tabs\":[\"Bosh sahifa\",\"Lugʻat\",\"Oʻyinlar\",\"Dokkay\",\"Kanji\",\"Doʻkon\",\"Tarjimon\",\"AI ustoz\",\"Premium\"],\"pageTitle\":\"Bosh sahifa\",\"expand\":\"Fokus rejimi\",\"soon\":{\"title\":\"Bu boʻlim tez kunda ochiladi\",\"body\":\"Biz uni hali tayyorlayapmiz. Ungacha seriyangizni Bosh sahifadan davom ettiring.\",\"back\":\"Bosh sahifaga qaytish\"},\"goal\":{\"title\":\"Maqsadingizga oz qoldi.\",\"level\":\"Daraja\",\"continue\":\"Davom etish\"},\"admin\":\"Admin paneli\",\"logout\":\"Chiqish\",\"hero\":{\"chip\":\"Bugungi maqsad\",\"title\":\"JLPT ga tayyormisiz?\",\"sub\":\"N5 dan N1 gacha yapon tilini haqiqiy imtihon testlari va har kungi mashqlar bilan oʻrganing.\",\"cta1\":\"Darsni ochish\",\"cta2\":\"Haftamni rejalashtirish\"},\"levelLabels\":[\"Boshlangʻich daraja\",\"Bazaviy daraja\",\"Oʻrta daraja\",\"Yuqori daraja\",\"Eng yuqori daraja\"],\"calendar\":{\"title\":\"Taqvim\",\"streakDays\":\"{streakDays} kunlik streak\",\"streakUnit\":\"kunlik streak\",\"weekdays\":[\"Du\",\"Se\",\"Ch\",\"Pa\",\"Ju\",\"Sh\",\"Ya\"],\"months\":[\"Yanvar\",\"Fevral\",\"Mart\",\"Aprel\",\"May\",\"Iyun\",\"Iyul\",\"Avgust\",\"Sentabr\",\"Oktabr\",\"Noyabr\",\"Dekabr\"],\"done\":\"Bajarildi\",\"missed\":\"Qoldirildi\",\"today\":\"Bugun\",\"activeDays\":\"Faol kunlar: {active}/{total}\",\"bannerTitle\":\"Kunlik streak kalendari\",\"currentStreak\":\"Joriy streak: {streakDays} kun\",\"prev\":\"Oldingi oy\",\"next\":\"Keyingi oy\"},\"progress\":{\"title\":\"Umumiy natija\",\"period\":\"Bu hafta\",\"todayLabel\":\"Bugungi dars vaqti\",\"goalLabel\":\"Haftalik maqsad\"},\"stats\":{\"streak\":\"Streak (kunlar)\",\"wordsLearned\":\"Yodlangan soʻzlar\",\"lessonsCompleted\":\"Yakunlangan darslar\",\"levelGoal\":\"tayyorgarlik\",\"daysSuffix\":\"kun\",\"itemsSuffix\":\"ta\"},\"countdown\":{\"untilExam\":\"JLPT {season} Imtihonigacha\",\"title\":\"Vaqt ketyapti! Bilimingizni muntazam mustahkamlab boring.\",\"officialDate\":\"Rasmiy imtihon sanasi:\",\"mockTestBtn\":\"Mock Test\",\"units\":{\"days\":\"KUN\",\"hours\":\"SOAT\",\"minutes\":\"DAQ\",\"seconds\":\"SON\"}},\"banner\":{\"weeklyGoalTag\":\"Haftalik maqsad\",\"weeklyGoalTitle\":\"Haftalik rejangiz qanday ketyapti?\",\"weeklyGoalDesc\":\"Siz bu hafta rejangizning {percent}% qismini bajardingiz. Belgilangan maqsadga yetishish uchun oz qoldi!\",\"details\":\"Batafsil\",\"dismiss\":\"Bannerni yopish\",\"prevSlide\":\"Oldingi slayd\",\"nextSlide\":\"Keyingi slayd\",\"slide\":\"Slayd\",\"announcement\":\"Eʼlon\",\"go\":\"Oʻtish\",\"understood\":\"Tushunarli\"},\"activeCourse\":{\"badge\":\"Joriy Kurs\",\"defaultTitle\":\"Minna no Nihongo I (N5)\",\"lessonsCount\":\"{completed} / {total} Dars\",\"nextLesson\":\"Navbatdagi dars:\",\"defaultNextLesson\":\"1-dars: Tanishtiruv va asoslar\",\"defaultCategory\":\"Grammatika\",\"progress\":\"Kurs oʻzlashtirilishi\",\"goToLesson\":\"Darsga oʻtish\"},\"testsWidget\":{\"eyebrow\":\"Imtihon\",\"title\":\"JLPT Mock Testlar\",\"all\":\"Barchasi\",\"allTestsBtn\":\"Barcha testlar\",\"examTitle\":\"JLPT {season} Imtihoni\",\"daysRemaining\":\"{days} kun qoldi\",\"historyTitle\":\"Topshirilgan testlar tarixi\",\"attempts\":\"{count} ta urinish\",\"emptyTitle\":\"Hali mock test topshirmadingiz\",\"emptyDesc\":\"Haqiqiy imtihon andozasidagi testni yechib, bilimingizni sinab koʻring.\",\"takeTestBtn\":\"Test topshirish\",\"today\":\"Bugun\",\"yesterday\":\"Kecha\",\"daysAgo\":\"{days} kun oldin\",\"minutes\":\"daq\",\"passed\":\"Oʻtdi\",\"failed\":\"Oʻtmadi\",\"viewResults\":\"Natijalar va tahlilni koʻrish\"},\"progressWidget\":{\"title\":\"Umumiy progress\",\"period\":\"Bu hafta\",\"todayStudyTime\":\"Bugungi oʻrganish vaqti\",\"hourUnit\":\"h\",\"minUnit\":\"m\",\"weeklyGoal\":\"Haftalik maqsad ({hours} soat)\"},\"studyPlanModal\":{\"titleWelcome\":\"Xush kelibsiz · Onboarding\",\"titleEdit\":\"Shaxsiy Reja\",\"stepSuffix\":\"-qadam\",\"step1Title\":\"Maqsad JLPT darajangizni tanlang\",\"step2Title\":\"Haftada necha soat dars qilasiz?\",\"step3Title\":\"Tayyorgarlik muddati va Imtihon\",\"step1Desc\":\"Oʻrganmoqchi boʻlgan darajangizni belgilang. Dashboard va darslar shu darajaga moslashadi:\",\"step2Desc\":\"Muntazamlik — muvaffaqiyat garovi. Oʻzingizga qulay tezlikni tanlang:\",\"step3Desc\":\"Qachon imtihon topshirishni rejalashtiryapsiz?\",\"recommended\":\"Tavsiya etiladi\",\"approxHours\":\"≈ {hours} soat\",\"summaryTitle\":\"Sizning yakuniy rejangiz\",\"summaryGoal\":\"Maqsad\",\"summaryWeekly\":\"Haftalik\",\"summaryDaily\":\"Kunlik\",\"hoursSuffix\":\"soat\",\"minSuffix\":\"daq\",\"back\":\"Orqaga\",\"next\":\"Keyingisi\",\"saving\":\"Saqlanmoqda...\",\"savePlan\":\"Rejani tasdiqlash\"},\"courses\":{\"title\":\"Toʻxtagan joyingizdan davom eting\",\"items\":[[\"Bir haftada Hiragana\",\"12 darsdan 6-dars\"],[\"N5 kanji · 3-toʻplam\",\"9 darsdan 2-dars\"],[\"N4 tinglab tushunish\",\"14 darsdan 8-dars\"]]}},\"profile\":{\"title\":\"Profil\",\"joined\":\"Minna bilan birga:\",\"edit\":\"Profilni tahrirlash\",\"stats\":[[\"Yechilgan testlar\",\"24\"],[\"Muvaffaqiyatli\",\"19\"],[\"Oʻrtacha ball\",\"142/180\"],[\"Eng uzun seriya\",\"41 kun\"]],\"history\":{\"title\":\"Testlar tarixi\",\"sub\":\"Har bir urinish JLPT baholash tizimi asosida hisoblangan.\",\"filters\":[\"Hammasi\",\"Oʻtgan\",\"Yiqilgan\"],\"columns\":[\"Sana\",\"Test\",\"Daraja\",\"Ball\",\"Natija\",\"Vaqt\"],\"passed\":\"Oʻtdi\",\"failed\":\"Yiqildi\",\"empty\":\"Bu filtrda hali urinishlar yoʻq.\",\"more\":\"Koʻproq koʻrsatish\",\"names\":[\"Toʻliq sinov imtihoni\",\"Til bilimi\",\"Tinglash\",\"Oʻqish\",\"Kanji marafon\",\"Grammatika mashqi\"]},\"devices\":{\"title\":\"Qurilmalar\",\"sub\":\"Akkauntingizga kirilgan qurilmalar roʻyxati.\",\"current\":\"Ushbu qurilma\",\"lastActive\":\"Oxirgi faollik\",\"now\":\"hozir\",\"revoke\":\"Chiqarish\",\"revokeAll\":\"Boshqa barcha qurilmalardan chiqish\",\"empty\":\"Boshqa qurilmalar ulanmagan.\"}},\"video\":{\"title\":\"Video darslar\",\"sub\":\"Koʻring, oʻzbekcha subtitrlarni oʻqing, ovoz chiqarib qaytaring.\",\"search\":\"Darslarni qidirish\",\"all\":\"Hammasi\",\"empty\":\"Bu qidiruvga mos dars topilmadi.\",\"lessons\":\"dars\",\"minutes\":\"daq\",\"views\":\"koʻrish\",\"back\":\"Barcha videolar\",\"watchNext\":\"Keyingisi\",\"transcript\":{\"title\":\"Subtitrlar\",\"sub\":\"Qatorga bosib oʻsha joyga oʻting.\",\"bilingual\":\"Yaponcha matnni ham koʻrsatish\",\"auto\":\"Videoni kuzatib borish\",\"empty\":\"Bu dars uchun subtitrlar tayyorlanmoqda.\"}},\"plans\":{\"title\":\"Premium\",\"sub\":\"Yagona obuna. Barcha darajalar, testlar va videolar.\",\"monthly\":\"Oylik\",\"yearly\":\"Yillik\",\"save\":\"20% tejang\",\"perMonth\":\"/oy\",\"billedYearly\":\"yiliga bir marta toʻlanadi\",\"currency\":\"soʻm\",\"current\":\"Joriy tarif\",\"choose\":\"Ulanish\",\"popular\":\"Eng ommabop\",\"names\":[\"Bepul\",\"Premium\",\"Oila\"],\"notes\":[\"Yapon tili sizga toʻgʻri kelishini bilish uchun yetarli\",\"Toʻliq kutubxona, cheklovlarsiz, reklamasiz\",\"Bitta hisobda toʻrttagacha oʻquvchi\"],\"highlights\":[[\"N5 darslari\",\"Oyiga 3 ta test\",\"Seriyalar va XP\"],[\"Barcha 5 ta JLPT darajasi\",\"2 800 ta savoldan iborat test bazasi\",\"AI talaffuz baholash\",\"Oflayn videolar\"],[\"Premiumʼdagi barcha imkoniyatlar\",\"Bolalar uchun Minna ABC\",\"Ota-ona uchun haftalik hisobot\",\"Umumiy hisob-kitob\"]],\"compare\":{\"title\":\"Nimalar beriladi\",\"columns\":[\"Imkoniyat\",\"Bepul\",\"Premium\",\"Oila\"],\"rows\":[\"JLPT N5–N1 darajalari\",\"Subtitrli video darslar\",\"Toʻliq sinov imtihonlari\",\"AI talaffuz baholash\",\"Oflayn yuklab olish\",\"Bolalar yoʻnalishi (Minna ABC)\",\"4 tagacha akkaunt\",\"Tugatganlik sertifikati\"]},\"guarantee\":\"Biz bilan darajangizni topshiring — keyingi yil bepul. Istalgan payt bekor qilish mumkin.\",\"faq\":{\"title\":\"Savollar\",\"items\":[[\"Istalgan payt bekor qilsam boʻladimi?\",\"Ha. Sozlamalardan bekor qilasiz, toʻlangan davr oxirigacha kirish saqlanadi.\"],[\"Qanday toʻlayman?\",\"Payme yoki Click orqali Uzcard, Humo va Visa kartalari bilan. Toʻlov soʻmda yechiladi.\"],[\"Oila tarifi uchun alohida emaillar kerakmi?\",\"Har bir oʻquvchi oʻz emaili bilan kiradi, lekin toʻlov bitta kartadan olinadi.\"],[\"Tarifni pasaytirsam yutuqlarim nima boʻladi?\",\"Hech narsa oʻchmaydi. Yopiq darslar faqat obuna qayta tiklangunicha kutib turadi.\"]]}},\"common\":{\"cancel\":\"Bekor qilish\",\"save\":\"Saqlash\",\"confirm\":\"Tasdiqlash\",\"delete\":\"Oʻchirish\",\"close\":\"Yopish\",\"back\":\"Orqaga\",\"loading\":\"Yuklanmoqda...\",\"success\":\"Muvaffaqiyatli\",\"error\":\"Xatolik\",\"next\":\"Keyingisi\",\"prev\":\"Oldingisi\",\"all\":\"Barchasi\",\"search\":\"Qidirish...\",\"filter\":\"Filtr\",\"retry\":\"Qayta urinish\",\"open\":\"Ochish\",\"select\":\"Tanlash\",\"start\":\"Boshlash\",\"viewAll\":\"Barchasini koʻrish\",\"days\":\"kun\",\"items\":\"ta\",\"verified\":\"Tasdiqlangan\"},\"sidebar\":{\"home\":\"Bosh sahifa\",\"courses\":\"Kurslar\",\"jlpt\":\"JLPT\",\"premium\":\"Premium\",\"profile\":\"Profil\",\"collapse\":\"Yon panelni yopish\",\"expand\":\"Yon panelni ochish\",\"logout\":\"Chiqish\",\"admin\":\"Admin paneli\",\"teacher\":\"Oʻqituvchi paneli\"},\"vocab\":{\"title\":\"Yapon Tili Lugʻati\",\"subtitle\":\"Kurslardagi barcha yangi soʻzlarni oʻrganing va Flashcard orqali mustahkamlang.\",\"catalog\":\"Lugʻat Qomusi\",\"flashcards\":\"Flashcard Yodlash\",\"openWords\":\"Ochiq soʻzlar\",\"openWordsCount\":\"{count} ta ochiq soʻz\",\"learning\":\"Yodlanayotgan\",\"mastered\":\"Yodlangan\",\"saved\":\"Toʻplamda jami\",\"proBannerTitle\":\"Yana {count} ta yuqori bosqich darslaridagi soʻzlar mavjud\",\"proBannerDesc\":\"Minna no Nihongo va yuqori bosqich barcha kurs lugʻatlarini toʻliq ochish uchun Pro obunani faollashtiring.\",\"proBtn\":\"Pro Obuna\",\"loading\":\"Lugʻatlar yuklanmoqda...\",\"searchPlaceholder\":\"Yaponcha soʻz, furigana, romaji yoki oʻzbekcha maʼno qidirish...\",\"clearSearch\":\"Tozalash\",\"batchAdd\":\"Barchasini qoʻshish\",\"batchAddTooltip\":\"Ushbu roʻyxatdagi barcha soʻzlarni Flashcard toʻplamiga qoʻshish\",\"batchRemove\":\"Barchasini chiqarish\",\"batchRemoveTooltip\":\"Ushbu roʻyxatdagi barcha soʻzlarni Flashcard toʻplamidan chiqarish\",\"levelLabel\":\"Daraja:\",\"allLevels\":\"Barchasi\",\"collectionLabel\":\"Toʻplam:\",\"statusAll\":\"Barchasi\",\"statusSaved\":\"Toʻplamdagi\",\"statusLearning\":\"🟡 Yodlanmoqda\",\"statusMastered\":\"🟢 Yodlangan\",\"statusUnsaved\":\"➕ Qoʻshilmagan\",\"foundWords\":\"Topilgan soʻzlar:\",\"styleBadge\":\"Jisho minimalist koʻrinishida\",\"emptyCatalogTitle\":\"Hech qanday soʻz topilmadi\",\"emptyCatalogDesc\":\"Qidiruv soʻzini oʻzgartirib yoki filtrlarni tozalab koʻring.\",\"listenAudio\":\"Talaffuzni tinglash\",\"lessonBadge\":\"{level} • {order}-dars\",\"exampleSentence\":\"Misol gap:\",\"listenExample\":\"Misolni tinglash\",\"showExample\":\"Misol gapni koʻrish\",\"hideExample\":\"Misolni yopish\",\"btnMastered\":\"Yodlandi\",\"btnLearning\":\"Yodlanmoqda\",\"btnAddToFlashcards\":\"Flashcard\",\"tooltipMastered\":\"Yodlangan deb belgilangan. Qaytarishga oʻtkazish uchun bosing.\",\"tooltipLearning\":\"Yodlanmoqda. Yodladim deb belgilash uchun bosing.\",\"tooltipAdd\":\"Flashcard toʻplamiga qoʻshish\",\"removeFromCollection\":\"Toʻplamdan olib tashlash\",\"emptyFlashcardsTitle\":\"Ushbu toifada hozircha soʻzlar yoʻq\",\"emptyFlashcardsDesc\":\"Lugʻatlar qomusiga oʻtib, xohlagan soʻzlaringizni «➕ Flashcard» tugmasi orqali toʻplamga qoʻshing va bu yerda yodlang.\",\"goToCatalog\":\"Lugʻatlar qomusiga oʻtish\",\"wordsCountSuffix\":\"ta soʻz\",\"shuffle\":\"Aralashtirish\",\"flipHint\":\"Maʼnosini koʻrish uchun bosing 👆\",\"confirmHint\":\"Yodlaganingizni tasdiqlang 👇\",\"frontLabel\":\"Old tomoni\",\"btnStillLearning\":\"Hali yodlanmadi\",\"btnLearned\":\"Yodladim!\",\"btnPrev\":\"Oldingisi\",\"btnNext\":\"Keyingisi\"},\"kanji\":{\"title\":\"Kanji (漢字) Laboratoriyasi\",\"subtitle\":\"Iyerogliflar chizilish tartibi (stroke order), kalligrafiya mashqi va Flashcard yodlash tizimi.\",\"catalog\":\"Kanji Qomusi\",\"flashcards\":\"Flashcard Yodlash\",\"openKanji\":\"Ochiq Kanjilar\",\"openKanjiCount\":\"{count} ta ochiq kanji\",\"learning\":\"Yodlanayotgan\",\"mastered\":\"Yodlangan\",\"saved\":\"Toʻplamda jami\",\"proBannerTitle\":\"Yana {count} ta yuqori bosqich Kanjilari mavjud\",\"proBannerDesc\":\"Minna no Nihongo va barcha JLPT Kanjilarini toʻliq ochish uchun Pro obunani faollashtiring.\",\"proBtn\":\"Pro Obuna\",\"loading\":\"Kanjilar yuklanmoqda...\",\"searchPlaceholder\":\"Kanji, onyomi, kunyomi yoki maʼno boʻyicha qidirish...\",\"clearSearch\":\"Tozalash\",\"batchAdd\":\"Barchasini qoʻshish\",\"batchAddTooltip\":\"Ushbu roʻyxatdagi barcha Kanjilarni Flashcard toʻplamiga qoʻshish\",\"batchRemove\":\"Barchasini chiqarish\",\"batchRemoveTooltip\":\"Ushbu roʻyxatdagi barcha Kanjilarni Flashcard toʻplamidan chiqarish\",\"levelLabel\":\"Daraja:\",\"allLevels\":\"Barchasi\",\"collectionLabel\":\"Toʻplam:\",\"statusAll\":\"Barchasi\",\"statusSaved\":\"Toʻplamdagi\",\"statusLearning\":\"🟡 Yodlanmoqda\",\"statusMastered\":\"🟢 Yodlangan\",\"statusUnsaved\":\"➕ Qoʻshilmagan\",\"btnMastered\":\"Yodlandi\",\"btnLearning\":\"Yodlanmoqda\",\"btnAddToFlashcards\":\"Flashcard\",\"foundKanji\":\"Topilgan Kanjilar:\",\"clickHint\":\"Animatsiyani koʻrish yoki chizish uchun kanji ustiga bosing\",\"emptyCatalogTitle\":\"Hech qanday Kanji topilmadi\",\"emptyCatalogDesc\":\"Qidiruv soʻzini oʻzgartirib yoki filtrlarni tozalab koʻring.\",\"strokesCount\":\"{count} chiziq\",\"btnDraw\":\"Chizish\",\"drawTooltip\":\"Animatsiya va Chizish doskasi\",\"emptyFlashcardsTitle\":\"Ushbu toifada hozircha Kanjilar yoʻq\",\"emptyFlashcardsDesc\":\"Kanji qomusiga oʻtib, xohlagan iyerogliflaringizni «➕ Flashcard» tugmasi orqali toʻplamga qoʻshing va bu yerda yodlang.\",\"goToCatalog\":\"Kanji qomusiga oʻtish\",\"kanjiCountSuffix\":\"ta kanji\",\"shuffle\":\"Aralashtirish\",\"radicalLabel\":\"Radikal:\",\"flipHint\":\"Maʼnosi va oʻqilishini koʻrish uchun bosing 👆\",\"confirmHint\":\"Yodlaganingizni tasdiqlang 👇\",\"frontLabel\":\"Old tomoni\",\"btnStillLearning\":\"Hali yodlanmadi\",\"btnLearned\":\"Yodladim!\",\"btnPrev\":\"Oldingisi\",\"btnNext\":\"Keyingisi\",\"removeFromCollection\":\"Toʻplamdan chiqarish\",\"modalTitleFallback\":\"Iyeroglif laboratoriyasi\",\"tabAnimation\":\"Chizilish Animatsiyasi\",\"tabDrawing\":\"Oʻzing Chizib Koʻr\",\"onyomiLabel\":\"Onyomi (音)\",\"kunyomiLabel\":\"Kunyomi (訓)\",\"listenTooltip\":\"Tinglash\",\"radicalFull\":\"Radikal (Ildizi):\",\"sampleWords\":\"Namunaviy soʻzlar\",\"sampleWordsEmpty\":\"Namunaviy soʻzlar tez orada kiritiladi.\",\"animPrev\":\"Oldingi chiziq\",\"animNext\":\"Keyingi chiziq\",\"animRestart\":\"Boshidan qayta koʻrsatish\",\"animPause\":\"Pauza\",\"animPlay\":\"Ijro\",\"animSpeed\":\"Tezlik:\",\"animNumbersOn\":\"Raqamlar: Yoqiq\",\"animNumbersOff\":\"Raqamlar: Oʻchiq\",\"canvasCongrats\":\"Ajoyib mashq! 🎉\",\"canvasStrokesDrawn\":\"Siz {count} ta chiziq bilan chizib koʻrdingiz\",\"canvasClose\":\"Yopish\",\"canvasUndo\":\"Oxirgi chiziqni bekor qilish (Undo)\",\"canvasClear\":\"Tozalash (Clear)\",\"canvasOutlineOn\":\"Shablon: Bor\",\"canvasOutlineOff\":\"Yoddan\",\"canvasCheck\":\"Tekshirish\",\"canvasInkBlack\":\"Qora siyoh (Sumi)\",\"canvasInkBlue\":\"Moviy\",\"canvasInkRed\":\"Qizil\",\"canvasWidthThin\":\"Yupqa\",\"canvasWidthMedium\":\"Oʻrtacha\",\"canvasWidthThick\":\"Kalin\"},\"dokkai\":{\"title\":\"Dokkay (Oʻqib tushunish)\",\"subtitle\":\"Yaponcha maqolalar, yangiliklar va JLPT matnlarini furigana bilan oʻqib mashq qiling.\",\"articles\":\"Matnlar\",\"furigana\":\"Furigana\",\"questions\":\"Matn savollari\",\"checkAnswer\":\"Javobni tekshirish\",\"correct\":\"Toʻgʻri!\",\"incorrect\":\"Notoʻgʻri, matnni qayta oʻqing.\",\"explanation\":\"Tushuntirish\"},\"ai\":{\"title\":\"AI Ustoz (Sensei)\",\"subtitle\":\"Haqiqiy vaqt rejimida AI bilan gaplashib, talaffuzingiz boʻyicha tezkor baho oling.\",\"badge\":\"Emotsional AI\",\"faceToFace\":\"Yuzma-yuz suhbat\",\"liveVoiceChat\":\"Sun'iy intellekt bilan jonli ovozli muloqot. Ehtiyot bo'ling, noto'g'ri gapirsangiz uning jahli tez chiqishi mumkin!\",\"startSpeaking\":\"Gapirishni boshlash\",\"stopSpeaking\":\"Gapirishni toʻxtatish\",\"listening\":\"Eshitilmoqda...\",\"feedback\":\"AI Xulosasi\"},\"translate\":{\"title\":\"AI Tarjimon\",\"subtitle\":\"Yapon-oʻzbek tillari oʻrtasida grammatika va furigana tahlili bilan aqlli tarjima.\",\"placeholder\":\"Tarjima qilish uchun matn kiriting...\",\"translateBtn\":\"Tarjima qilish\",\"translating\":\"Tarjima qilinmoqda...\",\"copy\":\"Nusxa olish\",\"copied\":\"Nusxalandi!\",\"swap\":\"Tillarni almashtirish\",\"breakdown\":\"Grammatika va soʻzlar tahlili\"},\"store\":{\"title\":\"Tangalar Doʻkoni\",\"subtitle\":\"Toʻplagan tangalaringizni profil ramkalari, seriya muzlatgichlari va boosterlarga almashtiring.\",\"balance\":\"Sizning balansingiz\",\"frames\":\"Avatar ramkalari\",\"freezes\":\"Seriya muzlatgichlari\",\"boosters\":\"XP Kuchaytirgichlar\",\"buy\":\"Sotib olish\",\"bought\":\"Sotib olingan\",\"equip\":\"Taqish\",\"equipped\":\"Taqilgan\",\"unequip\":\"Yechish\",\"insufficientCoins\":\"Tangalar yetarli emas\"},\"games\":{\"title\":\"Til Mini-Oʻyinlari\",\"subtitle\":\"Kana va soʻzlarni tezkor mini-oʻyinlar orqali xotirangizda mustahkamlang.\",\"speedMatch\":\"Tezkor moslashtirish\",\"kanjiBattle\":\"Kanji Jangi\",\"kanaDash\":\"Kana Poygasi\",\"leaderboard\":\"Yetakchilar jadvali\",\"play\":\"Oʻynash\",\"score\":\"Ball\",\"bestScore\":\"Eng yaxshi natija\",\"playAgain\":\"Qayta oʻynash\"},\"courses\":{\"title\":\"Kurslar\",\"subtitle\":\"Tajribali ustozlar tomonidan tayyorlangan N5 dan N1 gacha tizimli video darslar.\",\"modules\":\"Modullar\",\"lessons\":\"Darslar\",\"duration\":\"Davomiyligi\",\"startLesson\":\"Darsni boshlash\",\"completed\":\"Bajarildi\",\"homework\":\"Vazifalar va Testlar\",\"notes\":\"Dars qaydlari\"},\"coursesPage\":{\"badge\":\"JLPT Standart Oʻquv Dasturi\",\"title\":\"Yapon tili kurslari va darsliklar\",\"subtitle\":\"Minna no Nihongo xalqaro darsligi asosida tuzilgan 5 bosqichli toʻliq interaktiv oʻquv tizimi: Lugʻat (Kotoba), Grammatika (Bunpou), Kanji, Mashqlar (Renshuu) va AI suhbat.\",\"totalCourses\":\"Jami kurslar\",\"totalCoursesUnit\":\"{count} ta\",\"lessonsCount\":\"Darslar soni\",\"lessonsCountUnit\":\"{count}+ dars\",\"avgProgress\":\"Oʻrtacha oʻzlashtirish\",\"allLevels\":\"Barcha darajalar\",\"coursesAvailable\":\"{count} ta kurs mavjud\",\"modulesCount\":\"{count} modul\",\"lessonsCountShort\":\"{count} dars\",\"defaultDescription\":\"Yapon tilini samarali va bosqichma-bosqich oʻrganish uchun moʻljallangan interaktiv kurs.\",\"authorLabel\":\"Muallif:\",\"authorFallback\":\"MinnaUz Sensei (Rasmiy)\",\"progressLabel\":\"Oʻzlashtirish\",\"recommendedBeginners\":\"Yangi boshlovchilar uchun tavsiya etiladi\",\"btnContinue\":\"Davom ettirish\",\"btnStart\":\"Kursni boshlash\",\"detail\":{\"loading\":\"Kurs maʼlumotlari yuklanmoqda...\",\"notFound\":\"Kurs topilmadi\",\"backToCourses\":\"Kurslar roʻyxatiga qaytish\",\"allCoursesLink\":\"Barcha kurslar\",\"lessonsCompleted\":\"{completed} / {total} dars yakunlangan\",\"overallProgress\":\"Umumiy progress\",\"moduleTag\":\"Modul\",\"moduleCompleted\":\"Tugatilgan: {completed} / {total} ta dars\",\"colNumber\":\"№\",\"colTopic\":\"Dars mavzusi\",\"colStatus\":\"Holat\",\"colAction\":\"Harakat\",\"statusCompleted\":\"Bajarildi\",\"statusActive\":\"Faol\",\"statusPro\":\"Pro Obuna\",\"statusLocked\":\"Yopiq\",\"btnUnlockPro\":\"Pro ochish\",\"btnLocked\":\"Qulflangan\",\"lockedTooltip\":\"Ushbu darsni ochish uchun avvalgi darsni yakunlang\",\"btnReview\":\"Takrorlash\",\"btnStartLesson\":\"Boshlash\"}},\"dashboardHeader\":{\"menuLabel\":\"Menyu\",\"searchPlaceholder\":\"Lugʻat, kanji, boʻlimlarni qidirish...\",\"searchTitle\":\"Universal qidiruv (Cmd+K / Ctrl+K)\",\"coinsTooltip\":\"Minna Coin Balansi — Doʻkonga oʻtish\",\"themeToggle\":\"Mavzuni almashtirish\",\"fullscreen\":\"Kengaytirish\"},\"globalSearch\":{\"placeholder\":\"Platformadan qidiring: darslar, soʻzlar, kanji, testlar...\",\"catAll\":\"Barchasi\",\"catLessons\":\"📚 Darslar\",\"catVocab\":\"📖 Lugʻat\",\"catKanji\":\"🈸 Kanji\",\"catTests\":\"📝 Testlar\",\"catPages\":\"🧭 Sahifalar\",\"orderLesson\":\"{order}-dars\",\"minutes\":\"{minutes} daqiqa\",\"pageBadge\":\"Boʻlim\",\"emptyTitle\":\"Hech narsa topilmadi\",\"emptyDescQuery\":\"«{query}» boʻyicha natija topilmadi. Boshqa soʻz bilan urinib koʻring.\",\"emptyDescNoQuery\":\"Qidiruv soʻzini kiriting.\",\"btnGo\":\"Oʻtish\",\"navigateHint\":\"harakatlanish\",\"selectHint\":\"tanlash\",\"resultsCount\":\"{count} ta natija\"},\"tests\":{\"title\":\"JLPT Sinov Imtihonlari\",\"subtitle\":\"Rasmiy JLPT standarti asosida vaqt va ball hisoblanadigan toʻliq imtihon simulyatsiyasi.\",\"mockExam\":\"Toʻliq sinov imtihoni\",\"timeRemaining\":\"Qolgan vaqt\",\"question\":\"Savol\",\"next\":\"Keyingi savol\",\"prev\":\"Oldingi savol\",\"finish\":\"Yakunlash va topshirish\",\"resultTitle\":\"Imtihon natijalari\",\"scoreLabel\":\"Toʻplangan ball\",\"passed\":\"Oʻtdingiz!\",\"failed\":\"Yiqildingiz\",\"reviewAnswers\":\"Javoblarni koʻrib chiqish\"},\"testsPage\":{\"badge\":\"JLPT 2026 Rasmiy Mock Imtihonlar\",\"title\":\"Toʻliq JLPT Mock Imtihonlari\",\"subtitle\":\"Haqiqiy Yaponiya imtihoni andozasida 3 ta rasmiy moduldan iborat toʻliq sinov: 1. Lugʻat & Kanji, 2. Grammatika & Oʻqish va 3. Tinglab tushunish (Choukai).\",\"nextExam\":\"Keyingi JLPT\",\"daysUnit\":\"kun\",\"statsTaken\":\"Topshirilgan Mocklar\",\"statsTakenUnit\":\"ta\",\"statsAvg\":\"Oʻrtacha ball\",\"statsPassed\":\"Muvaffaqiyat\",\"statsPassedUnit\":\"ta imtihon\",\"tabExams\":\"Mock Imtihonlar\",\"tabHistory\":\"Mening natijalarim tarixi\",\"historyLoading\":\"Testlar tarixi yuklanmoqda...\",\"historyEmptyTitle\":\"Topshirilgan testlar yoʻq\",\"historyEmptyDesc\":\"Siz hali birorta ham mock test topshirmadingiz. Imtihonlar roʻyxatidan birini tanlab, bilimingizni sinab koʻring!\",\"btnViewExams\":\"Imtihonlarni koʻrish\",\"statusPassed\":\"Oʻtdi\",\"statusFailed\":\"Oʻta olmadi\",\"minutesUnit\":\"daqiqa\",\"dateLabel\":\"Sana\",\"scoreUnit\":\"ball\",\"percentCorrect\":\"{pct}% toʻgʻri\",\"btnViewAnalysis\":\"Tahlilni koʻrish\",\"btnRetake\":\"Qayta\",\"allLevels\":\"Barcha darajalar\",\"examsLoading\":\"Mock imtihonlar yuklanmoqda...\",\"examsEmptyTitle\":\"Imtihonlar topilmadi\",\"examsEmptyDesc\":\"Tanlangan daraja boʻyicha mock imtihon mavjud emas. Filtrlarni tozalab koʻring.\",\"btnShowAllLevels\":\"Barcha darajalarni koʻrsatish\",\"tagPro\":\"PRO\",\"tagFree\":\"Bepul\",\"badgeAudio\":\"Audio\",\"minutesShort\":\"daq\",\"questionsCount\":\"{count} ta savol\",\"passingRequirement\":\"Oʻtish: {pass} ball ({total} dan)\",\"btnAnalysis\":\"Tahlil\",\"tooltipPreviousResult\":\"Oldingi natijani koʻrish\",\"btnProLock\":\"Pro Obuna 🔒\",\"btnStart\":\"Boshlash\",\"proModal\":{\"title\":\"Pro Obuna Talab Qilinadi\",\"subtitle\":\"Ushbu JLPT Mock Imtihoni pullik tarifga mansub. Barcha darajadagi toʻliq imtihonlarni topshirish va natijalarni chuqur tahlil qilish uchun Pro obunani faollashtiring.\",\"benefit1\":\"Barcha N5 – N1 Mock imtihonlari ochiq\",\"benefit2\":\"Toʻliq Choukai audiolari va tushuntirishlar\",\"benefit3\":\"Shaxsiy xatolar tahlili va sertifikat\",\"btnUpgrade\":\"Pro Obunani Faollashtirish\",\"btnCancel\":\"Hozircha bekor qilish\"}},\"admin\":{\"sidebar\":{\"title\":\"Admin Panel\",\"dashboard\":\"Boshqaruv paneli\",\"banners\":\"Bannerlar\",\"courses\":\"Kurslar & Darslar\",\"videos\":\"Media & Videolar\",\"teachers\":\"Oʻqituvchilar\",\"tests\":\"JLPT Testlar\",\"shop\":\"Raqamli Doʻkon\",\"subscriptions\":\"Obunalar & VIP\",\"users\":\"Foydalanuvchilar\",\"notifications\":\"Xabarnomalar\",\"studentPanel\":\"Oʻquvchi paneli\",\"collapse\":\"Sidebarni kichraytirish\",\"expand\":\"Sidebarni kengaytirish\",\"logout\":\"Chiqish\"},\"header\":{\"title\":\"Admin\",\"studentPanel\":\"Oʻquvchi paneli\",\"breadcrumbs\":{\"dashboard\":\"Boshqaruv paneli\",\"dashboardSub\":\"Platforma statistikasi va umumiy koʻrsatkichlar\",\"users\":\"Foydalanuvchilar\",\"usersSub\":\"Barcha oʻquvchilar, ustozlar va adminlar boshqaruvi\",\"courses\":\"Kurslar\",\"coursesSub\":\"Darslar va modullar\",\"videos\":\"Media & Videolar\",\"videosSub\":\"Podkastlar, animelar, qoʻshiqlar va subtitrlar\",\"tests\":\"JLPT Testlar\",\"testsSub\":\"Imtihon savollari bazasi\",\"shop\":\"Raqamli Doʻkon\",\"shopSub\":\"Mahsulotlar va ramkalar boshqaruvi\",\"subscriptions\":\"Obunalar & VIP\",\"subscriptionsSub\":\"PRO foydalanuvchilar va toʻlovlar\",\"banners\":\"Bannerlar\",\"bannersSub\":\"Eʼlonlar va aksiyalar boshqaruvi\",\"notifications\":\"Xabarnomalar\",\"notificationsSub\":\"Ommaviy bildirishnomalar yuborish\"}},\"overview\":{\"title\":\"Boshqaruv Paneli\",\"welcome\":\"Xush kelibsiz\",\"subtitle\":\"Platforma koʻrsatkichlari va foydalanuvchilar holati:\",\"refresh\":\"Yangilash\",\"totalUsers\":\"Jami oʻquvchilar\",\"todayRegistered\":\"Bugun roʻyxatdan oʻtganlar\",\"proUsers\":\"PRO aʼzolar\",\"activeCourses\":\"Faol kurslar\",\"recentUsers\":\"Soʻnggi foydalanuvchilar\",\"viewAll\":\"Barchasini koʻrish\",\"tableUser\":\"Foydalanuvchi\",\"tableRole\":\"Roli\",\"tableCoins\":\"Coinlar\",\"tableStatus\":\"Holati\",\"tableJoined\":\"Qoʻshilgan sana\",\"tableActions\":\"Amallar\",\"active\":\"Faol\",\"blocked\":\"Bloklangan\",\"noUsers\":\"Foydalanuvchilar topilmadi\",\"roles\":{\"superAdmin\":\"Super Admin\",\"admin\":\"Admin\",\"teacher\":\"Ustoz\",\"student\":\"Oʻquvchi\"}},\"common\":{\"save\":\"Saqlash\",\"cancel\":\"Bekor qilish\",\"delete\":\"Oʻchirish\",\"edit\":\"Tahrirlash\",\"create\":\"Yaratish\",\"search\":\"Qidirish...\",\"filter\":\"Filtr\",\"actions\":\"Amallar\",\"status\":\"Holat\",\"success\":\"Muvaffaqiyatli saqlandi!\",\"error\":\"Xatolik yuz berdi\"},\"users\":{\"title\":\"Foydalanuvchilar Boshqaruvi\",\"subtitle\":\"Barcha oʻquvchilar, ustozlar va adminlar boshqaruvi\",\"searchPlaceholder\":\"Ism yoki email boʻyicha qidirish...\",\"allRoles\":\"Barcha rollar\",\"filter\":\"Filtr\",\"addUser\":\"Foydalanuvchi qoʻshish\",\"name\":\"Ism familiya\",\"email\":\"Email manzili\",\"role\":\"Roli\",\"avatar\":\"Avatar rasmi\",\"verified\":\"Email tasdiqlangan\",\"editUser\":\"Foydalanuvchini tahrirlash\",\"deleteUser\":\"Foydalanuvchini oʻchirish\",\"deleteConfirm\":\"Haqiqatan ham bu foydalanuvchini oʻchirmoqchimisiz?\",\"devices\":\"Qurilmalar\",\"activeSessions\":\"Faol sessiyalar\",\"save\":\"Saqlash\",\"cancel\":\"Bekor qilish\",\"delete\":\"Oʻchirish\",\"submitting\":\"Saqlanmoqda...\",\"totalCount\":\"Jami foydalanuvchilar\"},\"courses\":{\"title\":\"Kurslar Boshqaruvi\",\"subtitle\":\"Barcha video kurslar, darslar va modullar\",\"createCourse\":\"Yangi kurs yaratish\",\"editCourse\":\"Kursni tahrirlash\",\"deleteCourse\":\"Kursni oʻchirish\",\"courseTitle\":\"Kurs nomi\",\"level\":\"Daraja\",\"description\":\"Kurs tavsifi\",\"price\":\"Narxi (soʻm)\",\"teacher\":\"Ustoz\",\"selectTeacher\":\"Ustozni tanlang\",\"allTeachers\":\"Barcha ustozlar\",\"isFree\":\"Bepul kurs\",\"isPublished\":\"Platformada eʼlon qilingan\",\"thumbnail\":\"Kurs muqovasi (URL yoki yuklash)\",\"lessonsCount\":\"Darslar soni\",\"manageModules\":\"Modullar va Darslar\",\"emptyCourses\":\"Hozircha kurslar mavjud emas.\"},\"tests\":{\"title\":\"JLPT Testlar Boshqaruvi\",\"subtitle\":\"Imtihon savollari va sinov testlari bazasi\",\"createTest\":\"Yangi test yaratish\",\"editTest\":\"Testni tahrirlash\",\"deleteTest\":\"Testni oʻchirish\",\"testTitle\":\"Test nomi\",\"level\":\"Daraja\",\"duration\":\"Davomiyligi (daqiqa)\",\"passingScore\":\"Oʻtish bali\",\"category\":\"Kategoriya\",\"mockExam\":\"Mock Imtihon (Toʻliq)\",\"practice\":\"Mashq testi\",\"questionsCount\":\"Savollar soni\",\"manageQuestions\":\"Savollarni tahrirlash\",\"emptyTests\":\"Hozircha testlar mavjud emas.\"},\"subscriptions\":{\"title\":\"Obunalar va VIP Aʼzolar\",\"subtitle\":\"Foydalanuvchilarning PRO obunalari va toʻlovlar tarixi\",\"activeSubs\":\"Faol PRO aʼzolar\",\"grantPro\":\"PRO obuna berish\",\"userEmail\":\"Foydalanuvchi emaili\",\"durationDays\":\"Muddat (kun)\",\"planType\":\"Tarif turi\",\"monthly\":\"Oylik\",\"yearly\":\"Yillik\",\"lifetime\":\"Cheksiz\",\"save\":\"Obunani faollashtirish\"},\"banners\":{\"title\":\"Bannerlar Boshqaruvi\",\"subtitle\":\"Bosh sahifa va ilovadagi eʼlon bannerlari\",\"createBanner\":\"Yangi banner\",\"bannerTitle\":\"Sarlavha\",\"description\":\"Tavsif\",\"image\":\"Rasm\",\"btnText\":\"Tugma matni\",\"btnUrl\":\"Havola URL\",\"isActive\":\"Faol\",\"save\":\"Saqlash\"},\"shop\":{\"title\":\"Raqamli Doʻkon Boshqaruvi\",\"subtitle\":\"Doʻkondagi mahsulotlar, avatarlar va ramkalar\",\"createItem\":\"Yangi mahsulot\",\"itemName\":\"Nomi\",\"priceCoins\":\"Narxi (Coin)\",\"category\":\"Kategoriya\",\"frames\":\"Avatar ramkalari\",\"perks\":\"Imtiyozlar\"},\"notifications\":{\"title\":\"Xabarnomalar Boshqaruvi\",\"subtitle\":\"Foydalanuvchilarga ommaviy bildirishnomalar yuborish\",\"create\":\"Xabarnoma yaratish\",\"subject\":\"Sarlavha\",\"message\":\"Xabar matni\",\"audience\":\"Kimlarga\",\"allUsers\":\"Barcha foydalanuvchilar\",\"proUsers\":\"Faqat PRO aʼzolar\",\"send\":\"Yuborish\"}},\"profilePage\":{\"title\":\"Profil & Sozlamalar\",\"subtitle\":\"Shaxsiy maʼlumotlar, oʻrganish surʼati va qurilmalar xavfsizligini boshqaring.\",\"badge\":\"Shaxsiy Kabinet\",\"refresh\":\"Yangilash\",\"editProfile\":\"Profilni tahrirlash\",\"changeAvatar\":\"Avatarni oʻzgartirish\",\"studyPlan\":\"Oʻqish Rejasi\",\"activeDevices\":\"Ulangan Qurilmalar\",\"deviceSessions\":\"Sessiyalar tarixi\",\"revokeAll\":\"Barcha qurilmalardan chiqish\",\"revoke\":\"Chiqarish\",\"thisDevice\":\"Ushbu qurilma\",\"planTitle\":\"JLPT Maqsadi\",\"weeklyGoal\":\"Haftalik oʻqish maqsadi\",\"minutesPerDay\":\"daq/kun\",\"successUpdated\":\"Profil maʼlumotlari muvaffaqiyatli saqlandi!\",\"userInfo\":{\"avatarTip\":\"Profil rasmini oʻzgartirish\",\"noName\":\"Ism kiritilmagan\",\"edit\":\"Tahrirlash\",\"saved\":\"Saqlandi\",\"role\":\"Rol\",\"subStatus\":\"Obuna holati\",\"loading\":\"Yuklanmoqda...\",\"activeDays\":\"Faol ({days} kun qoldi)\",\"standard\":\"Standart\",\"freeTier\":\"Bepul tarif\",\"manageSub\":\"Boshqarish\",\"upgradePro\":\"Pro ga oʻtish 👑\",\"mainGoal\":\"Asosiy Maqsad\",\"jlptCert\":\"JLPT {level} Sertifikati\"},\"studyPlanSection\":{\"title\":\"Shaxsiy Oʻrganish Rejasi\",\"desc\":\"Haftalik dars soati, kunlik reja va JLPT imtihoniga tayyorgarlik surʼati.\",\"editPlan\":\"Rejani tahrirlash\",\"targetLevel\":\"Maqsad Daraja\",\"targetMonths\":\"{months} oylik reja\",\"weeklyTime\":\"Haftalik Vaqt\",\"hoursPerWeek\":\"soat / hafta\",\"dailyPace\":\"Kuniga ~{mins} daqiqa\",\"jlptExam\":\"JLPT Imtihoni\",\"daysLeft\":\"kun qoldi\"},\"devicesSection\":{\"title\":\"Ulangan Qurilmalar\",\"limitDesc\":\"Bitta akkauntda bir vaqtning oʻzida maksimal 3 ta qurilma faol boʻlishi mumkin.\",\"empty\":\"Qurilmalar yuklanmoqda yoki mavjud emas...\",\"unknownDevice\":\"Nomaʼlum qurilma\",\"currentDevice\":\"Joriy qurilma\",\"active\":\"Faol\",\"revokeSession\":\"Sessiyani yopish\"},\"actions\":{\"logout\":\"Tizimdan chiqish\"},\"editModal\":{\"title\":\"Profilni tahrirlash\",\"subtitle\":\"Ism va familiyangizni yangilang\",\"nameLabel\":\"Toʻliq ism\",\"placeholder\":\"Masalan: Asomiddin Qarshiyev\",\"errRequired\":\"Ism va familiyani kiritishingiz shart\",\"errTooLong\":\"Ism uzunligi 80 ta belgidan oshmasligi kerak\",\"errGeneral\":\"Ismni yangilashda xatolik yuz berdi\",\"cancel\":\"Bekor qilish\",\"save\":\"Saqlash\",\"saving\":\"Saqlanmoqda...\"},\"framesCard\":{\"badge\":\"Profil Bezaklari\",\"activeBadge\":\"Faol ramka mavjud\",\"title\":\"Avatar Ramkalari & Bezaklar\",\"subtitle\":\"Doʻkondan olingan ramkalar bilan profilingizni bezating va platformada oʻziga xos koʻrinishga ega boʻling.\",\"goToStore\":\"Doʻkonga oʻtish\",\"toastEquipped\":\"\\\"{name}\\\" muvaffaqiyatli oʻrnatildi!\",\"toastUnequipped\":\"Ramka olib tashlandi (oddiy koʻrinish).\",\"toastError\":\"Ramkani yangilashda xatolik yuz berdi\",\"livePreview\":\"Jonli koʻrinish (Preview)\",\"defaultFrameName\":\"Oddiy (Ramkasiz)\",\"defaultFrameDesc\":\"Standart profil halqasi\",\"currentlyEquipped\":\"Hozir oʻrnatilgan\",\"equipping\":\"Oʻrnatilmoqda...\",\"unequip\":\"Ramkani yechish\",\"equip\":\"Profilga oʻrnatish\",\"buyInStore\":\"Doʻkondan xarid qilish\",\"collectionTitle\":\"Mavjud ramkalar toʻplami\",\"resetDefault\":\"Standartga qaytarish\",\"standard\":\"Oddiy\",\"standardNoFrame\":\"Standart Ramkasiz\",\"standardActive\":\"(Faol)\",\"standardDesc\":\"Hech qanday maxsus bezaksiz\",\"tagActive\":\"Faol\",\"tagOwned\":\"Mavjud\",\"tagInStore\":\"Doʻkonda\",\"frames\":{\"FRAME_SAKURA\":{\"name\":\"Sakura Bahori\",\"desc\":\"Yapon bahori va nozik sakura gulbarglari\"},\"FRAME_SAMURAI\":{\"name\":\"Samuray Qilichi\",\"desc\":\"Oltin metall va katana jasorat ramzi\"},\"FRAME_SHOGUN\":{\"name\":\"Shogun Imperator Toji\",\"desc\":\"Oliy darajadagi imperator toji va oltin shon-sharaf\"},\"FRAME_CYBERPUNK\":{\"name\":\"Neon Tokio\",\"desc\":\"Futuristik neon Tokio kiber-estetikasi\"},\"FRAME_FIRE\":{\"name\":\"Olovli Ajdaho\",\"desc\":\"Alangali quvvat va olovli gʻoliblik\"}}},\"avatarModal\":{\"title\":\"Profil rasmini sozlash\",\"subtitle\":\"Rasm tanlang va \\\"Saqlash\\\" tugmasini bosing\",\"userFallback\":\"Foydalanuvchi\",\"sizeError\":\"Rasm hajmi 5MB dan oshmasligi kerak\",\"formatError\":\"Faqat JPEG, PNG yoki WEBP formatidagi rasmlar qabul qilinadi\",\"savedUpload\":\"Profil rasmi muvaffaqiyatli saqlandi!\",\"savedGoogle\":\"Google rasmi muvaffaqiyatli tanlandi!\",\"savedRemove\":\"Rasm oʻchirildi va standart holatga qaytarildi!\",\"errorGeneral\":\"Amalni bajarishda xatolik yuz berdi\",\"pendingChange\":\"Kutilayotgan oʻzgarish (Saqlanmagan)\",\"currentGoogle\":\"Hozirgi: Google rasmi\",\"currentUpload\":\"Hozirgi: Yuklangan rasm\",\"currentDefault\":\"Hozirgi: Standart gradient\",\"uploadTitle\":\"Qurilmadan yangi rasm yuklash\",\"uploadSub\":\"JPEG, PNG yoki WEBP (maks. 5MB)\",\"uploadSelected\":\"Tanlandi: {name}\",\"badgeSelected\":\"Tanlandi\",\"btnChoose\":\"Tanlash →\",\"googleTitle\":\"Google profil rasmi\",\"googleSub\":\"Google hisobingizdagi rasmni oʻrnatish\",\"removeTitle\":\"Rasmni oʻchirish\",\"removeSub\":\"Bosh harfli standart gradientga qaytish\",\"btnReset\":\"Tiklash\",\"btnCancel\":\"Bekor qilish\",\"btnSave\":\"Saqlash\",\"saving\":\"Saqlanmoqda...\"}},\"lessonRoom\":{\"syllabus\":\"Kurs mundarijasi\",\"vocabulary\":\"Lugʻat (Kotoba)\",\"grammar\":\"Grammatika (Bunpou)\",\"practice\":\"Mashqlar (Renshuu)\",\"subtitles\":\"Subtitrlar\",\"nextLesson\":\"Keyingi dars\",\"prevLesson\":\"Oldingi dars\",\"completeAndContinue\":\"Tugatish va keyingisi\",\"completed\":\"Dars tugatilgan\",\"notes\":\"Dars qaydlari\"},\"examRoom\":{\"title\":\"JLPT Mock Imtihoni\",\"timeLeft\":\"Qolgan vaqt\",\"section1\":\"1. Soʻz boyligi & Kanji\",\"section2\":\"2. Grammatika & Oʻqish\",\"section3\":\"3. Tinglab tushunish\",\"submitExam\":\"Imtihonni topshirish\",\"confirmSubmit\":\"Haqiqatan ham imtihonni yakunlab topshirmoqchimisiz?\",\"scoreResult\":\"Natijangiz\",\"passed\":\"Tabriklaymiz! Siz imtihondan oʻtdingiz! 🎉\",\"failed\":\"Afsuski, yetarli ball toʻplay olmadingiz.\",\"reviewAnswers\":\"Javoblar tahlili\",\"backToTests\":\"Testlar roʻyxatiga qaytish\"},\"teacher\":{\"sidebar\":{\"dashboard\":\"Boshqaruv paneli\",\"courses\":\"Kurslarim & Darslar\",\"tests\":\"Testlar & Savollar\",\"students\":\"Oʻquvchilarim\",\"announcements\":\"Eʼlonlar yuborish\"},\"header\":{\"dashboard\":\"Oʻqituvchi Boshqaruv Paneli\",\"dashboardSub\":\"Statistika, faollik va tezkor amallar\",\"courses\":\"Kurslarim & Darslar\",\"coursesSub\":\"Oʻzingizga biriktirilgan kurslar, modullar va dars materiallari\",\"tests\":\"Testlar & Savollar\",\"testsSub\":\"Kurslar uchun mock imtihonlar va savollar bazasi\",\"students\":\"Oʻquvchilarim\",\"studentsSub\":\"Talabalarning oʻzlashtirish progressi va baholash\",\"announcements\":\"Eʼlonlar yuborish\",\"announcementsSub\":\"Kurs talabalariga yangilik va xabarnomalar yuborish\"}},\"landing\":{\"nav\":{\"demo\":\"Sinov darsi\",\"katakana\":\"Ismim yaponcha\",\"levels\":\"Darajalar\",\"pricing\":\"Narxlar\",\"faq\":\"Savollar\",\"login\":\"Kirish\"},\"hero\":{\"eyebrow\":\"日本語を、みんなで\",\"badge\":\"Yapon tili va JLPT platformasi\",\"titleStart\":\"Yaponiyaga yoʻl \",\"titleHighlight\":\"tildan\",\"titleEnd\":\" boshlanadi\",\"sub\":\"JLPT N5 dan N1 gacha tizimli tayyorgarlik. Kuniga 10 daqiqa: darslar, Kitsune AI suhbat va sinov testlari.\",\"ctaPrimary\":\"Bepul boshlash\",\"ctaSecondary\":\"1 daqiqa sinab koʻrish\",\"goalLabel\":\"Bugungi maqsad\",\"goalValue\":\"10 daqiqa\",\"levelRange\":\"JLPT N5 → N1\",\"wordMeaning\":\"arigatou · rahmat\",\"streakBadge\":\"Kunlik seriya\",\"trustItems\":[\"N5 → N1 tizimli dastur\",\"Kitsune AI suhbat\",\"Real JLPT mock testlar\",\"Oʻzbek va rus tillarida\"]},\"levels\":{\"heading\":\"Har daraja — yangi choʻqqi\",\"sub\":\"Boshlangʻich alifbodan erkin biznes muloqotigacha. Istalgan bosqichni tanlab dastur bilan tanishing.\",\"activeNote\":\"Platformada kurslar va mock testlar mavjud. Bosqichni bosib tafsilotlarni koʻring.\",\"kanjiLabel\":\"Kanji\",\"wordsLabel\":\"Soʻz boyligi\",\"hoursLabel\":\"Oʻquv soati\",\"startBtn\":\"Shu darajadan boshlash\",\"readyLabel\":\"Tayyor\",\"soonLabel\":\"Tez kunda\",\"grammarLabel\":\"Grammatika & Test\"},\"promo\":{\"cardTop\":\"2 oy Premium\",\"cardJp\":\"合格おめでとう\",\"heading\":\"JLPT’dan oʻtdingizmi? 2 oy Premium sovgʻa!\",\"body\":\"Minna.uz yordamida tayyorlanib JLPT darajasini oldingizmi? Sertifikatingizni yuboring va 2 oy Premiumdan mutlaqo bepul foydalaning.\",\"cta\":\"Sertifikatni yuboring\",\"modalTitle\":\"JLPT sertifikatini yuborish\",\"modalBody\":\"Tabriklaymiz! Rasmiy JLPT sertifikatingiz rasmini yoki PDF faylini qoʻllab-quvvatlash xizmatiga yuboring — hisobingizga 2 oylik Premium 24 soat ichida faollashtiriladi.\",\"modalSteps\":[\"Sertifikat rasmi va Minna.uz hisobingiz email manzilini tayyorlang\",\"Telegram (@Mira1_08) yoki ogabekqodirov2005@gmail.com orqali yuboring\",\"Tasdiqlangach, 60 kunlik Premium sovgʻa sifatida qoʻshiladi\"],\"modalClose\":\"Yopish\",\"telegramBtn\":\"Telegram orqali yuborish\"},\"bento\":{\"heading\":\"Zerikmasdan oʻrganing\",\"sub\":\"Oʻyin mexanikasi, aqlli takrorlash va sunʼiy intellekt — til oʻrganishni kundalik zavqli odatga aylantiradi.\",\"cards\":{\"games\":{\"title\":\"Oʻyinlar orqali oʻrganing\",\"body\":\"Soʻz va kanjilarni oʻynab yodlang. Dars emas, oʻyindek his qilasiz.\"},\"mock\":{\"title\":\"JLPT mock testlari\",\"body\":\"Haqiqiy imtihon andozasida: lugʻat, grammatika, oʻqish va tinglash. Vaqt bilan.\"},\"video\":{\"title\":\"Video + 3 tilda subtitr\",\"body\":\"Yaponcha video koʻring, oʻzbek, rus yoki ingliz subtitri bilan tushuning.\"},\"kitsune\":{\"title\":\"Kitsune Sensei bilan gaplashing\",\"body\":\"AI ustoz bilan suhbat (kaiwa): gapirishni uyalmasdan, 24/7 mashq qiling.\",\"q1\":\"お名前は？\",\"a1\":\"マディナです。\",\"q2\":\"いいですね！\"},\"coins\":{\"title\":\"Tanga yigʻing, doʻkondan xarid qiling\",\"body\":\"Oʻqiganingiz sari tanga toʻplang va ularni doʻkondagi bonuslarga almashtiring.\",\"shopBtn\":\"Doʻkon\",\"buyBtn\":\"Sotib olish\"},\"vocab\":{\"title\":\"Lugʻatni tez va puxta yodlang\",\"body\":\"Fleshkartalar bilan takrorlang: qiyin soʻzlarga koʻproq eʼtibor bering.\",\"meaning\":\"manabu · oʻrganmoq\"}}},\"why\":{\"eyebrow\":\"Nega Minna.uz?\",\"heading\":\"Oʻyin kabi qiziqarli. Akademiya kabi puxta.\",\"sub\":\"Duolingo uslubidagi kundalik motivatsiya va tajribali ustozlar metodikasi bitta ekotizimda.\",\"items\":[{\"badge\":\"Kunlik odat\",\"title\":\"10 daqiqalik mikro-darslar\",\"body\":\"Uzoq maʼruzalar oʻrniga qisqa, esda qolarli mashqlar. Har kuni seriya (streak) va XP yigʻib boring.\"},{\"badge\":\"Aqlli tahlil\",\"title\":\"Xatolarni darhol tuzatuvchi AI\",\"body\":\"Kitsune Sensei talaffuzingiz, ohang va grammatika xatolaringizni real vaqtda muloyim tushuntiradi.\"},{\"badge\":\"Aniq natija\",\"title\":\"Noldan JLPT sertifikatigacha\",\"body\":\"Har bir dars sizni Yaponiyada oʻqish, grant yoki nufuzli ish imkoniyatiga bir qadam yaqinlashtiradi.\"}]},\"countdown\":{\"headingSuffix\":\"dagi JLPT’ga tayyorlaning\",\"daysLabel\":\"kun qoldi\",\"datePrefix\":\"Navbatdagi rasmiy imtihon sanasi:\",\"cta\":\"Tayyorgarlikni bugun boshlash\"},\"flashcard\":{\"heading\":\"Kartani aylantiring\",\"sub\":\"Birinchi yapon soʻzlaringizni hoziroq sinab koʻring\",\"wordCounter\":\"soʻz\",\"guessHint\":\"Maʼnosini taxmin qiling\",\"showMeaning\":\"Maʼnosini koʻrish\",\"showWord\":\"Soʻzni koʻrish\",\"listen\":\"Tinglash\",\"cards\":[{\"jp\":\"こんにちは\",\"reading\":\"konnichiwa\",\"meaning\":\"Salom\",\"example\":\"こんにちは、お元気ですか？\"},{\"jp\":\"ありがとう\",\"reading\":\"arigatou\",\"meaning\":\"Rahmat\",\"example\":\"手伝ってくれてありがとう！\"},{\"jp\":\"頑張って\",\"reading\":\"ganbatte\",\"meaning\":\"Omad / Boʻsh kelma\",\"example\":\"試験、頑張ってね！\"},{\"jp\":\"日本語\",\"reading\":\"nihongo\",\"meaning\":\"Yapon tili\",\"example\":\"日本語を勉強しています。\"},{\"jp\":\"夢\",\"reading\":\"yume\",\"meaning\":\"Orzu\",\"example\":\"私の夢は日本へ行くことです。\"}]},\"katakana\":{\"heading\":\"Ismingiz yaponchada\",\"sub\":\"Lotin harflarida yozing\",\"placeholder\":\"Masalan: Madina\",\"copy\":\"Nusxa olish\",\"copied\":\"Nusxalandi!\",\"listen\":\"Talaffuz\",\"footnote\":\"Katakana, taxminiy fonetik yozilish. Skrinshot qilib doʻstlaringizga yuboring.\"},\"pricing\":{\"heading\":\"Oʻzingizga mos tarifni tanlang\",\"sub\":\"Bepul boshlang. Istagan payt Oylik Pro yoki Ustoz bilan oʻrganish tarifiga oʻting.\",\"popularTag\":\"Ustoz bilan\",\"giftLabel\":\"Sovgʻa: \\\"Shogun Imperator Toji\\\" oltin ramkasi\",\"plans\":{\"free\":{\"title\":\"Bepul (Free)\",\"price\":\"0 soʻm\",\"period\":\"/ doimiy\",\"desc\":\"Yapon tilini mustaqil boshlash va platforma bilan tanishish uchun.\",\"features\":[\"Hiragana va Katakana toʻliq alifbosi\",\"Minna no Nihongo N5 (1–5 kirish darslari)\",\"Asosiy lugʻat va grammatika mashqlari\",\"Kunlik AI Sensei sinov savollari\"],\"cta\":\"Bepul boshlash\"},\"monthly\":{\"title\":\"Oylik Pro\",\"price\":\"99 000 soʻm\",\"period\":\"/ oyiga\",\"desc\":\"199 000 soʻm oʻrniga 50% chegirma. Saytning barcha imkoniyatlaridan toʻliq foydalaning.\",\"features\":[\"Barcha JLPT N5, N4, N3 darslari\",\"Barcha audio va video darslar\",\"Cheksiz AI Speaking (Kaiwa) mashgʻulotlari\",\"Barcha mini-oʻyinlar va mashqlar\",\"Mock testlar va reyting tizimi\",\"Yuklab olinadigan PDF qoʻllanmalar\",\"Kunlik yangilanadigan lugʻat bazasi\",\"Reklamalarsiz interfeys\"],\"cta\":\"Oylik Pro tanlash\"},\"annual\":{\"title\":\"Ustoz bilan oʻrganish\",\"price\":\"1 000 000 soʻm\",\"period\":\"/ oyiga\",\"desc\":\"Hammasi birga va shaxsiy ustoz bilan — har oy uzluksiz kuchli tayyorgarlik.\",\"features\":[\"Shaxsiy ustoz bilan jonli onlayn darslar\",\"Ustoz bilan individual oʻquv rejasi\",\"Har hafta ustoz nazorati va tahlili\",\"Barcha oylik Pro imkoniyatlari\",\"Cheksiz AI Speaking (Kaiwa) mashqlari\",\"Barcha audio va video darslar\",\"Yuklab olinadigan PDF qoʻllanmalar\",\"Yaponiyada oʻqish va ishlash konsultatsiyasi\",\"Ustuvor 24/7 qoʻllab-quvvatlash\"],\"cta\":\"Ustoz bilan boshlash\"}},\"tableHeaders\":[\"Imkoniyat\",\"Bepul\",\"Oylik Pro\",\"Ustoz bilan\"],\"rows\":[[\"Hiragana va Katakana\",\"✓\",\"✓\",\"✓\"],[\"N5 kirish darslari (1–5)\",\"✓\",\"✓\",\"✓\"],[\"Barcha darslar va videolar\",\"—\",\"✓\",\"✓\"],[\"JLPT Mock testlar\",\"—\",\"✓\",\"✓\"],[\"Kitsune AI Sensei\",\"Sinov\",\"Cheksiz\",\"Cheksiz\"],[\"PDF qoʻllanmalar\",\"—\",\"✓\",\"✓\"],[\"Shaxsiy ustoz bilan darslar\",\"—\",\"—\",\"✓\"]],\"payments\":\"Payme · Click · Uzum Bank · Visa · Mastercard\"},\"faq\":{\"heading\":\"Koʻp soʻraladigan savollar\",\"items\":[{\"q\":\"Noldan boshlasam boʻladimi?\",\"a\":\"Ha. Darslar eng boshidan — Hiragana va Katakana alifbosidan bosqichma-bosqich boshlanadi.\"},{\"q\":\"N5 darajasiga qancha vaqtda yetaman?\",\"a\":\"Oʻrtacha 300–350 soat amaliyot kerak. Kuniga 30–60 daqiqadan shugʻullansangiz, 4–6 oyda tayyor boʻlasiz.\"},{\"q\":\"Pulni qanday toʻlayman?\",\"a\":\"Payme, Click, Uzum Bank hamda Visa va Mastercard kartalari orqali bir necha soniyada toʻlov qilishingiz mumkin.\"},{\"q\":\"Pul toʻlamasdan foydalansam boʻladimi?\",\"a\":\"Ha. Bepul tarif bilan alifbo, N5 kirish darslari va asosiy mashqlardan muddatsiz foydalanishingiz mumkin.\"},{\"q\":\"Doʻkondagi tangalar va promokodlar qanday ishlaydi?\",\"a\":\"Dars va testlardan yigʻilgan tangalarga doʻkondan chegirma vaucheri olishingiz va obunada ishlatishingiz mumkin.\"}]},\"bottomCta\":{\"heading\":\"Orzu kutadi. Birinchi soʻz esa bugun.\",\"sub\":\"Hoziroq roʻyxatdan oʻting va ilk yaponcha soʻzingizni oʻyin bilan boshlang.\",\"cta\":\"Bepul boshlash\"},\"footer\":{\"tagline\":\"Oʻzbekiston uchun yapon tili platformasi. Toshkentda yaratilgan.\",\"platformTitle\":\"Platforma\",\"contactTitle\":\"Bogʻlanish\",\"legalTitle\":\"Huquqiy\",\"platformLinks\":[{\"label\":\"Oʻyinlar\",\"href\":\"#features\"},{\"label\":\"Mock testlar\",\"href\":\"#levels\"},{\"label\":\"Video darslar\",\"href\":\"#features\"},{\"label\":\"Kitsune Sensei\",\"href\":\"#features\"},{\"label\":\"Narxlar\",\"href\":\"#pricing\"}],\"contactItems\":{\"email\":\"ogabekqodirov2005@gmail.com\",\"telegramLabel\":\"Murojaat: @Mira1_08\",\"telegramHref\":\"https://t.me/Mira1_08\",\"channelLabel\":\"Kanal: @yapontilini_organamiz\",\"channelHref\":\"https://t.me/yapontilini_organamiz\",\"city\":\"Toshkent, Oʻzbekiston\"},\"legalLinks\":[{\"label\":\"Foydalanish qoidalari\",\"href\":\"#faq\"},{\"label\":\"Ommaviy oferta\",\"href\":\"#pricing\"},{\"label\":\"Maxfiylik siyosati\",\"href\":\"#faq\"},{\"label\":\"Toʻlov shartlari\",\"href\":\"#pricing\"}],\"rights\":\"© 2026 Minna.uz. Barcha huquqlar himoyalangan.\",\"telegramFloating\":\"Telegram\"}}}");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/theme.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "TELEGRAM_THEME_ANIMATION",
    ()=>TELEGRAM_THEME_ANIMATION,
    "ThemeProvider",
    ()=>ThemeProvider,
    "useAnimatedTheme",
    ()=>useAnimatedTheme,
    "useThemeCtx",
    ()=>useThemeCtx
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$theme$2d$switch$2d$animation$2f$dist$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-theme-switch-animation/dist/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/hooks.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature();
'use client';
;
;
;
const TELEGRAM_THEME_ANIMATION = {
    animationType: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$theme$2d$switch$2d$animation$2f$dist$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ThemeAnimationType"].CIRCLE,
    duration: 400,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
};
const ThemeContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    theme: 'light',
    setTheme: ()=>{},
    toggle: ()=>{}
});
function ThemeProvider({ children }) {
    _s();
    const { theme, setTheme, toggle } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTheme"])();
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ThemeProvider.useMemo[value]": ()=>({
                theme,
                setTheme,
                toggle
            })
    }["ThemeProvider.useMemo[value]"], [
        theme,
        setTheme,
        toggle
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ThemeContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/lib/theme.tsx",
        lineNumber: 26,
        columnNumber: 10
    }, this);
}
_s(ThemeProvider, "qMf3kkEfra3GhDsP6/oXwyDjCbQ=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useTheme"]
    ];
});
_c = ThemeProvider;
const useThemeCtx = ()=>{
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(ThemeContext);
};
_s1(useThemeCtx, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function useAnimatedTheme() {
    _s2();
    const { theme, setTheme } = useThemeCtx();
    const { ref, toggleSwitchTheme } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$theme$2d$switch$2d$animation$2f$dist$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useModeAnimation"])({
        ...TELEGRAM_THEME_ANIMATION,
        isDarkMode: theme === 'dark',
        onDarkModeChange: {
            "useAnimatedTheme.useModeAnimation": (isDark)=>{
                setTheme(isDark ? 'dark' : 'light');
            }
        }["useAnimatedTheme.useModeAnimation"]
    });
    return {
        theme,
        setTheme,
        ref,
        toggleSwitchTheme
    };
}
_s2(useAnimatedTheme, "cbRdQf0DOKwg8oBjU6ogx6pEmrs=", false, function() {
    return [
        useThemeCtx,
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$theme$2d$switch$2d$animation$2f$dist$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useModeAnimation"]
    ];
});
var _c;
__turbopack_context__.k.register(_c, "ThemeProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=lib_20ad08l._.js.map
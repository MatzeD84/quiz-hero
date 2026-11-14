import { thumbnailUrl } from './thumbnail.js?v=dev';
import { cachedImageUrl } from './image-cache.js?v=dev';
import { createThumbnailRegenerateButton } from './admin/thumbnail-regenerate.js?v=dev';
import { createCatalogCache } from './admin/catalog-cache.js?v=dev';
import { createAdminApi } from './admin/api-client.js?v=dev';
import { importQuestionsFromJson, validateImportQuestions as validateImport } from './admin/import-validation.js?v=dev';
import { createFormGuard } from './form-guard.js?v=dev';
import { openDialog, closeDialog } from './dialog.js?v=dev';
import { CONFIG } from './config.js?v=dev';
import { revealStatus } from './status-navigation.js?v=dev';
import { createTagPicker } from './admin/tag-picker.js?v=dev';
import { createMediaReplacement } from './admin/media-replace.js?v=dev';
import { createMediaLoading } from './admin/media-loading.js?v=dev';
import { createLoadingStatus } from './admin/loading-status.js?v=dev';
import { createSouvenirAdmin } from './admin/souvenirs.js?v=dev';
import { createAvatarRewardAdmin, createRewardTabs } from './admin/avatar-rewards.js?v=dev';
import { createAvatarAdmin } from './admin/avatars.js?v=dev';
import { createAbilityAdmin } from './admin/abilities.js?v=dev';
import { categoryWorldRemovalImpact } from './admin/world-impact.js?v=dev';
import { renderQuestionWorldChoices, selectedDirectQuestionWorlds } from './admin/question-world-choices.js?v=dev';
import { questionFilterOptions, questionMatchesWorld } from './admin/question-filters.js?v=dev';
import { createCorrectAnswerPicker } from './admin/correct-answer-picker.js?v=dev';
import { createDifficultyPicker } from './admin/difficulty-picker.js?v=dev';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const correctAnswerPicker = createCorrectAnswerPicker($('.admin-form__answers'), $('#js-admin-correct'), $('#js-admin-correct-display'));
const difficultyPicker = createDifficultyPicker($('.difficulty-picker'), $('#js-admin-difficulty'));
const dirtyStatus = document.createElement('p');
dirtyStatus.setAttribute('role', 'status');
document.querySelector('#js-admin-status').after(dirtyStatus);
const guardedForms = ['#js-admin-question-form', '#js-admin-category-form', '#js-admin-world-form'].map(selector => document.querySelector(selector));
const SEO_DEPLOYMENT_NOTICE = 'SEO-Landingpages werden automatisch innerhalb weniger Minuten aktualisiert.';
const withSeoDeploymentNotice = message => `${message} ${SEO_DEPLOYMENT_NOTICE}`;
const formGuard = createFormGuard(guardedForms, dirtyStatus, () => {
    clearPendingCategoryImage(); updateImageState(); updateCategoryImageState(); tagPicker.render();
    renderQuestionWorlds(selectedDirectQuestionWorlds($('#js-admin-question-worlds')));
    correctAnswerPicker.sync();
    difficultyPicker.sync();
});
let savingForm = false;
const submitForm = async (form, action) => {
    if (savingForm) return;
    savingForm = true; form.inert = true; form.setAttribute('aria-busy', 'true');
    try { await action(); }
    catch (error) { setStatus(error.message || 'Speichern fehlgeschlagen. Deine Eingaben bleiben erhalten.', 'error'); }
    finally { savingForm = false; form.inert = false; form.removeAttribute('aria-busy'); }
};
// Confirm before navigation handlers can overwrite form values.
document.addEventListener('click', event => {
    const target = event.target.closest('a, button');
    if (savingForm && target) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    // Same-panel jump links only scroll; they cannot discard an edited form.
    if (target?.matches('[data-ability-jump]')) return;
    if (!target || target.closest('#js-admin-question-form, #js-admin-category-form, #js-admin-world-form') || target.closest('#js-admin-image-media-link')) return;
    if (target.matches('[data-admin-tab], [data-media-tab], #js-admin-logout, #js-admin-new-category, a') || target.closest('#js-admin-question-list, #js-admin-media-detail, #js-admin-feedback-panel')) {
        if (!avatarAdmin.confirmLeave()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        if (!souvenirAdmin.confirmLeave()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        if (!avatarRewardAdmin.confirmLeave()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        if (!abilityAdmin.confirmLeave()) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        if (!formGuard.confirm()) { event.preventDefault(); event.stopImmediatePropagation(); }
    }
}, true);
let csrfToken = '';
const tagPicker = createTagPicker($('#js-admin-tag-picker'), () => questions.flatMap(question => question.tag || []));
const loadingStatus = createLoadingStatus();
createMediaLoading($('#js-admin-app'), loadingStatus);
const API_VERSION = CONFIG.apiVersion || '1';
const MAX_IMAGE_UPLOAD_BYTES = 6 * 1024 * 1024;
const MAX_JSON_IMPORT_BYTES = 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const DEFAULT_ACCOUNT_AVATAR = 'images/website/avatar/quizo.png';

const apiUrl = action => {
    const params = new URLSearchParams({ action, v: API_VERSION });
    return `../${CONFIG.apiUrl}?${params.toString()}`;
};

const resolveAssetUrl = path => {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return path.startsWith('../') ? path : `../${path.replace(/^\/+/, '')}`;
};

const fileNameFromPath = path => {
    if (!path) return '';
    const normalized = path.split(/[?#]/)[0].replace(/\\/g, '/');
    return normalized.split('/').filter(Boolean).pop() || '';
};

const requestApi = createAdminApi({ apiUrl, getCsrfToken: () => csrfToken, setCsrfToken: token => { csrfToken = token; } });
const datasetLabels = {
    'admin-data': 'Fragen, Kategorien und Quizwelten werden geladen …',
    'admin-media-list': 'Bilder werden geladen …',
    'admin-users-list': 'Spieler werden geladen …',
    'admin-question-feedback-list': 'Feedback wird geladen …',
    'admin-avatar-rewards': 'Heldenbelohnungen werden geladen …',
    'admin-souvenirs': 'Souvenirs werden geladen …',
    'admin-avatars': 'Profilbilder werden geladen …'
};
const uncachedApi = (action, payload = null) => !payload && action !== 'admin-me'
    ? loadingStatus.track(datasetLabels[action] || 'Daten werden geladen …', () => requestApi(action, payload))
    : requestApi(action, payload);
const mediaCatalogCache = createCatalogCache(action => uncachedApi(action));
const api = async (action, payload = null) => {
    if (!payload && ['admin-media-list', 'admin-avatars'].includes(action)) return mediaCatalogCache.get(action);
    const result = await uncachedApi(action, payload);
    if (payload && result.ok) mediaCatalogCache.clear();
    return result;
};

const validateImageFile = file => {
    if (!file) {
        throw new Error('Bitte wähle zuerst ein Bild aus.');
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error('Erlaubt sind JPG, PNG und WebP.');
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        throw new Error('Das Bild darf maximal 6 MB groß sein.');
    }
};

const uploadImage = async ({ file, context = 'question', categoryId = '', categoryTitle = '', replace = null }) => {
    validateImageFile(file);

    const formData = new FormData();
    formData.append('context', context);
    formData.append('categoryId', categoryId);
    formData.append('categoryTitle', categoryTitle);
    formData.append('image', file);
    if (replace) {
        formData.append('path', replace.path);
        formData.append('version', replace.version);
    }

    const headers = { 'Accept': 'application/json' };
    if (csrfToken) {
        headers['X-Quiz-Hero-CSRF'] = csrfToken;
    }

    const response = await fetch(apiUrl(replace ? 'admin-media-replace' : 'admin-image-upload'), {
        method: 'POST',
        headers,
        credentials: 'same-origin',
        body: formData
    });
    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch (error) {
        const preview = text.replace(/\s+/g, ' ').slice(0, 220);
        throw new Error(`Upload antwortet nicht mit JSON (HTTP ${response.status}): ${preview || response.statusText}`);
    }
    if (!response.ok || !data.ok) {
        throw new Error(data.error || `Upload fehlgeschlagen (HTTP ${response.status}).`);
    }

    mediaCatalogCache.clear();
    return data;
};

const mediaReplacement = createMediaReplacement({
    validateFile: validateImageFile,
    replaceImage: async (item, file) => {
        const result = await uploadImage({ file, context: 'media', replace: item });
        selectedMediaPath = result.path;
        try { await loadData(); await loadMedia(); }
        catch { setStatus('Bild wurde ausgetauscht. Bitte lade die Seite neu, um die Ansicht zu aktualisieren.', 'info'); return; }
        setStatus('Bild wurde ausgetauscht. Alle Verwendungen wurden automatisch aktualisiert.', 'success');
    }
});

const souvenirAdmin = createSouvenirAdmin({ api, getCategories: () => categories, uploadImage, setupDropzone });
const avatarRewardAdmin = createAvatarRewardAdmin({ api, getCategories: () => categories });
const rewardTabs = createRewardTabs({ souvenirs: souvenirAdmin, heroes: avatarRewardAdmin });
const abilityAdmin = createAbilityAdmin({ api, uploadImage, setupDropzone });
const avatarAdmin = createAvatarAdmin({api,uploadImage,setupDropzone,loadMedia});

let categories = [];
let worlds = [];
let questions = [];
let selectedQuestionId = '';
const questionFilterSelectors = ['#js-admin-question-search', '#js-admin-filter-category', '#js-admin-filter-tag', '#js-admin-filter-world', '#js-admin-question-sort'];
let acceptedQuestionFilters = null;
const readQuestionFilters = () => questionFilterSelectors.map(selector => $(selector).value);
let activeAdminTab = 'edit';
let pendingCategoryImageFile = null;
let pendingCategoryPreviewUrl = '';
let mediaItems = [];
let activeMediaKind = 'images';
let mediaLoadRequest = 0;
let selectedMediaPath = '';
let pendingMediaPath = new URLSearchParams(window.location.search).get('media') || '';
let pendingMediaPreviewUrl = '';
let pendingMediaUploadFile = null;
let pendingImportQuestions = [];
let users = [];
let questionFeedback = [];

const inferStatusType = message => {
    if (!message) return '';
    const lower = message.toLowerCase();
    if (lower.includes('fehler') || lower.includes('fehl') || lower.includes('nicht ') || lower.includes('zu viele') || lower.includes('ungueltig') || lower.includes('ungültig')) {
        return 'error';
    }
    if (lower.includes('gespeichert') || lower.includes('hochgeladen') || lower.includes('gelöscht') || lower.includes('eingeloggt')) {
        return 'success';
    }
    return 'info';
};

const setStatus = (message, type = '') => {
    const status = $('#js-admin-status');
    status.textContent = message || '';
    status.dataset.status = message ? (type || inferStatusType(message)) : '';
    revealStatus(status);
};
const setLoggedIn = loggedIn => {
    $('#js-admin-login').classList.toggle('u-hidden', loggedIn);
    $('#js-admin-app').classList.toggle('u-hidden', !loggedIn);
};

async function loadData() {
    const data = await api('admin-data');
    if (!data.ok) throw new Error(data.error || 'Daten konnten nicht geladen werden.');
    categories = data.categories || [];
    worlds = data.worlds || [];
    renderWorlds();
    questions = categories.flatMap(category => (category.questions || []).map(question => ({ ...question, categoryTitle: category.title })));
    renderCategories();
    const selectedCategory=categories.find(category => category.id === $('#js-admin-category-id').value);
    if (selectedCategory) fillCategory(selectedCategory);
    else {
        renderWorldChoices([], '#js-admin-category-worlds');
        formGuard.clean($('#js-admin-category-form'));
    }
    renderQuestions();
    const visible = getFilteredQuestions();
    const selected = visible.find(question => String(question.id) === String(selectedQuestionId));
    showFilteredQuestion(selected || visible[0]);
    acceptedQuestionFilters = readQuestionFilters();
    if (pendingMediaPath) setAdminTab('media');
}

async function loadMedia(kind=activeMediaKind) {
        const request = ++mediaLoadRequest;
        if(kind!==activeMediaKind){clearPendingMediaPreview();clearMediaFilters();selectedMediaPath='';}
        activeMediaKind=kind;
        const data = await api('admin-media-list');
        if (request !== mediaLoadRequest) return;
        if (!data.ok) throw new Error(data.error || 'Mediathek konnte nicht geladen werden.');
        mediaItems = (data.media || []).filter(item=>(item.mediaKind||'images')===activeMediaKind);
        $('#js-admin-media-panel .admin-section-heading h2').textContent=activeMediaKind==='souvenirs'?'Souvenir-Bilder':activeMediaKind==='abilities'?'Heldenfähigkeiten':'Mediathek';
        renderMediaFilters();
        if (pendingMediaPath && activeMediaKind === 'images') {
            const target = pendingMediaPath.replace(/^\/+/, '');
            pendingMediaPath = '';
            const item = mediaItems.find(item => item.path.replace(/^\/+/, '') === target);
            clearMediaFilters();
            if (item) {
                selectedMediaPath = item.path;
                $('#js-admin-media-search').value = item.path;
            } else setStatus('Das Bild wurde in der Mediathek nicht gefunden.', 'info');
        }
        renderMedia();
}

async function loadUsers() {
    const data = await api('admin-users-list');
    if (!data.ok) throw new Error(data.error || 'Spieler konnten nicht geladen werden.');
    users = data.users || [];
    renderUsers();
}

async function loadQuestionFeedback() {
    const data = await api('admin-question-feedback-list');
    if (!data.ok) throw new Error(data.error || 'Feedback konnte nicht geladen werden.');
    questionFeedback = data.feedback || [];
    renderQuestionFeedback();
}

function renderWorlds() {
    const select = $('#js-admin-world-select');
    const current = $('#js-admin-world-id').value;
    select.replaceChildren(new Option('Neue Quizwelt', ''), ...worlds.map(world => new Option(`${world.title}${world.enabled ? '' : ' (inaktiv)'}`, world.id)));
    select.value = current;
    const filter = $('#js-admin-filter-world');
    const previous = filter.value;
    filter.replaceChildren(new Option('Alle Quizwelten', ''),new Option('Ohne Zuordnung', '__unassigned'),...worlds.map(world => new Option(world.title,world.id)));
    filter.value = previous;
}

function fillWorld(world = {}) {
    const form = $('#js-admin-world-form');
    form.dataset.contentVersion = world.contentVersion || '';
    $('#js-admin-world-id').value = world.id || '';
    $('#js-admin-world-select').value = world.id || '';
    $('#js-admin-world-title').value = world.title || '';
    $('#js-admin-world-description').value = world.description || '';
    $('#js-admin-world-enabled').checked = world.enabled !== false;
    formGuard.clean(form);
}

function renderWorldChoices(ids, selector) {
    const list = $(selector);
    list.replaceChildren(...worlds.map(world => {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox'; input.name = 'worldIds'; input.value = world.id; input.checked = ids.includes(world.id);
        label.append(input, document.createTextNode(`${world.title}${world.enabled ? '' : ' (inaktiv)'}`));
        return label;
    }));
}

function renderQuestionWorlds(ids) {
    const category = categories.find(item => item.id === $('#js-admin-category').value);
    renderQuestionWorldChoices($('#js-admin-question-worlds'), worlds, ids, category?.worldIds || [], category?.title || '');
}

function questionWorldSummary(question) {
    const inherited = question.inheritedWorldIds || [];
    const direct = question.directWorldIds ?? question.worldIds ?? [];
    return (question.worldIds || []).map(id => {
        const name = worlds.find(world => world.id === id)?.title || id;
        const sources = [];
        if (inherited.includes(id)) sources.push(`über Kategorie ${question.categoryTitle}`);
        if (direct.includes(id)) sources.push('direkt');
        return `${name} (${sources.join(', ')})`;
    }).join(' · ') || 'Keine Quizwelt zugeordnet';
}

function renderCategories() {
    const select = $('#js-admin-category');
    const editSelect = $('#js-admin-category-edit-select');
    select.innerHTML = '';
    editSelect.innerHTML = '<option value="">Neue Kategorie</option>';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.title;
        select.appendChild(option);

        const editOption = option.cloneNode(true);
        editSelect.appendChild(editOption);
    });
    renderTagFilter();
}

function renderMediaFilters() {
    const categorySelect = $('#js-admin-media-filter-category');
    const tagSelect = $('#js-admin-media-filter-tag');
    const currentCategory = categorySelect.value;
    const currentTag = tagSelect.value;
    const mediaCategories = [...new Set(mediaItems.flatMap(item => item.categories || []))].filter(Boolean).sort();
    const mediaTags = [...new Set(mediaItems.flatMap(item => item.tags || []))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'de'));

    categorySelect.innerHTML = '<option value="">Alle Kategorien</option>';
    mediaCategories.forEach(categoryId => {
        const category = categories.find(item => item.id === categoryId);
        const option = document.createElement('option');
        option.value = categoryId;
        option.textContent = category?.title || categoryId;
        categorySelect.appendChild(option);
    });
    if (mediaCategories.includes(currentCategory)) categorySelect.value = currentCategory;

    tagSelect.innerHTML = '<option value="">Alle Tags</option>';
    mediaTags.forEach(tag => {
        const option = document.createElement('option');
        option.value = tag;
        option.textContent = tag;
        tagSelect.appendChild(option);
    });
    if (mediaTags.includes(currentTag)) tagSelect.value = currentTag;
}

function getFilteredMedia() {
    const search = $('#js-admin-media-search').value.trim().toLowerCase();
    const categoryId = $('#js-admin-media-filter-category').value;
    const tag = $('#js-admin-media-filter-tag').value;
    const unusedOnly = $('#js-admin-media-unused').checked;
    const sort = $('#js-admin-media-sort').value;

    return mediaItems.filter(item => {
        const searchable = [item.filename, item.path, item.folder].join(' ').toLowerCase();
        return (!search || searchable.includes(search))
            && (!categoryId || (item.categories || []).includes(categoryId))
            && (!tag || (item.tags || []).includes(tag))
            && (!unusedOnly || !item.used);
    }).sort((a, b) => compareAdminItems(a, b, sort, {
        text: item => item.filename || item.path || '',
        date: item => item.modifiedAt || ''
    }));
}

function clearMediaFilters() {
    $('#js-admin-media-search').value = '';
    $('#js-admin-media-filter-category').value = '';
    $('#js-admin-media-filter-tag').value = '';
    $('#js-admin-media-unused').checked = false;
}

function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
    const units = ['B', 'KB', 'MB'];
    let value = bytes;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit += 1;
    }
    return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function renderMedia() {
    const grid = $('#js-admin-media-grid');
    const filtered = getFilteredMedia();
    grid.innerHTML = '';
    $('#js-admin-media-count').textContent = `${filtered.length} / ${mediaItems.length}`;
    if (filtered.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'admin-list__empty';
        empty.textContent = 'Keine passenden Bilder gefunden.';
        grid.appendChild(empty);
        renderMediaDetail(null);
        return;
    }

    filtered.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'admin-media-card';
        if (item.path === selectedMediaPath) button.classList.add('admin-media-card--active');
        button.innerHTML = '<img alt="" loading="lazy"><span class="admin-media-card__name"></span><span class="admin-media-card__meta"></span>';
        button.querySelector('img').src = thumbnailUrl(item.url, item.thumbnailRevision);
        button.querySelector('.admin-media-card__name').textContent = item.filename;
        button.querySelector('.admin-media-card__meta').textContent = item.used ? `${item.usage.length} Verwendung(en)` : 'Unbenutzt';
        button.addEventListener('click', () => {
            selectedMediaPath = item.path;
            renderMedia();
            renderMediaDetail(item);
            if (window.matchMedia('(max-width: 768px)').matches) {
                $('#js-admin-media-detail').tabIndex = -1;
                $('#js-admin-media-detail').focus();
                $('#js-admin-media-detail').scrollIntoView({ block: 'start' });
            }
        });
        grid.appendChild(button);
    });

    const selected = mediaItems.find(item => item.path === selectedMediaPath);
    renderMediaDetail(selected || filtered[0]);
}

function renderMediaDetail(item) {
    const detail = $('#js-admin-media-detail');
    if (!item) {
        detail.innerHTML = '<p class="admin-list__empty">Wähle ein Bild aus.</p>';
        return;
    }
    selectedMediaPath = item.path;
    detail.innerHTML = '<img class="admin-media-detail__image" alt=""><dl class="admin-media-detail__meta"><div><dt>Dateiname</dt><dd></dd></div><div><dt>Pfad</dt><dd></dd></div><div><dt>Größe</dt><dd></dd></div><div><dt>Abmessungen</dt><dd></dd></div><div><dt>Verwendung</dt><dd></dd></div></dl><div class="admin-media-detail__usage"></div><div class="admin-media-detail__actions"></div>';
    detail.querySelector('.admin-media-detail__image').src = cachedImageUrl(item.url);
    const values = [
        item.filename,
        item.path,
        formatBytes(Number(item.size || 0)),
        item.width && item.height ? `${item.width} \u00d7 ${item.height}px` : 'Unbekannt',
        item.used ? `${item.usage.length} Verwendung(en)` : 'Unbenutzt'
    ];
    detail.querySelectorAll('.admin-media-detail__meta dd').forEach((node, index) => {
        node.textContent = values[index];
    });
    const usageWrap = detail.querySelector('.admin-media-detail__usage');
    if (item.used) {
        const title = document.createElement('h3');
        title.textContent = 'Verwendet in';
        usageWrap.appendChild(title);
        const list = document.createElement('ul');
        item.usage.forEach(ref => {
            const li = document.createElement('li');
            const span = document.createElement('span');
            span.textContent = `${ref.type === 'ability' ? 'Heldenfähigkeit' : ref.type === 'category' ? 'Kategorie' : 'Frage'}: ${ref.title}`;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'account-action-link';
            button.textContent = ref.type === 'ability' ? 'Zur Fähigkeit' : ref.type === 'category' ? 'Zur Kategorie' : 'Zur Frage';
            button.addEventListener('click', () => ref.type === 'ability' ? setAdminTab('abilities') : openMediaReference(ref));
            li.appendChild(span);
            li.appendChild(button);
            list.appendChild(li);
        });
        usageWrap.appendChild(list);
    }
    const actions = detail.querySelector('.admin-media-detail__actions');
    const replaceButton = document.createElement('button');
    replaceButton.className = 'btn btn--modal';
    replaceButton.type = 'button';
    replaceButton.textContent = item.abilityUsed?'Fähigkeiten bearbeiten':item.souvenirUsed?'Souvenirs bearbeiten':'Bild austauschen';
    replaceButton.addEventListener('click', () => item.abilityUsed?setAdminTab('abilities'):item.souvenirUsed?setAdminTab('souvenirs'):mediaReplacement.open(item));
    actions.appendChild(replaceButton);
    actions.appendChild(createThumbnailRegenerateButton({ api, path: item.path, onSuccess: revision => {
        item.thumbnailRevision = revision;
        renderMedia();
    } }));
    if (item.deletable) {
        const deleteButton = document.createElement('button');
        deleteButton.id = 'js-admin-media-delete';
        deleteButton.className = 'btn btn--modal';
        deleteButton.type = 'button';
        deleteButton.textContent = 'Bild löschen';
        deleteButton.addEventListener('click', () => deleteMedia(item));
        actions.appendChild(deleteButton);
    } else if (item.used || item.historical) {
        const note = document.createElement('p');
        note.className = 'admin-media-detail__note';
        note.textContent = item.historical && !item.used ? 'Dieses Bild bleibt für frühere oder laufende Quizrunden erhalten.' : 'Löschen nicht möglich, Bild wird noch verwendet.';
        actions.appendChild(note);
    } else {
        const note = document.createElement('p');
        note.className = 'admin-media-detail__note';
        note.textContent = 'Bestandsbild aus dem Projektbestand. Löschen ist hier nicht möglich.';
        actions.appendChild(note);
    }
}

function openMediaReference(ref) {
    if (ref.type === 'question') {
        const question = questions.find(item => Number(item.id) === Number(ref.id));
        if (question) {
            setAdminTab('edit');
            fillQuestion(question);
            setStatus('Frage zur Bildverwendung geöffnet.');
        }
        return;
    }
    const category = categories.find(item => item.id === ref.id || item.id === ref.categoryId);
    if (category) {
        setAdminTab('categories');
        fillCategory(category);
        setStatus('Kategorie zur Bildverwendung geöffnet.');
    }
}

function clearPendingMediaPreview() {
    pendingMediaUploadFile = null;
    if (pendingMediaPreviewUrl) {
        URL.revokeObjectURL(pendingMediaPreviewUrl);
        pendingMediaPreviewUrl = '';
    }
    $('#js-admin-media-dropzone-thumb').classList.add('u-hidden');
    $('#js-admin-media-dropzone-thumb').removeAttribute('src');
    $('#js-admin-media-upload-actions').classList.add('u-hidden');
    $('#js-admin-media-file').value = '';
}

function renderPendingMediaDetail(file) {
    clearPendingMediaPreview();
    pendingMediaUploadFile = file;
    pendingMediaPreviewUrl = URL.createObjectURL(file);
    const thumb = $('#js-admin-media-dropzone-thumb');
    thumb.src = pendingMediaPreviewUrl;
    thumb.classList.remove('u-hidden');
    $('#js-admin-media-upload-actions').classList.remove('u-hidden');
    const detail = $('#js-admin-media-detail');
    detail.innerHTML = '<img class="admin-media-detail__image" alt=""><dl class="admin-media-detail__meta"><div><dt>Dateiname</dt><dd></dd></div><div><dt>Pfad</dt><dd>Noch nicht gespeichert</dd></div><div><dt>Größe</dt><dd></dd></div><div><dt>Verwendung</dt><dd>Upload läuft</dd></div></dl>';
    detail.querySelector('.admin-media-detail__image').src = pendingMediaPreviewUrl;
    detail.querySelectorAll('.admin-media-detail__meta dd')[0].textContent = file.name;
    detail.querySelectorAll('.admin-media-detail__meta dd')[2].textContent = formatBytes(file.size);
}

function renderTagFilter(categoryId = $('#js-admin-filter-category').value) {
    const tagSelect = $('#js-admin-filter-tag');
    const currentValue = tagSelect.value;
    const categorySelect = $('#js-admin-filter-category');
    const options = questionFilterOptions(categories, questions, $('#js-admin-filter-world').value, categoryId);
    categorySelect.replaceChildren(new Option('Alle Kategorien', ''), ...options.categories.map(category => new Option(category.title, category.id)));
    categorySelect.value = options.categoryId;
    const tags = options.tags;
    tagSelect.innerHTML = '<option value="">Alle Tags</option>';
    tags.forEach(tag => {
        const option = document.createElement('option');
        option.value = tag;
        option.textContent = tag;
        tagSelect.appendChild(option);
    });
    if (tags.includes(currentValue)) {
        tagSelect.value = currentValue;
    }
}

function getFilteredQuestions() {
    const worldId = $('#js-admin-filter-world').value;
    const search = $('#js-admin-question-search').value.trim().toLowerCase();
    const categoryId = $('#js-admin-filter-category').value;
    const tag = $('#js-admin-filter-tag').value;
    const sort = $('#js-admin-question-sort').value;

    return questions.filter(question => {
        const tags = question.tag || [];
        const searchable = [
            question.question,
            question.categoryTitle,
            question.backgroundKnowledge,
            ...(question.answers || []),
            ...tags
        ].join(' ').toLowerCase();

        return questionMatchesWorld(question, worldId)
            && (!categoryId || question.categoryId === categoryId)
            && (!tag || tags.includes(tag))
            && (!search || searchable.includes(search));
    }).sort((a, b) => compareAdminItems(a, b, sort, {
        text: item => item.question || '',
        date: item => item.createdAt || item.updatedAt || '',
        active: item => item.active !== false,
        reviewed: item => item.reviewed === true
    }));
}

function compareAdminItems(a, b, sort, getters) {
    if ((sort === 'active-first' || sort === 'inactive-first') && getters.active) {
        const aActive = getters.active(a);
        const bActive = getters.active(b);
        if (aActive === bActive) return 0;
        return sort === 'active-first'
            ? Number(bActive) - Number(aActive)
            : Number(aActive) - Number(bActive);
    }
    if ((sort === 'reviewed-first' || sort === 'unreviewed-first') && getters.reviewed) {
        const aReviewed = getters.reviewed(a);
        const bReviewed = getters.reviewed(b);
        if (aReviewed === bReviewed) return 0;
        return sort === 'reviewed-first'
            ? Number(bReviewed) - Number(aReviewed)
            : Number(aReviewed) - Number(bReviewed);
    }
    if (sort === 'alpha-asc' || sort === 'alpha-desc') {
        const result = getters.text(a).localeCompare(getters.text(b), 'de', { sensitivity: 'base' });
        return sort === 'alpha-desc' ? -result : result;
    }
    if (sort === 'newest' || sort === 'oldest') {
        const aTime = Date.parse(getters.date(a)) || 0;
        const bTime = Date.parse(getters.date(b)) || 0;
        return sort === 'newest' ? bTime - aTime : aTime - bTime;
    }
    return 0;
}

function formatAdminDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function formatAdminDateTime(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatResultCount(count) {
    const value = Number(count || 0);
    return value === 1 ? '1 gespielte Runde' : `${value} gespielte Runden`;
}

function renderQuestions() {
    renderTagFilter();
    const list = $('#js-admin-question-list');
    const filteredQuestions = getFilteredQuestions();
    list.innerHTML = '';
    $('#js-admin-question-count').textContent = `${filteredQuestions.length} / ${questions.length}`;
    if (filteredQuestions.length === 0) {
        const item = document.createElement('li');
        item.className = 'admin-list__empty';
        item.textContent = 'Keine passenden Fragen gefunden.';
        list.appendChild(item);
        return;
    }
    filteredQuestions.forEach(question => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'admin-question-button';
        if (String(question.id) === String(selectedQuestionId)) {
            button.classList.add('admin-question-button--active');
        }
        const tags = (question.tag || []).slice(0, 3).join(', ');
        const isActive = question.active !== false;
        const isReviewed = question.reviewed === true;
        button.innerHTML = `
            <span class="admin-question-button__statuses">
                <span class="admin-question-button__status admin-question-button__status--publish" aria-label=""></span>
                <span class="admin-question-button__status admin-question-button__status--review" aria-label=""></span>
            </span>
            <span class="admin-question-button__title"></span>
            <span class="admin-question-button__meta"></span>
            <span class="admin-question-button__worlds"></span>
            <span class="admin-question-button__date"></span>
        `;
        const publishStatus = button.querySelector('.admin-question-button__status--publish');
        publishStatus.classList.add(isActive ? 'admin-question-button__status--active' : 'admin-question-button__status--inactive');
        publishStatus.textContent = isActive ? '\uD83C\uDF10' : 'X';
        publishStatus.setAttribute('aria-label', isActive ? 'Aktiv/veröffentlicht' : 'Inaktiv/nicht veröffentlicht');
        publishStatus.title = isActive ? 'Aktiv/veröffentlicht' : 'Inaktiv/nicht veröffentlicht';
        const reviewStatus = button.querySelector('.admin-question-button__status--review');
        reviewStatus.classList.add(isReviewed ? 'admin-question-button__status--reviewed' : 'admin-question-button__status--unreviewed');
        reviewStatus.textContent = isReviewed ? '\u2713' : 'X';
        reviewStatus.setAttribute('aria-label', isReviewed ? 'Geprüft' : 'Nicht geprüft');
        reviewStatus.title = isReviewed ? 'Geprüft' : 'Nicht geprüft';
        button.querySelector('.admin-question-button__title').textContent = question.question;
        const createdAt = formatAdminDate(question.createdAt);
        button.querySelector('.admin-question-button__meta').textContent = [question.categoryTitle, question.difficulty, tags].filter(Boolean).join(' \u00b7 ');
        button.querySelector('.admin-question-button__worlds').textContent = questionWorldSummary(question);
        button.querySelector('.admin-question-button__date').textContent = createdAt ? `hochgeladen am ${createdAt}` : '';
        button.addEventListener('click', () => {
            setAdminTab('edit');
            fillQuestion(question);
        });
        item.appendChild(button);
        list.appendChild(item);
    });
}

function renderUsers() {
    const list = $('#js-admin-users-list');
    list.replaceChildren();
    $('#js-admin-users-count').textContent = `${users.length} Spieler`;

    if (users.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'admin-list__empty';
        empty.textContent = 'Keine registrierten Spieler gefunden.';
        list.appendChild(empty);
        return;
    }

    users.forEach(user => {
        const card = document.createElement('article');
        card.className = 'admin-user-card';

        const avatar = document.createElement('img');
        avatar.className = 'admin-user-card__avatar';
        avatar.src = resolveAssetUrl(user.profileImageUrl || DEFAULT_ACCOUNT_AVATAR);
        avatar.alt = '';
        avatar.loading = 'lazy';
        avatar.addEventListener('error', () => {
            if (!avatar.src.endsWith('/quizo.png')) {
                avatar.src = resolveAssetUrl(DEFAULT_ACCOUNT_AVATAR);
            }
        });

        const body = document.createElement('div');
        body.className = 'admin-user-card__body';

        const name = document.createElement('h3');
        name.textContent = user.username || 'Ohne Benutzername';

        const email = document.createElement('p');
        email.className = 'admin-user-card__email';
        email.textContent = user.email || 'Keine E-Mail-Adresse';

        const meta = document.createElement('div');
        meta.className = 'admin-user-card__meta';
        const values = [
            `Registriert: ${formatAdminDate(user.createdAt) || 'Unbekannt'}`,
            user.emailVerified ? 'E-Mail verifiziert' : 'E-Mail offen',
            user.lastSeenAt ? `Zuletzt aktiv: ${formatAdminDateTime(user.lastSeenAt)}` : 'Noch nicht aktiv',
            formatResultCount(user.resultCount)
        ];
        values.forEach(value => {
            const item = document.createElement('span');
            item.textContent = value;
            meta.appendChild(item);
        });

        body.append(name, email, meta);

        const actions = document.createElement('div');
        actions.className = 'admin-user-card__actions';
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'account-action-link account-action-link--danger';
        deleteButton.textContent = 'Endgültig löschen';
        deleteButton.addEventListener('click', () => deleteUser(user));
        actions.appendChild(deleteButton);

        card.append(avatar, body, actions);
        if (user.canReset) {
            const reset = document.createElement('button');reset.type='button';reset.className='account-action-link';reset.textContent='Testfortschritt zurücksetzen';
            reset.addEventListener('click', async () => {
                const confirmation=window.prompt(`Nur der Spielstand von ${user.username} wird gelöscht. Zugangsdaten bleiben erhalten. Bestätige mit RESET ${user.username}`);
                if(confirmation===null)return;reset.disabled=true;
                try{const result=await api('admin-user-reset',{id:user.id,confirmation});if(!result.ok)throw new Error(result.error);await loadUsers();setStatus('Testfortschritt zurückgesetzt. Alte Sitzungen wurden abgemeldet.','success');}
                catch(error){setStatus(error.message,'error');reset.disabled=false;}
            });actions.append(reset);
        }
        list.appendChild(card);
    });
}

function renderQuestionFeedback() {
    const list = $('#js-admin-feedback-list');
    list.replaceChildren();
    $('#js-admin-feedback-count').textContent = `${questionFeedback.length} Meldungen`;

    if (questionFeedback.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'admin-list__empty';
        empty.textContent = 'Noch kein Feedback vorhanden.';
        list.appendChild(empty);
        return;
    }

    questionFeedback.forEach(item => {
        const card = document.createElement('article');
        card.className = 'admin-feedback-card';

        const title = document.createElement('h3');
        title.textContent = item.question || `Frage ${item.questionId}`;

        const meta = document.createElement('div');
        meta.className = 'admin-feedback-card__meta';
        [
            `Typ: ${(item.types || []).map(formatQuestionFeedbackType).join(', ') || 'Kommentar'}`,
            `Zeitpunkt: ${formatAdminDateTime(item.createdAt) || 'Unbekannt'}`,
            item.user ? `User: ${item.user.username || item.user.email}` : 'User: nicht angemeldet'
        ].forEach(value => {
            const span = document.createElement('span');
            span.textContent = value;
            meta.appendChild(span);
        });

        const comment = document.createElement('p');
        comment.className = 'admin-feedback-card__comment';
        comment.textContent = item.comment || 'Kein Kommentar.';

        const actions = document.createElement('div');
        actions.className = 'admin-feedback-card__actions';

        const openAction = document.createElement('button');
        openAction.type = 'button';
        openAction.className = 'account-action-link';
        openAction.textContent = 'Zur Frage';
        openAction.addEventListener('click', () => {
            const question = questions.find(entry => Number(entry.id) === Number(item.questionId));
            if (question) {
                setAdminTab('edit');
                fillQuestion(question);
                setStatus('Frage zum Feedback geöffnet.');
            }
        });

        const deleteAction = document.createElement('button');
        deleteAction.type = 'button';
        deleteAction.className = 'account-action-link account-action-link--danger';
        deleteAction.textContent = 'Feedback löschen';
        deleteAction.addEventListener('click', () => deleteQuestionFeedback(item));
        actions.append(openAction, deleteAction);

        card.append(title, meta, comment, actions);
        list.appendChild(card);
    });
}

function formatQuestionFeedbackType(type) {
    return {
        'wrong-answer': 'Antwort falsch',
        'unclear-question': 'Frage unklar',
        'image-mismatch': 'Bild passt nicht',
        spelling: 'Rechtschreibung',
        other: 'Sonstiges'
    }[type] || type;
}

async function deleteUser(user) {
    const label = user.username || user.email || `ID ${user.id}`;
    const confirmed = window.confirm(`Spieler "${label}" endg\u00fcltig l\u00f6schen?\n\nDer Account wird entfernt. Bestehende Quiz-Ergebnisse bleiben anonymisiert erhalten.`);
    if (!confirmed) return;

    const result = await api('admin-user-delete', { id: user.id });
    setStatus(result.ok ? 'Spieler wurde endgültig gelöscht.' : result.error);
    if (result.ok) {
        await loadUsers();
    }
}


async function deleteQuestionFeedback(item) {
    const confirmed = window.confirm('Dieses Feedback wirklich löschen?');
    if (!confirmed) return;

    const result = await api('admin-question-feedback-delete', { id: item.id });
    setStatus(result.ok ? 'Feedback wurde gelöscht.' : result.error);
    if (result.ok) {
        await loadQuestionFeedback();
    }
}

function setAdminTab(tab, options = {}) {
    if (options.clearStatus) {
        setStatus('');
    }
    activeAdminTab = tab;
    $$('[data-admin-tab]').forEach(button => {
        const active = button.dataset.adminTab === tab;
        button.classList.toggle('tab--active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    $('#js-admin-question-panel').classList.toggle('u-hidden', !['edit','new'].includes(tab));
    $('#js-admin-world-panel').classList.toggle('u-hidden', tab !== 'worlds');
    rewardTabs.show(tab === 'souvenirs');
    abilityAdmin.show(tab === 'abilities').catch(error => setStatus(error.message));
    $('#js-admin-category-panel').classList.toggle('u-hidden', tab !== 'categories');
    $('#js-admin-media-panel').classList.toggle('u-hidden', tab !== 'media');
    if(tab!=='media')avatarAdmin.show(false);
    $('#js-admin-import-panel').classList.toggle('u-hidden', tab !== 'import');
    $('#js-admin-users-panel').classList.toggle('u-hidden', tab !== 'users');
    $('#js-admin-feedback-panel').classList.toggle('u-hidden', tab !== 'feedback');
    $('#js-admin-question-browser').classList.toggle('u-hidden', tab === 'new');
    $('#js-admin-question-panel').classList.toggle('admin-panel--single', tab === 'new');
    if (tab === 'new') {
        fillQuestion();
    } else if (tab === 'worlds') {
        fillWorld(worlds.find(world => world.id === $('#js-admin-world-id').value) || worlds[0]);
    } else if (tab === 'categories' && !$('#js-admin-category-id').value) {
        const currentCategoryId = $('#js-admin-category').value;
        const category = categories.find(item => item.id === currentCategoryId) || categories[0];
        fillCategory(category || {});
    } else if (tab === 'media') {
        avatarAdmin.show(true).catch(error => setStatus(error.message || 'Mediathek konnte nicht geladen werden.'));
    } else if (tab === 'users') {
        loadUsers().catch(error => setStatus(error.message || 'Spieler konnten nicht geladen werden.'));
    } else if (tab === 'feedback') {
        loadQuestionFeedback().catch(error => setStatus(error.message || 'Feedback konnte nicht geladen werden.'));
    }
}

function showImageInfo(imageUrl, { pendingFile = null, category = false } = {}) {
    $('#js-admin-image-filename').textContent = imageUrl ? fileNameFromPath(imageUrl) : (pendingFile?.name || 'Noch kein Bild ausgewählt');
    $('#js-admin-image-path').textContent = imageUrl || (pendingFile ? 'Noch nicht gespeichert' : '—');
    $('#js-admin-image-info-hint code').textContent = category ? 'images/uploads/categories/<kategorie>/' : 'images/uploads/<kategorie>/';
    const mediaLink = $('#js-admin-image-media-link');
    mediaLink.hidden = !imageUrl;
    if (imageUrl) {
        const destination = new URL(window.location.pathname, window.location.origin);
        destination.searchParams.set('media', imageUrl);
        mediaLink.href = destination.href;
    } else mediaLink.removeAttribute('href');
    openDialog($('#js-admin-image-info-modal'));
}

function updateImageState() {
    const imageUrl = $('#js-admin-image').value.trim();
    $('#js-admin-type').value = imageUrl ? 'image' : 'text';
    const previewWrap = $('#js-admin-image-preview-wrap');
    const preview = $('#js-admin-image-preview');
    previewWrap.classList.toggle('u-hidden', !imageUrl);
    if (imageUrl) {
        preview.src = cachedImageUrl(resolveAssetUrl(imageUrl));
    } else {
        preview.removeAttribute('src');
    }
}

function updateCategoryImageState() {
    const imageUrl = $('#js-admin-category-icon').value.trim();
    const dropzone = $('#js-admin-category-image-dropzone');
    const previewWrap = $('#js-admin-category-image-preview-wrap');
    const preview = $('#js-admin-category-image-preview');

    const previewUrl = imageUrl ? resolveAssetUrl(imageUrl) : pendingCategoryPreviewUrl;
    dropzone.classList.toggle('u-hidden', Boolean(previewUrl));
    previewWrap.classList.toggle('u-hidden', !previewUrl);
    if (previewUrl) {
        preview.src = previewUrl;
    } else {
        preview.removeAttribute('src');
    }
}

function clearPendingCategoryImage() {
    pendingCategoryImageFile = null;
    if (pendingCategoryPreviewUrl) {
        URL.revokeObjectURL(pendingCategoryPreviewUrl);
        pendingCategoryPreviewUrl = '';
    }
}

function setPendingCategoryImage(file) {
    clearPendingCategoryImage();
    pendingCategoryImageFile = file;
    pendingCategoryPreviewUrl = URL.createObjectURL(file);
    updateCategoryImageState();
}

async function uploadQuestionImage(file) {
    try {
        setStatus('Bild wird hochgeladen...');
        const result = await uploadImage({
            file,
            context: 'question',
            categoryId: $('#js-admin-category').value
        });
        $('#js-admin-image').value = result.path;
        $('#js-admin-image-file').value = '';
        updateImageState();
        formGuard.refresh();
        setStatus('Bild wurde hochgeladen. Bitte Frage speichern.');
    } catch (error) {
        setStatus(error.message || 'Bild konnte nicht hochgeladen werden.');
    }
}

async function uploadCategoryImage(file, options = {}) {
    const deferIfMissing = options.deferIfMissing !== false;
    try {
        validateImageFile(file);
        const categoryId = $('#js-admin-category-id').value.trim();
        const categoryTitle = $('#js-admin-category-title').value.trim();
        if (!categoryId && !categoryTitle) {
            if (deferIfMissing) {
                setPendingCategoryImage(file);
                $('#js-admin-category-image-file').value = '';
                setStatus('Bild ist vorgemerkt. Bitte den Kategorienamen eintragen und speichern.');
                return false;
            }
            throw new Error('Bitte zuerst den Kategorienamen eintragen.');
        }
        setStatus('Kategorie-Bild wird hochgeladen...');
        const result = await uploadImage({
            file,
            context: 'category',
            categoryId,
            categoryTitle
        });
        $('#js-admin-category-icon').value = result.path;
        $('#js-admin-category-image-file').value = '';
        clearPendingCategoryImage();
        updateCategoryImageState();
        formGuard.refresh();
        setStatus('Kategorie-Bild wurde hochgeladen. Bitte Kategorie speichern.');
        return true;
    } catch (error) {
        setStatus(error.message || 'Kategorie-Bild konnte nicht hochgeladen werden.');
        return false;
    }
}

function stageMediaImage(file) {
    try {
        validateImageFile(file);
        clearMediaFilters();
        renderPendingMediaDetail(file);
        setStatus('Bild ist ausgewählt. Bitte mit "Hochladen" bestätigen.');
    } catch (error) {
        clearPendingMediaPreview();
        setStatus(error.message || 'Bild konnte nicht ausgewählt werden.');
    }
}

async function uploadPendingMediaImage() {
    if (!pendingMediaUploadFile) {
        setStatus('Bitte zuerst ein Bild auswählen.');
        return;
    }
    try {
        setStatus('Bild wird in die Mediathek hochgeladen...');
        const result = await uploadImage({ file: pendingMediaUploadFile, context: activeMediaKind==='souvenirs'?'souvenir':activeMediaKind==='abilities'?'ability':'media' });
        $('#js-admin-media-file').value = '';
        selectedMediaPath = result.path || '';
        await loadMedia();
        clearPendingMediaPreview();
        setStatus('Bild wurde hochgeladen und ausgewählt.');
    } catch (error) {
        clearPendingMediaPreview();
        setStatus(error.message || 'Bild konnte nicht hochgeladen werden.');
    }
}

async function deleteMedia(item) {
    if (!item || !item.deletable) return;
    if (!window.confirm(`Bild "${item.filename}" wirklich vom Server löschen?`)) return;
    const result = await api('admin-media-delete', { path: item.path });
    setStatus(result.ok ? 'Bild wurde gelöscht.' : result.error);
    if (result.ok) {
        selectedMediaPath = '';
        await loadMedia();
    }
}

function setupDropzone({ dropzoneSelector, fileInputSelector, onFile }) {
    const dropzone = $(dropzoneSelector);
    const fileInput = $(fileInputSelector);
    const selectFile = () => fileInput.click();

    dropzone.addEventListener('click', event => {
        if (event.target !== fileInput) selectFile();
    });
    dropzone.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            selectFile();
        }
    });
    fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (file) onFile(file);
    });
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, event => {
            event.preventDefault();
            dropzone.classList.add('admin-dropzone--dragover');
        });
    });
    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, event => {
            event.preventDefault();
            dropzone.classList.remove('admin-dropzone--dragover');
        });
    });
    dropzone.addEventListener('drop', event => {
        const file = event.dataTransfer?.files?.[0];
        if (file) onFile(file);
    });
}

function fillQuestion(question = {}, { focus = true } = {}) {
    $('#js-admin-question-form').classList.remove('u-hidden');
    $('#js-admin-question-empty').classList.add('u-hidden');
    $('#js-admin-question-form').dataset.contentVersion = question.contentVersion || '';
    $('#js-admin-form-title').textContent = question.id ? 'Frage bearbeiten' : 'Neue Frage';
    selectedQuestionId = question.id || '';
    $('#js-admin-question-id').value = question.id || '';
    $('#js-admin-category').value = question.categoryId || categories[0]?.id || '';
    renderQuestionWorlds(question.directWorldIds ?? question.worldIds ?? []);
    $('#js-admin-question').value = question.question || '';
    $$('.js-admin-answer').forEach((input, index) => { input.value = question.answers?.[index] || ''; });
    $('#js-admin-correct').value = String(question.correct ?? 0);
    correctAnswerPicker.sync();
    $('#js-admin-difficulty').value = question.difficulty || 'easy';
    difficultyPicker.sync();
    $('#js-admin-image').value = question.imageUrl || '';
    $('#js-admin-type').value = question.imageUrl ? 'image' : 'text';
    $('#js-admin-image-file').value = '';
    $('#js-admin-tags').value = (question.tag || []).join(', ');
    tagPicker.reset();
    $('#js-admin-background').value = question.backgroundKnowledge || '';
    $('#js-admin-image-alt').value = question.imageAlt || '';
    $('#js-admin-source').value = question.sourceUrl || '';
    $('#js-admin-question-form').dataset.reviewedBy = question.reviewedBy || '';
    $('#js-admin-question-form').dataset.reviewedAt = question.reviewedAt || '';
    $('#js-admin-sort').value = question.sortOrder ?? 100;
    $('#js-admin-active').checked = question.active !== false;
    $('#js-admin-reviewed').checked = question.reviewed === true;
    $('#js-admin-delete').classList.toggle('u-hidden', !question.id);
    updateImageState();
    renderQuestions();
    formGuard.clean($('#js-admin-question-form'));
    if (focus && window.matchMedia('(max-width: 768px)').matches) {
        $('#js-admin-form-title').tabIndex = -1;
        $('#js-admin-form-title').focus();
        $('#js-admin-form-title').scrollIntoView({ block: 'start' });
    }
}

function showFilteredQuestion(question) {
    fillQuestion(question || {}, { focus: false });
    if (!question) {
        $('#js-admin-question-form').classList.add('u-hidden');
        $('#js-admin-question-empty').classList.remove('u-hidden');
        $('#js-admin-form-title').textContent = 'Keine passende Frage';
    }
}

function changeQuestionFilters() {
    if (JSON.stringify(readQuestionFilters()) === JSON.stringify(acceptedQuestionFilters)) return;
    const previous = acceptedQuestionFilters;
    renderTagFilter();
    const first = getFilteredQuestions()[0];
    const changesQuestion = String(first?.id || '') !== String(selectedQuestionId)
        || (!first && !$('#js-admin-question-form').classList.contains('u-hidden'));
    if (changesQuestion && !formGuard.confirm()) {
        if (previous) {
            questionFilterSelectors.forEach((selector, index) => { $(selector).value = previous[index]; });
            renderTagFilter(previous[1]);
            $('#js-admin-filter-tag').value = previous[2];
        }
        renderQuestions();
        return;
    }
    if (changesQuestion) showFilteredQuestion(first);
    else renderQuestions();
    acceptedQuestionFilters = readQuestionFilters();
}

function fillCategory(category = {}) {
    $('#js-admin-category-form').dataset.contentVersion = category.contentVersion || '';
    clearPendingCategoryImage();
    $('#js-admin-category-edit-select').value = category.id || '';
    $('#js-admin-category-id').value = category.id || '';
    $('#js-admin-category-title').value = category.title || '';
    renderWorldChoices(category.worldIds || [], '#js-admin-category-worlds');
    $('#js-admin-category-description').value = category.description || '';
    $('#js-admin-category-seo').value = category.seoDescription || '';
    $('#js-admin-category-icon').value = category.icon || '';
    $('#js-admin-category-enabled').checked = category.enabled !== false;
    $('#js-admin-category-badge-active').checked = Boolean(category.badge?.active);
    $('#js-admin-category-badge-text').value = category.badge?.text || 'Neu';
    $('#js-admin-category-delete').classList.toggle('u-hidden', !category.id);
    updateCategoryImageState();
    formGuard.clean($('#js-admin-category-form'));
}

function collectQuestion() {
    const imageUrl = $('#js-admin-image').value.trim();
    return {
        id: $('#js-admin-question-id').value,
        contentVersion: $('#js-admin-question-form').dataset.contentVersion,
        categoryId: $('#js-admin-category').value,
        worldIds: selectedDirectQuestionWorlds($('#js-admin-question-worlds')),
        question: $('#js-admin-question').value,
        answers: $$('.js-admin-answer').map(input => input.value),
        correct: Number($('#js-admin-correct').value),
        difficulty: $('#js-admin-difficulty').value,
        type: imageUrl ? 'image' : 'text',
        imageUrl,
        tags: $('#js-admin-tags').value,
        backgroundKnowledge: $('#js-admin-background').value,
        imageAlt: $('#js-admin-image-alt').value,
        sourceUrl: $('#js-admin-source').value,
        reviewedBy: $('#js-admin-question-form').dataset.reviewedBy || '',
        reviewedAt: $('#js-admin-question-form').dataset.reviewedAt || '',
        sortOrder: Number($('#js-admin-sort').value || 100),
        active: $('#js-admin-active').checked,
        reviewed: $('#js-admin-reviewed').checked
    };
}

function renderImportResults(results = []) {
    const list = $('#js-admin-import-list');
    const summary = $('#js-admin-import-summary');
    const count = $('#js-admin-import-count');
    const importButton = $('#js-admin-import-btn');
    const validCount = results.filter(item => item.valid).length;
    const errorCount = results.filter(item => item.errors.length).length;
    const warningCount = results.filter(item => item.warnings.length).length;

    count.textContent = results.length ? `${validCount} / ${results.length} gültig` : '';
    importButton.disabled = validCount === 0;
    summary.classList.toggle('u-hidden', results.length === 0);
    summary.textContent = results.length
        ? `${validCount} gültig, ${errorCount} fehlerhaft, ${warningCount} mit Warnung.`
        : '';
    list.replaceChildren();

    results.forEach(item => {
        const card = document.createElement('article');
        card.className = `admin-import-item ${item.valid ? 'admin-import-item--valid' : 'admin-import-item--invalid'}`;

        const title = document.createElement('h3');
        title.textContent = item.question || `Eintrag ${item.index + 1}`;
        const meta = document.createElement('p');
        meta.className = 'admin-import-item__meta';
        meta.textContent = [item.categoryId || 'Keine Kategorie', item.valid ? 'gültig' : 'fehlerhaft'].join(' - ');
        card.append(title, meta);

        [...item.errors, ...item.warnings].forEach(message => {
            const note = document.createElement('p');
            note.className = item.errors.includes(message) ? 'admin-import-item__error' : 'admin-import-item__warning';
            note.textContent = message;
            card.appendChild(note);
        });
        list.appendChild(card);
    });
}

function clearImportState() {
    pendingImportQuestions = [];
    $('#js-admin-import-file').value = '';
    $('#js-admin-import-json').value = '';
    $('#js-admin-import-actions').classList.add('u-hidden');
    renderImportResults([]);
}

function stageImportText(text) {
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch (error) {
        throw new Error('Das ist kein gültiges JSON. Bitte prüfe die Struktur: Die Datei muss mit { } oder [ ] beginnen und korrekt geschlossene Anführungszeichen, Kommas und Klammern enthalten.');
    }
    const rawQuestions = importQuestionsFromJson(parsed);
    if (rawQuestions.length > 200) throw new Error('Maximal 200 Fragen pro Import.');
    const results = validateImport(rawQuestions, { questions, categories, worlds });
    pendingImportQuestions = results.filter(item => item.valid).map(item => item.data);
    $('#js-admin-import-actions').classList.remove('u-hidden');
    renderImportResults(results);
    setStatus(`${pendingImportQuestions.length} gültige Fragen für den Import gefunden.`);
}

function stagePastedImportJson() {
    try {
        const text = $('#js-admin-import-json').value.trim();
        if (!text) throw new Error('Bitte JSON-Code einfügen.');
        if (new Blob([text]).size > MAX_JSON_IMPORT_BYTES) throw new Error('Der JSON-Code darf maximal 1 MB groß sein.');
        $('#js-admin-import-file').value = '';
        stageImportText(text);
    } catch (error) {
        pendingImportQuestions = [];
        $('#js-admin-import-actions').classList.add('u-hidden');
        renderImportResults([]);
        setStatus(error.message || 'JSON-Code konnte nicht gelesen werden.', 'error');
    }
}

async function stageImportJson(file) {
    try {
        if (!file) throw new Error('Bitte eine JSON-Datei auswählen.');
        if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Bitte eine .json-Datei auswählen.');
        if (file.size > MAX_JSON_IMPORT_BYTES) throw new Error('Die JSON-Datei darf maximal 1 MB groß sein.');
        const text = await file.text();
        $('#js-admin-import-json').value = '';
        stageImportText(text);
    } catch (error) {
        clearImportState();
        setStatus(error.message || 'JSON-Datei konnte nicht gelesen werden.', 'error');
    }
}

async function importPendingQuestions() {
    if (pendingImportQuestions.length === 0) {
        setStatus('Keine gültigen Fragen für den Import vorhanden.');
        return;
    }
    const payload = { questions: pendingImportQuestions };
    if (new Blob([JSON.stringify(payload)]).size > MAX_JSON_IMPORT_BYTES) {
        setStatus('Die aufbereiteten Importdaten überschreiten 1 MB. Bitte teile den Import auf.', 'error');
        return;
    }
    const result = await api('admin-question-import', payload);
    if (!result.ok) {
        setStatus(result.error || 'Fragen konnten nicht importiert werden.');
        if (result.results) renderImportResults(result.results);
        return;
    }
    const importMessage = `${result.importedCount} Fragen importiert. ${result.skippedCount} übersprungen.`;
    const message = result.importedCount > 0 ? withSeoDeploymentNotice(importMessage) : importMessage;
    clearImportState();
    await loadData();
    setStatus(message, 'success');
}

function openImportExample() {
    openDialog($('#js-admin-import-example-modal'));
}

function closeImportExample() {
    closeDialog($('#js-admin-import-example-modal'));
}


async function init() {
    const imageInfo = $('#js-admin-image-info-modal');
    $('#js-admin-image-info').addEventListener('click', () => showImageInfo($('#js-admin-image').value.trim()));
    $('#js-admin-category-image-info').addEventListener('click', () => showImageInfo($('#js-admin-category-icon').value.trim(), { pendingFile: pendingCategoryImageFile, category: true }));
    imageInfo.querySelector('.modal__close-button').addEventListener('click', () => closeDialog(imageInfo));
    imageInfo.addEventListener('click', event => { if (event.target === imageInfo) closeDialog(imageInfo); });
    $('#js-admin-category').addEventListener('change', () => {
        const direct = selectedDirectQuestionWorlds($('#js-admin-question-worlds'));
        renderQuestionWorlds(direct);
    });
    $('#js-admin-new-world').addEventListener('click', () => {
        if (!formGuard.confirm()) return;
        fillWorld(); $('#js-admin-world-title').focus();
    });
    $('#js-admin-world-select').addEventListener('change', event => {
        if (!formGuard.confirm()) { event.target.value = $('#js-admin-world-id').value; return; }
        fillWorld(worlds.find(world => world.id === event.target.value));
    });
    $('#js-admin-world-form').addEventListener('submit', async event => {
        event.preventDefault();
        await submitForm(event.target, async () => {
            const result = await api('admin-world-save', {
                id: $('#js-admin-world-id').value,
                contentVersion: event.target.dataset.contentVersion,
                title: $('#js-admin-world-title').value,
                description: $('#js-admin-world-description').value,
                enabled: $('#js-admin-world-enabled').checked
            });
            if (!result.ok) { setStatus(result.error, 'error'); return; }
            formGuard.clean(event.target);
            await loadData();
            fillWorld(worlds.find(world => world.id === result.id));
            setStatus('Quizwelt gespeichert.', 'success');
        });
    });
    const me = await api('admin-me');
    setLoggedIn(Boolean(me.admin));
    if (me.admin) await loadData();

    $('#js-admin-login-btn').addEventListener('click', async () => {
        setStatus('');
        try {
            const result = await api('admin-login', { username: $('#js-admin-user').value, password: $('#js-admin-password').value });
            if (!result.ok) {
                setStatus(result.error || 'Login fehlgeschlagen.', 'error');
                return;
            }
            csrfToken = result.csrfToken || csrfToken;
            $('#js-admin-user').value = '';
            $('#js-admin-password').value = '';
            setLoggedIn(true);
            setStatus('Eingeloggt.', 'success');
            await loadData().catch(error => setStatus('Speichern/Login erfolgreich, aber Ansicht konnte nicht aktualisiert werden: ' + error.message, 'error'));
        } catch (error) {
            setStatus(error.message || 'Login fehlgeschlagen.', 'error');
        }
    });

    $('#js-admin-logout').addEventListener('click', async () => {
        const result = await api('admin-logout', {});
        if (!result.ok) { setStatus(result.error, 'error'); return; }
        csrfToken = '';
        setLoggedIn(false);
        setStatus('Ausgeloggt.');
    });

    $$('[data-admin-tab]').forEach(button => {
        button.addEventListener('click', () => setAdminTab(button.dataset.adminTab, { clearStatus: true }));
    });
    questionFilterSelectors.forEach(selector => {
        $(selector).addEventListener(selector === '#js-admin-question-search' ? 'input' : 'change', changeQuestionFilters);
    });
    setupDropzone({
        dropzoneSelector: '#js-admin-image-dropzone',
        fileInputSelector: '#js-admin-image-file',
        onFile: uploadQuestionImage
    });
    setupDropzone({
        dropzoneSelector: '#js-admin-category-image-dropzone',
        fileInputSelector: '#js-admin-category-image-file',
        onFile: uploadCategoryImage
    });
    setupDropzone({
        dropzoneSelector: '#js-admin-media-dropzone',
        fileInputSelector: '#js-admin-media-file',
        onFile: stageMediaImage
    });
    setupDropzone({
        dropzoneSelector: '#js-admin-import-dropzone',
        fileInputSelector: '#js-admin-import-file',
        onFile: stageImportJson
    });
    $('#js-admin-media-upload-btn').addEventListener('click', uploadPendingMediaImage);
    $('#js-admin-media-clear-btn').addEventListener('click', () => {
        clearPendingMediaPreview();
        setStatus('Bildauswahl entfernt.');
    });
    $('#js-admin-import-btn').addEventListener('click', importPendingQuestions);
    $('#js-admin-import-parse').addEventListener('click', stagePastedImportJson);
    $('#js-admin-import-json').addEventListener('input', () => {
        $('#js-admin-import-file').value = '';
    });
    $('#js-admin-import-clear').addEventListener('click', () => {
        clearImportState();
        setStatus('Importauswahl entfernt.');
    });
    $('#js-admin-import-example-open').addEventListener('click', openImportExample);
    $('#js-admin-import-example-close').addEventListener('click', closeImportExample);
    $('#js-admin-import-example-modal').addEventListener('click', event => {
        if (event.target === event.currentTarget) closeImportExample();
    });
    ['#js-admin-media-search', '#js-admin-media-filter-category', '#js-admin-media-filter-tag', '#js-admin-media-unused', '#js-admin-media-sort'].forEach(selector => {
        $(selector).addEventListener('input', renderMedia);
        $(selector).addEventListener('change', renderMedia);
    });
    $('#js-admin-image-remove').addEventListener('click', () => {
        $('#js-admin-image').value = '';
        $('#js-admin-image-file').value = '';
        updateImageState();
        formGuard.refresh();
        setStatus('Bild aus der Frage entfernt. Bitte Frage speichern.');
    });
    $('#js-admin-category-image-remove').addEventListener('click', () => {
        $('#js-admin-category-icon').value = '';
        $('#js-admin-category-image-file').value = '';
        clearPendingCategoryImage();
        updateCategoryImageState();
        formGuard.refresh();
        setStatus('Kategorie-Bild entfernt. Bitte Kategorie speichern.');
    });
    $('#js-admin-question-form').addEventListener('submit', async event => {
        event.preventDefault();
        await submitForm(event.target, async () => {
            const payload = collectQuestion();
            const isNewQuestion = !payload.id;
            const categoryId = payload.categoryId;
            const result = await api('admin-question-save', payload);
            if (!result.ok) {
                setStatus(result.error, 'error');
                return;
            }
            selectedQuestionId = result.id;
            formGuard.clean(event.target);
            try {
                await loadData();
            } catch (error) {
                setStatus('Aktion erfolgreich, aber Ansicht konnte nicht aktualisiert werden: ' + error.message, 'error');
                return;
            }
            if (isNewQuestion) fillQuestion({ categoryId, worldIds: payload.worldIds });
            setStatus(withSeoDeploymentNotice('Frage gespeichert.'), 'success');
        });
    });
    $('#js-admin-delete').addEventListener('click', async () => {
        const id = $('#js-admin-question-id').value;
        if (!id || !window.confirm('Diese Frage wirklich löschen?')) return;
        const result = await api('admin-question-delete', { id });
        if (!result.ok) {
            setStatus(result.error, 'error');
            return;
        }
        fillQuestion();
        try {
            await loadData();
        } catch (error) {
            setStatus('Frage gelöscht, aber Ansicht konnte nicht aktualisiert werden: ' + error.message, 'error');
            return;
        }
        setStatus(withSeoDeploymentNotice('Frage gelöscht.'), 'success');
    });
    $('#js-admin-new-category').addEventListener('click', () => {
        fillCategory();
        $('#js-admin-category-title').focus();
    });
    $('#js-admin-category-edit-select').addEventListener('change', event => {
        if (!formGuard.confirm()) { event.target.value = $('#js-admin-category-id').value; return; }
        const category = categories.find(item => item.id === event.target.value);
        fillCategory(category || {});
    });
    $('#js-admin-category-form').addEventListener('submit', async event => {
        event.preventDefault();
        await submitForm(event.target, async () => {
            const isNewCategory = !$('#js-admin-category-id').value;
            const worldIds = $$('#js-admin-category-worlds input:checked').map(input => input.value);
            const category = categories.find(item => item.id === $('#js-admin-category-id').value);
            const impact = categoryWorldRemovalImpact(category, worldIds, questions);
            if (impact.removedWorldIds.length) {
                const names = impact.removedWorldIds.map(id => worlds.find(world => world.id === id)?.title || id).join(', ');
                if (!window.confirm(`Quizwelt-Zuordnung entfernen: ${names}\n\n${impact.affectedCount} Fragen verlieren dadurch mindestens eine Quizwelt-Zuordnung.\n${impact.unassignedCount} Fragen sind danach ohne Quizwelt. Direkte Zuordnungen bleiben erhalten.\n\nKategorie trotzdem speichern?`)) return;
            }
            if (pendingCategoryImageFile && !$('#js-admin-category-icon').value) {
                const uploaded = await uploadCategoryImage(pendingCategoryImageFile, { deferIfMissing: false });
                if (!uploaded) return;
            }
            const result = await api('admin-category-save', {
                id: $('#js-admin-category-id').value,
                contentVersion: $('#js-admin-category-form').dataset.contentVersion,
                worldIds,
                title: $('#js-admin-category-title').value,
                description: $('#js-admin-category-description').value,
                seoDescription: $('#js-admin-category-seo').value,
                icon: $('#js-admin-category-icon').value,
                enabled: $('#js-admin-category-enabled').checked,
                badgeActive: $('#js-admin-category-badge-active').checked,
                badgeText: $('#js-admin-category-badge-text').value
            });
            if (!result.ok) {
                setStatus(result.error, 'error');
                return;
            }
            $('#js-admin-category-id').value = result.id;
            formGuard.clean(event.target);
            try {
                await loadData();
            } catch (error) {
                setStatus('Aktion erfolgreich, aber Ansicht konnte nicht aktualisiert werden: ' + error.message, 'error');
                return;
            }
            if (isNewCategory) {
                fillCategory();
            } else {
                const category = categories.find(item => item.id === $('#js-admin-category-id').value);
                fillCategory(category || {});
            }
            setStatus(withSeoDeploymentNotice('Kategorie gespeichert.'), 'success');
        });
    });
    $('#js-admin-category-delete').addEventListener('click', () => {
        const id = $('#js-admin-category-id').value;
        if (!id) return;
        const category = categories.find(item => item.id === id);
        const questionCount = category?.questions?.length || 0;
        const modal = $('#js-admin-category-delete-modal');
        modal.dataset.categoryId = id;
        modal.dataset.questionCount = String(questionCount);
        $('#js-admin-category-delete-description').textContent = questionCount > 0
            ? `Die Kategorie „${category?.title || id}“ enthält ${questionCount} Frage${questionCount === 1 ? '' : 'n'}. Ohne Zustimmung werden weder die Kategorie noch ihre Fragen gelöscht.`
            : `Die leere Kategorie „${category?.title || id}“ wird endgültig gelöscht. Bilder bleiben in der Mediathek.`;
        const checkboxLabel = $('#js-admin-category-delete-questions-label');
        const checkbox = $('#js-admin-category-delete-questions');
        checkbox.checked = false;
        checkboxLabel.classList.toggle('u-hidden', questionCount === 0);
        $('#js-admin-category-delete-questions-text').textContent = questionCount === 1
            ? 'Die zugehörige Frage und ihr Feedback ebenfalls löschen.'
            : `Alle ${questionCount} zugehörigen Fragen und deren Feedback ebenfalls löschen.`;
        $('#js-admin-category-delete-status').textContent = '';
        $('#js-admin-category-delete-status').dataset.status = '';
        openDialog(modal);
    });
    $('#js-admin-category-delete-cancel').addEventListener('click', () => {
        closeDialog($('#js-admin-category-delete-modal'));
    });
    $('#js-admin-category-delete-modal').addEventListener('click', event => {
        if (event.target === event.currentTarget) closeDialog(event.currentTarget);
    });
    $('#js-admin-category-delete-confirm').addEventListener('click', async event => {
        const confirmButton = event.currentTarget;
        const modal = $('#js-admin-category-delete-modal');
        const id = modal.dataset.categoryId || '';
        const questionCount = Number(modal.dataset.questionCount || 0);
        const deleteQuestions = $('#js-admin-category-delete-questions').checked;
        const dialogStatus = $('#js-admin-category-delete-status');
        if (!id) return;
        if (questionCount > 0 && !deleteQuestions) {
            dialogStatus.textContent = 'Aktiviere die Checkbox, wenn die Kategorie und ihre Fragen gelöscht werden sollen.';
            dialogStatus.dataset.status = 'error';
            $('#js-admin-category-delete-questions').focus();
            return;
        }
        const originalButtonText = confirmButton.textContent;
        confirmButton.disabled = true;
        confirmButton.textContent = 'Wird gelöscht …';
        dialogStatus.textContent = 'Kategorie wird gelöscht …';
        dialogStatus.dataset.status = 'info';
        try {
            const result = await api('admin-category-delete', { id, confirmation: id, deleteQuestions });
            if (!result.ok) {
                if (result.questionCount > 0) {
                    modal.dataset.questionCount = String(result.questionCount);
                    $('#js-admin-category-delete-questions-label').classList.remove('u-hidden');
                    $('#js-admin-category-delete-questions-text').textContent = result.questionCount === 1
                        ? 'Die zugehörige Frage und ihr Feedback ebenfalls löschen.'
                        : `Alle ${result.questionCount} zugehörigen Fragen und deren Feedback ebenfalls löschen.`;
                }
                dialogStatus.textContent = result.error;
                dialogStatus.dataset.status = 'error';
                return;
            }
            closeDialog(modal);
            selectedQuestionId = '';
            fillCategory();
            try {
                await loadData();
            } catch (error) {
                setStatus('Kategorie gelöscht, aber Ansicht konnte nicht aktualisiert werden: ' + error.message, 'error');
                return;
            }
            setStatus(
                withSeoDeploymentNotice(`Kategorie gelöscht. ${result.deletedQuestionCount || 0} zugehörige Fragen wurden entfernt.`),
                'success'
            );
        } catch (error) {
            dialogStatus.textContent = error.message || 'Kategorie konnte nicht gelöscht werden.';
            dialogStatus.dataset.status = 'error';
        } finally {
            confirmButton.disabled = false;
            confirmButton.textContent = originalButtonText;
        }
    });
}

init().catch(error => {
    console.error(error);
    setStatus(error.message || 'Admin-App konnte nicht gestartet werden.');
});

import { thumbnailUrl } from './thumbnail.js?v=dev';
import { createHeroPreview } from './hero-preview.js?v=dev';
import { CONFIG, HERO_AVATARS, loadHeroAvatars } from './config.js?v=dev';
import { initFooter } from './footer.js?v=dev';
import { UserService } from './user-service.js?v=dev';
import { applyAccountHeaderLogo } from './account-logo.js?v=dev';
import { revealStatus } from './status-navigation.js?v=dev';

const elements = {
    tabs: Array.from(document.querySelectorAll('.js-login-tab')),
    panels: Array.from(document.querySelectorAll('.js-login-panel')),
    loginForm: document.querySelector('#js-login-form'),
    loginIdentifier: document.querySelector('#js-login-identifier'),
    loginPassword: document.querySelector('#js-login-password'),
    devLogin: document.querySelector('#js-login-dev'),
    registerForm: document.querySelector('#js-register-form'),
    registerUsername: document.querySelector('#js-register-username'),
    registerEmail: document.querySelector('#js-register-email'),
    registerPassword: document.querySelector('#js-register-password'),
    registerPrivacy: document.querySelector('#js-register-privacy'),
    avatarGroups: Array.from(document.querySelectorAll('.js-login-avatar-group')),
    resetRequestForm: document.querySelector('#js-reset-request-form'),
    resetEmail: document.querySelector('#js-reset-email'),
    resetForm: document.querySelector('#js-reset-form'),
    resetToken: document.querySelector('#js-reset-token'),
    resetPassword: document.querySelector('#js-reset-password'),
    resend: document.querySelector('#js-login-resend'),
    resendEmail: document.querySelector('#js-resend-email'),
    status: document.querySelector('#js-login-status')
};

const userService = new UserService();
let activeView = 'login';
let previewGroup = null;
const heroPreview = createHeroPreview({ load: key => userService.heroPreview(key), onSelect: avatar => {
    if (!previewGroup) return;
    previewGroup.dataset.selectedAvatar = avatar.key;
    for (const card of previewGroup.querySelectorAll('[data-avatar-key]')) {
        const selected = card.dataset.avatarKey === avatar.key;card.setAttribute('aria-pressed', String(selected));

    }
} });

const showVerificationHelp = (email = '') => {
    elements.resend.classList.remove('u-hidden');
    elements.resend.open = true;
    elements.resendEmail.value = email.includes('@') ? email : '';
};

const setStatus = (message, type = 'info') => {
    if (!elements.status) return;
    elements.status.textContent = message || '';
    elements.status.dataset.status = message ? type : '';
    revealStatus(elements.status);
};

const showView = (view, options = {}) => {
    activeView = view;
    elements.resend.classList.add('u-hidden');
    elements.resend.open = false;
    elements.resendEmail.value = '';
    if (options.clearStatus) {
        setStatus('');
    }
    elements.panels.forEach(panel => {
        panel.classList.toggle('u-hidden', panel.dataset.loginPanel !== view);
    });
    elements.tabs.forEach(tab => {
        const isActive = tab.dataset.loginView === view;
        if (tab.classList.contains('tab')) {
            tab.classList.toggle('tab--active', isActive);
            tab.setAttribute('aria-pressed', String(isActive));
        }
    });
};

const selectedAvatar = target => elements.avatarGroups.find(group => (group.dataset.avatarTarget || 'register') === target)?.dataset.selectedAvatar || HERO_AVATARS[0]?.key || 'hero';

const renderAvatarChoices = () => {
    elements.avatarGroups.forEach(group => {
        const avatars=HERO_AVATARS.filter(avatar=>!avatar.unlockRule);
        if(!avatars.some(a=>a.key===group.dataset.selectedAvatar))group.dataset.selectedAvatar=avatars[0]?.key||'hero';
        group.innerHTML = '<p class="account-avatar-field__title">Wähle dein Heldenbild</p>';
        const grid=document.createElement('div');grid.className='profile-avatar__grid';grid.setAttribute('role','group');grid.setAttribute('aria-label','Helden auswählen');group.append(grid);
        for(const avatar of avatars){
            const card=document.createElement('button');card.type='button';card.className='profile-avatar__card';card.dataset.avatarKey=avatar.key;card.setAttribute('aria-pressed',String(avatar.key===group.dataset.selectedAvatar));card.setAttribute('aria-haspopup','dialog');
            const image=document.createElement('img');image.src=thumbnailUrl(avatar.url);image.alt='';image.loading='lazy';image.width=112;image.height=112;
            const name=document.createElement('strong');name.textContent=avatar.label;

            card.append(image,name);card.addEventListener('click',()=>{previewGroup=group;heroPreview.open(avatar);});grid.append(card);
        }
    });
};

const redirectAfterLogin = () => {
    window.location.href = 'index.html';
};

elements.tabs.forEach(tab => {
    tab.addEventListener('click', () => showView(tab.dataset.loginView, { clearStatus: true }));
});

elements.devLogin?.classList.toggle('u-hidden', !CONFIG.devMode);

elements.loginForm?.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('Login wird geprüft ...', 'info');
    try {
        await userService.login({
            identifier: elements.loginIdentifier?.value || '',
            password: elements.loginPassword?.value || ''
        });
        elements.loginForm.reset();
        setStatus('Login erfolgreich.', 'success');
        redirectAfterLogin();
    } catch (error) {
        if (activeView === 'login' && error.code === 'EMAIL_NOT_VERIFIED') {
            showVerificationHelp(elements.loginIdentifier.value);
        }
        setStatus(error.message || 'Login fehlgeschlagen. Bitte pruefe Username/E-Mail und Passwort.', 'error');
    }
});

elements.devLogin?.addEventListener('click', async () => {
    setStatus('Lokaler Testaccount wird geladen ...', 'info');
    try {
        await userService.devLogin();
        redirectAfterLogin();
    } catch (error) {
        setStatus(error.message || 'Dev-Login nicht verfügbar.', 'error');
    }
});

elements.registerForm?.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('Registrierung wird gespeichert ...', 'info');
    const email = elements.registerEmail?.value || '';
    try {
        await userService.register({
            username: elements.registerUsername?.value || '',
            email: elements.registerEmail?.value || '',
            password: elements.registerPassword?.value || '',
            avatarKey: selectedAvatar('register'),
            privacyAccepted: Boolean(elements.registerPrivacy?.checked)
        });
        elements.registerForm.reset();
        renderAvatarChoices();
        showView('verification');
        showVerificationHelp(email);
        setStatus('Registrierung erfolgreich. Bitte öffne deine Bestätigungsmail.', 'success');
    } catch (error) {
        setStatus(error.message || 'Registrierung fehlgeschlagen.', 'error');
    }
});

elements.resetRequestForm?.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('Reset-Link wird vorbereitet ...', 'info');
    try {
        const result = await userService.requestPasswordReset(elements.resetEmail?.value || '');
        elements.resetRequestForm.reset();
        setStatus(result.message || 'Falls die E-Mail bekannt ist, wurde ein Reset-Link verschickt.', 'success');
    } catch (error) {
        setStatus(error.message || 'Reset-Link konnte nicht verschickt werden.', 'error');
    }
});

elements.resetForm?.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('Passwort wird gespeichert ...', 'info');
    try {
        await userService.resetPassword({
            token: elements.resetToken?.value || '',
            password: elements.resetPassword?.value || ''
        });
        elements.resetForm.reset();
        setStatus('Passwort gespeichert.', 'success');
        redirectAfterLogin();
    } catch (error) {
        setStatus(error.message || 'Passwort konnte nicht gespeichert werden.', 'error');
    }
});

const handleTokens = async () => {
    const params = new URLSearchParams(window.location.search);
    const verifyToken = params.get('verifyToken');
    const resetToken = params.get('resetToken');
    if (verifyToken || resetToken) {
        params.delete('verifyToken'); params.delete('resetToken');
        window.history.replaceState({}, '', `${window.location.pathname}${params.toString() ? '?' + params : ''}${window.location.hash}`);
    }
    if (verifyToken) {
        setStatus('E-Mail wird bestätigt ...', 'info');
        try {
            await userService.verifyEmail(verifyToken);
            showView('login');
            setStatus('E-Mail bestätigt. Du kannst dich jetzt anmelden.', 'success');
            params.delete('verifyToken');
            window.history.replaceState({}, '', `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`);
            elements.loginIdentifier?.focus();
        } catch (error) {
            showView('verification');
            showVerificationHelp();
            setStatus(error.message || 'E-Mail konnte nicht bestätigt werden.', 'error');
        }
        return;
    }
    if (resetToken) {
        showView('reset');
        if (elements.resetToken) {
            elements.resetToken.value = resetToken;
        }
        setStatus('Bitte neues Passwort setzen.', 'info');
    }
};

const initialize = async () => {
    await loadHeroAvatars();
    renderAvatarChoices();
    showView(new URLSearchParams(window.location.search).get('view') === 'register' ? 'register' : 'login');
    handleTokens();
};

initFooter();
applyAccountHeaderLogo();
initialize();

document.querySelector('#js-resend-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.target.querySelector('button');
    button.disabled = true;
    setStatus('Bestätigungsmail wird angefordert …');
    try {
        const result = await userService.resendVerification(document.querySelector('#js-resend-email').value);
        event.target.reset();
        setStatus(result.message, 'success');
    } catch (error) { setStatus(error.message || 'Verbindungsfehler. Bitte erneut versuchen.', 'error'); }
    finally { button.disabled = false; }
});

document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    var commsId = params.get('id') || 'comms-hub';

    fetch('../data/contact-content.json')
        .then(function (response) {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(function (data) {
            var content = (data || []).find(function (entry) { return entry.id === commsId; });
            if (!content) {
                renderError('Communications profile not found.');
                return;
            }
            renderContact(content);
        })
        .catch(function (error) {
            console.error('[contact-renderer] Failed to load data:', error);
            renderError('Failed to load contact-content.json.');
        });

    function setText(id, value) {
        var element = document.getElementById(id);
        if (element && typeof value === 'string') {
            element.textContent = value;
        }
    }

    function setPlaceholder(id, value) {
        var element = document.getElementById(id);
        if (element && typeof value === 'string') {
            element.setAttribute('placeholder', value);
        }
    }

    function renderContact(content) {
        if (content.page_title) {
            document.title = content.page_title;
        }

        if (content.header) {
            setText('contact-header-title', content.header.title);
            setText('contact-header-sector', content.header.sector);
            setText('contact-header-status', content.header.status);
            setText('contact-header-date', content.header.date);
        }

        if (content.main) {
            setText('contact-main-title', content.main.title);
            setText('contact-main-subtitle', content.main.subtitle);
            setText('contact-main-signal', content.main.signal);
        }

        if (content.form) {
            setText('contact-form-module-label', content.form.module_label);
            setText('contact-form-title', content.form.title);
            setText('contact-form-name-label', content.form.name_label);
            setPlaceholder('name', content.form.name_placeholder);
            setText('contact-form-email-label', content.form.email_label);
            setPlaceholder('email', content.form.email_placeholder);
            setText('contact-form-subject-label', content.form.subject_label);
            setText('contact-form-message-label', content.form.message_label);
            setPlaceholder('message', content.form.message_placeholder);
            setText('contact-form-encryption', content.form.encryption);
            setText('contact-form-submit-label', content.form.submit_label);

            var select = document.getElementById('subject');
            if (select && Array.isArray(content.form.subject_options)) {
                select.innerHTML = '';
                content.form.subject_options.forEach(function (optionLabel) {
                    var option = document.createElement('option');
                    option.textContent = optionLabel;
                    select.appendChild(option);
                });
            }
        }

        if (content.dossier) {
            setText('contact-dossier-module-label', content.dossier.module_label);
            setText('contact-dossier-title', content.dossier.title);
            setText('contact-dossier-headline', content.dossier.headline);
            setText('contact-dossier-classification', content.dossier.classification);
            setText('contact-dossier-download-label', content.dossier.download_label);

            var resumeLink = document.getElementById('contact-dossier-download-link');
            if (resumeLink && content.dossier.download_href) {
                resumeLink.href = content.dossier.download_href;
            }
        }

        if (content.map) {
            setText('contact-map-module-label', content.map.module_label);
            setText('contact-map-target-label', content.map.target_label);
            setText('contact-map-target-value', content.map.target_value);
            setText('contact-map-coords', content.map.coords);
            setText('contact-map-zoom', content.map.zoom);
            setText('contact-map-mode', content.map.mode);
        }

        if (content.social) {
            setText('contact-social-title', content.social.title);
            if (Array.isArray(content.social.items)) {
                content.social.items.forEach(function (item, index) {
                    var idx = index + 1;
                    var nameEl = document.getElementById('contact-social-' + idx + '-name');
                    var linkEl = document.getElementById('contact-social-' + idx + '-link');
                    if (nameEl && item.name) nameEl.textContent = item.name;
                    if (linkEl && item.href) linkEl.href = item.href;
                });
            }
        }
    }

    function renderError(message) {
        var main = document.querySelector('main');
        if (!main) return;

        main.innerHTML =
            '<div class="flex items-center justify-center min-h-[60vh]">' +
                '<div class="text-center p-8 border border-accent-red bg-surface-light max-w-lg">' +
                    '<span class="material-symbols-outlined text-accent-red text-5xl mb-4 block">error</span>' +
                    '<h1 class="text-2xl font-bold text-white uppercase tracking-widest mb-3">COMM CHANNEL ERROR</h1>' +
                    '<p class="text-text-muted text-sm mb-6">' + message + '</p>' +
                    '<a href="../index.html" class="inline-flex items-center gap-2 text-primary hover:text-accent-cyan transition-colors text-sm font-mono uppercase tracking-widest">' +
                        '<span class="material-symbols-outlined text-sm">arrow_back</span>' +
                        '<span>Return to Dashboard</span>' +
                    '</a>' +
                '</div>' +
            '</div>';
    }
});

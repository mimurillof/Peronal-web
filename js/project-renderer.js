/**
 * Project Renderer Engine
 * ---------------------------------------------------------------------------
 * Reads the `?id=` URL parameter, fetches `projects.json`, locates the
 * matching project entry, and injects dynamic content into the template
 * placeholders defined in omni_dashboard.html.
 *
 * Dependencies: none (vanilla JS)
 * ---------------------------------------------------------------------------
 */
document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    var projectId = params.get('id') || 'omni-dashboard';

    fetch('../data/projects.json')
        .then(function (response) {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(function (data) {
            var project = (data || []).find(function (entry) { return entry.id === projectId; });
            if (!project) {
                renderError('Project entry "' + projectId + '" not found in projects.json (404).');
                return;
            }
            renderProject(project);
        })
        .catch(function (err) {
            console.error('[project-renderer] Failed to load projects:', err);
            renderError('Failed to load projects database. Check console for details.');
        });

    function renderProject(project) {
        if (project.page_title) {
            document.title = project.page_title;
        }

        // Back link
        var backLink = document.getElementById('project-back-link');
        if (backLink && project.back_link && project.back_link.href) {
            backLink.href = project.back_link.href;
        }
        var backLabel = document.getElementById('project-back-label');
        if (backLabel && project.back_link && project.back_link.label) {
            backLabel.textContent = project.back_link.label;
        }

        // Header
        var headerTitle = document.getElementById('project-title');
        if (headerTitle && project.header && project.header.title) {
            headerTitle.textContent = project.header.title;
        }

        var systemId = document.getElementById('project-system-id');
        if (systemId && project.header && project.header.system_id) {
            systemId.textContent = 'SYSTEM_ID: ' + project.header.system_id;
        }

        var classification = document.getElementById('project-classification');
        if (classification && project.header && project.header.classification) {
            classification.textContent = 'CLASSIFICATION: ' + project.header.classification;
        }

        var secureLevel = document.getElementById('project-secure-level');
        if (secureLevel && project.header && project.header.secure_level) {
            secureLevel.textContent = 'SECURE_LEVEL: ' + project.header.secure_level;
            if (project.header.secure_level_class) {
                secureLevel.className = project.header.secure_level_class;
            }
        }

        // Hero image
        var heroImage = document.getElementById('project-hero-image');
        if (heroImage && project.hero && project.hero.image_url) {
            heroImage.style.backgroundImage = 'url("' + project.hero.image_url + '")';
        }

        // Mission abstract
        var missionAbstract = document.getElementById('project-mission-abstract');
        if (missionAbstract) {
            missionAbstract.innerHTML = project.mission_abstract_html || '';
        }

        // Resource output
        if (project.resource_output) {
            setMetric('efficiency', project.resource_output.efficiency_gain);
            setMetric('latency', project.resource_output.latency);
            setMetric('satisfaction', project.resource_output.user_satisfaction);
        }

        // Tech specs
        var techBadge = document.getElementById('project-tech-badge');
        if (techBadge && project.tech_specs && project.tech_specs.badge) {
            techBadge.textContent = project.tech_specs.badge;
        }

        var techGrid = document.getElementById('project-tech-specs');
        if (techGrid && project.tech_specs && Array.isArray(project.tech_specs.items)) {
            techGrid.innerHTML = '';
            project.tech_specs.items.forEach(function (item) {
                techGrid.appendChild(buildTechItem(item));
            });
        }

        // Performance analytics
        var barsContainer = document.getElementById('project-performance-bars');
        var labelsContainer = document.getElementById('project-performance-labels');

        if (barsContainer && labelsContainer && project.performance_analytics && Array.isArray(project.performance_analytics.bars)) {
            barsContainer.innerHTML = '';
            labelsContainer.innerHTML = '';

            project.performance_analytics.bars.forEach(function (bar) {
                barsContainer.appendChild(buildPerformanceBar(bar));
                labelsContainer.appendChild(buildPerformanceLabel(bar));
            });
        }
    }

    function setMetric(prefix, metric) {
        if (!metric) return;

        var valueEl = document.getElementById('project-metric-' + prefix + '-value');
        if (valueEl && metric.value) {
            valueEl.textContent = metric.value;
        }

        var labelEl = document.getElementById('project-metric-' + prefix + '-label');
        if (labelEl && metric.label) {
            labelEl.textContent = metric.label;
        }

        var barEl = document.getElementById('project-metric-' + prefix + '-bar');
        if (barEl && typeof metric.bar_percent === 'number') {
            barEl.style.width = metric.bar_percent + '%';
        }
    }

    function buildTechItem(item) {
        var wrapper = document.createElement('div');
        wrapper.className = 'group flex flex-col items-center gap-3 p-4 bg-void border border-primary/20 hover:border-primary transition-colors cursor-crosshair cut-corner';

        wrapper.innerHTML =
            '<div class="text-primary group-hover:text-white transition-colors">' +
                '<span class="material-symbols-outlined text-4xl">' + (item.icon || 'code') + '</span>' +
            '</div>' +
            '<div class="text-center">' +
                '<h3 class="text-white text-xs font-bold uppercase tracking-wide">' + (item.title || '') + '</h3>' +
                '<span class="text-[10px] text-primary">' + (item.subtitle || '') + '</span>' +
            '</div>';

        return wrapper;
    }

    function buildPerformanceBar(bar) {
        var type = bar.bar_type === 'alert' ? 'alert' : 'primary';
        var bgClass = type === 'alert' ? 'bg-alert/20 hover:bg-alert/40' : 'bg-primary/20 hover:bg-primary/40';
        var borderClass = type === 'alert' ? 'border-alert' : 'border-primary';
        var textClass = type === 'alert' ? 'text-alert' : 'text-primary';

        var div = document.createElement('div');
        div.className = 'flex-1 ' + bgClass + ' border-t ' + borderClass + ' transition-all relative group';
        div.style.height = (typeof bar.value === 'number' ? bar.value : 0) + '%';

        var span = document.createElement('span');
        span.className = 'absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] ' + textClass + ' opacity-0 group-hover:opacity-100';
        span.textContent = bar.hover_text || '';

        div.appendChild(span);
        return div;
    }

    function buildPerformanceLabel(bar) {
        var span = document.createElement('span');
        if (bar.bar_type === 'alert') {
            span.className = 'text-alert';
        }
        span.textContent = bar.label || '';
        return span;
    }

    function renderError(message) {
        var main = document.querySelector('main');
        if (!main) return;

        main.innerHTML =
            '<div class="flex items-center justify-center min-h-[60vh]">' +
                '<div class="text-center p-10 border border-alert bg-panel max-w-lg">' +
                    '<span class="material-symbols-outlined text-alert text-5xl mb-4 block">error</span>' +
                    '<h1 class="text-2xl font-bold text-text-bright uppercase tracking-widest mb-3">PROJECT NOT FOUND</h1>' +
                    '<p class="text-text-dim text-sm mb-6">' + message + '</p>' +
                    '<a href="system_exploration.html" class="inline-flex items-center gap-2 text-primary hover:text-accent-cyan transition-colors text-sm font-mono uppercase tracking-widest">' +
                        '<span class="material-symbols-outlined text-sm">arrow_back</span>' +
                        '<span>Return to Projects</span>' +
                    '</a>' +
                '</div>' +
            '</div>';
    }
});

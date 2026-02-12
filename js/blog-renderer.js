/**
 * Blog Renderer Engine
 * ---------------------------------------------------------------------------
 * Reads the `?id=` URL parameter, fetches `content.json`, locates the
 * matching blog entry, and injects all dynamic content into the template
 * placeholders defined in visor_blog.html.
 *
 * Dependencies: none (vanilla JS, ES6+)
 * ---------------------------------------------------------------------------
 */
document.addEventListener('DOMContentLoaded', function () {

    // -----------------------------------------------------------------------
    // 1. Parse URL parameter
    // -----------------------------------------------------------------------
    const params  = new URLSearchParams(window.location.search);
    const blogId  = params.get('id');

    if (!blogId) {
        renderError('No log ID specified. Append ?id=<blog-id> to the URL.');
        return;
    }

    // -----------------------------------------------------------------------
    // 2. Fetch content database
    // -----------------------------------------------------------------------
    fetch('../data/content.json')
        .then(function (response) {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(function (data) {
            const blog = data.find(function (entry) { return entry.id === blogId; });

            if (!blog) {
                renderError('Log entry "' + blogId + '" not found in database (404).');
                return;
            }

            renderBlog(blog);
        })
        .catch(function (err) {
            console.error('[blog-renderer] Failed to load content:', err);
            renderError('Failed to load content database. Check console for details.');
        });

    // -----------------------------------------------------------------------
    // 3. Render functions
    // -----------------------------------------------------------------------

    /**
     * Main render pipeline. Receives a single blog object from content.json.
     */
    function renderBlog(blog) {

        // -- Page title
        document.title = blog.page_title || 'Log Report';

        // -- Back link
        var backLink = document.getElementById('blog-back-link');
        if (backLink && blog.back_link) {
            backLink.href      = blog.back_link.href;
            backLink.querySelector('span:last-child').textContent = blog.back_link.label;
        }

        // -- Hero image
        var heroImage = document.getElementById('blog-hero-image');
        if (heroImage && blog.hero) {
            heroImage.style.backgroundImage = "url('" + blog.hero.image_url + "')";
        }

        var heroLabel = document.getElementById('blog-hero-label');
        if (heroLabel && blog.hero) {
            heroLabel.textContent = blog.hero.img_label;
        }

        // -- Header metadata
        var statusBadge = document.getElementById('blog-status-badge');
        if (statusBadge && blog.header) {
            statusBadge.textContent = blog.header.status_badge;
        }

        var logId = document.getElementById('blog-log-id');
        if (logId && blog.header) {
            logId.textContent = 'LOG_ID: ' + blog.header.log_id;
        }

        var title = document.getElementById('blog-title');
        if (title && blog.header) {
            title.textContent = blog.header.title;
        }

        var subtitle = document.getElementById('blog-subtitle');
        if (subtitle && blog.header) {
            subtitle.textContent = blog.header.subtitle;
        }

        // -- Abstract
        var abstract = document.getElementById('blog-abstract');
        if (abstract) {
            abstract.textContent = blog.abstract;
        }

        // -- Body sections (dynamic generation)
        var bodyContainer = document.getElementById('blog-body');
        if (bodyContainer && blog.body_sections) {
            bodyContainer.innerHTML = '';
            blog.body_sections.forEach(function (section) {
                bodyContainer.appendChild(buildSection(section));
            });
        }

        // -- Related Archives sidebar
        var archivesContainer = document.getElementById('blog-archives');
        if (archivesContainer && blog.related_archives) {
            archivesContainer.innerHTML = '';
            blog.related_archives.forEach(function (archive) {
                archivesContainer.appendChild(buildArchiveCard(archive));
            });
        }

        // -- Sidebar button
        var sidebarBtn = document.getElementById('blog-sidebar-btn');
        if (sidebarBtn && blog.sidebar_button) {
            var icon = sidebarBtn.querySelector('.material-symbols-outlined');
            if (icon) icon.textContent = blog.sidebar_button.icon;
            // Set button text (after the icon)
            var textNodes = sidebarBtn.childNodes;
            for (var i = 0; i < textNodes.length; i++) {
                if (textNodes[i].nodeType === 3 && textNodes[i].textContent.trim()) {
                    textNodes[i].textContent = ' ' + blog.sidebar_button.label;
                    break;
                }
            }
        }

        // -- Related Research cards
        var researchContainer = document.getElementById('blog-research');
        if (researchContainer && blog.related_research) {
            researchContainer.innerHTML = '';
            blog.related_research.forEach(function (item) {
                researchContainer.appendChild(buildResearchCard(item));
            });
        }
    }

    // -----------------------------------------------------------------------
    // 4. DOM Builder helpers
    // -----------------------------------------------------------------------

    /**
     * Builds one body section with heading, paragraphs, bullet list, and
     * optional progress bar.
     */
    function buildSection(section) {
        var fragment = document.createDocumentFragment();

        // Heading
        if (section.heading) {
            var h3 = document.createElement('h3');
            h3.className = 'text-white text-xl font-bold uppercase tracking-wide border-b border-[#2d3432] pb-2 mb-4 font-display';
            h3.textContent = section.heading;
            fragment.appendChild(h3);
        }

        // Paragraphs
        if (section.paragraphs) {
            section.paragraphs.forEach(function (text, idx) {
                var p = document.createElement('p');
                p.className = (idx < section.paragraphs.length - 1)
                    ? 'mb-4 leading-relaxed'
                    : 'mb-6 leading-relaxed';
                p.textContent = text;
                fragment.appendChild(p);
            });
        }

        // Bullet list
        if (section.bullet_list && section.bullet_list.length) {
            var ul = document.createElement('ul');
            ul.className = 'space-y-3 mb-8 pl-1';

            section.bullet_list.forEach(function (item) {
                var li = document.createElement('li');
                li.className = 'flex items-start gap-3';

                var hexSpan = document.createElement('span');
                hexSpan.className = 'text-primary text-lg leading-none mt-0.5';
                hexSpan.innerHTML = '&#x2B22;'; // hex unicode

                var contentSpan = document.createElement('span');
                var strong = document.createElement('strong');
                strong.className = 'text-white';
                strong.textContent = item.strong + ' ';
                contentSpan.appendChild(strong);
                contentSpan.appendChild(document.createTextNode(item.text));

                li.appendChild(hexSpan);
                li.appendChild(contentSpan);
                ul.appendChild(li);
            });

            fragment.appendChild(ul);
        }

        // Progress bar
        if (section.progress_bar) {
            var pb = section.progress_bar;
            var wrapper = document.createElement('div');
            wrapper.className = 'bg-surface-dark border border-[#2d3432] p-5 mb-8 flex gap-5 items-center';

            wrapper.innerHTML =
                '<div class="bg-surface-darker border border-primary p-3">' +
                    '<span class="material-symbols-outlined text-accent-cyan text-3xl">' + pb.icon + '</span>' +
                '</div>' +
                '<div class="flex-1">' +
                    '<div class="flex justify-between text-xs uppercase font-bold text-gray-400 mb-2">' +
                        '<span>' + pb.label + '</span>' +
                        '<span class="text-accent-cyan">' + pb.status + '</span>' +
                    '</div>' +
                    '<div class="w-full bg-surface-darker h-2 rounded-full overflow-hidden mb-1">' +
                        '<div class="bg-gradient-to-r from-primary to-accent-cyan h-full" style="width:' + pb.percentage + '%"></div>' +
                    '</div>' +
                    '<div class="text-[10px] text-text-muted text-right">Target: ' + pb.target + '</div>' +
                '</div>';

            fragment.appendChild(wrapper);
        }

        return fragment;
    }

    /**
     * Builds one Related Archives sidebar card.
     */
    function buildArchiveCard(archive) {
        var a = document.createElement('a');
        a.className = 'group block bg-primary-dark border border-[#2d3432] hover:border-accent-cyan transition-all duration-300 p-3 relative overflow-hidden shadow-lg';
        a.href = archive.href || '#';

        a.innerHTML =
            '<div class="absolute right-0 top-0 p-2 opacity-10 group-hover:opacity-25 transition-opacity">' +
                '<span class="material-symbols-outlined text-5xl">' + archive.icon + '</span>' +
            '</div>' +
            '<h4 class="text-white font-bold text-sm group-hover:text-accent-cyan transition-colors z-10 relative">' + archive.title + '</h4>' +
            '<p class="text-text-muted text-xs mt-1 mb-3 z-10 relative">' + archive.description + '</p>' +
            '<div class="flex items-center gap-1 text-[10px] text-primary font-mono uppercase tracking-wider z-10 relative">' +
                '<span class="material-symbols-outlined text-[12px]">visibility</span>' +
                '<span>Read Log</span>' +
            '</div>';

        return a;
    }

    /**
     * Builds one Related Research card (bottom grid).
     */
    function buildResearchCard(item) {
        var wrapper = document.createElement('a');
        wrapper.href = item.href || '#';
        wrapper.className = 'stellaris-card group cursor-pointer flex flex-col h-full overflow-hidden';

        wrapper.innerHTML =
            '<div class="h-32 w-full overflow-hidden relative border-b border-primary/50">' +
                '<img alt="' + (item.image_alt || '') + '" ' +
                    'class="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" ' +
                    'src="' + item.image_url + '"/>' +
                '<div class="absolute inset-0 bg-gradient-to-t from-primary-bg-card to-transparent opacity-60"></div>' +
                '<div class="absolute top-2 right-2">' +
                    '<span class="material-symbols-outlined text-accent-cyan text-sm">' + item.badge_icon + '</span>' +
                '</div>' +
            '</div>' +
            '<div class="p-4 flex flex-col flex-1">' +
                '<h4 class="text-white font-bold text-base uppercase tracking-wider mb-2 group-hover:text-accent-cyan transition-colors">' + item.title + '</h4>' +
                '<p class="text-text-muted text-xs leading-relaxed mb-4 flex-1">' + item.description + '</p>' +
                '<div class="flex items-center justify-between mt-auto">' +
                    '<span class="text-[10px] font-mono text-primary uppercase">' + item.tier + '</span>' +
                    '<div class="flex items-center gap-1 text-[10px] text-accent-cyan font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">' +
                        '<span>View File</span>' +
                        '<span class="material-symbols-outlined text-xs">arrow_forward</span>' +
                    '</div>' +
                '</div>' +
            '</div>';

        return wrapper;
    }

    // -----------------------------------------------------------------------
    // 5. Error handler
    // -----------------------------------------------------------------------
    function renderError(message) {
        var main = document.querySelector('main');
        if (main) {
            main.innerHTML =
                '<div class="flex items-center justify-center h-full">' +
                    '<div class="text-center p-10 border border-accent-red bg-surface-dark max-w-lg">' +
                        '<span class="material-symbols-outlined text-accent-red text-5xl mb-4 block">error</span>' +
                        '<h1 class="text-2xl font-bold text-white uppercase tracking-widest mb-3">LOG NOT FOUND</h1>' +
                        '<p class="text-text-muted text-sm mb-6">' + message + '</p>' +
                        '<a href="../index.html" class="inline-flex items-center gap-2 text-primary hover:text-accent-cyan transition-colors text-sm font-mono uppercase tracking-widest">' +
                            '<span class="material-symbols-outlined text-sm">arrow_back</span>' +
                            '<span>Return to Dashboard</span>' +
                        '</a>' +
                    '</div>' +
                '</div>';
        }
    }

});

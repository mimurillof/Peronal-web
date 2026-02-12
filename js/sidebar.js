/**
 * OUTLINER Sidebar Controller
 * Handles toggle (collapse/expand) of the right sidebar panel.
 * Activated by the menu button in the header.
 */
document.addEventListener('DOMContentLoaded', function() {
    const menuBtn = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('outliner-sidebar');

    if (!menuBtn || !sidebar) return;

    // Apply transition classes for smooth animation
    sidebar.style.transition = 'width 0.3s ease, opacity 0.2s ease, padding 0.3s ease';
    sidebar.style.overflow = 'hidden';

    let isCollapsed = false;

    menuBtn.addEventListener('click', function() {
        isCollapsed = !isCollapsed;

        if (isCollapsed) {
            // Collapse: store original width, then shrink
            sidebar.dataset.originalWidth = sidebar.style.width || '';
            sidebar.style.width = '0px';
            sidebar.style.minWidth = '0px';
            sidebar.style.opacity = '0';
            sidebar.style.borderLeftWidth = '0px';
            sidebar.style.padding = '0';
            // Update icon
            menuBtn.querySelector('.material-symbols-outlined').textContent = 'menu_open';
        } else {
            // Expand: restore original width
            sidebar.style.width = '';
            sidebar.style.minWidth = '';
            sidebar.style.opacity = '1';
            sidebar.style.borderLeftWidth = '';
            sidebar.style.padding = '';
            // Update icon
            menuBtn.querySelector('.material-symbols-outlined').textContent = 'menu';
        }
    });

    // --- Collapsible Sections within the sidebar ---
    const sectionHeaders = sidebar.querySelectorAll('[data-section-toggle]');
    sectionHeaders.forEach(function(header) {
        header.addEventListener('click', function() {
            const content = header.nextElementSibling;
            const icon = header.querySelector('.material-symbols-outlined');
            if (!content) return;

            if (content.style.display === 'none') {
                content.style.display = '';
                if (icon) icon.textContent = 'expand_less';
            } else {
                content.style.display = 'none';
                if (icon) icon.textContent = 'expand_more';
            }
        });
    });
});

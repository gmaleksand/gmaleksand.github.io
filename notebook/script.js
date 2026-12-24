const vaultFolder = 'vault/';
let fileMap = []; // Will hold list of files with paths
let flatFileMap = []; // Will hold flattened list for quick lookups
let currentFile = null; // Path of the open note

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await loadManifest();
    setupEventListeners();
    
    // Handle initial load
    handleRouting();
});

// 1. Load file list
async function loadManifest() {
    try {
        const response = await fetch('manifest.json');
        fileMap = await response.json();
        // Create flattened version for quick lookups
        flatFileMap = flattenFileMap(fileMap);
        renderSidebar(fileMap);
    } catch (e) {
        console.error("Could not load manifest.json. Make sure you generated it.", e);
        document.getElementById('markdown-output').innerHTML = "<p>Error loading vault manifest.</p>";
    }
}

// 2. Flatten file map for quick lookups
function flattenFileMap(fileMap, prefix = '') {
    let flatList = [];
    
    for (const item of fileMap) {
        if (typeof item === 'string') {
            // It's a file
            const fullPath = prefix ? `${prefix}/${item}` : item;
            flatList.push(fullPath);
        } else if (typeof item === 'object') {
            // It's a directory object
            const dirName = Object.keys(item)[0];
            const contents = item[dirName];
            const newPrefix = prefix ? `${prefix}/${dirName}` : dirName;
            flatList = flatList.concat(flattenFileMap(contents, newPrefix));
        }
    }
    
    return flatList;
}

// 3. Render Sidebar with directory structure
function renderSidebar(files, container = null, level = 0, currentPath = '') {
    const list = container || document.getElementById('file-list');
    
    if (!container) {
        list.innerHTML = '';
    }
    
    // Sort files naturally so 10 comes after 7
    const sortedFiles = [...files].sort((a, b) => {
        const nameA = typeof a === 'string' ? a : Object.keys(a)[0];
        const nameB = typeof b === 'string' ? b : Object.keys(b)[0];
        return nameA.localeCompare(nameB, undefined, { numeric: true, sensitivity: 'base' });
    });

    sortedFiles.forEach(item => {
        if (typeof item === 'string') {
            // It's a file
            const li = document.createElement('li');
            li.className = `file-item level-${level}`;
            
            const a = document.createElement('a');
            // Remove extension for display
            const displayName = item.replace('.md', '');
            // Use full path for the link
            const fullPath = currentPath ? `${currentPath}/${item}` : item;
            const linkName = fullPath.replace('.md', '');
            
            a.textContent = displayName;
            a.href = `#${linkName}`;
            a.setAttribute('data-filepath', fullPath);
            
            li.appendChild(a);
            list.appendChild(li);
        } else if (typeof item === 'object') {
            // It's a directory
            const dirName = Object.keys(item)[0];
            const contents = item[dirName];
            
            // Create directory container
            const details = document.createElement('details');
            const summary = document.createElement('summary');
            summary.textContent = dirName;
            summary.className = `folder-summary level-${level}`;
            
            const dirList = document.createElement('ul');
            dirList.className = 'directory-list';
            
            details.appendChild(summary);
            details.appendChild(dirList);
            list.appendChild(details);
            
            // Recursively render contents with updated path
            const newPath = currentPath ? `${currentPath}/${dirName}` : dirName;
            renderSidebar(contents, dirList, level + 1, newPath);
        }
    });
}

// 4. Routing (Hash based)
window.addEventListener('hashchange', handleRouting);

async function handleRouting() {
    let noteName = decodeURIComponent(window.location.hash.substring(1));
    
    // Default to a file named 'Home' or the first file if empty
    if (!noteName) {
        const homeFile = findFileByName('Home');
        if (homeFile) {
            noteName = homeFile.replace('.md', '');
        } else if (flatFileMap.length > 0) {
            noteName = flatFileMap[0].replace('.md', '');
        }
    }

    if (noteName) loadNote(noteName);
}

// 5. Find file by name (supports both flat and nested lookups)
function findFileByName(noteName) {
    const fileName = noteName.endsWith('.md') ? noteName : `${noteName}.md`;
    
    // First try exact match
    let filePath = flatFileMap.find(file => file === fileName);
    if (filePath) return filePath;
    
    // Try without extension match (with full path)
    filePath = flatFileMap.find(file => file.replace('.md', '') === noteName);
    if (filePath) return filePath;
    
    // Try basename match (for backward compatibility)
    filePath = flatFileMap.find(file => {
        const basename = file.split('/').pop().replace('.md', '');
        return basename === noteName;
    });
    
    return filePath;
}

// 6. Load and Parse Note
async function loadNote(noteName) {
    const filePath = findFileByName(noteName);
    
    if (!filePath) {
        document.getElementById('markdown-output').innerHTML = `<h1>404</h1><p>Бележката "${noteName}" не е намерена.</p>`;
        return;
    }
    
    const fullPath = `${vaultFolder}${filePath}`;
    
    const title = document.getElementById('current-note-title');
    title.textContent = noteTitle(filePath);
    
    // Update Download Button
    const dlBtn = document.getElementById('download-btn');
    dlBtn.setAttribute('href', fullPath);
    
    try {
        const res = await fetch(fullPath);
        if (!res.ok) throw new Error('Note not found');
        const text = await res.text();
        // Strip a leading YAML frontmatter block (--- ... ---) so it is not
        // rendered as body text; notes without one are unaffected.
        const content = unfoldLooseSolutions(text.replace(/^---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*\r?\n/, ''));

        const mathTokenizer = {
          name: 'math',
          level: 'inline',
          start(src) { return src.indexOf('$'); },
          tokenizer(src) {
            const rule = /^(?:\$\$[^$]+\$\$|\$[^$]+\$)/; // $$formula$$ or $formula$
            const match = rule.exec(src);
            if (match) {
              return {
                type: 'text', // Treat it as plain text so it won't be parsed for italics
                raw: match[0],
                text: match[0]
              };
            }
          }
        };

        marked.use({ extensions: [mathTokenizer] });


        let html = marked.parse(content);
        
        // Process images before sanitization
        html = processImages(html, fullPath);
        
        // Sanitize
        html = DOMPurify.sanitize(html, {
            ADD_TAGS: ['img', 'details', 'summary'],
            ADD_ATTR: ['src', 'alt', 'title', 'width', 'height', 'loading']
        });
        
        // Render Custom WikiLinks [[Link]]
        html = processWikiLinks(html);
        
        const output = document.getElementById('markdown-output');
        output.innerHTML = html;
        renderCallouts(output);
        renderCaptions(output);
        // Notes that start with their own heading do not need a second title
        title.hidden = !!output.querySelector(':scope > h1:first-child');
        
        // Render Math (KaTeX)
        renderMathInElement(output, {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false}
            ]
        });

        markCurrent(filePath);
        window.scrollTo(0, 0);
        toggleSidebar(false);

    } catch (err) {
        document.getElementById('markdown-output').innerHTML = `<h1>404</h1><p>Бележката "${noteName}" не е намерена.</p>`;
    }
}

// 7. Process Images in Markdown
function processImages(html, currentFilePath) {
    // Process standard Markdown images: ![alt](src "title")
    html = html.replace(/!\[(.*?)\]\((.*?)(?:\s+"(.*?)")?\)/g, (match, alt, src, title) => {
        // Handle relative paths
        let imageSrc = src;
        
        // If it's a relative path (not starting with http://, https://, /, or data:)
        if (!src.match(/^(https?:\/\/|\/|data:)/)) {
            // Get directory of current file
            const currentDir = currentFilePath.substring(0, currentFilePath.lastIndexOf('/') + 1);
            // Construct absolute path relative to vault folder
            imageSrc = `${currentDir}${src}`;
        }
        
        const titleAttr = title ? ` title="${title}"` : '';
        return `<img src="${imageSrc}" alt="${alt || ''}"${titleAttr} loading="lazy">`;
    });
    
    // Process HTML img tags if they exist in markdown
    html = html.replace(/<img\s+([^>]*?)src="([^"]*?)"([^>]*?)>/gi, (match, before, src, after) => {
        // Handle relative paths for HTML img tags too
        let imageSrc = src;
        
        if (!src.match(/^(https?:\/\/|\/|data:)/)) {
            const currentDir = currentFilePath.substring(0, currentFilePath.lastIndexOf('/') + 1);
            imageSrc = `${currentDir}${src}`;
        }
        
        return `<img ${before}src="${imageSrc}"${after}>`;
    });
    
    return html;
}

// 8. Process Obsidian WikiLinks [[Note Name]]
function processWikiLinks(html) {
    // Regex to match [[Link]] or [[Link|Alias]]
    return html.replace(/\[\[(.*?)(?:\|(.*?))?\]\]/g, (match, link, alias) => {
        // Marked escapes characters like ' in link text (&#39;), so decode
        // HTML entities before looking the target up by file name.
        const decodedLink = link.replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (c) => (
            { '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>', '&amp;': '&' }[c]
        ));
        const filePath = findFileByName(decodedLink);
        const displayName = filePath ? filePath.replace('.md', '') : link;
        const href = filePath ? `#${displayName}` : '#';
        const text = alias || link;
        const cssClass = filePath ? 'internal-link' : 'broken-link';
        return `<a href="${href}" class="${cssClass}" data-link="${displayName}">${text}</a>`;
    });
}

// 9. Event Listeners
function setupEventListeners() {
    // Search
    const searchBox = document.getElementById('search-box');
    searchBox.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        if (term === '') {
            renderSidebar(fileMap);
            markCurrent(currentFile);
            return;
        }
        
        // Filter both files and directories
        const filtered = filterFileMap(fileMap, term);
        renderSidebar(filtered);
        // Show the matches instead of closed folders
        document.querySelectorAll('#file-list details').forEach((d) => { d.open = true; });
        markCurrent();
    });

    // Mobile Menu
    document.getElementById('menu-btn').addEventListener('click', () => toggleSidebar());
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') toggleSidebar(false);
    });

    // Light / dark theme (same localStorage key as the rest of the site)
    document.getElementById('theme').addEventListener('click', () => {
        const root = document.documentElement;
        root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    });
}

function toggleSidebar(open) {
    const isOpen = document.body.classList.toggle('menu', open);
    document.getElementById('menu-btn').setAttribute('aria-expanded', isOpen);
}

// Title above a note: the file name, or the folder name for index files
function noteTitle(filePath) {
    const parts = filePath.replace('.md', '').split('/');
    const name = parts.pop();
    return name === 'index' ? (parts.pop() || 'Записки') : name;
}

// Highlight the open note in the sidebar and unfold the folders above it
function markCurrent(filePath) {
    currentFile = filePath || currentFile;
    document.querySelectorAll('#file-list a').forEach((a) => {
        const isCurrent = a.dataset.filepath === currentFile;
        a.classList.toggle('cur', isCurrent);
        if (!isCurrent || !filePath) return;
        for (let d = a.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
        const sidebar = document.getElementById('sidebar');
        const offset = a.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
        if (offset < 0 || offset > sidebar.clientHeight - 30) sidebar.scrollTop += offset - sidebar.clientHeight / 2;
    });
}

// Textbook figures: the caption and the number follow the image as two code
// blocks (the first may be empty). Join them into one caption.
function renderCaptions(root) {
    root.querySelectorAll('pre').forEach((pre) => {
        const number = pre.textContent.trim().match(/^`(Фиг\.[^`]*)`$/);
        if (!number) return;
        const before = pre.previousElementSibling;
        const isText = before && before.nodeName === 'PRE';
        const text = isText ? before.textContent.trim() : '';
        const caption = document.createElement('p');
        caption.className = 'caption';
        caption.textContent = number[1] + (text ? '. ' + text : '');
        if (isText) before.remove();
        pre.replaceWith(caption);
    });
}

// Many textbook solutions quote only their title line and nothing marks where
// they end. Folding would hide just the first paragraph, so show a plain label.
function unfoldLooseSolutions(md) {
    return md.replace(/^> ?\[!\w+\][-+][ \t]*(.*)\r?\n(?!>)/gm, '\n**$1**\n\n');
}

// Obsidian callouts:  > [!note]- Title   ("-" folded, "+" foldable and open)
function renderCallouts(root) {
    // innermost first, so nested callouts are ready before their parent moves them
    [...root.querySelectorAll('blockquote')].reverse().forEach((quote) => {
        const first = quote.firstElementChild;
        const start = first && first.firstChild;
        const match = start && start.nodeType === 3 && start.data.match(/^\s*\[!([\w-]+)\]([-+]?)[ \t]*/);
        if (!match) return;
        start.data = start.data.slice(match[0].length);

        // The title is the rest of the first line; what follows stays in the body
        const box = document.createElement(match[2] ? 'details' : 'section');
        const title = document.createElement(match[2] ? 'summary' : 'div');
        box.className = 'callout ' + match[1].toLowerCase();
        box.open = match[2] === '+';
        title.className = 'title';
        while (first.firstChild) {
            const node = first.firstChild;
            const lineEnd = node.nodeType === 3 ? node.data.indexOf('\n') : -1;
            if (lineEnd >= 0) {
                title.append(node.data.slice(0, lineEnd));
                node.data = node.data.slice(lineEnd + 1);
                break;
            }
            if (node.nodeName === 'BR') { node.remove(); break; }
            title.append(node);
        }
        if (!title.textContent.trim()) title.textContent = match[1];
        if (!first.textContent.trim() && !first.children.length) first.remove();
        box.append(title, ...quote.childNodes);
        quote.replaceWith(box);
    });
}

// 10. Filter file map for search
function filterFileMap(files, term, currentPath = '') {
    return files.filter(item => {
        if (typeof item === 'string') {
            // It's a file - check if it matches
            const fullPath = currentPath ? `${currentPath}/${item}` : item;
            return fullPath.toLowerCase().includes(term);
        } else if (typeof item === 'object') {
            // It's a directory - check if directory name matches or any contents match
            const dirName = Object.keys(item)[0];
            const contents = item[dirName];
            const newPath = currentPath ? `${currentPath}/${dirName}` : dirName;
            const filteredContents = filterFileMap(contents, term, newPath);
            
            // Keep directory if name matches or if it has matching contents
            return dirName.toLowerCase().includes(term) || filteredContents.length > 0;
        }
        return false;
    });
}

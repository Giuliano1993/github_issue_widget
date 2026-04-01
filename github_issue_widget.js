export default class GithubIssueWidget extends HTMLElement {
    constructor(){
        super();

        this._selected = new Set();
        this._msOpen = false;
        this._closeDropdown = null;

        const shadowRoot = this.attachShadow({ mode: 'open' });

        shadowRoot.innerHTML = `<style>
            * {
                box-sizing: border-box;
            }

            /* ── Widget / card styles ── */
            textarea{
                resize: vertical;
            }
            #openGitIssueButton {
                background-color: #1a1a1a;
                color: white;
                padding: 10px 20px;
                border: 1px solid #c8f060;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                font-weight: bold;
                position: fixed;
                bottom: 20px;
                right: 20px;
                font-family: 'DM Mono', monospace, sans-serif;
                padding: 10px;
            }
            #githubIssueCard {
                display: none;
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 320px;
                background-color: #1a1a1a;
                border-radius: 5px;
                padding: 20px;
                box-shadow: 0 4px 8px rgba(0, 0, 0, 0.4);
                font-family: 'DM Mono', monospace, sans-serif;
                color: #e8e8e8;
                font-size: 13px;
            }
            #githubIssueCard.active {
                display: block;
            }
            #githubIssueCard .card-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 15px;
            }
            #githubIssueCard .card-title {
                font-weight: bold;
                font-size: 14px;
            }
            #githubIssueCard .card-header button {
                background: none;
                border: none;
                font-size: 16px;
                cursor: pointer;
                color: #e8e8e8;
                line-height: 1;
            }
            #githubIssueCard .card-body {
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            #githubIssueCard .card-body input,
            #githubIssueCard .card-body textarea {
                width: 100%;
                padding: 8px;
                border: 1px solid #2e2e2e;
                border-radius: 4px;
                background: #242424;
                color: #e8e8e8;
                font-family: inherit;
                font-size: 13px;
            }
            #githubIssueCard .card-body input::placeholder,
            #githubIssueCard .card-body textarea::placeholder {
                color: #444;
            }
            #submitGithubIssue {
                background-color: #28a745;
                color: white;
                padding: 10px;
                width: 100%;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 14px;
                font-family: inherit;
            }

            /* ── Multi-select styles ── */
            .ms-wrap {
                position: relative;
                width: 100%;
            }
            .ms-trigger {
                width: 100%;
                background: #242424;
                border: 1px solid #2e2e2e;
                border-radius: 8px;
                padding: 0.5rem 0.65rem;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 0.4rem;
                flex-wrap: wrap;
                min-height: 40px;
                transition: border-color 0.15s, box-shadow 0.15s;
                user-select: none;
            }
            .ms-trigger:hover { border-color: #5a5a5a; }
            .ms-trigger.open {
                border-color: #c8f060;
                box-shadow: 0 0 0 3px rgba(200, 240, 96, 0.12);
                border-radius: 8px 8px 0 0;
            }
            .ms-placeholder {
                font-size: 0.75rem;
                color: #444;
                pointer-events: none;
            }
            .ms-tag {
                display: inline-flex;
                align-items: center;
                gap: 0.3rem;
                background: #1e2a0a;
                border: 1px solid #3a5010;
                color: #c8f060;
                font-size: 0.68rem;
                padding: 0.15rem 0.4rem 0.15rem 0.5rem;
                border-radius: 4px;
                white-space: nowrap;
                animation: tagIn 0.15s ease;
            }
            @keyframes tagIn {
                from { transform: scale(0.85); opacity: 0; }
                to   { transform: scale(1);    opacity: 1; }
            }
            .ms-tag-remove {
                background: none;
                border: none;
                color: #7a7a7a;
                cursor: pointer;
                padding: 0;
                line-height: 1;
                font-size: 0.85rem;
                transition: color 0.1s;
                display: flex;
                align-items: center;
                font-family: inherit;
            }
            .ms-tag-remove:hover { color: #c8f060; }
            .ms-arrow {
                margin-left: auto;
                flex-shrink: 0;
                color: #7a7a7a;
                transition: transform 0.2s, color 0.2s;
            }
            .ms-trigger.open .ms-arrow { transform: rotate(180deg); color: #c8f060; }
            .ms-dropdown {
                background: #1a1a1a;
                border: 1px solid #c8f060;
                border-top: none;
                border-radius: 0 0 8px 8px;
                overflow: hidden;
                display: none;
                box-shadow: 0 8px 24px rgba(0,0,0,0.5);
            }
            .ms-dropdown.open { display: block; animation: dropIn 0.15s ease; }
            @keyframes dropIn {
                from { opacity: 0; transform: translateY(-4px); }
                to   { opacity: 1; transform: translateY(0); }
            }
            .ms-search-wrap {
                padding: 0.45rem 0.65rem;
                border-bottom: 1px solid #2e2e2e;
                display: flex;
                align-items: center;
                gap: 0.4rem;
                background: #242424;
            }
            .ms-search {
                background: none;
                border: none;
                outline: none;
                color: #e8e8e8;
                font-family: inherit;
                font-size: 0.75rem;
                width: 100%;
            }
            .ms-search::placeholder { color: #444; }
            .ms-actions {
                display: flex;
                border-bottom: 1px solid #2e2e2e;
            }
            .ms-action-btn {
                flex: 1;
                background: none;
                border: none;
                border-right: 1px solid #2e2e2e;
                color: #7a7a7a;
                font-family: inherit;
                font-size: 0.65rem;
                padding: 0.3rem;
                cursor: pointer;
                text-transform: uppercase;
                transition: background 0.1s, color 0.1s;
                letter-spacing: 0.04em;
            }
            .ms-action-btn:last-child { border-right: none; }
            .ms-action-btn:hover { background: #242424; color: #c8f060; }
            .ms-list {
                max-height: 180px;
                overflow-y: auto;
                scrollbar-width: thin;
                scrollbar-color: #2e2e2e transparent;
            }
            .ms-list::-webkit-scrollbar { width: 4px; }
            .ms-list::-webkit-scrollbar-thumb { background: #2e2e2e; border-radius: 4px; }
            .ms-option {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.42rem 0.65rem;
                cursor: pointer;
                font-size: 0.75rem;
                transition: background 0.08s;
            }
            .ms-option:hover { background: #242424; }
            .ms-option.selected { background: rgba(200, 240, 96, 0.12); }
            .ms-option.selected:hover { background: rgba(200, 240, 96, 0.2); }
            .ms-option.hidden { display: none; }
            .ms-checkbox {
                width: 14px;
                height: 14px;
                border: 1.5px solid #5a5a5a;
                border-radius: 3px;
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.1s, border-color 0.1s;
                color: transparent;
                font-size: 0.5rem;
            }
            .ms-option.selected .ms-checkbox {
                background: #c8f060;
                border-color: #c8f060;
                color: #0f0f0f;
            }
            .ms-option-text { flex: 1; color: #e8e8e8; }
            .ms-option.selected .ms-option-text { color: #c8f060; }
            .ms-empty {
                padding: 0.75rem;
                font-size: 0.72rem;
                color: #444;
                text-align: center;
                display: none;
            }
            .ms-empty.visible { display: block; }
            .ms-footer {
                border-top: 1px solid #2e2e2e;
                padding: 0.35rem 0.65rem;
                display: flex;
                align-items: center;
            }
            .ms-count-info {
                font-size: 0.64rem;
                color: #7a7a7a;
            }
            .ms-count-info span { color: #c8f060; }
        </style>

        <button id="openGitIssueButton">New Issue</button>
        <div id="githubIssueCard">
            <div class="card-header">
                <div class="card-title">Create GitHub Issue</div>
                <div class="card-close">
                    <button id="closeGitIssueButton">✕</button>
                </div>
            </div>
            <div class="card-body">
                <div>
                    <input type="text" id="githubIssueTitle" placeholder="Issue Title">
                </div>
                <div class="ms-wrap">
                    <div class="ms-trigger" id="ms-trigger" tabindex="0" role="combobox" aria-haspopup="listbox" aria-expanded="false">
                        <span class="ms-placeholder" id="ms-placeholder">Select labels…</span>
                        <svg class="ms-arrow" viewBox="0 0 10 6" width="10" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M1 1l4 4 4-4"/>
                        </svg>
                    </div>
                    <div class="ms-dropdown" id="ms-dropdown">
                        <div class="ms-search-wrap">
                            <input class="ms-search" id="ms-search" type="text" placeholder="Search labels…" autocomplete="off" spellcheck="false">
                        </div>
                        <div class="ms-actions">
                            <button class="ms-action-btn" id="ms-btn-all">Select all</button>
                            <button class="ms-action-btn" id="ms-btn-none">Deselect all</button>
                        </div>
                        <div class="ms-list" id="ms-list" role="listbox" aria-multiselectable="true"></div>
                        <div class="ms-empty" id="ms-empty">No labels found</div>
                        <div class="ms-footer">
                            <span class="ms-count-info"><span id="ms-sel-count">0</span> selected</span>
                        </div>
                    </div>
                </div>
                <div>
                    <textarea id="githubIssueDescription" placeholder="Issue Description"></textarea>
                </div>
                <div>
                    <button id="submitGithubIssue">Submit Issue</button>
                </div>
            </div>
        </div>
        `;
    }

    connectedCallback() {
        this.updateContent();
        this._initMultiSelect();
        this._fetchLabels();

        const submitButton = this.shadowRoot.getElementById('submitGithubIssue');
        submitButton.addEventListener('click', this.submitIssue.bind(this));

        const openButton = this.shadowRoot.getElementById('openGitIssueButton');
        const issueCard = this.shadowRoot.getElementById('githubIssueCard');
        openButton.addEventListener('click', () => issueCard.classList.add('active'));

        const closeButton = this.shadowRoot.getElementById('closeGitIssueButton');
        closeButton.addEventListener('click', () => {
            issueCard.classList.remove('active');
            if (this._closeDropdown) this._closeDropdown();
        });
    }

    _fetchLabels() {
        const endpoint = this.getAttribute('endpoint-label');
        if (!endpoint) return;

        fetch(endpoint, { method: 'POST' })
            .then(response => response.json())
            .then(labels => {
                const list = this.shadowRoot.getElementById('ms-list');
                labels.data.forEach(label => {
                    const opt = document.createElement('div');
                    opt.className = 'ms-option';
                    opt.dataset.value = label.text;
                    opt.setAttribute('role', 'option');
                    opt.setAttribute('tabindex', '-1');

                    const checkbox = document.createElement('div');
                    checkbox.className = 'ms-checkbox';
                    checkbox.textContent = '✓';

                    const text = document.createElement('span');
                    text.className = 'ms-option-text';
                    text.textContent = label.text;

                    opt.appendChild(checkbox);
                    opt.appendChild(text);
                    list.appendChild(opt);
                });
            });
    }

    _initMultiSelect() {
        const sr = this.shadowRoot;
        const trigger   = sr.getElementById('ms-trigger');
        const dropdown  = sr.getElementById('ms-dropdown');
        const searchEl  = sr.getElementById('ms-search');
        const list      = sr.getElementById('ms-list');
        const empty     = sr.getElementById('ms-empty');
        const placeholder = sr.getElementById('ms-placeholder');
        const selCount  = sr.getElementById('ms-sel-count');

        const options        = () => [...list.querySelectorAll('.ms-option')];
        const visibleOptions = () => options().filter(o => !o.classList.contains('hidden'));

        const open = () => {
            this._msOpen = true;
            trigger.classList.add('open');
            dropdown.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
            searchEl.value = '';
            filterOptions('');
            searchEl.focus();
        };

        const close = () => {
            this._msOpen = false;
            trigger.classList.remove('open');
            dropdown.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
        };

        this._closeDropdown = close;

        const toggle = () => this._msOpen ? close() : open();

        const select = (val) => {
            this._selected.add(val);
            options().find(o => o.dataset.value === val)?.classList.add('selected');
            renderTags();
            updateCount();
        };

        const deselect = (val) => {
            this._selected.delete(val);
            options().find(o => o.dataset.value === val)?.classList.remove('selected');
            renderTags();
            updateCount();
        };

        const toggleOption = (opt) => {
            const val = opt.dataset.value;
            this._selected.has(val) ? deselect(val) : select(val);
        };

        const renderTags = () => {
            trigger.querySelectorAll('.ms-tag').forEach(t => t.remove());
            const arrow = trigger.querySelector('.ms-arrow');

            if (this._selected.size === 0) {
                placeholder.style.display = '';
                return;
            }
            placeholder.style.display = 'none';

            this._selected.forEach(val => {
                const tag = document.createElement('div');
                tag.className = 'ms-tag';

                const label = document.createTextNode(val);
                const removeBtn = document.createElement('button');
                removeBtn.className = 'ms-tag-remove';
                removeBtn.setAttribute('aria-label', `Remove ${val}`);
                removeBtn.textContent = '✕';
                removeBtn.addEventListener('click', e => {
                    e.stopPropagation();
                    deselect(val);
                });

                tag.appendChild(label);
                tag.appendChild(removeBtn);
                trigger.insertBefore(tag, arrow);
            });
        };

        const updateCount = () => { selCount.textContent = this._selected.size; };

        const filterOptions = (q) => {
            const low = q.toLowerCase().trim();
            let visible = 0;
            options().forEach(opt => {
                const text = opt.querySelector('.ms-option-text').textContent.toLowerCase();
                const show = !low || text.includes(low);
                opt.classList.toggle('hidden', !show);
                if (show) visible++;
            });
            empty.classList.toggle('visible', visible === 0 && options().length > 0);
        };

        trigger.addEventListener('click', toggle);
        trigger.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
            if (e.key === 'Escape') close();
        });

        searchEl.addEventListener('input', () => filterOptions(searchEl.value));
        searchEl.addEventListener('keydown', e => {
            if (e.key === 'Escape') { close(); trigger.focus(); }
            if (e.key === 'ArrowDown') { e.preventDefault(); visibleOptions()[0]?.focus(); }
        });

        list.addEventListener('click', e => {
            const opt = e.target.closest('.ms-option');
            if (opt) toggleOption(opt);
        });
        list.addEventListener('keydown', e => {
            const opts = visibleOptions();
            const idx  = opts.indexOf(sr.activeElement);
            if (e.key === 'ArrowDown') { e.preventDefault(); opts[idx + 1]?.focus(); }
            if (e.key === 'ArrowUp')   { e.preventDefault(); idx > 0 ? opts[idx - 1]?.focus() : searchEl.focus(); }
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (idx >= 0) toggleOption(opts[idx]); }
            if (e.key === 'Escape') { close(); trigger.focus(); }
        });

        sr.getElementById('ms-btn-all').addEventListener('click', () => {
            visibleOptions().forEach(o => select(o.dataset.value));
        });
        sr.getElementById('ms-btn-none').addEventListener('click', () => {
            visibleOptions().forEach(o => deselect(o.dataset.value));
        });

        // Close when clicking outside the multi-select within the shadow root
        sr.addEventListener('click', e => {
            const path = e.composedPath();
            if (!path.includes(trigger) && !path.includes(dropdown)) close();
        });
    }

    submitIssue() {
        const title = this.shadowRoot.getElementById('githubIssueTitle').value;
        const description = this.shadowRoot.getElementById('githubIssueDescription').value;
        const selectedLabels = [...this._selected];

        fetch(this.getAttribute('endpoint-issue'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, description, labels: selectedLabels })
        }).then(response => response.json())
        .then(result => {
            if (result.success) {
                alert('Issue created successfully!');
                this.shadowRoot.getElementById('githubIssueTitle').value = '';
                this.shadowRoot.getElementById('githubIssueDescription').value = '';
                this._selected.clear();
                this.shadowRoot.querySelectorAll('.ms-option.selected').forEach(o => o.classList.remove('selected'));
                this.shadowRoot.querySelectorAll('.ms-tag').forEach(t => t.remove());
                this.shadowRoot.getElementById('ms-placeholder').style.display = '';
                this.shadowRoot.getElementById('ms-sel-count').textContent = '0';
                this.shadowRoot.getElementById('githubIssueCard').classList.remove('active');
                if (this._closeDropdown) this._closeDropdown();
            } else {
                alert('Failed to create issue.');
            }
        });
    }

    static get observedAttributes() {
        return ['endpoint-label', 'endpoint-issue'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        this.updateContent();
    }

    updateContent() {
        const endpointLabel = this.getAttribute('endpoint-label') || '';
        const endpointIssue = this.getAttribute('endpoint-issue') || '';
    }
}

customElements.define('github-issue-widget', GithubIssueWidget);
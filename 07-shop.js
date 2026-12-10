// Ruang Mabar module: 07-shop.js
// Keep this file loaded in the order declared in index.html.
        const SHOP_NEW_ITEM_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;
        const SHOP_SEEN_PREFIX = 'prmShopSeen:';
        function isRecentlyAddedShopItem(item) {
            const createdAt = Number(item?.createdAt || 0);
            return createdAt > 0 && Date.now() - createdAt >= 0 && Date.now() - createdAt < SHOP_NEW_ITEM_WINDOW_MS;
        }
        function getShopSeenStorageKey(scope) {
            return SHOP_SEEN_PREFIX + (activeLoggedInMemberKey || 'guest') + ':' + scope;
        }
        function getShopScopeSeenAt(scope) {
            try { return Number(localStorage.getItem(getShopSeenStorageKey(scope)) || 0); }
            catch (_) { return 0; }
        }
        function markShopScopeSeen(scope, items) {
            const latest = Object.values(items || {}).reduce((max, item) => Math.max(max, Number(item?.createdAt || 0)), 0);
            try { localStorage.setItem(getShopSeenStorageKey(scope), String(Math.max(latest, Date.now()))); }
            catch (_) {}
            updateShopNewItemIndicators();
        }
        function hasUnseenShopItems(items, scope) {
            const seenAt = getShopScopeSeenAt(scope);
            return Object.values(items || {}).some(item => isRecentlyAddedShopItem(item) && Number(item?.createdAt || 0) > seenAt);
        }
        function updateShopNewItemIndicators() {
            const officialData = globalShopData || {};
            const marketData = globalMarketplaceData || {};
            const buildingData = globalBuildingShopData || {};
            const officialButton = document.getElementById('shop-category-official');
            const discountButton = document.getElementById('shop-official-discount');
            const marketButton = document.getElementById('shop-category-marketplace');
            const buildingButton = document.getElementById('shop-category-building');
            const shopNav = document.getElementById('nav-shop');
            const toggleDot = (element, visible) => {
                if (!element) return;
                let dot = element.querySelector(':scope > .prm-notification-dot');
                if (!dot) { dot = document.createElement('span'); dot.className = 'prm-notification-dot'; dot.setAttribute('aria-hidden', 'true'); element.appendChild(dot); }
                dot.hidden = !visible;
            };
            const allItems = [...Object.values(officialData), ...Object.values(marketData), ...Object.values(buildingData)];
            toggleDot(shopNav, hasUnseenShopItems(allItems, 'overview'));
            toggleDot(officialButton, hasUnseenShopItems(officialData, 'official'));
            const discountItems = Object.fromEntries(Object.entries(officialData).filter(([, item]) => getShopDiscountPercent(item) > 0));
            toggleDot(discountButton, hasUnseenShopItems(discountItems, 'official-discount'));
            toggleDot(marketButton, hasUnseenShopItems(marketData, 'marketplace'));
            toggleDot(buildingButton, hasUnseenShopItems(buildingData, 'building'));
            const officialCategories = {
                'hiasan-nama':['Hiasan Nama'], 'kotak-nama':['Kotak Nama'], 'hiasan-profil':['Hiasan Profil'],
                'hiasan-detail':['Hiasan Detail Profil'], 'gamepass':['VIP','VIP Plus','Admin Ruang Mabar'], 'item':['Tiket','Gelar','Lencana']
            };
            Object.entries(officialCategories).forEach(([category, types]) => {
                const items = Object.fromEntries(Object.entries(officialData).filter(([, item]) => types.includes(item?.tipe || '')));
                toggleDot(document.getElementById('shop-official-' + category), hasUnseenShopItems(items, 'official-category:' + category));
            });
            const buildingCategories = { tanah:['tanah','tanah-lantai'], lantai:['lantai'], furniture:['furniture'] };
            Object.entries(buildingCategories).forEach(([category, types]) => {
                const items = Object.fromEntries(Object.entries(buildingData).filter(([, item]) => types.includes(item?.kategori || 'tanah-lantai')));
                toggleDot(document.getElementById('shop-building-' + category), hasUnseenShopItems(items, 'building-category:' + category));
            });
        }
        function getShopDiscountPercent(item) {
            const value = Math.floor(Number(item?.diskonPersen || 0));
            return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
        }
        function getShopFinalPrice(item) {
            const price = Math.max(0, Number(item?.harga || 0));
            const discount = getShopDiscountPercent(item);
            return Math.round(price * (100 - discount) / 100);
        }
        function getShopPreviewDecorationClass(id) {
            const classes = {
                vip_plus_gold:'decor-vip-plus-gold', kuning_border_ijo:'decor-yellow', biru_bercahaya:'decor-biru-bercahaya',
                hitam_ornamen:'decor-hitam-ornamen', hijau_ornamen:'decor-hijau-ornamen', crystal_ungu:'decor-crystal-ungu',
                aurora_cerah:'decor-aurora-cerah', sakura_bersemi:'decor-sakura-bersemi', api_naga:'decor-api-naga',
                petir_neon:'decor-petir-neon', emerald_venom:'decor-emerald-venom', debu_kosmik:'decor-debu-kosmik',
                phoenix_ember:'decor-phoenix-ember', neon_matrix:'decor-neon-matrix', frost_relic:'decor-frost-relic',
                desert_mirage:'decor-desert-mirage', deep_space:'decor-deep-space', halloween_haunted_profile:'decor-halloween-haunted',
                admin_ruang_mabar_profile:'decor-admin-ruang-mabar', christmas_village_frame:'decor-christmas-village'
            };
            return classes[String(id || '')] || '';
        }

        function getShopPreviewNameClass(id) {
            const legacy = { vip_plus_gold:'name-vip-plus-gold', vip_gold:'name-gold-shiny', limited_shiny:'name-green-shiny',
                spesial_ungu:'name-purple-shiny', keberuntungan:'name-red-shiny', terpilih:'name-diamond-shiny', admin_ruang_mabar_name:'name-vip-plus-gold' };
            const className = hiasanNamaClassMap[String(id || '')] || legacy[String(id || '')] || '';
            return 'member-name' + (className ? ' ' + className : '');
        }

        function getShopPreviewTitleHTML(title) {
            const value = String(title || 'Gelar');
            const lower = value.toLowerCase();
            const cls = lower === 'tukang gacha' || lower === 'admin ruang mabar' || lower.includes('vip plus')
                ? 'member-gelar vip-plus' : (lower === 'best friend' ? 'member-gelar best-friend' : (lower.includes('vip') ? 'member-gelar vip' : 'member-gelar'));
            return `<span class="${cls}">${escapeHTML(value === 'Admin Ruang Mabar' ? 'Admin' : value)}</span>`;
        }

        function getShopPreviewSourceCard() {
            return document.querySelector('#member-list .member-card') || document.querySelector('#member-personal-profile-card .member-card');
        }

        function getShopPreviewNameHTML(preset, boxPreset = '') {
            const sourceName = getShopPreviewSourceCard()?.querySelector('.member-header-row .member-name');
            const nameNode = sourceName ? sourceName.cloneNode(true) : document.createElement('span');
            nameNode.className = getShopPreviewNameClass(preset);
            nameNode.textContent = 'Nama';
            nameNode.removeAttribute('style');
            if (!boxPreset) return nameNode.outerHTML;
            const sourceFrame = sourceName?.closest('.member-name-box-frame');
            const frame = sourceFrame ? sourceFrame.cloneNode(false) : document.createElement('span');
            frame.className = 'member-name-box-frame name-box-' + boxPreset;
            frame.replaceChildren(nameNode);
            return frame.outerHTML;
        }

        function disableShopPreviewControls(root) {
            if (!root) return;
            root.querySelectorAll('button').forEach(button => {
                button.removeAttribute('onclick');
                button.disabled = true;
                button.setAttribute('aria-disabled', 'true');
                button.tabIndex = -1;
            });
            root.querySelectorAll('a').forEach(link => {
                link.removeAttribute('href');
                link.removeAttribute('onclick');
                link.setAttribute('aria-disabled', 'true');
                link.tabIndex = -1;
            });
            root.querySelectorAll('[data-member-key]').forEach(node => node.removeAttribute('data-member-key'));
        }

        function clearShopPreviewStatValues(root) {
            root?.querySelectorAll('.stats-grid .stat-item').forEach(cell => {
                const originalText = String(cell.textContent || '').trim();
                const separator = originalText.indexOf(':');
                cell.textContent = separator >= 0 ? originalText.slice(0, separator + 1) : '';
            });
        }

        function cloneShopPreviewProfileCard(profilePreset = '', namePreset = '', boxPreset = '', titleText = '') {
            const source = getShopPreviewSourceCard();
            if (!source) return null;
            const card = source.cloneNode(true);
            card.className = 'member-card shop-preview-profile ' + getShopPreviewDecorationClass(profilePreset);
            card.removeAttribute('data-member-key');
            card.querySelectorAll('.rm-decoration-shine,.rm-profile-cracks').forEach(node => node.remove());
            const header = card.querySelector('.member-header-row');
            if (header) header.innerHTML = getShopPreviewNameHTML(namePreset, boxPreset) + (titleText ? getShopPreviewTitleHTML(titleText) : '');
            const bio = card.querySelector('.member-bio');
            if (bio) bio.textContent = 'Bio...';
            clearShopPreviewStatValues(card);
            // Durasi/status milik player asli tidak ikut ditampilkan di preview.
            const durationInfo = card.querySelector('[style*="margin-top: 8px"]');
            if (durationInfo) durationInfo.remove();
            disableShopPreviewControls(card);
            if (profilePreset && typeof applyNewProfileDecorationEffects === 'function') applyNewProfileDecorationEffects(card, profilePreset);
            return card;
        }

        function cloneShopPreviewDetailCard(detailPreset = '', namePreset = '', title = '', badgePreset = '') {
            let source = document.querySelector('#profileDetailContent .profile-detail-friend-shell') || document.querySelector('.profile-detail-friend-shell');
            if (!source && typeof renderProfileDetailModalContent === 'function') {
                const firstMemberKey = Object.keys(globalMembersData || {})[0];
                if (firstMemberKey) renderProfileDetailModalContent(firstMemberKey);
                source = document.querySelector('#profileDetailContent .profile-detail-friend-shell') || document.querySelector('.profile-detail-friend-shell');
            }
            if (!source) return null;

            // Salin seluruh struktur detail profil asli agar ornamen, kartu, dan susunan informasinya identik.
            const card = source.cloneNode(true);
            card.className = 'profile-detail-friend-shell shop-preview-detail ' + (hiasanDetailClassMap[detailPreset] || '');
            card.removeAttribute('data-member-key');

            const avatar = card.querySelector('[role="img"]');
            if (avatar && typeof renderFotoProfilIcon === 'function') {
                const wrapper = document.createElement('div');
                wrapper.innerHTML = renderFotoProfilIcon('default');
                avatar.replaceWith(wrapper.firstElementChild);
            }

            const heading = card.querySelector('h3');
            if (heading) heading.innerHTML = getShopPreviewNameHTML(namePreset);

            const centeredHeader = card.querySelector('h3')?.parentElement;
            const rows = centeredHeader ? Array.from(centeredHeader.children) : [];
            const titleRow = rows.find(node => /^Gelar\s*:/i.test(String(node.textContent || '').trim()));
            if (titleRow) titleRow.textContent = 'Gelar:';
            const statusRow = rows.find(node => /Online|Offline|Aktif|Tidak aktif/i.test(String(node.textContent || '')) && node !== titleRow);
            if (statusRow) {
                statusRow.textContent = '● Online';
                statusRow.style.color = '#16a34a';
            }

            clearShopPreviewStatValues(card);

            // Pertahankan kotak informasi asli beserta judulnya, tetapi kosongkan isi milik player.
            const infoBoxes = Array.from(card.querySelectorAll('div[style*="background: #f8fafc"]'));
            infoBoxes.forEach(box => {
                const headingNode = box.firstElementChild;
                const bodyNode = box.children[1];
                const headingText = String(headingNode?.textContent || '').trim().toLowerCase();
                if (!bodyNode) return;
                if (headingText.includes('bio')) {
                    bodyNode.textContent = 'Bio...';
                } else if (headingText.includes('hiasan digunakan')) {
                    bodyNode.querySelectorAll('strong').forEach(value => value.textContent = '');
                } else if (headingText.includes('berdurasi')) {
                    bodyNode.replaceChildren();
                }
            });

            disableShopPreviewControls(card);
            if (detailPreset && typeof applyNewProfileDecorationEffects === 'function') applyNewProfileDecorationEffects(card, detailPreset);
            return card;
        }

        function buildShopItemPreviewHTML(item) {
            const type = String(item?.tipe || '');
            const preset = String(item?.preset || '');
            const nameOnly = getShopPreviewNameHTML(preset);
            if (type === 'Hiasan Nama') return `<div class="shop-preview-name-only">${nameOnly}</div>`;
            if (type === 'Kotak Nama') {
                const box = ['royal','neon','frost','nature','cosmic','halloween_candy_box','admin_ruang_mabar_box','christmas_snow_box'].includes(preset) ? preset : '';
                return `<div class="shop-preview-name-only">${getShopPreviewNameHTML('', box)}</div>`;
            }
            if (type === 'Hiasan Profil') {
                const card = cloneShopPreviewProfileCard(preset);
                return card ? card.outerHTML : `<div class="shop-preview-name-only">${nameOnly}</div>`;
            }
            if (type === 'Hiasan Detail Profil') {
                const card = cloneShopPreviewDetailCard(preset);
                return card ? card.outerHTML : `<div class="shop-preview-name-only">${nameOnly}</div>`;
            }
            if (type === 'Gelar' || type === 'Lencana') {
                const card = cloneShopPreviewProfileCard();
                const header = card?.querySelector('.member-header-row');
                if (header) {
                    const titleHTML = type === 'Gelar'
                        ? getShopPreviewTitleHTML(item.gelarValue || item.nama || 'Gelar')
                        : (getProfileBadgesHTML({ lencanaDitampilkan:preset, unlockedBadges:[preset] }) || `<span class="profile-badge">${escapeHTML(item.nama || 'Lencana')}</span>`);
                    header.innerHTML = `${getShopPreviewNameHTML('')} ${titleHTML}`;
                }
                return card ? card.outerHTML : `<div class="shop-preview-name-only">${nameOnly}<div>${escapeHTML(item.nama || type)}</div></div>`;
            }
            if (type === 'VIP' || type === 'VIP Plus' || type === 'Admin Ruang Mabar') {
                const isAdmin = type === 'Admin Ruang Mabar';
                const nameId = isAdmin ? 'admin_ruang_mabar_name' : (type === 'VIP Plus' ? 'vip_plus_gold' : 'vip_gold');
                const profileId = isAdmin ? 'admin_ruang_mabar_profile' : (type === 'VIP Plus' ? 'vip_plus_gold' : '');
                const detailId = isAdmin ? 'admin_ruang_mabar_detail' : (type === 'VIP Plus' ? 'vip_plus_gold' : '');
                const boxId = isAdmin ? 'admin_ruang_mabar_box' : '';
                const packageName = isAdmin ? 'Admin Ruang Mabar' : (type === 'VIP Plus' ? 'VIP Plus Member' : 'VIP Member');
                const profileCard = cloneShopPreviewProfileCard(profileId, nameId, boxId, packageName);
                const detailCard = detailId ? cloneShopPreviewDetailCard(detailId, nameId, packageName) : null;
                return `<div class="shop-preview-package">${profileCard ? profileCard.outerHTML : ''}${detailCard ? detailCard.outerHTML : ''}</div>`;
            }
            return `<div class="shop-preview-name-only">${nameOnly}<small>${escapeHTML(item?.nama || type || 'Item')}</small></div>`;
        }
        function openShopItemPreview(shopKeyOrItem) {
            const item = typeof shopKeyOrItem === 'string' ? globalShopData?.[shopKeyOrItem] : shopKeyOrItem;
            if (!item || item.tipe === 'Tiket') return;
            let dialog = document.getElementById('shop-item-preview-dialog');
            if (!dialog) {
                dialog = document.createElement('dialog');
                dialog.id = 'shop-item-preview-dialog';
                dialog.className = 'shop-item-preview-dialog';
                dialog.setAttribute('aria-labelledby', 'shop-item-preview-title');
                dialog.setAttribute('closedby', 'any');
                dialog.innerHTML = `<div class="shop-item-preview-header"><div><span class="shop-preview-eyebrow">PRATINJAU ITEM</span><h3 id="shop-item-preview-title"></h3></div><button type="button" class="shop-preview-close" aria-label="Tutup preview" autofocus>×</button></div><div class="shop-item-preview-content"></div>`;
                dialog.querySelector('.shop-preview-close').addEventListener('click', () => dialog.close());
                document.body.appendChild(dialog);
            }
            dialog.querySelector('#shop-item-preview-title').textContent = item.nama || 'Preview Item';
            dialog.querySelector('.shop-item-preview-content').innerHTML = buildShopItemPreviewHTML(item);
            if (!dialog.open) dialog.showModal();
        }

        function isPersonalizationIndexItemOwned(shopKey, item, member) {
            if (!member || !item) return false;
            const preset = String(item.preset || '');
            const owns = (field, id = preset) => !!id && getItemArray(member[field]).includes(id) && isItemAvailable(member, id);
            switch (String(item.tipe || '')) {
                case 'Hiasan Nama': return owns('unlockedHiasan');
                case 'Hiasan Profil': return owns('unlockedHiasanProfil');
                case 'Hiasan Detail Profil': return owns('unlockedHiasanDetailProfil');
                case 'Kotak Nama': return owns('unlockedKotakNama');
                case 'Gelar': {
                    const title = String(item.gelarValue || item.nama || '');
                    return owns('unlockedTitles', title);
                }
                case 'Lencana': return owns('unlockedBadges');
                case 'VIP': return (!!member.isVip && isItemAvailable(member, 'vip_gold')) || hasActiveVipPlus(member) || owns('unlockedHiasan', 'vip_gold');
                case 'VIP Plus': return hasActiveVipPlus(member);
                case 'Admin Ruang Mabar': return !!member.adminRuangMabar || owns('unlockedHiasan', 'admin_ruang_mabar_name');
                default: return !!(member.shopPurchases && member.shopPurchases[shopKey]);
            }
        }

        function createPersonalizationIndexItemCard(shopKey, item, member) {
            const card = document.createElement('article');
            card.className = 'shop-item-card personalization-index-item-card';
            const owned = isPersonalizationIndexItemOwned(shopKey, item, member);
            const type = String(item.tipe || 'Item');
            const duration = item.masaBerlakuTipe === 'custom'
                ? `⏳ ${Math.max(0, Number(item.masaBerlakuHari || 0))} Hari`
                : '♾️ Permanen';
            const title = String(item.nama || 'Item PRM');
            card.innerHTML = `
                <div class="shop-card-main"><div class="shop-card-copy">
                    <div class="shop-title-row personalization-index-title-row">
                        <span class="shop-title-text shop-title personalization-index-item-title">${escapeHTML(title)}</span>
                        ${owned ? '<span class="personalization-index-owned-check" role="img" aria-label="Sudah dimiliki" title="Sudah dimiliki">✓</span>' : ''}
                    </div>
                    <div class="shop-type-tag">${escapeHTML(type)}</div>
                    <div class="shop-expiry">Masa berlaku <strong>${escapeHTML(duration)}</strong></div>
                </div></div>`;
            if (type !== 'Tiket') {
                const preview = document.createElement('button');
                preview.type = 'button';
                preview.className = 'personalization-index-preview-button';
                preview.setAttribute('aria-label', `Preview ${title}`);
                preview.title = 'Lihat preview item';
                preview.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.2 12s3.5-6.2 9.8-6.2 9.8 6.2 9.8 6.2-3.5 6.2-9.8 6.2S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
                preview.addEventListener('click', () => openShopItemPreview(shopKey));
                card.appendChild(preview);
            }
            return card;
        }

        function getPersonalizationIndexCatalog() {
            const categories = [
                { label: 'Hiasan Nama', type: 'Hiasan Nama', field: 'unlockedHiasan', map: hiasanNamaMap },
                { label: 'Kotak Nama', type: 'Kotak Nama', field: 'unlockedKotakNama', map: { royal: 'Kotak Nama Royal', neon: 'Kotak Nama Neon', frost: 'Kotak Nama Frost', nature: 'Kotak Nama Nature', cosmic: 'Kotak Nama Cosmic', halloween_candy_box: 'Candy Basket', admin_ruang_mabar_box: 'Kotak Nama Admin Ruang Mabar', christmas_snow_box: 'Kotak Nama Frost Noel' } },
                { label: 'Hiasan Profil', type: 'Hiasan Profil', field: 'unlockedHiasanProfil', map: hiasanProfilMap },
                { label: 'Hiasan Detail Profil', type: 'Hiasan Detail Profil', field: 'unlockedHiasanDetailProfil', map: hiasanDetailProfilMap }
            ];
            const catalog = new Map();
            const add = (category, preset, name, sourceItem = null, sourceKey = '') => {
                const id = String(preset || '').trim();
                if (!id) return;
                const key = category.type + ':' + id;
                const existing = catalog.get(key);
                const item = { tipo: category.type, tipe: category.type, preset: id, nama: String(name || category.map[id] || id), indexField: category.field, ...(sourceItem || {}) };
                if (!existing || sourceKey === 'official') catalog.set(key, { item, sourceKey });
            };
            // Katalog dasar berisi seluruh preset kosmetik yang didukung kode PRM.
            categories.forEach(category => Object.entries(category.map || {}).forEach(([id, name]) => add(category, id, name)));
            // Tambahkan item kosmetik dari Marketplace, termasuk yang tidak dijual di Shop Resmi.
            Object.entries(globalMarketplaceData || {}).forEach(([marketKey, marketItem]) => {
                const id = String(marketItem?.itemId || '').trim();
                if (!id) return;
                const category = categories.find(entry => Object.prototype.hasOwnProperty.call(entry.map || {}, id));
                if (!category) return;
                add(category, id, marketItem.nama || category.map[id] || id, { marketplaceKey: marketKey }, 'marketplace');
            });
            // Shop Resmi melengkapi nama dan konfigurasi preview tanpa menggandakan preset.
            Object.entries(globalShopData || {}).forEach(([shopKey, shopItem]) => {
                const category = categories.find(entry => entry.type === String(shopItem?.tipe || '').trim());
                const id = String(shopItem?.preset || '').trim();
                if (!category || !id) return;
                add(category, id, shopItem.nama || category.map[id] || id, { ...shopItem, officialShopKey: shopKey }, 'official');
            });
            return categories.map(category => ({ ...category, items: [...catalog.values()].filter(entry => entry.item.tipe === category.type).map(entry => entry.item).sort((a, b) => String(a.nama || '').localeCompare(String(b.nama || ''), 'id')) }));
        }

        function renderPersonalizationIndex() {
            const content = document.getElementById('personalizationIndexContent');
            if (!content) return;
            const member = activeLoggedInMemberKey && globalMembersData?.[activeLoggedInMemberKey];
            const categories = getPersonalizationIndexCatalog();
            const fragment = document.createDocumentFragment();
            categories.forEach(category => {
                if (!category.items.length) return;
                const section = document.createElement('section');
                section.className = 'personalization-index-category';
                const heading = document.createElement('div');
                heading.className = 'personalization-index-category-heading';
                const title = document.createElement('h3');
                title.textContent = category.label;
                const count = document.createElement('span');
                count.textContent = category.items.length + ' item';
                heading.append(title, count);
                const grid = document.createElement('div');
                grid.className = 'personalization-index-grid';
                category.items.forEach(item => {
                    const owned = isPersonalizationIndexItemOwned('', item, member);
                    const card = document.createElement('article');
                    card.className = 'shop-item-card personalization-index-item-card';
                    card.innerHTML = '<div class="shop-card-main"><div class="shop-card-copy"><div class="shop-title-row personalization-index-title-row"><span class="shop-title-text shop-title personalization-index-item-title">' + escapeHTML(item.nama || item.preset) + '</span>' + (owned ? '<span class="personalization-index-owned-check" role="img" aria-label="Sudah dimiliki" title="Sudah dimiliki">✓</span>' : '') + '</div><div class="shop-type-tag">' + escapeHTML(category.label) + '</div><div class="shop-expiry">Koleksi item PRM</div></div></div>';
                    const preview = document.createElement('button');
                    preview.type = 'button';
                    preview.className = 'personalization-index-preview-button';
                    preview.setAttribute('aria-label', 'Preview ' + (item.nama || item.preset));
                    preview.title = 'Lihat preview item';
                    preview.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.2 12s3.5-6.2 9.8-6.2 9.8 6.2 9.8 6.2-3.5 6.2-9.8 6.2S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
                    preview.addEventListener('click', () => openShopItemPreview(item));
                    card.appendChild(preview);
                    grid.appendChild(card);
                });
                section.append(heading, grid);
                fragment.appendChild(section);
            });
            if (!fragment.childNodes.length) {
                const empty = document.createElement('div');
                empty.className = 'empty-notice';
                empty.textContent = 'Belum ada koleksi hiasan yang terdaftar di PRM.';
                fragment.appendChild(empty);
            }
            content.replaceChildren(fragment);
        }

        function openPersonalizationIndex() {
            const dialog = document.getElementById('personalizationIndexDialog');
            if (!dialog) return;
            renderPersonalizationIndex();
            if (!dialog.open) dialog.showModal();
        }

        function createOfficialShopCard(key, item) {
            const card = document.createElement('article');
            const isNew = isRecentlyAddedShopItem(item);
            const discount = getShopDiscountPercent(item);
            const finalPrice = getShopFinalPrice(item);
            const originalPrice = Math.max(0, Number(item.harga || 0));
            const benefitText = item.tipe === 'VIP' ? ' • Gelar VIP Member • Boost 2x • Hiasan Nama VIP (Gold Shiny)' : (item.tipe === 'VIP Plus' ? ' • Gelar VIP Plus Member • Boost 3x • Hiasan Nama & Profil VIP Plus Gold Shiny' : (item.tipe === 'Admin Ruang Mabar' ? ' • Gelar Admin Ruang Mabar • Boost 3x • Paket hiasan eksklusif PRM' : ''));
            const masaBerlakuText = item.masaBerlakuTipe === 'custom' ? `⏳ ${item.masaBerlakuHari || 0} Hari` : '♾️ Permanen';
            card.className = 'shop-item-card' + (isNew ? ' has-new-item' : '') + (discount > 0 ? ' has-discount' : '');
            card.innerHTML = `
                <div class="shop-card-main"><div class="shop-card-copy">
                    <div class="shop-title-row">
                        <div class="shop-title-viewport" tabindex="0" role="region" aria-label="Judul item, geser horizontal untuk membaca lengkap" title="Geser untuk membaca judul lengkap"><span class="shop-title-text shop-title">${escapeHTML(item.nama || 'Item Shop')}</span></div>
                        ${isNew ? '<span class="shop-new-badge">BARU</span>' : ''}
                        ${discount > 0 ? `<span class="shop-discount-badge">Diskon ${discount}%</span>` : ''}
                    </div>
                    <div class="shop-type-tag">${escapeHTML(item.tipe === 'Tiket' ? ((item.preset === 'super_ticket' ? 'Super Tiket' : 'Play Tiket') + ' ×' + Math.max(1, Number(item.ticketCount || 1))) : item.tipe)}${escapeHTML(benefitText)}</div>
                    <div class="shop-expiry">Masa berlaku <strong>${escapeHTML(masaBerlakuText)}</strong>${item.tipe !== 'Tiket' ? `<button type="button" class="shop-item-preview-button" data-preview-shop-key="${key}" aria-label="Lihat preview ${escapeHTML(item.nama || 'item')}" title="Lihat preview item"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.2 12s3.5-6.2 9.8-6.2 9.8 6.2 9.8 6.2-3.5 6.2-9.8 6.2S2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button>` : ''}</div>
                </div></div>
                <div class="shop-card-divider" aria-hidden="true"></div>
                <div class="shop-card-footer">
                    <div class="shop-price">${discount > 0 ? `<del>💎 ${originalPrice.toLocaleString('id-ID')}</del> <strong>💎 ${finalPrice.toLocaleString('id-ID')}</strong>` : `💎 ${finalPrice.toLocaleString('id-ID')}`} <span>/ item</span></div>
                    <div class="shop-stock">Stok ${Math.max(0, Number(item.stok || 0))}</div>
                    <button type="button" class="btn-buy" onclick="buyShopItem('${key}')">Beli</button>
                </div>`;
            const previewButton = card.querySelector('.shop-item-preview-button');
            if (previewButton) previewButton.addEventListener('click', () => openShopItemPreview(key));
            return card;
        }

        // Judul item satu baris: dapat digeser dengan swipe atau drag.
        function enableShopTitleScrolling(root) {
            if (!root) return;
            root.querySelectorAll('.shop-title-viewport').forEach(viewport => {
                if (viewport.dataset.dragReady === '1') return;
                viewport.dataset.dragReady = '1';
                let dragging = false;
                let startX = 0;
                let startScroll = 0;
                viewport.addEventListener('pointerdown', event => {
                    if (event.pointerType !== 'mouse' || viewport.scrollWidth <= viewport.clientWidth) return;
                    dragging = true;
                    startX = event.clientX;
                    startScroll = viewport.scrollLeft;
                    viewport.classList.add('is-dragging');
                });
                viewport.addEventListener('pointermove', event => {
                    if (!dragging) return;
                    viewport.scrollLeft = startScroll - (event.clientX - startX);
                });
                const stopDrag = () => {
                    dragging = false;
                    viewport.classList.remove('is-dragging');
                };
                viewport.addEventListener('pointerup', stopDrag);
                viewport.addEventListener('pointercancel', stopDrag);
                viewport.addEventListener('pointerleave', stopDrag);
            });
        }

function openOfficialShopFaq() {
            const dialog = document.getElementById('officialShopFaqDialog');
            if (dialog && !dialog.open) dialog.showModal();
        }

// Konfirmasi pembelian bersama untuk Shop Resmi dan Marketplace.
        let pendingPurchaseAction = null;
        function openPurchaseConfirmation(details, onConfirm) {
            const dialog = document.getElementById('purchaseConfirmDialog');
            if (!dialog) return;
            document.getElementById('purchaseConfirmName').textContent = details.name || 'Item';
            document.getElementById('purchaseConfirmType').textContent = details.type || 'Item';
            document.getElementById('purchaseConfirmDescription').textContent = details.description || 'Item akan ditambahkan ke Inventory setelah pembelian berhasil.';
            document.getElementById('purchaseConfirmPrice').textContent = `💎 ${Number(details.price || 0).toLocaleString('id-ID')} Diamond`;
            pendingPurchaseAction = onConfirm;
            if (!dialog.dataset.confirmHandlerReady) {
                dialog.addEventListener('close', () => {
                    const action = pendingPurchaseAction;
                    pendingPurchaseAction = null;
                    if (dialog.returnValue === 'confirm' && typeof action === 'function') action();
                });
                dialog.dataset.confirmHandlerReady = '1';
            }
            if (!dialog.open) dialog.showModal();
        }

        function getShopPurchaseDescription(item) {
            const duration = item.masaBerlakuTipe === 'custom'
                ? `Masa berlaku ${Math.max(0, Number(item.masaBerlakuHari || 0))} hari.`
                : 'Masa berlaku permanen.';
            const benefit = item.tipe === 'VIP'
                ? 'Termasuk gelar VIP Member, boost 2x, dan hiasan nama VIP.'
                : item.tipe === 'VIP Plus'
                    ? 'Termasuk gelar VIP Plus Member, boost 3x, serta hiasan VIP Plus.'
                    : item.tipe === 'Admin Ruang Mabar'
                        ? 'Termasuk gelar Admin Ruang Mabar, boost 3x, hiasan profil, hiasan detail profil, kotak nama, dan hiasan nama admin.'
                        : item.tipe === 'Tiket'
                        ? `Berisi ${Math.max(1, Number(item.ticketCount || 1))} tiket.`
                        : (item.deskripsi || item.keterangan || item.description || `Item ${item.tipe || 'khusus'} untuk koleksi dan personalisasi profil.`);
            return `${benefit} ${duration}`;
        }

                // Kategori Shop Resmi; setiap tipe tetap memakai data dan alur pembelian lama.
        let activeShopCategory = 'hiasan-nama';
        const shopCategoryMeta = {
            'hiasan-nama': { label: 'Hiasan Nama', icon: '✨', description: 'Percantik nama profil dengan berbagai efek dan warna.', types: ['Hiasan Nama'] },
            'kotak-nama': { label: 'Kotak Nama', icon: '▣', description: 'Pilih latar khusus untuk kotak nama profilmu.', types: ['Kotak Nama'] },
            'hiasan-profil': { label: 'Hiasan Profil', icon: '🖼️', description: 'Tambahkan bingkai dan nuansa visual pada profilmu.', types: ['Hiasan Profil'] },
            'hiasan-detail': { label: 'Hiasan Detail Profil', icon: '💠', description: 'Hiasi bagian detail profil dengan tampilan unik.', types: ['Hiasan Detail Profil'] },
            'gamepass': { label: 'Gamepass', icon: '👑', description: 'Akses benefit VIP dan peningkatan khusus.', types: ['VIP', 'VIP Plus', 'Admin Ruang Mabar'] },
            'item': { label: 'Item', icon: '🎟️', description: 'Item tambahan, tiket, gelar, dan perlengkapan lainnya.', types: ['Tiket', 'Gelar', 'Lencana'] }
        };

        function selectShopCategory(category) {
            const meta = shopCategoryMeta[category];
            if (!meta) return;
            activeShopCategory = category;
            const categoryItems = Object.fromEntries(Object.entries(globalShopData || {}).filter(([, item]) => meta.types.includes(item?.tipe || '')));
            markShopScopeSeen('official-category:' + category, categoryItems);
            const categoryView = document.getElementById('shop-official-category-view');
            const categoryHeading = document.getElementById('shop-official-category-heading');
            const itemsView = document.getElementById('shop-official-items-view');
            const title = document.getElementById('shop-category-title');
            const description = document.getElementById('shop-category-description');
            if (categoryView) categoryView.style.display = 'none';
            if (categoryHeading) categoryHeading.style.display = '';
            if (itemsView) itemsView.style.display = 'block';
            if (title) title.textContent = `${meta.icon} ${meta.label}`;
            if (description) description.textContent = meta.description;
            const search = document.getElementById('shop-search');
            if (search) search.value = '';
            renderShop();
        }

        function showShopOfficialCategories() {
            markShopScopeSeen('official', globalShopData || {});
            const categoryView = document.getElementById('shop-official-category-view');
            const categoryHeading = document.getElementById('shop-official-category-heading');
            const categoryNav = document.getElementById('shop-official-category-nav');
            const discountView = document.getElementById('shop-discount-items-view');
            const itemsView = document.getElementById('shop-official-items-view');
            if (categoryView) categoryView.style.display = 'block';
            if (categoryHeading) categoryHeading.style.display = '';
            if (categoryNav) categoryNav.style.display = '';
            if (discountView) discountView.style.display = 'none';
            if (itemsView) itemsView.style.display = 'none';
        }

        function renderShopEmptyState(category, isSearch = false) {
            const meta = shopCategoryMeta[category] || shopCategoryMeta.item;
            return `<article class="shop-empty-card"><span class="shop-empty-icon">${isSearch ? '🔎' : '📦'}</span><strong>${isSearch ? 'Item tidak ditemukan' : `Belum ada ${escapeHTML(meta.label)}`}</strong><p>${isSearch ? 'Coba kata kunci lain atau pilih kategori berbeda.' : 'Belum ada item yang tersedia di kategori ini. Cek lagi nanti, ya!'}</p><span class="shop-empty-status">${isSearch ? 'PENCARIAN KOSONG' : 'BELUM TERSEDIA'}</span></article>`;
        }

        // Toko Bangunan memakai katalog dan saldo data terpisah dari Shop Resmi.
        let activeBuildingShopCategory = 'tanah';

        function selectBuildingShopCategory(category) {
            const categoryMeta = {
                tanah: { title: '🟫 Tanah', description: 'Beli dan perluas area rumahmu.' },
                lantai: { title: '▦ Lantai', description: 'Pilih lantai untuk dipasang di area rumah.' },
                furniture: { title: '🪑 Furniture', description: 'Lengkapi rumah dengan berbagai perabot.' }
            };
            const meta = categoryMeta[category];
            if (!meta) return;
            activeBuildingShopCategory = category;
            const categoryTypes = category === 'tanah' ? ['tanah', 'tanah-lantai'] : [category];
            const categoryItems = Object.fromEntries(Object.entries(globalBuildingShopData || {}).filter(([, item]) => categoryTypes.includes(item?.kategori || 'tanah-lantai')));
            markShopScopeSeen('building-category:' + category, categoryItems);
            const categoryView = document.getElementById('building-shop-category-view');
            const itemsView = document.getElementById('building-shop-items-view');
            const title = document.getElementById('building-shop-category-title');
            const description = document.getElementById('building-shop-category-description');
            if (categoryView) categoryView.style.display = 'none';
            if (itemsView) itemsView.style.display = 'block';
            if (title) title.textContent = meta.title;
            if (description) description.textContent = meta.description;
            const search = document.getElementById('building-shop-search');
            if (search) search.value = '';
            renderBuildingShop();
        }

        function showBuildingShopCategories() {
            const categoryView = document.getElementById('building-shop-category-view');
            const itemsView = document.getElementById('building-shop-items-view');
            if (categoryView) categoryView.style.display = 'block';
            if (itemsView) itemsView.style.display = 'none';
        }

        function updateBuildingShopDiamondDisplay() {
            const el = document.getElementById('building-shop-player-diamond');
            if (!el) return;
            const member = activeLoggedInMemberKey && globalMembersData[activeLoggedInMemberKey];
            el.textContent = member ? `💎 Diamond kamu saat ini: ${Number(member.diamond || 0).toLocaleString('id-ID')}` : '💎 Diamond kamu: Login untuk melihat saldo.';
        }

        function renderBuildingShop() {
            updateShopNewItemIndicators();
            const list = document.getElementById('building-shop-item-list');
            if (!list) return;
            updateBuildingShopDiamondDisplay();
            list.innerHTML = '';
            const searchText = (document.getElementById('building-shop-search')?.value || '').trim().toLocaleLowerCase('id-ID');
            const keys = Object.keys(globalBuildingShopData || {}).sort((a, b) => Number(globalBuildingShopData[b]?.createdAt || 0) - Number(globalBuildingShopData[a]?.createdAt || 0));
            keys.forEach(key => {
                const item = globalBuildingShopData[key] || {};
                const itemCategory = item.kategori || 'tanah-lantai';
                const belongsToCategory = activeBuildingShopCategory === 'tanah'
                    ? ['tanah', 'tanah-lantai'].includes(itemCategory)
                    : itemCategory === activeBuildingShopCategory;
                if (!belongsToCategory) return;
                const searchable = `${item.nama || ''} ${item.deskripsi || ''}`.toLocaleLowerCase('id-ID');
                if (searchText && !searchable.includes(searchText)) return;
                const card = document.createElement('article');
                const isNewBuildingItem = isRecentlyAddedShopItem(item);
                card.className = 'shop-item-card building-shop-item-card' + (isNewBuildingItem ? ' has-new-item' : '');
                const rawStock = Number(item.stok ?? 0);
                const stock = Number.isFinite(rawStock) ? Math.max(0, rawStock) : 0;
                const rawPrice = Number(item.harga ?? 0);
                const price = Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
                card.innerHTML = `
                    <div class="shop-card-main"><div class="shop-card-copy">
                        <div class="shop-title-row"><div class="shop-title-viewport"><span class="shop-title-text shop-title">${escapeHTML(item.nama || 'Item Bangunan')}</span></div>${isNewBuildingItem ? '<span class="shop-new-badge">BARU</span>' : ''}</div>
                        <p class="building-shop-description">${escapeHTML(item.deskripsi || 'Perlengkapan untuk Home PRM.')}</p>
                    </div></div>
                    <div class="shop-card-divider" aria-hidden="true"></div>
                    <div class="shop-card-footer"><div class="shop-price">💎 ${price.toLocaleString('id-ID')} <span>/ item</span></div><div class="shop-stock">Stok ${stock.toLocaleString('id-ID')}</div><button type="button" class="btn-buy" ${stock > 0 ? '' : 'disabled'}>${stock > 0 ? 'Beli' : 'Stok Habis'}</button></div>`;
                const buyButton = card.querySelector('.btn-buy');
                if (buyButton && stock > 0) buyButton.addEventListener('click', () => buyBuildingShopItem(key));
                list.appendChild(card);
            });
            enableShopTitleScrolling(list);
            if (!list.children.length) {
                const categoryLabel = activeBuildingShopCategory === 'furniture' ? 'Furniture' : activeBuildingShopCategory === 'lantai' ? 'Lantai' : 'Tanah';
                list.innerHTML = `<div class="empty-notice" style="padding:16px;">${searchText ? 'Item tidak ditemukan.' : `Belum ada item ${categoryLabel} di Toko Bangunan.`}</div>`;
            }
        }

        function buyBuildingShopItem(key) {
            if (!activeLoggedInMemberKey) {
                showResultPopup('Login dulu di tab Personalisasi untuk membeli perlengkapan Home.');
                switchTab('personal');
                return;
            }
            const item = globalBuildingShopData[key];
            const member = globalMembersData[activeLoggedInMemberKey];
            if (!item || !member) return;
            const price = Number(item.harga ?? 0);
            const stock = Number(item.stok ?? 0);
            if (!Number.isInteger(price) || price < 0 || !Number.isInteger(stock) || stock < 0) { showResultPopup('Data harga atau stok item tidak valid. Hubungi admin.'); return; }
            if (stock <= 0) { showResultPopup('Stok item ini sudah habis.'); return; }
            if (price > 0 && Number(member.diamond || 0) < price) { showResultPopup('Diamond kamu tidak cukup untuk membeli item ini.'); return; }
            openPurchaseConfirmation({
                name: item.nama || 'Item Bangunan',
                type: item.kategori === 'furniture' ? 'Furniture' : item.kategori === 'lantai' ? 'Lantai' : 'Tanah',
                description: item.deskripsi || 'Item akan masuk ke inventaris Home setelah pembelian berhasil.',
                price
            }, () => processBuildingShopPurchase(key));
        }

        async function processBuildingShopPurchase(key) {
            const item = globalBuildingShopData[key];
            const memberKey = activeLoggedInMemberKey;
            const member = memberKey && globalMembersData[memberKey];
            if (!item || !member) return;
            const price = Number(item.harga ?? 0);
            const stock = Number(item.stok ?? 0);
            const diamond = Number(member.diamond || 0);
            if (!Number.isInteger(price) || price < 0 || !Number.isInteger(stock) || stock < 0) { showResultPopup('Data harga atau stok item tidak valid. Hubungi admin.'); return; }
            if (stock < 1) { showResultPopup('Stok item ini sudah habis.'); return; }
            if (price > 0 && diamond < price) { showResultPopup('Diamond kamu tidak cukup untuk membeli item ini.'); return; }
            const owned = member.homeInventory?.[key] || {};
            const updates = {};
            updates[`members/${memberKey}/diamond`] = diamond - price;
            updates[`buildingShop/${key}/stok`] = stock - 1;
            updates[`members/${memberKey}/homeInventory/${key}`] = {
                nama: item.nama || 'Item Bangunan',
                kategori: item.kategori || 'tanah-lantai',
                jumlah: (Number.isInteger(Number(owned.jumlah)) && Number(owned.jumlah) >= 0 ? Number(owned.jumlah) : 0) + 1
            };
            try {
                await database.ref().update(updates);
                showResultPopup(`${item.nama || 'Item Bangunan'} berhasil dibeli dan masuk ke inventaris Home!`);
            } catch (error) {
                console.error('Gagal membeli item Toko Bangunan:', error);
                showResultPopup('Pembelian gagal. Coba lagi setelah koneksi stabil.');
            }
        }

        // RENDER SHOP
        function renderShop() {
            if (document.getElementById('personalizationIndexDialog')?.open) renderPersonalizationIndex();
            updateShopNewItemIndicators();
            const shopList = document.getElementById('shop-list');
            if (!shopList) return;
            shopList.replaceChildren();
            const searchText = (document.getElementById('shop-search')?.value || '').trim().toLocaleLowerCase('id-ID');
            Object.keys(globalShopData || {}).sort((a, b) => Number(globalShopData[b]?.createdAt || 0) - Number(globalShopData[a]?.createdAt || 0)).forEach(key => {
                const item = globalShopData[key] || {};
                const categoryTypes = shopCategoryMeta[activeShopCategory].types;
                if (!categoryTypes.includes(item.tipe || '')) return;
                const searchable = `${item.nama || ''} ${item.tipe || ''} ${item.preset || ''} ${item.gelarValue || ''}`.toLocaleLowerCase('id-ID');
                if (searchText && !searchable.includes(searchText)) return;
                shopList.appendChild(createOfficialShopCard(key, item));
            });
            enableShopTitleScrolling(shopList);
            if (!shopList.children.length) shopList.innerHTML = renderShopEmptyState(activeShopCategory, !!searchText);
            const discountView = document.getElementById('shop-discount-items-view');
            if (discountView && discountView.style.display !== 'none') renderDiscountShop();
        }

        function selectShopOfficialView(view) {
            const categoryNav = document.getElementById('shop-official-category-nav');
            const discountView = document.getElementById('shop-discount-items-view');
            const itemsView = document.getElementById('shop-official-items-view');
            const categoryView = document.getElementById('shop-official-category-view');
            const categoryHeading = document.getElementById('shop-official-category-heading');
            if (categoryView) categoryView.style.display = 'block';
            if (categoryHeading) categoryHeading.style.display = view === 'discount' ? 'none' : '';
            if (itemsView) itemsView.style.display = 'none';
            if (categoryNav) categoryNav.style.display = view === 'categories' ? '' : 'none';
            if (discountView) discountView.style.display = view === 'discount' ? '' : 'none';
            if (view === 'discount') {
                const discountItems = Object.fromEntries(Object.entries(globalShopData || {}).filter(([, item]) => getShopDiscountPercent(item) > 0));
                markShopScopeSeen('official-discount', discountItems);
                renderDiscountShop();
            }
        }

        function renderDiscountShop() {
            const list = document.getElementById('shop-discount-list');
            if (!list) return;
            list.replaceChildren();
            const searchText = (document.getElementById('shop-discount-search')?.value || '').trim().toLocaleLowerCase('id-ID');
            const keys = Object.keys(globalShopData || {}).filter(key => getShopDiscountPercent(globalShopData[key]) > 0).sort((a, b) => {
                const discountDiff = getShopDiscountPercent(globalShopData[b]) - getShopDiscountPercent(globalShopData[a]);
                return discountDiff || Number(globalShopData[b]?.createdAt || 0) - Number(globalShopData[a]?.createdAt || 0);
            });
            keys.forEach(key => {
                const item = globalShopData[key] || {};
                const searchable = `${item.nama || ''} ${item.tipe || ''} ${item.preset || ''}`.toLocaleLowerCase('id-ID');
                if (searchText && !searchable.includes(searchText)) return;
                list.appendChild(createOfficialShopCard(key, item));
            });
            enableShopTitleScrolling(list);
            if (!list.children.length) list.innerHTML = '<div class="empty-notice" style="padding:16px;">Belum ada barang yang sedang diskon.</div>';
        }

        function buyShopItem(shopKey) {
            playUiSound('buy');
            if (!activeLoggedInMemberKey) {
                alert("Silakan login terlebih dahulu di tab Personalisasi sebelum membeli item!");
                switchTab('personal');
                return;
            }
            const item = globalShopData[shopKey];
            if (!item) return;
            const member = globalMembersData[activeLoggedInMemberKey];
            if (!member) return;
            const tipePembelian = item.tipePembelian || 'bebas';
            if (tipePembelian === '1x' && member.shopPurchases && member.shopPurchases[shopKey]) {
                alert(" Item ini hanya dapat dibeli 1x!");
                return;
            }
            const price = getShopFinalPrice(item);
            if (Number(item.stok || 0) <= 0) {
                alert(" Stok item ini sudah habis!");
                return;
            }
            if (price > 0 && Number(member.diamond || 0) < price) {
                alert(" Diamond kamu tidak cukup untuk membeli item ini!");
                return;
            }
            openPurchaseConfirmation({
                name: item.nama || 'Item Shop',
                type: item.tipe || 'Item',
                description: getShopPurchaseDescription(item),
                price
            }, () => processShopItemPurchase(shopKey));
        }

        function processShopItemPurchase(shopKey) {
            const item = globalShopData[shopKey];
            const memberKey = activeLoggedInMemberKey;
            const member = memberKey && globalMembersData[memberKey];
            if (!item || !member) return;
            const tipePembelian = item.tipePembelian || 'bebas';
            if (tipePembelian === '1x' && member.shopPurchases && member.shopPurchases[shopKey]) {
                alert(" Item ini hanya dapat dibeli 1x!");
                return;
            }
            const currentDiamond = Number(member.diamond || 0);
            const price = getShopFinalPrice(item);
            const stock = Number(item.stok || 0);
            if (stock <= 0) { alert(" Stok item ini sudah habis!"); return; }
            if (price > 0 && currentDiamond < price) { alert(" Diamond kamu tidak cukup untuk membeli item ini!"); return; }

            const updates = {};
            updates[`members/${memberKey}/diamond`] = currentDiamond - price;
            updates[`shop/${shopKey}/stok`] = stock - 1;
            if (tipePembelian === '1x') updates[`members/${memberKey}/shopPurchases/${shopKey}`] = true;
            const addedDays = (item.masaBerlakuTipe === 'custom') ? Number(item.masaBerlakuHari || 0) : 0;

            if (item.tipe === 'Hiasan Nama') {
                let unlockedH = getItemArray(member.unlockedHiasan);
                unlockedH.push(item.preset);
                updates[`members/${memberKey}/unlockedHiasan`] = unlockedH;
                updates[`members/${memberKey}/hiasanNama`] = item.preset;
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, item.preset, addedDays);
                else updates[`members/${memberKey}/itemExpiries/${item.preset}`] = null;
            } else if (item.tipe === 'Hiasan Profil') {
                let unlockedP = getItemArray(member.unlockedHiasanProfil);
                unlockedP.push(item.preset);
                updates[`members/${memberKey}/unlockedHiasanProfil`] = unlockedP;
                updates[`members/${memberKey}/hiasanProfil`] = item.preset;
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, item.preset, addedDays);
                else updates[`members/${memberKey}/itemExpiries/${item.preset}`] = null;
            } else if (item.tipe === 'Hiasan Detail Profil') {
                let unlockedD = getItemArray(member.unlockedHiasanDetailProfil);
                unlockedD.push(item.preset);
                updates[`members/${memberKey}/unlockedHiasanDetailProfil`] = unlockedD;
                updates[`members/${memberKey}/hiasanDetailProfil`] = item.preset;
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, item.preset, addedDays);
                else updates[`members/${memberKey}/itemExpiries/${item.preset}`] = null;
            } else if (item.tipe === 'Kotak Nama') {
                const unlockedBoxes = getItemArray(member.unlockedKotakNama);
                unlockedBoxes.push(item.preset);
                updates[`members/${memberKey}/unlockedKotakNama`] = unlockedBoxes;
                updates[`members/${memberKey}/kotakNama`] = item.preset;
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, item.preset, addedDays);
                else updates[`members/${memberKey}/itemExpiries/${item.preset}`] = null;
            } else if (item.tipe === 'Lencana') {
                const unlockedBadges = getItemArray(member.unlockedBadges);
                if (!unlockedBadges.includes(item.preset)) unlockedBadges.push(item.preset);
                updates[`members/${memberKey}/unlockedBadges`] = unlockedBadges;
            } else if (item.tipe === 'Lencana') {
                const unlockedBadges = getItemArray(member.unlockedBadges);
                if (!unlockedBadges.includes(item.preset)) unlockedBadges.push(item.preset);
                updates[`members/${memberKey}/unlockedBadges`] = unlockedBadges;
            } else if (item.tipe === 'Gelar') {
                let unlockedT = getItemArray(member.unlockedTitles);
                unlockedT.push(item.gelarValue);
                updates[`members/${memberKey}/unlockedTitles`] = unlockedT;
                updates[`members/${memberKey}/gelar`] = item.gelarValue;
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, item.gelarValue, addedDays);
                else updates[`members/${memberKey}/itemExpiries/${item.gelarValue}`] = null;
            } else if (item.tipe === 'Tiket') {
                const ticketCount = Math.max(1, Number(item.ticketCount || 1));
                if (item.preset === 'super_ticket') updates[`members/${memberKey}/superTickets`] = Number(member.superTickets || 0) + ticketCount;
                else updates[`members/${memberKey}/playTickets`] = Number(member.playTickets || 0) + ticketCount;
            } else if (item.tipe === 'Admin Ruang Mabar') {
                const adminItems = [
                    ['unlockedHiasan', 'hiasanNama', 'admin_ruang_mabar_name', 'default'],
                    ['unlockedHiasanProfil', 'hiasanProfil', 'admin_ruang_mabar_profile', 'default'],
                    ['unlockedHiasanDetailProfil', 'hiasanDetailProfil', 'admin_ruang_mabar_detail', 'default'],
                    ['unlockedKotakNama', 'kotakNama', 'admin_ruang_mabar_box', 'default']
                ];
                adminItems.forEach(([inventoryField, equippedField, itemId]) => {
                    const owned = getItemArray(member[inventoryField]);
                    const wasAlreadyOwned = owned.includes(itemId);
                    if (!wasAlreadyOwned) owned.push(itemId);
                    updates[`members/${memberKey}/${inventoryField}`] = owned;
                    updates[`members/${memberKey}/${equippedField}`] = itemId;
                    const existingExpiry = Number(member.itemExpiries && member.itemExpiries[itemId] || 0);
                    if (addedDays > 0 && (!wasAlreadyOwned || existingExpiry > 0)) stackItemDuration(updates, memberKey, member, itemId, addedDays);
                    else if (addedDays <= 0) updates[`members/${memberKey}/itemExpiries/${itemId}`] = null;
                });
                const title = 'Admin Ruang Mabar';
                const unlockedTitles = getItemArray(member.unlockedTitles);
                const titleAlreadyOwned = unlockedTitles.includes(title);
                if (!titleAlreadyOwned) unlockedTitles.push(title);
                updates[`members/${memberKey}/unlockedTitles`] = unlockedTitles;
                updates[`members/${memberKey}/gelar`] = title;
                const titleExpiry = Number(member.itemExpiries && member.itemExpiries[title] || 0);
                if (addedDays > 0 && (!titleAlreadyOwned || titleExpiry > 0)) stackItemDuration(updates, memberKey, member, title, addedDays);
                else if (addedDays <= 0) updates[`members/${memberKey}/itemExpiries/${title}`] = null;
                updates[`members/${memberKey}/boost`] = Math.max(Number(member.boost || 1), 3);
                updates[`members/${memberKey}/adminRuangMabar`] = true;
                if (addedDays > 0) {
                    const currentPassExpiry = Number(member.adminRuangMabarExpiresAt || 0);
                    updates[`members/${memberKey}/adminRuangMabarExpiresAt`] = Math.max(currentPassExpiry, Date.now()) + addedDays * 86400000;
                } else {
                    updates[`members/${memberKey}/adminRuangMabarExpiresAt`] = null;
                }
            } else if (item.tipe === 'VIP Plus') {
                updates[`members/${memberKey}/isVip`] = true;
                updates[`members/${memberKey}/isVipPlus`] = true;
                updates[`members/${memberKey}/boost`] = Math.max(Number(member.boost || 1), 3);
                let unlockedH = getItemArray(member.unlockedHiasan);
                unlockedH.push('vip_plus_gold');
                updates[`members/${memberKey}/unlockedHiasan`] = unlockedH;
                updates[`members/${memberKey}/hiasanNama`] = 'vip_plus_gold';
                let unlockedP = getItemArray(member.unlockedHiasanProfil);
                unlockedP.push('vip_plus_gold');
                updates[`members/${memberKey}/unlockedHiasanProfil`] = unlockedP;
                updates[`members/${memberKey}/hiasanProfil`] = 'vip_plus_gold';
                updates[`members/${memberKey}/hiasanDetailProfil`] = 'vip_plus_gold';
                let unlockedT = getItemArray(member.unlockedTitles);
                unlockedT.push('VIP Plus Member');
                updates[`members/${memberKey}/unlockedTitles`] = unlockedT;
                updates[`members/${memberKey}/gelar`] = 'VIP Plus Member';
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, 'vip_plus_gold', addedDays);
                else updates[`members/${memberKey}/itemExpiries/vip_plus_gold`] = null;
            } else if (item.tipe === 'VIP') {
                updates[`members/${memberKey}/isVip`] = true;
                const boostVal = member.isVipPlus ? Math.max(Number(member.boost || 1), 3) : Math.max(Number(member.boost || 1), 2);
                updates[`members/${memberKey}/boost`] = boostVal;
                let unlockedH = getItemArray(member.unlockedHiasan);
                unlockedH.push('vip_gold');
                updates[`members/${memberKey}/unlockedHiasan`] = unlockedH;
                updates[`members/${memberKey}/hiasanNama`] = 'vip_gold';
                let unlockedT = getItemArray(member.unlockedTitles);
                unlockedT.push('VIP Member');
                updates[`members/${memberKey}/unlockedTitles`] = unlockedT;
                updates[`members/${memberKey}/gelar`] = 'VIP Member';
                if (addedDays > 0) stackItemDuration(updates, memberKey, member, 'vip_gold', addedDays);
                else updates[`members/${memberKey}/itemExpiries/vip_gold`] = null;
            }

            database.ref().update(updates).then(() => {
                member.diamond = currentDiamond - price;
                if (item.tipe === 'Tiket') {
                    const count = Math.max(1, Number(item.ticketCount || 1));
                    if (item.preset === 'super_ticket') {
                        member.superTickets = Number(member.superTickets || 0) + count;
                        if (typeof updateSuperTicketLabel === 'function') updateSuperTicketLabel();
                    } else {
                        member.playTickets = Number(member.playTickets || 0) + count;
                        if (typeof updateMemberPersonalView === 'function') updateMemberPersonalView(member);
                    }
                }
                recordQuestShopPurchase();
                updateShopDiamondDisplay();
                refreshMarketplaceDiamond();
                renderShop();
                showResultPopup(`Berhasil membeli ${item.nama || 'item'}!`);
            }).catch(err => {
                console.error('Pembelian Shop gagal:', err);
                showResultPopup('Pembelian gagal disimpan. Diamond dan item tidak berubah. Coba lagi.');
            });
        }

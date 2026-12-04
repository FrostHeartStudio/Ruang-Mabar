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
                    <div class="shop-expiry">Masa berlaku <strong>${escapeHTML(masaBerlakuText)}</strong></div>
                </div></div>
                <div class="shop-card-divider" aria-hidden="true"></div>
                <div class="shop-card-footer">
                    <div class="shop-price">${discount > 0 ? `<del>💎 ${originalPrice.toLocaleString('id-ID')}</del> <strong>💎 ${finalPrice.toLocaleString('id-ID')}</strong>` : `💎 ${finalPrice.toLocaleString('id-ID')}`} <span>/ item</span></div>
                    <div class="shop-stock">Stok ${Math.max(0, Number(item.stok || 0))}</div>
                    <button type="button" class="btn-buy" onclick="buyShopItem('${key}')">Beli</button>
                </div>`;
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
            if (Number(member.diamond || 0) < price) { showResultPopup('Diamond kamu tidak cukup untuk membeli item ini.'); return; }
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
            if (diamond < price) { showResultPopup('Diamond kamu tidak cukup untuk membeli item ini.'); return; }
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
            if (Number(member.diamond || 0) < price) {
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
            if (currentDiamond < price) { alert(" Diamond kamu tidak cukup untuk membeli item ini!"); return; }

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

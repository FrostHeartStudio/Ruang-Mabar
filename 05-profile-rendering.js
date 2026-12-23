// Ruang Mabar module: 05-profile-rendering.js
// Keep this file loaded in the order declared in index.html.
        // RENDER PROFIL MEMBER DENGAN EFEK SHINY DAN EMOJI PADA MASA AKTIF

        function getCompactProfileDurationEntries(member) {
            const expiries = member && member.itemExpiries ? member.itemExpiries : {};
            const now = Date.now();
            const entries = [];
            const adminItemIds = ['admin_ruang_mabar_name', 'admin_ruang_mabar_profile', 'admin_ruang_mabar_detail', 'admin_ruang_mabar_box', 'Admin Ruang Mabar'];
            const adminItemExpiries = adminItemIds.map(id => Number(expiries[id] || 0)).filter(exp => exp > now);
            let adminExpiry = Number(member && member.adminRuangMabarExpiresAt || 0);
            if (!(adminExpiry > now) && adminItemExpiries.length) adminExpiry = Math.min(...adminItemExpiries);
            if (adminExpiry > now) entries.push({ itemId: 'Admin Ruang Mabar', itemName: 'Admin Ruang Mabar', exp: adminExpiry });

            const vipPlusExpiry = Number(expiries.vip_plus_gold || 0);
            const vipExpiry = Number(expiries.vip_gold || 0);
            if (vipPlusExpiry > now) entries.push({ itemId: 'VIP Plus Member', itemName: 'VIP Plus Member', exp: vipPlusExpiry });
            else if (vipExpiry > now && !hasActiveVipPlus(member)) entries.push({ itemId: 'VIP Member', itemName: 'VIP Member', exp: vipExpiry });

            const groupedIds = new Set([...adminItemIds, 'vip_plus_gold', 'vip_gold']);
            Object.keys(expiries).forEach(itemId => {
                const exp = Number(expiries[itemId] || 0);
                if (exp <= now || groupedIds.has(itemId)) return;
                let itemName = itemId;
                if (hiasanNamaMap[itemId]) itemName = hiasanNamaMap[itemId];
                else if (hiasanProfilMap[itemId]) itemName = hiasanProfilMap[itemId];
                else if (hiasanDetailProfilMap[itemId]) itemName = hiasanDetailProfilMap[itemId];
                entries.push({ itemId, itemName, exp });
            });
            return entries.sort((a, b) => a.exp - b.exp);
        }

        function formatProfileDurationRemaining(expiry) {
            const diffMs = Math.max(0, Number(expiry) - Date.now());
            const daysLeft = Math.floor(diffMs / 86400000);
            const hoursLeft = Math.floor((diffMs % 86400000) / 3600000);
            return daysLeft > 0 ? `${daysLeft} Hari ${hoursLeft} Jam` : `${hoursLeft} Jam`;
        }
        function getProfileBadgesHTML(member) {
            const badgeNames = {
                immortal: { icon: '🏅', label: 'Immortal', cls: 'immortal' },
                demon_king: { icon: '🌙', label: 'Demon King', cls: 'demon-king' },
                first_season: { icon: '🌟', label: 'First Season', cls: 'first-season' },
                halloween_candy_hunter: { icon: '🎃', label: 'Candy Hunter', cls: 'halloween-candy-hunter' }
            };
            let selected = member && (member.lencanaDitampilkan ?? member.lencanaProfil);
            if (Array.isArray(selected)) selected = selected[0] || '';
            selected = selected ? String(selected) : '';
            if (member && member.lencanaDitampilkan == null && !selected && member.lencanaImmortal) selected = 'immortal';
            const earned = getItemArray(member && member.unlockedBadges);
            const legacy = Array.isArray(member && member.lencanaProfil) ? member.lencanaProfil : [member && member.lencanaProfil].filter(Boolean);
            const allowed = [...new Set([...earned, ...legacy, ...(member && member.lencanaImmortal ? ['immortal'] : [])])];
            if (!badgeNames[selected] || (allowed.length && !allowed.includes(selected))) return '';
            const badge = badgeNames[selected];
            if (selected === 'halloween_candy_hunter') return `<span class="profile-badge ${badge.cls}" aria-label="Lencana Candy Hunter Halloween"><span class="badge-halloween-emblem"><span class="badge-halloween-pumpkin" aria-hidden="true">🎃</span><span class="badge-halloween-copy">Candy Hunter</span><span class="badge-halloween-candy" aria-hidden="true">🍬</span></span></span>`;
            return `<span class="profile-badge ${badge.cls}"><span>${badge.icon} ${badge.label}</span></span>`;
        }

        let profileCardRevealObserver = null;

        function observeProfileScrollReveal(element, keepVisible = false) {
            if (!element) return;
            element.classList.add('profile-scroll-reveal');
            if (keepVisible || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
                element.classList.add('is-revealed');
                return;
            }
            if (!('IntersectionObserver' in window)) {
                element.classList.add('is-revealed');
                return;
            }
            if (!profileCardRevealObserver) {
                profileCardRevealObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (!entry.isIntersecting) return;
                        entry.target.classList.add('is-revealed');
                        observer.unobserve(entry.target);
                    });
                }, { root: null, rootMargin: '0px 0px -36px 0px', threshold: 0.08 });
            }
            profileCardRevealObserver.observe(element);
        }

        function filterAndRenderMembers() {
            const memberList = document.getElementById('member-list');
            if (!memberList) return;
            const existingCards = new Map(Array.from(memberList.children).map(card => [card.dataset.memberKey, card]).filter(([key]) => !!key));
            const orderedCards = [];

            const searchQuery = (document.getElementById('searchProfileInput').value || '').toLowerCase().trim();

            const sortedMemberKeys = Object.keys(globalMembersData).sort((a, b) => {
                const mA = globalMembersData[a];
                const mB = globalMembersData[b];
                const bintangA = Number(mA.bintang || 0);
                const bintangB = Number(mB.bintang || 0);
                if (bintangA !== bintangB) return bintangB - bintangA;
                return Number(mB.level || 1) - Number(mA.level || 1);
            });

            sortedMemberKeys.forEach((key) => {
                const item = getMemberRenderData(globalMembersData[key]);
                const nama = (item.nama || '').toLowerCase();

                if (searchQuery && !nama.includes(searchQuery)) return;

                let decorClass = "member-card";
                if (item.hiasanProfil === 'vip_plus_gold' && hasActiveVipPlus(item)) {
                    decorClass += " decor-vip-plus-gold";
                } else if (item.hiasanProfil === 'kuning_border_ijo') {
                    decorClass += " decor-yellow";
                } else if (item.hiasanProfil === 'biru_bercahaya') {
                    decorClass += " decor-biru-bercahaya";
                } else if (item.hiasanProfil === 'hitam_ornamen') {
                    decorClass += " decor-hitam-ornamen";
                } else if (item.hiasanProfil === 'hijau_ornamen') {
                    decorClass += " decor-hijau-ornamen";
                } else if (item.hiasanProfil === 'crystal_ungu') {
                    decorClass += " decor-crystal-ungu";
                } else if (item.hiasanProfil === 'aurora_cerah') {
                    decorClass += " decor-aurora-cerah";
                } else if (item.hiasanProfil === 'sakura_bersemi') {
                    decorClass += " decor-sakura-bersemi";
                } else if (item.hiasanProfil === 'api_naga') {
                    decorClass += " decor-api-naga";
                } else if (item.hiasanProfil === 'petir_neon') {
                    decorClass += " decor-petir-neon";
                } else if (item.hiasanProfil === 'emerald_venom') {
                    decorClass += " decor-emerald-venom";
                } else if (item.hiasanProfil === 'debu_kosmik') {
                    decorClass += " decor-debu-kosmik";
                } else if (item.hiasanProfil === 'phoenix_ember') {
                    decorClass += " decor-phoenix-ember";
                } else if (item.hiasanProfil === 'neon_matrix') {
                    decorClass += " decor-neon-matrix";
                } else if (item.hiasanProfil === 'frost_relic') {
                    decorClass += " decor-frost-relic";
                } else if (item.hiasanProfil === 'desert_mirage') {
                    decorClass += " decor-desert-mirage";
                } else if (item.hiasanProfil === 'deep_space') {
                    decorClass += " decor-deep-space";
                } else if (item.hiasanProfil === 'halloween_haunted_profile') {
                    decorClass += " decor-halloween-haunted";
                } else if (item.hiasanProfil === 'admin_ruang_mabar_profile') {
                    decorClass += " decor-admin-ruang-mabar";
                } else if (item.hiasanProfil === 'christmas_village_frame') {
                    decorClass += " decor-christmas-village";
                }

                let nameClass = "member-name";
                if (String(item.hiasanNama || '').trim() === 'vip_plus_gold' && hasActiveVipPlus(item)) {
                    nameClass = "member-name name-vip-plus-gold";
                } else if (String(item.hiasanNama || '').trim() === 'vip_gold') {
                    nameClass = "member-name name-gold-shiny";
                } else if (String(item.hiasanNama || '').trim() === 'limited_shiny') {
                    nameClass = "member-name name-green-shiny";
                } else if (String(item.hiasanNama || '').trim() === 'spesial_ungu') {
                    nameClass = "member-name name-purple-shiny";
                } else if (String(item.hiasanNama || '').trim() === 'keberuntungan') {
                    nameClass = "member-name name-red-shiny";
                } else if (String(item.hiasanNama || '').trim() === 'terpilih') {
                    nameClass = "member-name name-diamond-shiny";
                }
                else if (String(item.hiasanNama || '').trim() === 'admin_ruang_mabar_name') {
                    nameClass = 'member-name name-vip-plus-gold';
                }
                else if (hiasanNamaClassMap[String(item.hiasanNama || '').trim()]) {
                    nameClass = "member-name " + hiasanNamaClassMap[String(item.hiasanNama || '').trim()];
                }
                
                let isGelarVipPlus = (item.gelar && item.gelar.toLowerCase().includes('vip plus'));
                let isGelarVip = (item.gelar && item.gelar.toLowerCase().includes('vip'));
                const isAdminRuangMabar = String(item.gelar || "").trim().toLowerCase() === "admin ruang mabar";
                const gelarClass = String(item.gelar || "").toLowerCase() === "tukang gacha" ? "member-gelar vip-plus" : (String(item.gelar || "").toLowerCase() === "best friend" ? "member-gelar best-friend" : (isAdminRuangMabar ? "member-gelar vip-plus" : (isGelarVipPlus ? "member-gelar vip-plus" : (isGelarVip ? "member-gelar vip" : "member-gelar"))));
                const gelarLabel = isAdminRuangMabar ? "Admin" : item.gelar;
                const gelarHTML = (item.gelar && item.gelar !== '-') ? `<span class="${gelarClass}">${escapeHTML(gelarLabel)}</span>` : '';
                const profileBadgesHTML = getProfileBadgesHTML(item);

                const calculatedRank = getRankFromBintang(item.bintang, item.rank);
                const rankIcon = '🏆';

                // Masa aktif VIP, VIP Plus, dan Admin ditampilkan sebagai satu paket.
                let durationItemsCardHTML = '';
                const activeDurationItems = getCompactProfileDurationEntries(item).slice(0, 2);
                activeDurationItems.forEach(({ itemId, itemName, exp }) => {
                    const timeStr = formatProfileDurationRemaining(exp);
                    const emoji = getItemDurationEmoji(itemId);
                    const shinyClass = getItemDurationShinyClass(itemId);
                    durationItemsCardHTML += `<div style="font-size:0.8rem;font-weight:700;margin-top:4px;display:flex;align-items:center;gap:4px;"><span class="${shinyClass}">${emoji} ${escapeHTML(itemName)}: ${timeStr}</span></div>`;
                });

                const renderSignature = JSON.stringify(item);
                const previousCard = existingCards.get(key) || null;
                if (previousCard && previousCard.dataset.renderSignature === renderSignature) {
                    orderedCards.push(previousCard);
                    existingCards.delete(key);
                    return;
                }

                const card = document.createElement('div');
                card.className = decorClass;
                card.dataset.memberKey = key;
                card.dataset.renderSignature = renderSignature;
                card.dataset.decorationId = item.hiasanProfil || '';
                card.innerHTML = `
                    <button type="button" class="btn-profile-detail" title="Lihat Detail Profil" aria-label="Lihat Detail Profil">👤</button>
                    <button type="button" class="btn-profile-gallery" title="Galeri / Pajangan Player" aria-label="Galeri / Pajangan Player">🖼️</button>
                    <div class="member-header-row">
                        ${renderPlayerNameWithBox(item, nameClass, item.nama || 'Tanpa Nama')}
                        ${gelarHTML}
                    </div>
                    <div class="member-bio">${escapeHTML(item.bio || '-')}</div>
                    <div class="stats-grid">
                        <div class="stat-item">🏆 Rank: ${escapeHTML(calculatedRank)}</div>
                        <div class="stat-item">⭐ Bintang: ${item.bintang || 0}</div>
                        <div class="stat-item">💎 Diamond: ${item.diamond || 0}</div>
                        <div class="stat-item">⚡ Boost: ${item.boost || 1}x</div>
                        <div class="stat-item">📊 Lvl: ${item.level || 1}</div>
                        ${profileBadgesHTML ? `<div class="stat-item" style="display:flex;align-items:center;min-width:0;overflow:hidden;">${profileBadgesHTML}</div>` : ''}
                    </div>
                    ${durationItemsCardHTML ? `<div style="margin-top: 8px;">${durationItemsCardHTML}</div>` : ''}
                `;

                observeProfileScrollReveal(card, !!(previousCard && previousCard.classList.contains('is-revealed')));

                // Jika isi profil berubah tetapi preset hiasannya sama, pakai ulang
                // layer efek yang sudah hidup agar animasi tidak dimulai dari nol.
                let reusedEffectLayer = false;
                if (previousCard && previousCard.dataset.decorationId === card.dataset.decorationId) {
                    previousCard.querySelectorAll(':scope > .rm-decoration-shine, :scope > .rm-decoration-particles, :scope > .rm-profile-cracks').forEach(layer => {
                        card.appendChild(layer);
                        reusedEffectLayer = true;
                    });
                }
                if (!reusedEffectLayer) applyNewProfileDecorationEffects(card, item.hiasanProfil);
                if (previousCard) {
                    existingCards.delete(key);
                    if (profileCardRevealObserver) profileCardRevealObserver.unobserve(previousCard);
                    previousCard.remove();
                }
                orderedCards.push(card);
            });
            existingCards.forEach(card => {
                if (profileCardRevealObserver) profileCardRevealObserver.unobserve(card);
                card.remove();
            });
            orderedCards.forEach((card, index) => {
                const currentAtIndex = memberList.children[index] || null;
                if (currentAtIndex !== card) memberList.insertBefore(card, currentAtIndex);
            });
            if (!isRefreshingPersonalProfilePreview) refreshMemberPersonalProfilePreview();
        }

        let isRefreshingPersonalProfilePreview = false;
        function refreshMemberPersonalProfilePreview() {
            const target = document.getElementById('member-personal-profile-card');
            if (!target || !activeLoggedInMemberKey || isRefreshingPersonalProfilePreview) return;
            let sourceCard = Array.from(document.querySelectorAll('#member-list .member-card')).find(card => card.dataset.memberKey === activeLoggedInMemberKey);
            if (!sourceCard) {
                const searchInput = document.getElementById('searchProfileInput');
                if (!searchInput) return;
                isRefreshingPersonalProfilePreview = true;
                const previousQuery = searchInput.value;
                searchInput.value = '';
                filterAndRenderMembers();
                sourceCard = Array.from(document.querySelectorAll('#member-list .member-card')).find(card => card.dataset.memberKey === activeLoggedInMemberKey);
                searchInput.value = previousQuery;
                filterAndRenderMembers();
                isRefreshingPersonalProfilePreview = false;
                // Ambil ulang node setelah daftar dirender kembali agar preview tidak memakai card yang sudah terlepas.
                sourceCard = Array.from(document.querySelectorAll('#member-list .member-card')).find(card => card.dataset.memberKey === activeLoggedInMemberKey);
            }
            if (!sourceCard) return;
            if (target.firstElementChild?.dataset.renderSignature === sourceCard.dataset.renderSignature) return;
            // Salinan dibuat persis dari card profil asli tanpa mengubah class, ukuran, atau gayanya.
            const copy = sourceCard.cloneNode(true);
            copy.dataset.personalProfileCopy = 'true';
            target.replaceChildren(copy);
        }

        // Render detail terlebih dahulu, lalu tampilkan modal setelah kontennya siap.
        function openProfileDetailModal(key) {
            if (!globalMembersData[key]) return;
            const modal = document.getElementById('profileDetailModal');
            const content = document.getElementById('profileDetailContent');
            if (!modal || !content) return;
            renderProfileDetailModalContent(key);
            modal.style.display = 'flex';
            modal.style.zIndex = '10000';
        }

        function renderPlayerNameWithBox(member, nameClass, displayName, inlineStyle = '') {
            const safeName = escapeHTML(displayName || 'Tanpa Nama');
            const safeStyle = inlineStyle ? ` style="${inlineStyle}"` : '';
            const box = member && ['royal','neon','frost','nature','cosmic','halloween_candy_box','admin_ruang_mabar_box','christmas_snow_box'].includes(String(member.kotakNama || '')) ? String(member.kotakNama) : '';
            const nameHTML = `<span class="${nameClass}"${safeStyle}>${safeName}</span>`;
            return box ? `<span class="member-name-box-frame name-box-${box}">${nameHTML}</span>` : nameHTML;
        }

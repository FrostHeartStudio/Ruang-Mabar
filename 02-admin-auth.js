// Ruang Mabar module: 02-admin-auth.js
// Keep this file loaded in the order declared in index.html.
        // Tombol X: saat dashboard aktif, keluar dari sesi admin dan kembali ke tampilan redeem/login.
// X berikutnya (ketika belum login) menutup modal seperti biasa.
let isAdminGamepassSession = false;
let hasAdminSpecialAccess = false;
let pendingAdminSpecialCategory = 2;

function isActiveAdminGamepass(member) {
    if (!member || member.adminRuangMabar !== true) return false;
    const expiry = Number(member.adminRuangMabarExpiresAt || 0);
    return !expiry || expiry > Date.now();
}

async function openAdminModal() {
    await openModal('adminModal');
    let member = activeLoggedInMemberKey && globalMembersData[activeLoggedInMemberKey];
    if (activeLoggedInMemberKey) {
        try {
            const snapshot = await membersRef.child(activeLoggedInMemberKey).once('value');
            if (snapshot.exists()) { member = snapshot.val(); globalMembersData[activeLoggedInMemberKey] = member; }
        } catch (error) { console.error('Gagal memeriksa Gamepass Admin Ruang Mabar:', error); }
    }
    document.getElementById('admin-gamepass-access-sec').style.display = 'block';
    document.getElementById('redeem-code-sec').style.display = 'block';
    document.getElementById('admin-redeem-separator').style.display = 'block';
}

function prepareAdminDashboard() {
    renderArcadeLinks();
    document.getElementById('redeem-code-sec').style.display = 'none';
    document.getElementById('admin-redeem-separator').style.display = 'none';
    document.getElementById('admin-gamepass-access-sec').style.display = 'none';
    document.getElementById('admin-panel-sec').style.display = 'block';
    populateAdminMemberList(); populateAdminShopList(); populateAdminBuildingShopList(); populateAdminEventList();
    populateAdminChatList(); populateAdminArcadeList(); populateAdminCodeList(); refreshLoanOffers();
}

function enterAdminGamepassRoom() {
    const member = activeLoggedInMemberKey && globalMembersData[activeLoggedInMemberKey];
    if (!activeLoggedInMemberKey) {
        showResultPopup('Silakan login ke akun member terlebih dahulu.');
        return;
    }
    if (!isActiveAdminGamepass(member)) {
        showResultPopup('Gamepass Admin Ruang Mabar tidak aktif atau sudah kedaluwarsa.');
        document.getElementById('admin-gamepass-access-sec').style.display = 'block';
        return;
    }
    isAdminLoggedIn = true; isAdminGamepassSession = true; hasAdminSpecialAccess = false;
    prepareAdminDashboard(); switchAdminCategory(0);
}

function showAdminSpecialAccessDialog(requestedIndex) {
    pendingAdminSpecialCategory = Math.max(2, Number(requestedIndex) || 2);
    switchAdminCategory(1);
    const dialog = document.getElementById('admin-special-access-dialog');
    const input = document.getElementById('inputAdminSpecialAccessPass');
    if (input) input.value = '';
    if (dialog) dialog.style.display = 'flex';
    document.getElementById('admin-category-tab-2')?.focus();
}

function closeAdminSpecialAccess() {
    const dialog = document.getElementById('admin-special-access-dialog');
    if (dialog) dialog.style.display = 'none';
    const input = document.getElementById('inputAdminSpecialAccessPass');
    if (input) input.value = '';
    pendingAdminSpecialCategory = 2; switchAdminCategory(1);
}

function submitAdminSpecialAccess() {
    const input = document.getElementById('inputAdminSpecialAccessPass');
    if (input && input.value.trim() === 'PRMADMIN123') {
        hasAdminSpecialAccess = true;
        const target = pendingAdminSpecialCategory;
        document.getElementById('admin-special-access-dialog').style.display = 'none';
        input.value = ''; switchAdminCategory(target); return;
    }
    if (input) { input.value = ''; input.focus(); }
    alert('Password Admin salah. Akses Khusus di butuhkan.');
    switchAdminCategory(1);
}

function handleAdminModalClose() {
    const adminPanel = document.getElementById('admin-panel-sec');
    const specialDialog = document.getElementById('admin-special-access-dialog');
    if (specialDialog) specialDialog.style.display = 'none';
    if (isAdminLoggedIn || (adminPanel && adminPanel.style.display === 'block')) {
        isAdminLoggedIn = false; isAdminGamepassSession = false; hasAdminSpecialAccess = false; pendingAdminSpecialCategory = 2;
        if (adminPanel) adminPanel.style.display = 'none';
        document.getElementById('redeem-code-sec').style.display = 'block';
        document.getElementById('admin-redeem-separator').style.display = 'block';
        document.getElementById('admin-gamepass-access-sec').style.display = 'block';
        if (typeof switchAdminCategory === 'function') switchAdminCategory(0);
        return;
    }
    closeModal('adminModal');
}

// AUTH ADMIN & POPULATE ADMIN DATA
        function populateAdminMemberList() {
            const selectMember = document.getElementById('adminSelectMember');
            const selectAbsen = document.getElementById('adminAbsenMemberSelect');
            const deleteContainer = document.getElementById('admin-member-delete-list');
            
            if (selectMember) selectMember.innerHTML = '<option value="">-- Pilih Member --</option>';
            if (selectAbsen) selectAbsen.innerHTML = '<option value="">-- Pilih Member --</option>';
            if (deleteContainer) deleteContainer.innerHTML = '';

            Object.keys(globalMembersData).forEach(key => {
                const m = globalMembersData[key];
                if (selectMember) {
                    const opt = document.createElement('option');
                    opt.value = key;
                    opt.textContent = m.nama || key;
                    selectMember.appendChild(opt);
                }
                if (selectAbsen) {
                    const opt = document.createElement('option');
                    opt.value = key;
                    opt.textContent = m.nama || key;
                    selectAbsen.appendChild(opt);
                }
                if (deleteContainer) {
                    const row = document.createElement('div');
                    row.className = 'admin-member-row';
                    row.innerHTML = `<span><strong>${escapeHTML(m.nama)}</strong></span><button class="btn-del-mini" onclick="adminDeleteMember('${key}')">🗑️ Hapus</button>`;
                    deleteContainer.appendChild(row);
                }
            });
        }

        function updateAdminHighestRankFromStars() {
            const starsInput = document.getElementById('adminMemberBintangTertinggiSeasonLalu');
            const rankInput = document.getElementById('adminMemberRankTertinggiSeasonLalu');
            if (!starsInput || !rankInput) return;
            rankInput.value = getRankFromBintang(Number(starsInput.value || 0), 'Warrior');
        }

        function adminLoadMemberToForm() {
            const key = document.getElementById('adminSelectMember').value;
            if (!key || !globalMembersData[key]) {
                document.getElementById('adminMemberPin').value = '';
                document.getElementById('adminMemberRank').value = '';
                document.getElementById('adminMemberRankTertinggiSeasonLalu').value = '';
                document.getElementById('adminMemberBintangTertinggiSeasonLalu').value = 0;
                document.getElementById('adminMemberBintang').value = 0;
                document.getElementById('adminMemberDiamond').value = 0;
                document.getElementById('adminMemberLevel').value = 1;
                document.getElementById('adminMemberBoost').value = 1;
                return;
            }
            const m = globalMembersData[key];
            document.getElementById('adminMemberPin').value = m.pin || '';
            document.getElementById('adminMemberRank').value = m.rank || '';
            document.getElementById('adminMemberBintangTertinggiSeasonLalu').value = Number(m.bintangSeasonLalu ?? m.seasonLaluBintang ?? m.starsSeasonLalu ?? 0);
            updateAdminHighestRankFromStars();
            document.getElementById('adminMemberBintang').value = m.bintang || 0;
            document.getElementById('adminMemberDiamond').value = m.diamond || 0;
            document.getElementById('adminMemberLevel').value = m.level || 1;
            document.getElementById('adminMemberBoost').value = m.boost || 1;
        }

        function adminSaveMemberStats() {
            const key = document.getElementById('adminSelectMember').value;
            if (!key) {
                alert("Pilih member yang ingin diedit terlebih dahulu!");
                return;
            }
            const updates = {};
            updates[`members/${key}/rank`] = document.getElementById('adminMemberRank').value.trim();
            const highestStarsToSave = Math.max(0, Number(document.getElementById('adminMemberBintangTertinggiSeasonLalu').value || 0));
            updates[`members/${key}/rankTertinggiSeasonLalu`] = getRankFromBintang(highestStarsToSave, 'Warrior');
            updates[`members/${key}/bintangSeasonLalu`] = highestStarsToSave;
            updates[`members/${key}/bintang`] = Number(document.getElementById('adminMemberBintang').value || 0);
            updates[`members/${key}/diamond`] = Number(document.getElementById('adminMemberDiamond').value || 0);
            updates[`members/${key}/level`] = Number(document.getElementById('adminMemberLevel').value || 1);
            updates[`members/${key}/boost`] = Number(document.getElementById('adminMemberBoost').value || 1);

            alert("✅ Data member berhasil diperbarui!");
            database.ref().update(updates).catch(err => {
                alert("Gagal memperbarui member: " + err.message);
            });
        }

        function adminAddMember() {
            const name = prompt("Masukkan Nama Member Baru:");
            if (!name || !name.trim()) return;
            const newRef = membersRef.push();
            newRef.set({
                nama: name.trim(),
                pin: "1234",
                rank: "Warrior",
                bintang: 0,
                diamond: 0,
                level: 1,
                boost: 1,
                gelar: "-",
                bio: "Member Ruang Mabar",
                lencanaImmortal: false,
                lencanaProfil: ''
            });
            alert("✅ Member baru berhasil ditambahkan!");
        }

        function adminDeleteMember(key) {
            if (confirm("Yakin hapus member ini beserta datanya?")) {
                alert("✅ Member berhasil dihapus!");
                membersRef.child(key).remove();
            }
        }

        function redeemCodeReward() {
            if (!activeLoggedInMemberKey) {
                alert("Silakan login terlebih dahulu di tab Personalisasi sebelum klaim kode!");
                switchTab('personal');
                return;
            }

            const codeInput = document.getElementById('inputRedeemCode').value.trim().toUpperCase();
            document.getElementById('inputRedeemCode').value = '';
            if (!codeInput) {
                alert("Masukkan kode terlebih dahulu!");
                return;
            }

            const codeData = globalCodesData[codeInput];
            if (!codeData) {
                alert(" Kode tidak valid atau sudah kadaluarsa!");
                return;
            }

            const redeemMode = codeData.redeemMode || 'once';
            const member = globalMembersData[activeLoggedInMemberKey];
            const redeemedBy = codeData.redeemedBy || {};
            if (redeemedBy[activeLoggedInMemberKey]) {
                alert(" Kamu sudah pernah redeem kode ini! Kode hanya bisa digunakan 1x oleh akun yang sama.");
                return;
            }
            const updates = {};

            if (codeData.type === 'diamond') {
                updates[`members/${activeLoggedInMemberKey}/diamond`] = Number(member.diamond || 0) + Number(codeData.value);
            } else if (codeData.type === 'star') {
                updates[`members/${activeLoggedInMemberKey}/bintang`] = Number(member.bintang || 0) + Number(codeData.value);
            } else if (codeData.type === 'hiasan_nama') {
                addItemToInventory(updates, activeLoggedInMemberKey, member, { itemId: codeData.preset, itemType: 'Hiasan Nama' });
                stackItemDuration(updates, activeLoggedInMemberKey, member, codeData.preset, 7);
            } else if (codeData.type === 'hiasan_profil') {
                addItemToInventory(updates, activeLoggedInMemberKey, member, { itemId: codeData.preset, itemType: 'Hiasan Profil' });
                stackItemDuration(updates, activeLoggedInMemberKey, member, codeData.preset, 7);
            } else if (codeData.type === 'hiasan_detail_profil') {
                const unlockedDetail = getItemArray(member.unlockedHiasanDetailProfil);
                if (!unlockedDetail.includes(codeData.preset)) unlockedDetail.push(codeData.preset);
                updates[`members/${activeLoggedInMemberKey}/unlockedHiasanDetailProfil`] = unlockedDetail;
                stackItemDuration(updates, activeLoggedInMemberKey, member, codeData.preset, 7);
            } else if (codeData.type === 'kotak_nama') {
                const unlockedBoxes = getItemArray(member.unlockedKotakNama);
                if (!unlockedBoxes.includes(codeData.preset)) unlockedBoxes.push(codeData.preset);
                updates[`members/${activeLoggedInMemberKey}/unlockedKotakNama`] = unlockedBoxes;
                updates[`members/${activeLoggedInMemberKey}/kotakNama`] = codeData.preset;
                updates[`members/${activeLoggedInMemberKey}/itemExpiries/${codeData.preset}`] = null;
            } else if (codeData.type === 'lencana') {
                const unlockedBadges = getItemArray(member.unlockedBadges);
                if (!unlockedBadges.includes(codeData.preset)) unlockedBadges.push(codeData.preset);
                updates[`members/${activeLoggedInMemberKey}/unlockedBadges`] = unlockedBadges;
            } else if (codeData.type === 'vip_plus') {
                updates[`members/${activeLoggedInMemberKey}/isVip`] = true;
                updates[`members/${activeLoggedInMemberKey}/isVipPlus`] = true;
                updates[`members/${activeLoggedInMemberKey}/boost`] = Math.max(Number(member.boost || 1), 3);

                addItemToInventory(updates, activeLoggedInMemberKey, member, { itemId: 'vip_plus_gold', itemType: 'Hiasan Nama' });
                let unlockedP = getItemArray(member.unlockedHiasanProfil);
                unlockedP.push('vip_plus_gold');
                updates[`members/${activeLoggedInMemberKey}/unlockedHiasanProfil`] = unlockedP;
                updates[`members/${activeLoggedInMemberKey}/hiasanProfil`] = 'vip_plus_gold';
                updates[`members/${activeLoggedInMemberKey}/hiasanDetailProfil`] = 'vip_plus_gold';
                let unlockedDetail = getItemArray(member.unlockedHiasanDetailProfil);
                if (!unlockedDetail.includes('vip_plus_gold')) unlockedDetail.push('vip_plus_gold');
                updates[`members/${activeLoggedInMemberKey}/unlockedHiasanDetailProfil`] = unlockedDetail;

                let unlockedT = getItemArray(member.unlockedTitles);
                unlockedT.push('VIP Plus Member');
                updates[`members/${activeLoggedInMemberKey}/unlockedTitles`] = unlockedT;
                updates[`members/${activeLoggedInMemberKey}/gelar`] = 'VIP Plus Member';
            } else if (codeData.type === 'admin_ruang_mabar') {
                const title = 'Admin Ruang Mabar';
                const adminItems = [
                    ['unlockedHiasan', 'hiasanNama', 'admin_ruang_mabar_name'],
                    ['unlockedHiasanProfil', 'hiasanProfil', 'admin_ruang_mabar_profile'],
                    ['unlockedHiasanDetailProfil', 'hiasanDetailProfil', 'admin_ruang_mabar_detail'],
                    ['unlockedKotakNama', 'kotakNama', 'admin_ruang_mabar_box']
                ];
                const isCustomDuration = codeData.adminDurationType === 'custom';
                const days = isCustomDuration ? Number(codeData.adminDurationDays || 0) : 0;
                if (isCustomDuration && (!Number.isFinite(days) || days < 1)) { alert('Jumlah hari Admin Ruang Mabar tidak valid.'); return; }
                adminItems.forEach(([inventoryField, equippedField, itemId]) => {
                    const owned = getItemArray(member[inventoryField]);
                    if (!owned.includes(itemId)) owned.push(itemId);
                    updates['members/' + activeLoggedInMemberKey + '/' + inventoryField] = owned;
                    updates['members/' + activeLoggedInMemberKey + '/' + equippedField] = itemId;
                    if (isCustomDuration) {
                        const currentExpiry = Number(member.itemExpiries && member.itemExpiries[itemId] || 0);
                        updates['members/' + activeLoggedInMemberKey + '/itemExpiries/' + itemId] = Math.max(currentExpiry, Date.now()) + days * 86400000;
                    } else { updates['members/' + activeLoggedInMemberKey + '/itemExpiries/' + itemId] = null; }
                });
                const unlockedTitles = getItemArray(member.unlockedTitles);
                if (!unlockedTitles.includes(title)) unlockedTitles.push(title);
                updates['members/' + activeLoggedInMemberKey + '/unlockedTitles'] = unlockedTitles;
                updates['members/' + activeLoggedInMemberKey + '/gelar'] = title;
                if (isCustomDuration) {
                    const titleExpiry = Number(member.itemExpiries && member.itemExpiries[title] || 0);
                    updates['members/' + activeLoggedInMemberKey + '/itemExpiries/' + title] = Math.max(titleExpiry, Date.now()) + days * 86400000;
                } else { updates['members/' + activeLoggedInMemberKey + '/itemExpiries/' + title] = null; }
                updates['members/' + activeLoggedInMemberKey + '/boost'] = Math.max(Number(member.boost || 1), 3);
                updates['members/' + activeLoggedInMemberKey + '/adminRuangMabar'] = true;
                if (isCustomDuration) {
                    const currentPassExpiry = Number(member.adminRuangMabarExpiresAt || 0);
                    updates['members/' + activeLoggedInMemberKey + '/adminRuangMabarExpiresAt'] = Math.max(currentPassExpiry, Date.now()) + days * 86400000;
                } else { updates['members/' + activeLoggedInMemberKey + '/adminRuangMabarExpiresAt'] = null; }
            } else if (codeData.type === 'gelar') {
                const gelar = String(codeData.gelar || '').trim();
                if (gelar) {
                    const unlockedT = getItemArray(member.unlockedTitles);
                    unlockedT.push(gelar);
                    updates[`members/${activeLoggedInMemberKey}/unlockedTitles`] = unlockedT;
                    updates[`members/${activeLoggedInMemberKey}/gelar`] = gelar;
                }
            }

            if (redeemMode === 'once') {
                updates[`codes/${codeInput}`] = null;
            } else {
                updates[`codes/${codeInput}/redeemedBy/${activeLoggedInMemberKey}`] = true;
            }

            const modeText = redeemMode === 'unlimited' ? 'tak terbatas' : '1x';
            alert(`🎉 Berhasil klaim kode reward: ${codeData.label || codeInput}!\nMode redeem: ${modeText}.`);
            database.ref().update(updates);
        }


// Navigasi kategori panel admin: tombol tab + geser horizontal pada perangkat sentuh.
let activeAdminCategoryIndex = 0;
function switchAdminCategory(index) {
    const tabs = [...document.querySelectorAll('.admin-category-tab')];
    const panels = [...document.querySelectorAll('.admin-category-panel')];
    if (!tabs.length || !panels.length) return;
    const next = Math.max(0, Math.min(tabs.length - 1, Number(index) || 0));
    if (isAdminGamepassSession && !hasAdminSpecialAccess && next >= 2) {
        showAdminSpecialAccessDialog(next);
        return false;
    }
    activeAdminCategoryIndex = next;
    tabs.forEach((tab, i) => {
        const active = i === next; tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false'); tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel, i) => { const active = i === next; panel.classList.toggle('is-active', active); panel.hidden = !active; });
    tabs[next].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    return true;
}

document.addEventListener('DOMContentLoaded', () => {
    const stage = document.getElementById('adminCategoryStage');
    const nav = document.querySelector('.admin-category-nav');
    if (!stage) return;
    if (nav) nav.addEventListener('keydown', event => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next = Math.max(0, Math.min(nav.querySelectorAll('.admin-category-tab').length - 1, activeAdminCategoryIndex + (event.key === 'ArrowRight' ? 1 : -1)));
        const changed = switchAdminCategory(next);
        document.getElementById(`admin-category-tab-${changed === false ? 2 : next + 1}`)?.focus();
    });
    let startX = 0, startY = 0;
    stage.addEventListener('touchstart', event => {
        if (!event.touches || event.touches.length !== 1) return;
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', event => {
        if (!event.changedTouches || !event.changedTouches.length) return;
        const dx = event.changedTouches[0].clientX - startX;
        const dy = event.changedTouches[0].clientY - startY;
        if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
        switchAdminCategory(activeAdminCategoryIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
    stage.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') { event.preventDefault(); switchAdminCategory(activeAdminCategoryIndex + 1); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); switchAdminCategory(activeAdminCategoryIndex - 1); }
    });
});

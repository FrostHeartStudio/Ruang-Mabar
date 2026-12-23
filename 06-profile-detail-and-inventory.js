// Ruang Mabar module: 06-profile-detail-and-inventory.js
// Keep this file loaded in the order declared in index.html.
        // SISTEM PERTEMANAN DAN KOTAK MASUK
        let globalFriendRequestsData = {};
        let globalFriendsData = {};
        let friendRequestsListenerRef = null;
        let friendsListenerRef = null;
        let sentFriendRequestsListenerRef = null;
        let globalSentFriendRequestsData = {};
        let globalPrivateMessagesData = {};
        let privateMessagesListenerRef = null;
        let friendInboxListenerMemberKey = null;
        let friendInboxReadErrorShown = false;

        function showFriendInboxReadError(label, error) {
            console.error(label, error);
            if (friendInboxReadErrorShown) return;
            friendInboxReadErrorShown = true;
            showResultPopup('Data pertemanan tidak bisa dimuat. Periksa izin baca pada Rules Realtime Database.');
        }

        function stopFriendInboxListeners() {
            if (typeof stopPrivateChatSession === 'function') stopPrivateChatSession();
            if (typeof stopPrivateChatOverviewListener === 'function') stopPrivateChatOverviewListener();
            if (friendRequestsListenerRef) friendRequestsListenerRef.off('value');
            if (friendsListenerRef) friendsListenerRef.off('value');
            if (sentFriendRequestsListenerRef) sentFriendRequestsListenerRef.off('value');
            if (privateMessagesListenerRef) privateMessagesListenerRef.off('value');
            friendRequestsListenerRef = null;
            friendsListenerRef = null;
            sentFriendRequestsListenerRef = null;
            privateMessagesListenerRef = null;
            friendInboxListenerMemberKey = null;
            globalFriendRequestsData = {};
            globalFriendsData = {};
            globalSentFriendRequestsData = {};
            globalPrivateMessagesData = {};
            updateInboxBadges();
            renderPersonalFriends();
            if (typeof renderPrivateChatFriends === 'function') renderPrivateChatFriends();
        }

        function startFriendInboxListeners(memberKey) {
            if (!memberKey) { stopFriendInboxListeners(); return; }
            if (friendInboxListenerMemberKey === memberKey && friendRequestsListenerRef && friendsListenerRef && sentFriendRequestsListenerRef && privateMessagesListenerRef) return;
            stopFriendInboxListeners();
            friendInboxReadErrorShown = false;
            friendInboxListenerMemberKey = memberKey;
            if (typeof startPrivateChatOverviewListener === 'function') startPrivateChatOverviewListener(memberKey);
            friendRequestsListenerRef = database.ref('friends/requests/' + memberKey);
            friendsListenerRef = database.ref('friends/list/' + memberKey);
            sentFriendRequestsListenerRef = database.ref('friends/sent/' + memberKey);
            privateMessagesListenerRef = database.ref('friends/notifications/' + memberKey);
            privateMessagesListenerRef.on('value', snapshot => {
                globalPrivateMessagesData = snapshot.val() || {};
                renderFriendRequests();
                updateInboxBadges();
            }, error => showFriendInboxReadError('Gagal membaca pesan pribadi:', error));
            sentFriendRequestsListenerRef.on('value', snapshot => {
                globalSentFriendRequestsData = snapshot.val() || {};
                const detailKey = document.getElementById('profileDetailContent')?.dataset.memberKey;
                if (detailKey && document.getElementById('profileDetailModal')?.style.display === 'flex') renderProfileDetailModalContent(detailKey);
            }, error => showFriendInboxReadError('Gagal membaca status permintaan pertemanan:', error));
            friendRequestsListenerRef.on('value', snapshot => {
                globalFriendRequestsData = snapshot.val() || {};
                renderFriendRequests();
                updateInboxBadges();
                const detailKey = document.getElementById('profileDetailContent')?.dataset.memberKey;
                if (detailKey && document.getElementById('profileDetailModal')?.style.display === 'flex') renderProfileDetailModalContent(detailKey);
            }, error => showFriendInboxReadError('Gagal membaca permintaan pertemanan:', error));
            friendsListenerRef.on('value', snapshot => {
                globalFriendsData = snapshot.val() || {};
                if (typeof syncPrivateChatOverviewListeners === 'function') syncPrivateChatOverviewListeners(memberKey);
                renderPersonalFriends();
                if (typeof renderPrivateChatFriends === 'function') renderPrivateChatFriends();
                if (typeof renderQuestUI === 'function') renderQuestUI();
                updateInboxBadges();
                const detailKey = document.getElementById('profileDetailContent')?.dataset.memberKey;
                if (detailKey && document.getElementById('profileDetailModal')?.style.display === 'flex') renderProfileDetailModalContent(detailKey);
            }, error => showFriendInboxReadError('Gagal membaca daftar teman:', error));
        }

        function updateInboxBadges() {
            const member = activeLoggedInMemberKey && globalMembersData[activeLoggedInMemberKey];
            const readAnnouncements = member?.inboxReadAnnouncements || {};
            const hasUnreadAnnouncements = !!activeLoggedInMemberKey && Object.keys(globalEventsData || {}).some(key => !readAnnouncements[key]);
            const hasUnreadRequests = !!activeLoggedInMemberKey && Object.values(globalFriendRequestsData || {}).some(request => request && request.status === 'pending' && !request.seenAt);
            const hasUnreadPrivateMessages = !!activeLoggedInMemberKey && Object.values(globalPrivateMessagesData || {}).some(message => message && !message.seenAt);
            const headerDot = document.getElementById('inbox-header-dot');
            const announcementDot = document.getElementById('inbox-announcements-dot');
            const messageDot = document.getElementById('inbox-messages-dot');
            if (headerDot) headerDot.hidden = !(hasUnreadAnnouncements || hasUnreadRequests || hasUnreadPrivateMessages);
            if (announcementDot) announcementDot.hidden = !hasUnreadAnnouncements;
            if (messageDot) messageDot.hidden = !(hasUnreadRequests || hasUnreadPrivateMessages);
        }

        function openInformationInbox() {
            switchTab('information');
            if (document.getElementById('tab-information')?.classList.contains('active')) {
                document.querySelector('.information-icon-tab')?.classList.add('active');
            }
            switchInboxTab('announcements');
        }

        function switchInboxTab(tab) {
            if (!['announcements', 'messages'].includes(tab)) return;
            ['announcements', 'messages'].forEach(name => {
                const button = document.getElementById('inbox-tab-' + name);
                const panel = document.getElementById('inbox-panel-' + name);
                if (button) {
                    button.classList.toggle('active', name === tab);
                    button.setAttribute('aria-selected', String(name === tab));
                }
                if (panel) {
                    panel.classList.toggle('active', name === tab);
                    panel.hidden = name !== tab;
                }
            });
            if (tab === 'announcements' && activeLoggedInMemberKey) {
                const read = {};
                Object.keys(globalEventsData || {}).forEach(key => read[key] = true);
                if (Object.keys(read).length) membersRef.child(activeLoggedInMemberKey).child('inboxReadAnnouncements').update(read);
            }
            if (tab === 'messages' && activeLoggedInMemberKey) {
                const seen = {};
                Object.entries(globalFriendRequestsData || {}).forEach(([key, request]) => {
                    if (request && request.status === 'pending' && !request.seenAt) seen[key + '/seenAt'] = Date.now();
                });
                if (Object.keys(seen).length) friendRequestsListenerRef?.update(seen);
                const messageSeen = {};
                Object.entries(globalPrivateMessagesData || {}).forEach(([key, message]) => {
                    if (message && !message.seenAt) messageSeen[key + '/seenAt'] = Date.now();
                });
                if (Object.keys(messageSeen).length) privateMessagesListenerRef?.update(messageSeen);
            }
            updateInboxBadges();
        }

        function renderFriendRequests() {
            const container = document.getElementById('friend-request-list');
            if (!container) return;
            if (!activeLoggedInMemberKey) {
                container.innerHTML = '<div class="empty-notice">Login untuk melihat permintaan pertemanan.</div>';
                return;
            }
            const requests = Object.entries(globalFriendRequestsData || {}).filter(([, request]) => request && request.status === 'pending').map(([key, value]) => ({ kind: 'request', key, value, createdAt: Number(value.createdAt || 0) }));
            const messages = Object.entries(globalPrivateMessagesData || {}).filter(([, message]) => message).map(([key, value]) => ({ kind: 'message', key, value, createdAt: Number(value.createdAt || 0) }));
            const inboxItems = [...requests, ...messages].sort((a, b) => b.createdAt - a.createdAt);
            if (!inboxItems.length) {
                container.innerHTML = '<div class="empty-notice">Belum ada pesan atau permintaan pertemanan baru.</div>';
                return;
            }
            container.innerHTML = inboxItems.map(item => {
                if (item.kind === 'message') {
                    const message = item.value;
                    const sender = globalMembersData[message.fromKey] || {};
                    const name = sender.nama || sender.username || message.fromName || 'Player';
                    return `<article class="friend-request-card private-message-card${message.seenAt ? '' : ' is-unread'}"><div><div class="friend-request-name">👤 ${escapeHTML(name)}</div><small class="private-message-text">${escapeHTML(message.message || 'Permintaan pertemananmu telah diterima.')}</small></div><small class="private-message-status">${message.seenAt ? 'Sudah dibaca' : 'Baru'}</small></article>`;
                }
                const requesterKey = item.key;
                const request = item.value;
                const requester = globalMembersData[requesterKey] || {};
                const name = requester.nama || requester.username || request.fromName || 'Player';
                return `<article class="friend-request-card"><div><div class="friend-request-name">👤 ${escapeHTML(name)}</div><small style="color:#64748b;">Mengirim permintaan pertemanan</small></div><div class="friend-request-actions"><button type="button" class="friend-request-accept" onclick="acceptFriendRequest('${requesterKey}')">Terima</button><button type="button" class="friend-request-reject" onclick="rejectFriendRequest('${requesterKey}')">Tolak</button></div></article>`;
            }).join('');
        }

        function renderPersonalFriends() {
            const container = document.getElementById('personal-friends-list');
            if (!container) return;
            if (!activeLoggedInMemberKey) {
                container.innerHTML = '<div class="empty-notice">Login untuk melihat daftar teman.</div>';
                return;
            }
            const friendKeys = Object.keys(globalFriendsData || {}).filter(key => globalFriendsData[key]);
            if (!friendKeys.length) {
                container.innerHTML = '<div class="empty-notice">Kamu belum memiliki teman.</div>';
                return;
            }
            container.innerHTML = friendKeys.map(key => {
                const friend = globalMembersData[key] || {};
                const name = friend.nama || friend.username || 'Player';
                return `<article class="personal-friend-card"><div class="personal-friend-name">👤 ${escapeHTML(name)}</div><div class="personal-friend-actions"><button type="button" class="personal-friend-view" onclick="openProfileDetailModal('${key}')">Lihat Profil</button><button type="button" class="personal-friend-remove" onclick="removeFriend('${key}')">Hapus Teman</button></div></article>`;
            }).join('');
        }

        async function sendFriendRequest(targetKey) {
            if (!activeLoggedInMemberKey) { showResultPopup('Login terlebih dahulu untuk menambahkan teman.'); return; }
            if (!targetKey || targetKey === activeLoggedInMemberKey || !globalMembersData[targetKey]) return;
            if (globalFriendsData[targetKey]) { await removeFriend(targetKey); return; }

            const existing = globalSentFriendRequestsData[targetKey];
            if (existing && existing.status === 'pending') {
                await cancelFriendRequest(targetKey);
                return;
            }

            const reverse = globalFriendRequestsData[targetKey];
            if (reverse && reverse.status === 'pending') {
                showResultPopup('Player ini sudah mengirim permintaan. Silakan cek tab Pesan.');
                return;
            }

            const sender = globalMembersData[activeLoggedInMemberKey] || {};
            const createdAt = Date.now();
            const updates = {};
            updates['friends/requests/' + targetKey + '/' + activeLoggedInMemberKey] = {
                fromKey: activeLoggedInMemberKey,
                fromName: sender.nama || sender.username || 'Player',
                createdAt,
                status: 'pending',
                seenAt: null
            };
            updates['friends/sent/' + activeLoggedInMemberKey + '/' + targetKey] = { createdAt, status: 'pending' };

            try {
                await database.ref().update(updates);
                globalSentFriendRequestsData[targetKey] = { createdAt, status: 'pending' };
                renderProfileDetailModalContent(targetKey);
                updateInboxBadges();
                showResultPopup('Permintaan Terkirim', 'Berhasil');
            } catch (error) {
                console.error('Gagal mengirim permintaan pertemanan:', error);
                const reason = error && error.code === 'PERMISSION_DENIED'
                    ? 'Firebase menolak penyimpanan permintaan pertemanan (PERMISSION_DENIED). Periksa Rules Realtime Database.'
                    : 'Permintaan pertemanan gagal dikirim. Periksa koneksi lalu coba lagi.';
                showResultPopup(reason);
            }
        }

        async function cancelFriendRequest(targetKey) {
            if (!activeLoggedInMemberKey || !targetKey) return;
            const updates = {};
            updates['friends/requests/' + targetKey + '/' + activeLoggedInMemberKey] = null;
            updates['friends/sent/' + activeLoggedInMemberKey + '/' + targetKey] = null;
            try {
                await database.ref().update(updates);
                delete globalSentFriendRequestsData[targetKey];
                renderProfileDetailModalContent(targetKey);
                updateInboxBadges();
            } catch (error) {
                console.error('Gagal membatalkan permintaan pertemanan:', error);
                showResultPopup(error && error.code === 'PERMISSION_DENIED'
                    ? 'Firebase menolak pembatalan permintaan (PERMISSION_DENIED). Periksa Rules Realtime Database.'
                    : 'Permintaan tidak bisa dibatalkan. Periksa koneksi lalu coba lagi.');
            }
        }

        async function acceptFriendRequest(requesterKey) {
            if (!activeLoggedInMemberKey || !requesterKey) return;
            const requestRef = database.ref('friends/requests/' + activeLoggedInMemberKey + '/' + requesterKey);
            const snapshot = await requestRef.once('value');
            if (!snapshot.exists() || snapshot.val()?.status !== 'pending') return;
            if (!globalMembersData[requesterKey]) { showResultPopup('Akun pengirim sudah tidak tersedia.'); return; }
            const updates = {};
            updates['friends/list/' + activeLoggedInMemberKey + '/' + requesterKey] = true;
            updates['friends/list/' + requesterKey + '/' + activeLoggedInMemberKey] = true;
            updates['friends/requests/' + activeLoggedInMemberKey + '/' + requesterKey] = null;
            updates['friends/requests/' + requesterKey + '/' + activeLoggedInMemberKey] = null;
            updates['friends/sent/' + requesterKey + '/' + activeLoggedInMemberKey] = null;
            updates['friends/sent/' + activeLoggedInMemberKey + '/' + requesterKey] = null;
            const privateMessageKey = database.ref('friends/notifications/' + requesterKey).push().key;
            const acceptingMember = globalMembersData[activeLoggedInMemberKey] || {};
            updates['friends/notifications/' + requesterKey + '/' + privateMessageKey] = {
                type: 'friend_accepted',
                fromKey: activeLoggedInMemberKey,
                fromName: acceptingMember.nama || acceptingMember.username || 'Player',
                message: 'telah menerima permintaan pertemananmu. Kalian sekarang berteman!',
                createdAt: Date.now(),
                seenAt: null
            };
            try {
                await database.ref().update(updates);
                showResultPopup('Permintaan diterima. Kalian sekarang berteman!');
            } catch (error) {
                console.error('Gagal menerima permintaan pertemanan:', error);
                showResultPopup(error && error.code === 'PERMISSION_DENIED'
                    ? 'Firebase menolak konfirmasi pertemanan (PERMISSION_DENIED). Periksa Rules Realtime Database.'
                    : 'Permintaan tidak bisa diterima. Periksa koneksi lalu coba lagi.');
            }
        }

        async function rejectFriendRequest(requesterKey) {
            if (!activeLoggedInMemberKey || !requesterKey) return;
            const updates = {};
            updates['friends/requests/' + activeLoggedInMemberKey + '/' + requesterKey] = null;
            updates['friends/requests/' + requesterKey + '/' + activeLoggedInMemberKey] = null;
            updates['friends/sent/' + requesterKey + '/' + activeLoggedInMemberKey] = null;
            updates['friends/sent/' + activeLoggedInMemberKey + '/' + requesterKey] = null;
            try {
                await database.ref().update(updates);
                showResultPopup('Permintaan pertemanan ditolak.');
            } catch (error) {
                console.error('Gagal menolak permintaan pertemanan:', error);
                showResultPopup(error && error.code === 'PERMISSION_DENIED'
                    ? 'Firebase menolak penolakan permintaan (PERMISSION_DENIED). Periksa Rules Realtime Database.'
                    : 'Permintaan tidak bisa ditolak. Periksa koneksi lalu coba lagi.');
            }
        }

        async function removeFriend(friendKey) {
            if (!activeLoggedInMemberKey || !friendKey || !globalFriendsData[friendKey]) return;
            const updates = {};
            updates['friends/list/' + activeLoggedInMemberKey + '/' + friendKey] = null;
            updates['friends/list/' + friendKey + '/' + activeLoggedInMemberKey] = null;
            try {
                await database.ref().update(updates);
                delete globalFriendsData[friendKey];
                renderProfileDetailModalContent(friendKey);
                renderPersonalFriends();
                showResultPopup('Teman berhasil dihapus.');
            } catch (error) {
                console.error('Gagal menghapus teman:', error);
                showResultPopup(error && error.code === 'PERMISSION_DENIED'
                    ? 'Firebase menolak penghapusan teman (PERMISSION_DENIED). Periksa Rules Realtime Database.'
                    : 'Teman tidak bisa dihapus. Periksa koneksi lalu coba lagi.');
            }
        }

        function renderFriendActionButton(targetKey) {
            if (!activeLoggedInMemberKey || targetKey === activeLoggedInMemberKey) return '';
            const isFriend = !!globalFriendsData[targetKey];
            const isPending = !!(globalSentFriendRequestsData[targetKey] && globalSentFriendRequestsData[targetKey].status === 'pending');
            const isMinus = isFriend || isPending;
            const title = isFriend ? 'Hapus dari daftar teman' : (isPending ? 'Batalkan permintaan pertemanan' : 'Tambah teman');
            const stateClass = isFriend ? ' is-friend' : (isPending ? ' is-pending' : '');
            // Simbol + / − diberi jarak lebih lebar dari ikon orang agar tidak terlihat menempel.
            const actionIcon = isMinus
                ? '<circle cx="16.5" cy="6.5" r="3.2"></circle><path d="M10 20.5c.5-3.6 2.7-5.5 6.5-5.5s6 1.9 6.5 5.5"></path><path d="M2.5 15.8h4.2"></path>'
                : '<circle cx="16.5" cy="6.5" r="3.2"></circle><path d="M10 20.5c.5-3.6 2.7-5.5 6.5-5.5s6 1.9 6.5 5.5"></path><path d="M4.6 13.7v4.2M2.5 15.8h4.2"></path>';
            return `<button type="button" class="profile-friend-action${stateClass}" onclick="event.stopPropagation();sendFriendRequest('${targetKey}')" aria-label="${title}" aria-pressed="${isMinus}" title="${title}"><svg viewBox="0 0 24 24" aria-hidden="true">${actionIcon}</svg></button>`;
        }

        // Ikon Foto Profil hanya dirender pada Detail Profil. Semua artwork berupa SVG inline lokal.
        function renderFotoProfilIcon(iconId) {
            const icons = {
                aurora_cat: { name: 'Kucing Aurora', svg: '<circle cx="32" cy="32" r="29" fill="url(#auroraBg)"/><path d="M13 26 16 10l12 9h8l12-9 3 16v10c0 12-8 20-19 20S13 48 13 36Z" fill="#d9f7ff"/><path d="M20 35q4-5 8 0M36 35q4-5 8 0" fill="none" stroke="#244b73" stroke-width="3" stroke-linecap="round"/><path d="M28 43q4 4 8 0" fill="none" stroke="#d977a8" stroke-width="2.5" stroke-linecap="round"/><path d="M31 38h2l-1 2Z" fill="#d977a8"/><path d="M8 47q8-8 15-3m33 3q-8-8-15-3" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>' },
                frost_owl: { name: 'Burung Hantu Frost', svg: '<circle cx="32" cy="32" r="29" fill="url(#frostBg)"/><path d="M13 25 17 9l12 10h6L47 9l4 16v13c0 13-8 20-19 20S13 51 13 38Z" fill="#e7f6ff"/><circle cx="24" cy="33" r="7" fill="#fff"/><circle cx="40" cy="33" r="7" fill="#fff"/><circle cx="24" cy="33" r="3" fill="#23527a"/><circle cx="40" cy="33" r="3" fill="#23527a"/><path d="m29 42 3-4 3 4-3 4Z" fill="#e6a23c"/><path d="M19 48q13 8 26 0" fill="none" stroke="#8fc9e8" stroke-width="3" stroke-linecap="round"/>' },
                ember_fox: { name: 'Rubah Ember', svg: '<circle cx="32" cy="32" r="29" fill="url(#emberBg)"/><path d="M10 30 15 8l16 12h2L49 8l5 22c0 17-9 26-22 26S10 47 10 30Z" fill="#f28b48"/><path d="M16 28 19 15l10 8M48 28 45 15l-10 8" fill="#ffe0b5"/><path d="M17 37q6-9 13 0M34 37q7-9 13 0" fill="none" stroke="#6b321f" stroke-width="3" stroke-linecap="round"/><path d="M27 43q5 5 10 0l-5-4Z" fill="#fff1dc"/><path d="M30 40h4l-2 3Z" fill="#6b321f"/><path d="M25 49q7 5 14 0" fill="none" stroke="#fff1dc" stroke-width="3" stroke-linecap="round"/>' }
            };
            const selected = icons[iconId];
            if (!selected) return '<div role="img" aria-label="Foto profil default tanpa gambar" style="width:76px;height:76px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:rgba(148,163,184,.14);border:2px dashed #94a3b8;color:#94a3b8;"><svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true"><circle cx="32" cy="22" r="11" fill="currentColor"/><path d="M10 56c2-13 10-19 22-19s20 6 22 19" fill="currentColor"/></svg></div>';
            const gradients = iconId === 'aurora_cat' ? '<linearGradient id="auroraBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#164e63"/><stop offset=".55" stop-color="#6366f1"/><stop offset="1" stop-color="#a5f3fc"/></linearGradient>' : iconId === 'frost_owl' ? '<linearGradient id="frostBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0c4a6e"/><stop offset=".55" stop-color="#38bdf8"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient>' : '<linearGradient id="emberBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7c2d12"/><stop offset=".55" stop-color="#f97316"/><stop offset="1" stop-color="#fed7aa"/></linearGradient>';
            return `<div role="img" aria-label="Foto profil: ${selected.name}" title="${selected.name}" style="width:76px;height:76px;margin:0 auto 12px;border-radius:50%;overflow:hidden;border:3px solid rgba(255,255,255,.9);box-shadow:0 4px 16px rgba(15,23,42,.25);"><svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><defs>${gradients}</defs>${selected.svg}</svg></div>`;
        }

        // BUKA DETAIL PROFIL MODAL DENGAN MASA AKTIF SHINY DAN EMOJI VARIATIF
        function renderProfileDetailModalContent(key) {
            const member = globalMembersData[key];
            if (!member) return;

            const content = document.getElementById('profileDetailContent');
            if (!content) return;
            const detailRenderSignature = JSON.stringify({
                member,
                isFriend: !!globalFriendsData[key],
                sentRequestStatus: globalSentFriendRequestsData[key]?.status || ''
            });
            if (content.dataset.memberKey === key && content.dataset.renderSignature === detailRenderSignature) return;
            const previousDetailShell = content.querySelector('.profile-detail-friend-shell');
            const detailWasVisible = !!previousDetailShell?.classList.contains('is-revealed');
            if (typeof profileCardRevealObserver !== 'undefined' && profileCardRevealObserver && previousDetailShell) {
                profileCardRevealObserver.unobserve(previousDetailShell);
            }
            content.dataset.memberKey = key;
            content.dataset.renderSignature = detailRenderSignature;

            let nameClass = "member-name";
            if (member.hiasanNama === 'vip_plus_gold' && hasActiveVipPlus(member)) {
                nameClass = "member-name name-vip-plus-gold";
            } else if (member.hiasanNama === 'vip_gold') {
                nameClass = "member-name name-gold-shiny";
            } else if (member.hiasanNama === 'limited_shiny') {
                nameClass = "member-name name-green-shiny";
            } else if (member.hiasanNama === 'spesial_ungu') {
                nameClass = "member-name name-purple-shiny";
            } else if (member.hiasanNama === 'keberuntungan') {
                nameClass = "member-name name-red-shiny";
            } else if (member.hiasanNama === 'terpilih') {
                nameClass = "member-name name-diamond-shiny";
            }
            else if (String(member.hiasanNama || '').trim() === 'admin_ruang_mabar_name') {
                nameClass = "member-name name-vip-plus-gold";
            } else if (hiasanNamaClassMap[member.hiasanNama]) {
                nameClass = "member-name " + hiasanNamaClassMap[member.hiasanNama];
            }

            let hiasanNamaText = 'Default';
            if (member.hiasanNama && hiasanNamaMap[member.hiasanNama]) {
                hiasanNamaText = hiasanNamaMap[member.hiasanNama];
            } else if (member.hiasanNama && member.hiasanNama !== 'default') {
                hiasanNamaText = member.hiasanNama;
            }

            let hiasanProfilText = 'Default (Putih)';
            if (member.hiasanProfil && hiasanProfilMap[member.hiasanProfil]) {
                hiasanProfilText = hiasanProfilMap[member.hiasanProfil];
            } else if (member.hiasanProfil && member.hiasanProfil !== 'default') {
                hiasanProfilText = member.hiasanProfil;
            }

            const calculatedRank = getRankFromBintang(member.bintang, member.rank);

            const durationEntries = getCompactProfileDurationEntries(member);
            let durationItemsHTML = durationEntries.map(({ itemId, itemName, exp }) => {
                const timeStr = formatProfileDurationRemaining(exp);
                const emoji = getItemDurationEmoji(itemId);
                const shinyClass = getItemDurationShinyClass(itemId);
                return `<div style="margin-bottom:6px;font-size:.88rem;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                    <span class="${shinyClass}">${emoji} ${escapeHTML(itemName)}</span>
                    <span class="${shinyClass}" style="white-space:nowrap;">${timeStr}</span>
                </div>`;
            }).join('');
            if (!durationItemsHTML) durationItemsHTML = `<div style="color:#64748b;font-style:italic;font-size:.85rem;">Tidak ada hiasan/status berdurasi</div>`;

            let isGelarVipPlus = (member.gelar && member.gelar.toLowerCase().includes('vip plus'));
            let isGelarVip = (member.gelar && member.gelar.toLowerCase().includes('vip'));
            const isAdminRuangMabar = String(member.gelar || "").trim().toLowerCase() === "admin ruang mabar";
            const gelarClass = String(member.gelar || "").toLowerCase() === "tukang gacha" ? "member-gelar vip-plus" : (String(member.gelar || "").toLowerCase() === "best friend" ? "member-gelar best-friend" : (isAdminRuangMabar ? "member-gelar vip-plus" : (isGelarVipPlus ? "member-gelar vip-plus" : (isGelarVip ? "member-gelar vip" : "member-gelar"))));
            const gelarLabel = isAdminRuangMabar ? "Admin" : member.gelar;
            const gelarHTML = (member.gelar && member.gelar !== '-') ? `<span class="${gelarClass}">${escapeHTML(gelarLabel)}</span>` : '<span style="color:#94a3b8;">-</span>';
            const presenceDisplay = getMemberPresenceDisplay(member);
            const statusHTML = '<div style="margin-top: 8px; font-size: 0.88rem; font-weight: 700; color: ' + presenceDisplay.color + ';">' + presenceDisplay.icon + ' ' + escapeHTML(presenceDisplay.label) + '</div>';

            const activeDetailId = member.hiasanDetailProfil || 'default';
            let hiasanDetailText = 'Default (Putih)';
            if (activeDetailId !== 'default' && hiasanDetailProfilMap[activeDetailId]) {
                hiasanDetailText = hiasanDetailProfilMap[activeDetailId];
            } else if (activeDetailId !== 'default') {
                hiasanDetailText = activeDetailId;
            }
            const detailClass = activeDetailId === 'vip_plus_gold' && !hasActiveVipPlus(member) ? '' : (hiasanDetailClassMap[activeDetailId] || '');
            const detailCardStart = `<div class="profile-detail-friend-shell ${detailClass}">`;
            const detailCardEnd = '</div>';

            const fotoProfilHTML = renderFotoProfilIcon(member.fotoProfil);

            content.innerHTML = `
                ${detailCardStart}
                ${renderFriendActionButton(key)}
                <div style="text-align: center; margin-bottom: 16px;">
                    ${fotoProfilHTML}
                    <h3 style="font-size: 1.2rem; margin-bottom: 4px;">
                        ${renderPlayerNameWithBox(member, nameClass, member.nama || 'Anggota', 'font-size:1.25rem;')}
                    </h3>
                    <div>Gelar: ${gelarHTML}</div>
                    ${statusHTML}
                </div>

                <div class="stats-grid profile-detail-stats" style="margin-bottom: 16px;">
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">🏆</span><span>${escapeHTML(calculatedRank)}</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">⭐</span><span>${member.bintang || 0}</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">💎</span><span>${Number(member.diamond || 0).toLocaleString('id-ID')}</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">⚡</span><span>${member.boost || 1}x</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">📊</span><span>${member.level || 1}</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">🎮</span><span>${escapeHTML(member.gameKesukaan || '-')}</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">🏅</span><span>${escapeHTML(getRankFromBintang(Number(member.bintangSeasonLalu ?? member.seasonLaluBintang ?? member.starsSeasonLalu ?? 0), 'Warrior'))}</span></div>
                    <div class="stat-item"><span class="profile-detail-stat-icon" aria-hidden="true">🌟</span><span>${escapeHTML(String(member.bintangSeasonLalu ?? member.seasonLaluBintang ?? member.starsSeasonLalu ?? 0))}</span></div>
                </div>

                <div style="background: #f8fafc; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 14px;">
                    <div style="font-weight: 600; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">📝 Bio:</div>
                    <div style="font-size: 0.85rem; color: #64748b; font-style: italic;">${escapeHTML(member.bio || '-')}</div>
                </div>

                <div style="background: #f8fafc; padding: 12px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 14px;">
                    <div style="font-weight: 600; font-size: 0.85rem; color: #334155; margin-bottom: 6px;">🎨 Hiasan Digunakan:</div>
                    <div style="font-size: 0.82rem; color: #475569; display: flex; flex-direction: column; gap: 4px;">
                        <div>✨ Hiasan Nama: <strong>${escapeHTML(hiasanNamaText)}</strong></div>
                        <div>🖼️ Hiasan Profil: <strong>${escapeHTML(hiasanProfilText)}</strong></div>
                        <div>🎨 Hiasan Detail Profil: <strong>${escapeHTML(hiasanDetailText)}</strong></div>
                    </div>
                </div>

                <div style="background: #f8fafc; padding: 12px; border-radius: 12px; border: 1px solid #cbd5e1;">
                    <div style="font-weight: 700; font-size: 0.88rem; color: #0f172a; margin-bottom: 8px;">⏳ Hiasan & Status Berdurasi</div>
                    <div>
                        ${durationItemsHTML}
                    </div>
                </div>
                ${detailCardEnd}
            `;

            const detailShell = content.querySelector('.profile-detail-friend-shell');
            if (typeof observeProfileScrollReveal === 'function') observeProfileScrollReveal(detailShell, detailWasVisible);

            const detailModal = document.getElementById('profileDetailModal');
            if (detailModal) {
                detailModal.style.display = 'flex';
                detailModal.style.zIndex = '10000';
            }
        }

        // RENDER INVENTORY SESUAI FORMAT YANG DIMINTA
        function hasActiveVipPlus(member) {
            if (!member) return false;
            const exp = Number(member.itemExpiries && member.itemExpiries.vip_plus_gold || 0);
            // Expiry yang tercatat harus masih aktif; tanpa expiry berarti permanen jika dimiliki.
            if (exp) return exp > Date.now();
            return !!member.isVipPlus || getItemArray(member.unlockedHiasan).includes('vip_plus_gold') || getItemArray(member.unlockedHiasanProfil).includes('vip_plus_gold') || getItemArray(member.unlockedHiasanDetailProfil).includes('vip_plus_gold');
        }

        function isItemAvailable(member, itemId) {
            if (!member || !itemId) return false;
            const expiries = member.itemExpiries || {};
            const exp = Number(expiries[itemId] || 0);
            return !exp || exp > Date.now();
        }

        function clearExpiredVipPlusState(updates, memberKey, member) {
            if (!member || !member.isVipPlus) return;
            const exp = Number(member.itemExpiries && member.itemExpiries.vip_plus_gold || 0);
            if (exp && exp <= Date.now()) {
                updates[`members/${memberKey}/isVip`] = false;
                updates[`members/${memberKey}/isVipPlus`] = false;
                updates[`members/${memberKey}/boost`] = Math.max(1, Math.min(Number(member.boost || 1), 2));
                if (member.hiasanNama === 'vip_plus_gold') updates[`members/${memberKey}/hiasanNama`] = 'default';
                if (member.hiasanProfil === 'vip_plus_gold') updates[`members/${memberKey}/hiasanProfil`] = 'default';
                if (member.hiasanDetailProfil === 'vip_plus_gold') updates[`members/${memberKey}/hiasanDetailProfil`] = 'default';
                if (member.gelar === 'VIP Plus Member') updates[`members/${memberKey}/gelar`] = '-';
            }
        }

        function getGalleryInventory(member) {
            if (!member) return [];
            const result = [];
            const addCategory = (prefix, field, nameMap) => {
                const counts = getItemCounts(getItemArray(member[field]).filter(id => isItemAvailable(member, id)));
                Object.keys(counts).forEach(id => result.push({ key: `${prefix}:${id}`, name: nameMap[id] || id, count: counts[id] }));
            };
            addCategory('nama', 'unlockedHiasan', hiasanNamaMap);
            addCategory('profil', 'unlockedHiasanProfil', hiasanProfilMap);
            addCategory('detail', 'unlockedHiasanDetailProfil', hiasanDetailProfilMap);
            addCategory('kotak', 'unlockedKotakNama', { royal: 'Kotak Nama Royal', neon: 'Kotak Nama Neon', frost: 'Kotak Nama Frost', nature: 'Kotak Nama Nature', cosmic: 'Kotak Nama Cosmic', halloween_candy_box: 'Candy Basket', admin_ruang_mabar_box: 'Kotak Nama Admin Ruang Mabar', christmas_snow_box: 'Kotak Nama Frost Noel' });
            addCategory('gelar', 'unlockedTitles', {});
            const ticketCount = Math.max(0, Number(member.playTickets || 0));
            if (ticketCount > 0) result.push({ key: 'item:play_ticket', name: 'Play Tiket', count: ticketCount });
            addCategory('lencana', 'unlockedBadges', { immortal: 'Immortal', demon_king: 'Demon King', first_season: 'First Season', halloween_candy_hunter: 'Candy Hunter' });
            if (member.isVip || hasActiveVipPlus(member)) result.push({ key: 'status:vip', name: hasActiveVipPlus(member) ? 'VIP Plus Member Status' : 'VIP Member Status', count: 1 });
            if (member.adminRuangMabar) result.push({ key: 'status:admin-ruang-mabar', name: 'Gamepass Admin Ruang Mabar', count: 1 });
            return result;
        }

        function refreshGalleryOptionChecks(select) {
            if (!select) return;
            Array.from(select.options).forEach(option => {
                const baseText = (option.dataset.baseLabel || option.textContent).replace(/^✓\s*/, '');
                option.dataset.baseLabel = baseText;
                option.textContent = `${option.selected ? '✓ ' : '　'}${baseText}`;
            });
        }

        function limitGallerySelection(select) {
            const selected = Array.from(select.options).filter(option => option.selected);
            if (selected.length > 10) {
                selected.slice(10).forEach(option => option.selected = false);
                showResultPopup('Galeri hanya bisa menampilkan maksimal 10 item.');
            }
            refreshGalleryOptionChecks(select);
        }

        function openPlayerGallery(key) {
            const member = globalMembersData[key];
            const content = document.getElementById('playerGalleryContent');
            if (!member || !content) return;
            const inventory = getGalleryInventory(member);
            const selected = Array.isArray(member.galleryItems) ? member.galleryItems : [];
            const selectedItems = selected.map(k => inventory.find(item => item.key === k)).filter(Boolean);
            content.innerHTML = selectedItems.length ? selectedItems.map(item => {
                const itemId = item.key.split(':').pop();
                const shinyClass = getItemDurationShinyClass(itemId);
                const emoji = getItemDurationEmoji(itemId);
                return `<div style="font-size:.85rem;font-weight:700;margin-top:4px;display:flex;align-items:center;gap:4px;"><span class="${shinyClass}">${emoji} ${escapeHTML(item.name)} (${item.count}x)</span></div>`;
            }).join('') : '<div style="font-size:.88rem;color:#64748b;text-align:center;padding:12px;">Belum ada item yang dipajang.</div>';
            const modal = document.getElementById('playerGalleryModal');
            modal.style.display = 'flex';
            modal.style.zIndex = '10001';
        }

        function updateMemberPersonalView(member) {
            if (!member) return;
            activeLoggedInMemberKey = activeLoggedInMemberKey || document.getElementById('selectMemberSelf').value;
            const expiredVipUpdates = {};
            clearExpiredVipPlusState(expiredVipUpdates, activeLoggedInMemberKey, member);
            if (Object.keys(expiredVipUpdates).length) database.ref().update(expiredVipUpdates);

            document.getElementById('editSelfNama').value = member.nama || '';
            const fotoProfilSelect = document.getElementById('editSelfFotoProfilSelect');
            if (fotoProfilSelect) {
                const fotoProfilOptions = ['default', 'aurora_cat', 'frost_owl', 'ember_fox'];
                fotoProfilSelect.value = fotoProfilOptions.includes(member.fotoProfil) ? member.fotoProfil : 'default';
            }
            const hiasanDetailProfilSelect = document.getElementById('editSelfHiasanDetailProfilSelect');
            if (hiasanDetailProfilSelect) {
                hiasanDetailProfilSelect.innerHTML = '<option value="default">Default (Putih)</option>';
                const unlockedDetail = [...new Set(getItemArray(member.unlockedHiasanDetailProfil).filter(id => isItemAvailable(member, id)))];
                unlockedDetail.forEach(id => {
                    const opt = document.createElement('option');
                    opt.value = id;
                    opt.textContent = hiasanDetailProfilMap[id] || id;
                    if (id === 'vip_plus_gold' && !hasActiveVipPlus(member)) opt.disabled = true;
                    hiasanDetailProfilSelect.appendChild(opt);
                });
                hiasanDetailProfilSelect.value = unlockedDetail.includes(member.hiasanDetailProfil) ? member.hiasanDetailProfil : 'default';
            }
            document.getElementById('editSelfBio').value = member.bio || '';
            document.getElementById('editSelfGameKesukaan').value = member.gameKesukaan || '';

            const badgeSelect = document.getElementById('editSelfBadgeSelect');
            if (badgeSelect) {
                badgeSelect.innerHTML = '<option value="">-- Tanpa Lencana --</option>';
                const badgeCatalog = {
                    immortal: '🏅 Immortal',
                    demon_king: '🌙 Demon King',
                    first_season: '🌟 First Season',
                    halloween_candy_hunter: '🍬 Candy Hunter'
                };
                const earnedBadges = [...new Set(getItemArray(member.unlockedBadges))];
                const legacyBadges = Array.isArray(member.lencanaProfil) ? member.lencanaProfil : (member.lencanaProfil ? [member.lencanaProfil] : (member.lencanaImmortal ? ['immortal'] : []));
                [...new Set([...earnedBadges, ...legacyBadges, ...(member.lencanaImmortal ? ['immortal'] : [])])].filter(id => badgeCatalog[id]).forEach(id => {
                    const opt = document.createElement('option');
                    opt.value = id;
                    opt.textContent = badgeCatalog[id];
                    badgeSelect.appendChild(opt);
                });
                const selectedBadge = Array.isArray(member.lencanaDitampilkan) ? (member.lencanaDitampilkan[0] || '') : (member.lencanaDitampilkan ?? (Array.isArray(member.lencanaProfil) ? (member.lencanaProfil[0] || '') : (member.lencanaProfil || (member.lencanaImmortal ? 'immortal' : ''))));
                badgeSelect.value = [...badgeSelect.options].some(opt => opt.value === selectedBadge) ? selectedBadge : '';
            }

            const gallerySelect = document.getElementById('editSelfGalleryItems');
            if (gallerySelect) {
                const galleryInventory = getGalleryInventory(member);
                const selectedGalleryItems = Array.isArray(member.galleryItems) ? member.galleryItems : [];
                gallerySelect.innerHTML = '';
                galleryInventory.forEach(item => {
                    const opt = document.createElement('option');
                    opt.value = item.key;
                    opt.dataset.baseLabel = `${item.name} (${item.count}x)`;
                    opt.textContent = `${item.name} (${item.count}x)`;
                    opt.selected = selectedGalleryItems.includes(item.key);
                    gallerySelect.appendChild(opt);
                });
                refreshGalleryOptionChecks(gallerySelect);
            }

            const gelarSelect = document.getElementById('editSelfGelarSelect');
            gelarSelect.innerHTML = '<option value="-">Tanpa Gelar (-)</option>';
            const titles = getItemArray(member.unlockedTitles).filter(title => isItemAvailable(member, title));
            titles.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t; opt.textContent = t;
                if (member.gelar === t) opt.selected = true;
                gelarSelect.appendChild(opt);
            });

            const hiasanNamaSelect = document.getElementById('editSelfHiasanNamaSelect');
            hiasanNamaSelect.innerHTML = '<option value="default">Default</option>';
            const unlockedH = getItemArray(member.unlockedHiasan).filter(id => isItemAvailable(member, id) && (id !== 'vip_plus_gold' || hasActiveVipPlus(member)));
            [...new Set(unlockedH)].forEach(id => {
                const opt = document.createElement('option');
                opt.value = id; opt.textContent = hiasanNamaMap[id] || id;
                if (member.hiasanNama === id) opt.selected = true;
                hiasanNamaSelect.appendChild(opt);
            });

            const kotakNamaSelect = document.getElementById('editSelfKotakNamaSelect');
            if (kotakNamaSelect) {
                const boxNames = { royal: 'Kotak Nama Royal', neon: 'Kotak Nama Neon', frost: 'Kotak Nama Frost', nature: 'Kotak Nama Nature', cosmic: 'Kotak Nama Cosmic', halloween_candy_box: 'Candy Basket', admin_ruang_mabar_box: 'Kotak Nama Admin Ruang Mabar', christmas_snow_box: 'Kotak Nama Frost Noel' };
                const ownedBoxes = [...new Set(getItemArray(member.unlockedKotakNama).filter(id => Object.prototype.hasOwnProperty.call(boxNames, id) && isItemAvailable(member, id)))];
                const currentBox = ownedBoxes.includes(member.kotakNama) ? member.kotakNama : 'default';
                kotakNamaSelect.innerHTML = '<option value="default">Default (Tanpa Kotak)</option>' + ownedBoxes.map(id => `<option value="${id}">${boxNames[id]}</option>`).join('');
                kotakNamaSelect.value = currentBox;
            }

            const hiasanProfilSelect = document.getElementById('editSelfHiasanProfilSelect');
            hiasanProfilSelect.innerHTML = '<option value="default">Default (Putih)</option>';
            const unlockedP = getItemArray(member.unlockedHiasanProfil).filter(id => isItemAvailable(member, id) && (id !== 'vip_plus_gold' || hasActiveVipPlus(member)));
            [...new Set(unlockedP)].forEach(id => {
                const opt = document.createElement('option');
                opt.value = id; opt.textContent = hiasanProfilMap[id] || id;
                if (member.hiasanProfil === id) opt.selected = true;
                hiasanProfilSelect.appendChild(opt);
            });

            // FORMATTING INVENTORY
            const ownedContainer = document.getElementById('owned-items-list');
            if (ownedContainer) {
                let html = '';
                const playTicketCount = Math.max(0, Number(member.playTickets || 0));
                if (playTicketCount > 0) {
                    html += `<div style="font-weight:700;color:#0f172a;margin-top:4px;margin-bottom:2px;">• Item</div><div style="padding-left:8px;color:#334155;">- "Play Tiket" (${playTicketCount}x)</div>`;
                }

                // Hiasan Nama
                const hiasanNamaCounts = getItemCounts(getItemArray(member.unlockedHiasan).filter(id => isItemAvailable(member, id)));
                const hiasanNamaKeys = Object.keys(hiasanNamaCounts);
                if (hiasanNamaKeys.length > 0) {
                    html += `<div style="font-weight: 700; color: #0f172a; margin-top: 4px; margin-bottom: 2px;">• Hiasan Nama</div>`;
                    hiasanNamaKeys.forEach(id => {
                        const name = hiasanNamaMap[id] || id;
                        const count = hiasanNamaCounts[id];
                        html += `<div style="padding-left: 8px; color: #334155;">- "${escapeHTML(name)}" (${count}x)</div>`;
                    });
                }

                // Hiasan Profil
                const hiasanProfilCounts = getItemCounts(getItemArray(member.unlockedHiasanProfil).filter(id => isItemAvailable(member, id)));
                const hiasanProfilKeys = Object.keys(hiasanProfilCounts);
                if (hiasanProfilKeys.length > 0) {
                    html += `<div style="font-weight: 700; color: #0f172a; margin-top: 8px; margin-bottom: 2px;">• Hiasan Profil</div>`;
                    hiasanProfilKeys.forEach(id => {
                        const name = hiasanProfilMap[id] || id;
                        const count = hiasanProfilCounts[id];
                        html += `<div style="padding-left: 8px; color: #334155;">- "${escapeHTML(name)}" (${count}x)</div>`;
                    });
                }

                // Hiasan Detail Profil
                const hiasanDetailCounts = getItemCounts(getItemArray(member.unlockedHiasanDetailProfil).filter(id => isItemAvailable(member, id)));
                const hiasanDetailKeys = Object.keys(hiasanDetailCounts);
                if (hiasanDetailKeys.length > 0) {
                    html += `<div style="font-weight: 700; color: #0f172a; margin-top: 8px; margin-bottom: 2px;">• Hiasan Detail Profil</div>`;
                    hiasanDetailKeys.forEach(id => {
                        const name = hiasanDetailProfilMap[id] || id;
                        html += `<div style="padding-left: 8px; color: #334155;">- "${escapeHTML(name)}" (${hiasanDetailCounts[id]}x)</div>`;
                    });
                }

                // Kotak Nama
                const kotakNamaMap = { royal: 'Kotak Nama Royal', neon: 'Kotak Nama Neon', frost: 'Kotak Nama Frost', nature: 'Kotak Nama Nature', cosmic: 'Kotak Nama Cosmic', halloween_candy_box: 'Candy Basket', admin_ruang_mabar_box: 'Kotak Nama Admin Ruang Mabar', christmas_snow_box: 'Kotak Nama Frost Noel' };
                const kotakNamaCounts = getItemCounts(getItemArray(member.unlockedKotakNama).filter(id => isItemAvailable(member, id)));
                const kotakNamaKeys = Object.keys(kotakNamaCounts);
                if (kotakNamaKeys.length > 0) {
                    html += `<div style="font-weight:700;color:#0f172a;margin-top:8px;margin-bottom:2px;">• Kotak Nama</div>`;
                    kotakNamaKeys.forEach(id => { html += `<div style="padding-left:8px;color:#334155;">- "${escapeHTML(kotakNamaMap[id] || id)}" (${kotakNamaCounts[id]}x)</div>`; });
                }

                // Gelar
                const gelarCounts = getItemCounts(getItemArray(member.unlockedTitles));
                const gelarKeys = Object.keys(gelarCounts);
                if (gelarKeys.length > 0) {
                    html += `<div style="font-weight: 700; color: #0f172a; margin-top: 8px; margin-bottom: 2px;">• Gelar</div>`;
                    gelarKeys.forEach(g => {
                        const count = gelarCounts[g];
                        html += `<div style="padding-left: 8px; color: #334155;">- "${escapeHTML(g)}" (${count}x)</div>`;
                    });
                }

                // Status VIP
                if (member.isVip || hasActiveVipPlus(member)) {
                    html += `<div style="font-weight: 700; color: #0f172a; margin-top: 8px; margin-bottom: 2px;">• Status Member</div>`;
                    if (hasActiveVipPlus(member)) {
                        html += `<div style="padding-left: 8px; color: #334155;">- "VIP Plus Member Status" (1x)</div>`;
                    } else {
                        html += `<div style="padding-left: 8px; color: #334155;">- "VIP Member Status" (1x)</div>`;
                    }
                }

                if (!html) html = 'Belum memiliki item apapun.';
                ownedContainer.innerHTML = html;
            }
        }

        async function createMemberAccount() {
            const name = document.getElementById('newAccountName').value.trim();
            const pin = document.getElementById('newAccountPin').value;
            const confirmPin = document.getElementById('newAccountPinConfirm').value;
            if (!name || !pin) return showResultPopup('Nama pengguna dan password wajib diisi.');
            if (name.length < 3) return showResultPopup('Nama pengguna minimal 3 karakter.');
            if (pin.length < 4) return showResultPopup('Password / PIN minimal 4 karakter.');
            if (pin !== confirmPin) return showResultPopup('Konfirmasi password tidak cocok.');
            if (Object.values(globalMembersData || {}).some(m => String(m.nama || m.username || '').trim().toLowerCase() === name.toLowerCase())) return showResultPopup('Nama pengguna sudah digunakan.');
            try {
                const ref = membersRef.push();
                const account = { nama: name, username: name, pin: pin, level: 1, diamond: 0, bintang: 0, gelar: '-', bio: '', createdAt: Date.now() };
                await ref.set(account);
                document.getElementById('selectMemberSelf').value = name;
                document.getElementById('inputMemberPin').value = pin;
                document.getElementById('newAccountName').value = '';
                document.getElementById('newAccountPin').value = '';
                document.getElementById('newAccountPinConfirm').value = '';
                closeModal('createAccountModal');
                showResultPopup('Akun berhasil dibuat. Silakan masuk.');
            } catch (e) { showResultPopup('Gagal membuat akun. Coba lagi.'); }
        }

        function openPersonalizationFaq() {
            const dialog = document.getElementById('personalizationFaqDialog');
            if (dialog && !dialog.open) dialog.showModal();
        }

        function switchPersonalPanel(panel) {
            if (!['hiasan','informasi','inventory','friends'].includes(panel)) return;
            document.querySelectorAll('.personal-subtab').forEach(button => button.classList.toggle('active', button.dataset.personalPanel === panel));
            document.querySelectorAll('.personal-panel').forEach(element => element.classList.toggle('active', element.id === `personal-panel-${panel}`));
            const actions = document.getElementById('personal-panel-actions');
            if (actions) actions.classList.toggle('active', panel !== 'inventory' && panel !== 'friends');
            if (panel === 'friends') renderPersonalFriends();
        }

        function updateShopDiamondDisplay() {
            const displays = [document.getElementById('shop-player-diamond'), document.getElementById('shop-discount-player-diamond')].filter(Boolean);
            if (!displays.length) return;
            const key = activeLoggedInMemberKey;
            const member = key && globalMembersData[key];
            const text = member ? `💎 Diamond kamu: ${Number(member.diamond || 0).toLocaleString('id-ID')}` : '💎 Diamond kamu: Login untuk melihat saldo.';
            displays.forEach(display => { display.textContent = text; });
        }

        function normalizeMemberAccountName(value) {
            return String(value ?? '').trim().normalize('NFKC').toLocaleLowerCase('id-ID');
        }

        function getMemberAuthEmail(value) {
            const localPart = normalizeMemberAccountName(value)
                .replace(/[^a-z0-9._-]+/g, '_')
                .replace(/_+/g, '_')
                .replace(/\.{2,}/g, '.')
                .replace(/^[._-]+|[._-]+$/g, '');
            if (!localPart || localPart.length > 64) return null;
            return `${localPart}@ruangmabar.rm`;
        }

        function findMemberKeyByAccountName(members, enteredName) {
            const normalizedInput = normalizeMemberAccountName(enteredName);
            return Object.keys(members || {}).find(key => {
                const member = members[key] || {};
                return [member.nama, member.username, member.userName, member.name]
                    .filter(value => value !== undefined && value !== null)
                    .some(value => normalizeMemberAccountName(value) === normalizedInput);
            }) || null;
        }

        function activateMemberSession(memberKey, member, showWelcome = false, enteredName = '') {
            if (!memberKey || !member) return;
            if (activeLoggedInMemberKey === memberKey && document.getElementById('member-edit-box')?.style.display === 'block') return;
            const expiredVipUpdates = {};
            clearExpiredVipPlusState(expiredVipUpdates, memberKey, member);
            if (Object.keys(expiredVipUpdates).length) database.ref().update(expiredVipUpdates);
            activeLoggedInMemberKey = memberKey;
            startFriendInboxListeners(memberKey);
            activeMemberActivityStatus = getActivityStatusForTab(getCurrentActiveTab());
            if (typeof renderChats === 'function') renderChats();
            setMemberOnlineStatus(memberKey, true);
            lastKnownMemberStars[memberKey] = Number(member.bintang || 0);
            recordQuestLogin(memberKey);
            startQuestTimeTracking();
            document.getElementById('member-login-box').style.display = 'none';
            document.getElementById('member-edit-box').style.display = 'block';
            const indexButton = document.getElementById('personalizationIndexButton');
            if (indexButton) indexButton.style.display = 'grid';
            const faqButton = document.getElementById('personalizationFaqButton');
            if (faqButton) faqButton.style.display = 'grid';
            document.getElementById('member-personal-profile-preview').style.display = 'block';
            updateMemberPersonalView(member);
            switchPersonalPanel('hiasan');
            updateShopDiamondDisplay();
            refreshMemberPersonalProfilePreview();
            if (showWelcome) showResultPopup(`Selamat datang kembali, ${member.nama || member.username || enteredName}!`);
        }

        let memberAuthStateResolved = false;
        let currentMemberAuthUser = null;

        function restoreMemberAuthSession() {
            if (!memberAuthStateResolved || !currentMemberAuthUser || !globalMembersData) return;
            const memberKey = Object.keys(globalMembersData).find(key => globalMembersData[key]?.authUid === currentMemberAuthUser.uid);
            if (memberKey) activateMemberSession(memberKey, globalMembersData[memberKey]);
        }

        auth.onAuthStateChanged(user => {
            currentMemberAuthUser = user;
            memberAuthStateResolved = true;
            if (user) {
                restoreMemberAuthSession();
            } else if (activeLoggedInMemberKey) {
                logoutMember(true, true);
            } else {
                localStorage.removeItem('ruangMabarLoggedInMemberKey');
            }
        });

        function showFirebaseIssuePopup(error, stage = 'menghubungkan akun') {
            const code = String(error?.code || '');
            const messages = {
                'auth/invalid-credential': 'Nama akun atau password Firebase tidak cocok.',
                'auth/wrong-password': 'Password Firebase tidak cocok dengan akun ini.',
                'auth/user-not-found': 'Identitas login Firebase untuk akun ini tidak ditemukan.',
                'auth/email-already-in-use': 'ID login sudah digunakan oleh akun Firebase lain.',
                'auth/operation-not-allowed': 'Metode Email/Password belum diaktifkan di Firebase Authentication.',
                'auth/too-many-requests': 'Terlalu banyak percobaan login. Tunggu beberapa saat lalu coba lagi.',
                'auth/network-request-failed': 'Koneksi ke Firebase terputus. Periksa internet lalu coba lagi.',
                'PERMISSION_DENIED': 'Firebase Realtime Database menolak akses ke data member.'
            };
            const explanation = messages[code] || String(error?.message || 'Firebase tidak dapat menyelesaikan proses login.');
            showResultPopup(`Login gagal pada tahap: ${stage}.\n${explanation}${code ? `\nKode: ${code}` : ''}`);
        }

        async function loginMember() {
            const enteredName = document.getElementById('selectMemberSelf').value.trim();
            const enteredPassword = document.getElementById('inputMemberPin').value;
            if (!enteredName) return showResultPopup('Masukkan nama pengguna terlebih dahulu.');
            if (!enteredPassword) return showResultPopup('Masukkan password terlebih dahulu.');

            let firebaseStage = 'menyiapkan sesi login';
            try {
                await authPersistenceReady;
                firebaseStage = 'membaca data member dari Realtime Database';
                const freshSnapshot = await membersRef.once('value');
                const freshMembers = freshSnapshot.val() || {};
                globalMembersData = freshMembers;
                const memberKey = findMemberKeyByAccountName(freshMembers, enteredName);
                const member = memberKey && freshMembers[memberKey];
                if (!memberKey || !member) return showResultPopup('Akun tidak ditemukan. Periksa kembali nama akun.');

                const accountName = member.username || member.nama || member.userName || member.name || enteredName;
                const authEmail = getMemberAuthEmail(accountName);
                if (!authEmail) return showResultPopup('Nama akun tidak bisa digunakan sebagai ID login. Hubungi admin.');
                const emailOwnedByAnotherMember = Object.keys(freshMembers).some(key => {
                    if (key === memberKey) return false;
                    const otherMember = freshMembers[key] || {};
                    const otherName = otherMember.username || otherMember.nama || otherMember.userName || otherMember.name;
                    return otherName && getMemberAuthEmail(otherName) === authEmail;
                });
                if (emailOwnedByAnotherMember) return showResultPopup('ID login akun bertabrakan dengan akun member lain. Hubungi admin.');

                let authCredential;
                if (member.authUid) {
                    firebaseStage = 'memverifikasi password akun migrasi di Firebase Authentication';
                    authCredential = await auth.signInWithEmailAndPassword(authEmail, enteredPassword);
                    if (authCredential.user.uid !== member.authUid) {
                        await auth.signOut();
                        return showResultPopup('UID Firebase tidak cocok dengan data member. Hubungi admin sebelum mencoba lagi.');
                    }
                } else {
                    const legacyPassword = String(member.pin ?? '1234');
                    if (enteredPassword !== legacyPassword) return showResultPopup('Password akun lama salah.');

                    let passwordForAuth = enteredPassword;
                    if (passwordForAuth.length < 8) {
                        const newPassword = prompt('Akun lama perlu migrasi ke Firebase Authentication. Buat password baru minimal 8 karakter:');
                        if (newPassword === null) return;
                        if (newPassword.length < 8) return showResultPopup('Password baru minimal 8 karakter. Login kembali untuk mencoba.');
                        const confirmPassword = prompt('Ulangi password baru:');
                        if (confirmPassword === null) return;
                        if (newPassword !== confirmPassword) return showResultPopup('Konfirmasi password tidak cocok.');
                        passwordForAuth = newPassword;
                    }

                    try {
                        firebaseStage = 'membuat identitas Firebase untuk akun lama';
                        authCredential = await auth.createUserWithEmailAndPassword(authEmail, passwordForAuth);
                    } catch (createError) {
                        if (createError.code !== 'auth/email-already-in-use') throw createError;
                        firebaseStage = 'memverifikasi identitas Firebase yang sudah terdaftar';
                        authCredential = await auth.signInWithEmailAndPassword(authEmail, passwordForAuth);
                    }

                    firebaseStage = 'menautkan identitas Firebase ke data member';
                    const authUpdates = {};
                    authUpdates[`members/${memberKey}/authUid`] = authCredential.user.uid;
                    authUpdates[`members/${memberKey}/pin`] = null;
                    authUpdates[`members/${memberKey}/authMigratedAt`] = Date.now();
                    if (!member.username) authUpdates[`members/${memberKey}/username`] = accountName;
                    await database.ref().update(authUpdates);
                    member.authUid = authCredential.user.uid;
                    if (!member.username) member.username = accountName;
                    delete member.pin;
                }

                document.getElementById('inputMemberPin').value = '';
                activateMemberSession(memberKey, member, true, enteredName);
            } catch (error) {
                console.error('Gagal login Firebase Auth:', { stage: firebaseStage, code: error?.code, error });
                showFirebaseIssuePopup(error, firebaseStage);
            }
        }

        async function logoutMember(skipAuthSignOut = false, silent = false) {
            if (activeLoggedInMemberKey) setMemberOnlineStatus(activeLoggedInMemberKey, false);
            stopFriendInboxListeners();
            if (questTimeTicker) { clearInterval(questTimeTicker); questTimeTicker = null; }
            localStorage.removeItem('ruangMabarLoggedInMemberKey');
            activeLoggedInMemberKey = null;
            updateInboxBadges();
            if (typeof updateChatUnreadIndicators === 'function') updateChatUnreadIndicators();
            if (typeof renderChats === 'function') renderChats();
            updateShopDiamondDisplay();
            document.getElementById('member-login-box').style.display = 'block';
            document.getElementById('member-edit-box').style.display = 'none';
            const indexButton = document.getElementById('personalizationIndexButton');
            if (indexButton) indexButton.style.display = 'none';
            const faqButton = document.getElementById('personalizationFaqButton');
            if (faqButton) faqButton.style.display = 'none';
            document.getElementById('member-personal-profile-preview').style.display = 'none';
            const personalProfileCard = document.getElementById('member-personal-profile-card');
            if (personalProfileCard) personalProfileCard.innerHTML = '';
            document.getElementById('inputMemberPin').value = '';
            if (!skipAuthSignOut) {
                try { await auth.signOut(); }
                catch (error) { console.error('Gagal mengakhiri sesi Firebase Auth:', error); }
            }
            if (!silent) showResultPopup('Berhasil keluar.');
        }

        function saveSelfProfile() {
            if (!activeLoggedInMemberKey) return;

            const newNama = document.getElementById('editSelfNama').value.trim();
            const newBio = document.getElementById('editSelfBio').value.trim();
            const newGame = document.getElementById('editSelfGameKesukaan').value.trim();
            const newGelar = document.getElementById('editSelfGelarSelect').value;
            const newHiasanNama = document.getElementById('editSelfHiasanNamaSelect').value.trim();
            const newKotakNama = (document.getElementById('editSelfKotakNamaSelect') || {}).value || 'default';
            const ownedKotakNama = getItemArray(globalMembersData[activeLoggedInMemberKey]?.unlockedKotakNama);
            if (newKotakNama !== 'default' && (!ownedKotakNama.includes(newKotakNama) || !isItemAvailable(globalMembersData[activeLoggedInMemberKey], newKotakNama))) { showResultPopup('Kamu belum memiliki Kotak Nama tersebut.'); return; }
            const newHiasanProfil = document.getElementById('editSelfHiasanProfilSelect').value.trim();
            const newHiasanDetailProfil = document.getElementById('editSelfHiasanDetailProfilSelect').value.trim();
            const fotoProfilSelect = document.getElementById('editSelfFotoProfilSelect');
            const newFotoProfil = fotoProfilSelect ? fotoProfilSelect.value : 'default';
            const allowedFotoProfil = ['default', 'aurora_cat', 'frost_owl', 'ember_fox'];
            if (!allowedFotoProfil.includes(newFotoProfil)) { showResultPopup('Pilihan Foto Profil tidak valid.'); return; }
            const newPin = document.getElementById('editSelfPin').value.trim();
            const badgeSelect = document.getElementById('editSelfBadgeSelect');
            const selectedBadge = badgeSelect ? badgeSelect.value : '';
            const gallerySelect = document.getElementById('editSelfGalleryItems');
            const selectedGalleryItems = gallerySelect ? Array.from(gallerySelect.selectedOptions).slice(0, 10).map(option => option.value) : [];

            const currentMember = globalMembersData[activeLoggedInMemberKey];
            if (newHiasanDetailProfil === 'vip_plus_gold' && !hasActiveVipPlus(currentMember)) {
                alert(' Hiasan Detail Profil VIP Plus hanya dapat digunakan oleh member VIP Plus!');
                return;
            }

            if (!newNama) { alert("Nama tidak boleh kosong!"); return; }
            if (newNama.length > 15) { alert('Nama maksimal 15 karakter.'); return; }
            if (newBio.length > 150) { alert('Bio maksimal 150 karakter.'); return; }
            if (newGame.length > 25) { alert('Game kesukaan maksimal 25 karakter.'); return; }
            if ((newHiasanNama !== 'default' && !isItemAvailable(currentMember, newHiasanNama)) ||
                (newHiasanProfil !== 'default' && !isItemAvailable(currentMember, newHiasanProfil)) ||
                (newGelar !== '-' && !isItemAvailable(currentMember, newGelar)) ||
                (newHiasanDetailProfil !== 'default' && (!isItemAvailable(currentMember, newHiasanDetailProfil) || !getItemArray(currentMember.unlockedHiasanDetailProfil).includes(newHiasanDetailProfil)))) {
                alert('Masa aktif item sudah habis. Pilih item lain yang masih aktif atau permanen.');
                updateMemberPersonalView(currentMember);
                return;
            }
            if (!hasActiveVipPlus(currentMember)) {
                if (newHiasanNama === 'vip_plus_gold' || newHiasanProfil === 'vip_plus_gold' || newHiasanDetailProfil === 'vip_plus_gold' || newGelar === 'VIP Plus Member') {
                    alert(' VIP Plus kamu sudah tidak aktif.');
                    return;
                }
            }

            const updates = {};
            updates[`members/${activeLoggedInMemberKey}/lencanaDitampilkan`] = selectedBadge;
            updates[`members/${activeLoggedInMemberKey}/galleryItems`] = selectedGalleryItems;
            updates[`members/${activeLoggedInMemberKey}/nama`] = newNama;
            updates[`members/${activeLoggedInMemberKey}/bio`] = newBio;
            updates[`members/${activeLoggedInMemberKey}/gameKesukaan`] = newGame;
            updates[`members/${activeLoggedInMemberKey}/gelar`] = newGelar;
            updates[`members/${activeLoggedInMemberKey}/hiasanNama`] = newHiasanNama;
            updates[`members/${activeLoggedInMemberKey}/kotakNama`] = newKotakNama;
            updates[`members/${activeLoggedInMemberKey}/hiasanProfil`] = newHiasanProfil;
            updates[`members/${activeLoggedInMemberKey}/hiasanDetailProfil`] = newHiasanDetailProfil;
            updates[`members/${activeLoggedInMemberKey}/fotoProfil`] = newFotoProfil;

            if (newPin) {
                updates[`members/${activeLoggedInMemberKey}/pin`] = newPin;
                document.getElementById('editSelfPin').value = '';
            }

            alert("✅ Profil kamu berhasil disimpan!");
            database.ref().update(updates);
        }

// Ruang Mabar module: 09-chat.js
// Keep this file loaded in the order declared in index.html.
                // RENDER CHAT
        // Keep cards keyed by Firebase push key; unchanged cards are reused on each update.
        let chatDecorationObserver = null;

        function observeChatDecorationCard(card) {
            if (!card || card.dataset.decorationObserved === '1') return;
            if ('IntersectionObserver' in window) {
                if (!chatDecorationObserver) {
                    chatDecorationObserver = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            const card = entry.target;
                            card.classList.toggle('chat-decoration-paused', !entry.isIntersecting);
                            if (entry.isIntersecting) {
                                card.classList.add('chat-decoration-revealed');
                                if (card.dataset.effectsApplied !== '1') {
                                    applyNewProfileDecorationEffects(card, card.dataset.decorationId || '');
                                    card.dataset.effectsApplied = '1';
                                }
                            }
                        });
                    }, { root: null, rootMargin: '120px 0px', threshold: 0.01 });
                }
                chatDecorationObserver.observe(card);
                card.dataset.decorationObserved = '1';
            } else {
                card.classList.add('chat-decoration-revealed');
                applyNewProfileDecorationEffects(card, card.dataset.decorationId || '');
                card.dataset.effectsApplied = '1';
            }
        }

        function createChatCard(key, chat, signature) {
            let decorClass = 'card-box';
            if (chat.hiasanProfil === 'vip_plus_gold') decorClass += ' decor-vip-plus-gold';
            else if (chat.hiasanProfil === 'kuning_border_ijo') decorClass += ' decor-yellow';
            else if (chat.hiasanProfil === 'biru_bercahaya') decorClass += ' decor-biru-bercahaya';
            else if (chat.hiasanProfil === 'hitam_ornamen') decorClass += ' decor-hitam-ornamen';
            else if (chat.hiasanProfil === 'hijau_ornamen') decorClass += ' decor-hijau-ornamen';
            else if (chat.hiasanProfil === 'crystal_ungu') decorClass += ' decor-crystal-ungu';
            else if (chat.hiasanProfil === 'aurora_cerah') decorClass += ' decor-aurora-cerah';
            else if (chat.hiasanProfil === 'sakura_bersemi') decorClass += ' decor-sakura-bersemi';
            else if (chat.hiasanProfil === 'api_naga') decorClass += ' decor-api-naga';
            else if (chat.hiasanProfil === 'petir_neon') decorClass += ' decor-petir-neon';
            else if (chat.hiasanProfil === 'emerald_venom') decorClass += ' decor-emerald-venom';
            else if (chat.hiasanProfil === 'debu_kosmik') decorClass += ' decor-debu-kosmik';
            else if (chat.hiasanProfil === 'phoenix_ember') decorClass += ' decor-phoenix-ember';
            else if (chat.hiasanProfil === 'neon_matrix') decorClass += ' decor-neon-matrix';
            else if (chat.hiasanProfil === 'frost_relic') decorClass += ' decor-frost-relic';
            else if (chat.hiasanProfil === 'desert_mirage') decorClass += ' decor-desert-mirage';
            else if (chat.hiasanProfil === 'deep_space') decorClass += ' decor-deep-space';
            else if (chat.hiasanProfil === 'halloween_haunted_profile') decorClass += ' decor-halloween-haunted';
            else if (chat.hiasanProfil === 'admin_ruang_mabar_profile') decorClass += ' decor-admin-ruang-mabar';
            else if (chat.hiasanProfil === 'christmas_village_frame') decorClass += ' decor-christmas-village';

            const chatCard = document.createElement('div');
            chatCard.className = decorClass + ' chat-list-card';
            chatCard.dataset.chatKey = key;
            chatCard.dataset.chatSignature = signature;
            chatCard.dataset.decorationId = chat.hiasanProfil || '';
            chatCard.style.cssText = 'margin-bottom: 12px; padding: 14px 18px 30px; position: relative; border-radius: 18px 18px 18px 6px;';

            const time = chat.timestamp ? new Date(chat.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + ', ' + new Date(chat.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
            let nameClass = 'member-name';
            if (chat.hiasanNama === 'vip_plus_gold') nameClass = 'member-name name-vip-plus-gold';
            else if (chat.hiasanNama === 'vip_gold') nameClass = 'member-name name-gold-shiny';
            else if (chat.hiasanNama === 'limited_shiny') nameClass = 'member-name name-green-shiny';
            else if (chat.hiasanNama === 'spesial_ungu') nameClass = 'member-name name-purple-shiny';
            else if (chat.hiasanNama === 'keberuntungan') nameClass = 'member-name name-red-shiny';
            else if (chat.hiasanNama === 'terpilih') nameClass = 'member-name name-diamond-shiny';
            else if (chat.hiasanNama === 'admin_ruang_mabar_name') nameClass = 'member-name name-vip-plus-gold';
            else if (hiasanNamaClassMap[chat.hiasanNama]) nameClass = 'member-name ' + hiasanNamaClassMap[chat.hiasanNama];

            const gelarRaw = String(chat.gelar || '').trim();
            const isAdminRuangMabar = gelarRaw.toLowerCase() === 'admin ruang mabar';
            const gelar = isAdminRuangMabar ? 'Admin' : gelarRaw;
            const isGelarVipPlus = gelar && gelar.toLowerCase().includes('vip plus');
            const isGelarVip = gelar && gelar.toLowerCase().includes('vip');
            const gelarClass = gelar.toLowerCase() === 'tukang gacha' || isAdminRuangMabar || isGelarVipPlus ? 'member-gelar vip-plus' : (gelar.toLowerCase() === 'best friend' ? 'member-gelar best-friend' : (isGelarVip ? 'member-gelar vip' : 'member-gelar'));
            const gelarHTML = (gelar && gelar !== '-') ? `<span class="${gelarClass}" style="font-size:0.7rem; padding:1px 8px;">${escapeHTML(gelar)}</span>` : '';
            const senderName = chat.sender || chat.nama || chat.username || 'Member';

            const canDeleteOwnMessage = !!activeLoggedInMemberKey && chat.senderKey === activeLoggedInMemberKey;
            chatCard.innerHTML = `
                ${canDeleteOwnMessage ? `<button type="button" class="chat-message-delete" onclick="deleteOwnChatMessage('${key}')" aria-label="Hapus pesan ini untuk semua member" title="Hapus pesan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg></button>` : ''}
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap; padding-right:${canDeleteOwnMessage ? '28px' : '0'};">
                    ${renderPlayerNameWithBox(chat, nameClass, senderName, 'font-size:1.05rem;')}
                    ${gelarHTML}
                </div>
                <div class="chat-message-text" style="font-size: 0.95rem; word-break: break-word; margin-bottom: 0;">
                    ${escapeHTML(chat.text || '')}
                </div>
                <div class="chat-message-timestamp" style="position: absolute; bottom: 8px; right: 14px; left: auto; text-align: right; font-size: 0.72rem; color: #64748b; font-weight: 600;">
                    ${time}
                </div>
            `;
            return chatCard;
        }

        function renderChats() {
            const chatList = document.getElementById('chat-list');
            if (!chatList) return;
            const chatData = globalChatsData && typeof globalChatsData === 'object' ? globalChatsData : {};
            const sortedKeys = Object.keys(chatData).sort((a, b) => {
                return (chatData[b].timestamp || 0) - (chatData[a].timestamp || 0);
            });
            const existingCards = new Map(Array.from(chatList.children).map(card => [card.dataset.chatKey, card]));
            const retainedKeys = new Set();

            sortedKeys.forEach((key, index) => {
                const chat = chatData[key] || {};
                const senderMember = chat.senderKey && globalMembersData[chat.senderKey] ? getMemberRenderData(globalMembersData[chat.senderKey]) : null;
                const renderedChat = senderMember ? {
                    ...chat,
                    hiasanNama: senderMember.hiasanNama || 'default',
                    kotakNama: senderMember.kotakNama || 'default',
                    hiasanProfil: senderMember.hiasanProfil || 'default',
                    gelar: senderMember.gelar || '-',
                    sender: chat.sender || senderMember.nama || chat.username || 'Member'
                } : chat;
                const visualSignature = senderMember ? {
                    hiasanNama: senderMember.hiasanNama, kotakNama: senderMember.kotakNama,
                    hiasanProfil: senderMember.hiasanProfil, gelar: senderMember.gelar
                } : null;
                const signature = JSON.stringify({ ...chat, _visual: visualSignature, _viewer: activeLoggedInMemberKey || '' });
                let card = existingCards.get(key);
                if (!card || card.dataset.chatSignature !== signature) {
                    const previousCard = card;
                    card = createChatCard(key, renderedChat, signature);
                    if (previousCard) {
                        if (previousCard.dataset.decorationId === card.dataset.decorationId) {
                            previousCard.querySelectorAll(':scope > .rm-decoration-shine, :scope > .rm-decoration-particles, :scope > .rm-profile-cracks').forEach(layer => card.appendChild(layer));
                            if (card.querySelector('.rm-decoration-shine, .rm-decoration-particles, .rm-profile-cracks')) card.dataset.effectsApplied = '1';
                        }
                        if (chatDecorationObserver) chatDecorationObserver.unobserve(previousCard);
                        previousCard.remove();
                    }
                }
                retainedKeys.add(key);
                const currentAtIndex = chatList.children[index] || null;
                if (currentAtIndex !== card) chatList.insertBefore(card, currentAtIndex);
                observeChatDecorationCard(card);
            });

            existingCards.forEach((card, key) => {
                if (!retainedKeys.has(key)) {
                    if (chatDecorationObserver) chatDecorationObserver.unobserve(card);
                    card.remove();
                }
            });
            const chatTabOpen = document.getElementById('tab-chat')?.classList.contains('active');
            const officialOpen = document.getElementById('chat-tab-official')?.classList.contains('active');
            if (chatTabOpen && officialOpen) markOfficialChatSeen();
            else updateChatUnreadIndicators();
        }

        function playUiSound(type = 'click') {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = window.__ruangMabarAudioCtx || (window.__ruangMabarAudioCtx = new AudioCtx());
                if (ctx.state === 'suspended') ctx.resume();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain); gain.connect(ctx.destination);
                const now = ctx.currentTime;
                const freq = type === 'buy' ? 720 : (type === 'chat' ? 560 : (type === 'wheel' ? 330 : 620));
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(freq * (type === 'wheel' ? 1.8 : 1.15), now + (type === 'wheel' ? 0.12 : 0.07));
                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + (type === 'wheel' ? 0.16 : 0.09));
                osc.start(now); osc.stop(now + (type === 'wheel' ? 0.17 : 0.1));
            } catch (e) {}
        }

        renderQuestUI();

        document.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;
            if (target.closest('#adminModal')) return;
            if (target.closest('input, select, textarea')) return;
            if (target.id === 'spinWheelButton' || target.classList.contains('btn-buy')) return;
            if (target.getAttribute('onclick') && /sendChatMessage|buyShopItem|spinWheel/i.test(target.getAttribute('onclick'))) return;
            playUiSound('click');
        });

        function getChatDeleteDialog() {
            let dialog = document.getElementById('chat-delete-confirm-dialog');
            if (dialog) return dialog;

            dialog = document.createElement('dialog');
            dialog.id = 'chat-delete-confirm-dialog';
            dialog.className = 'chat-delete-confirm-dialog';
            dialog.setAttribute('aria-labelledby', 'chat-delete-confirm-title');
            dialog.setAttribute('closedby', 'closerequest');
            dialog.innerHTML = `
                <h3 id="chat-delete-confirm-title">Hapus pesan?</h3>
                <p>Pesan ini akan dihapus secara permanen untuk semua member.</p>
                <form method="dialog" class="chat-delete-confirm-actions">
                    <button type="submit" value="cancel" class="chat-delete-cancel" autofocus>Batal</button>
                    <button type="submit" value="delete" class="chat-delete-accept">Hapus</button>
                </form>`;
            document.body.appendChild(dialog);
            dialog.addEventListener('close', () => {
                const result = dialog.returnValue;
                dialog.returnValue = '';
                const chatKey = dialog.dataset.chatKey;
                dialog.dataset.chatKey = '';
                if (result !== 'delete' || !chatKey) return;
                if (!activeLoggedInMemberKey) return;
                if (dialog.dataset.chatType === 'private') {
                    const message = globalPrivateChatMessages && globalPrivateChatMessages[chatKey];
                    if (!message || message.senderKey !== activeLoggedInMemberKey || !activePrivateChatFriendKey) return;
                    const conversationKey = getPrivateChatConversationKey(activePrivateChatFriendKey);
                    database.ref('friends/chats/' + conversationKey + '/messages/' + chatKey).remove()
                        .catch(error => alert('Pesan gagal dihapus: ' + (error.message || 'Terjadi kesalahan.')));
                    return;
                }
                const currentChat = globalChatsData && globalChatsData[chatKey];
                if (!currentChat || currentChat.senderKey !== activeLoggedInMemberKey) return;
                chatsRef.child(chatKey).remove()
                    .catch(error => alert('Pesan gagal dihapus: ' + (error.message || 'Terjadi kesalahan.')));
            });
            return dialog;
        }

        function deleteOwnChatMessage(chatKey) {
            if (!activeLoggedInMemberKey || !chatKey || !globalChatsData || !globalChatsData[chatKey]) return;
            const chat = globalChatsData[chatKey];
            if (chat.senderKey !== activeLoggedInMemberKey) {
                alert('Kamu hanya bisa menghapus pesan milikmu sendiri.');
                return;
            }
            const dialog = getChatDeleteDialog();
            dialog.querySelector('p').textContent = 'Pesan ini akan dihapus secara permanen untuk semua member.';
            dialog.dataset.chatType = 'official';
            dialog.dataset.chatKey = chatKey;
            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else if (window.confirm('Hapus pesan ini secara permanen untuk semua member?')) {
                dialog.dataset.chatKey = '';
                chatsRef.child(chatKey).remove()
                    .catch(error => alert('Pesan gagal dihapus: ' + (error.message || 'Terjadi kesalahan.')));
            } else {
                dialog.dataset.chatKey = '';
            }
        }


        function deleteOwnPrivateChatMessage(chatKey) {
            const message = globalPrivateChatMessages && globalPrivateChatMessages[chatKey];
            if (!activeLoggedInMemberKey || !activePrivateChatFriendKey || !message || message.senderKey !== activeLoggedInMemberKey) return;
            const dialog = getChatDeleteDialog();
            dialog.querySelector('p').textContent = 'Pesan ini akan dihapus secara permanen dari percakapan kalian berdua.';
            dialog.dataset.chatType = 'private';
            dialog.dataset.chatKey = chatKey;
            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else if (window.confirm('Hapus pesan ini secara permanen untuk kalian berdua?')) {
                const conversationKey = getPrivateChatConversationKey(activePrivateChatFriendKey);
                dialog.dataset.chatKey = '';
                database.ref('friends/chats/' + conversationKey + '/messages/' + chatKey).remove()
                    .catch(error => alert('Pesan gagal dihapus: ' + (error.message || 'Terjadi kesalahan.')));
            } else {
                dialog.dataset.chatKey = '';
            }
        }

        const chatMessageInput = document.getElementById('inputChatMessage');
        if (chatMessageInput) {
            chatMessageInput.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') chatMessageInput.blur();
            });
        }

        function sendChatMessage() {
            playUiSound('chat');
            if (!activeLoggedInMemberKey) {
                alert("Silakan login terlebih dahulu di tab Personalisasi untuk bisa mengirim chat!");
                switchTab('personal');
                return;
            }

            const textInput = document.getElementById('inputChatMessage');
            const text = textInput.value.trim();
            if (!text) return;

            const member = globalMembersData[activeLoggedInMemberKey];
            if (!member) return;

            const newChatRef = chatsRef.push();
            newChatRef.set({
                sender: member.nama || 'Member',
                senderKey: activeLoggedInMemberKey,
                gelar: member.gelar || '-',
                hiasanNama: member.hiasanNama || 'default',
                kotakNama: member.kotakNama || 'default',
                hiasanProfil: member.hiasanProfil || 'default',
                text: text,
                timestamp: Date.now()
            }).then(() => {
                textInput.value = '';
                recordQuestChat();
            });
        }

        // CHAT PRIBADI BERBASIS DAFTAR TEMAN
        let privateChatMessagesRef = null;
        let privateChatOverviewRefs = new Map();
        let privateChatOverviewMemberKey = null;
        let globalPrivateChatsData = {};
        let activePrivateChatFriendKey = null;
        let globalPrivateChatMessages = {};
        const OFFICIAL_CHAT_SEEN_PREFIX = 'prmOfficialChatSeen:';

        function ensureNotificationBadge(element, className = 'prm-notification-dot') {
            if (!element) return null;
            let badge = element.querySelector(':scope > .' + className);
            if (!badge) {
                badge = document.createElement('span');
                badge.className = className;
                badge.setAttribute('aria-hidden', 'true');
                element.appendChild(badge);
            }
            return badge;
        }

        function getPrivateConversationMessages(friendKey) {
            const conversationKey = [String(activeLoggedInMemberKey || ''), String(friendKey || '')].sort().join('__');
            const conversation = globalPrivateChatsData[conversationKey] || {};
            return conversation.messages && typeof conversation.messages === 'object' ? conversation.messages : {};
        }

        function getPrivateUnreadCount() {
            if (!activeLoggedInMemberKey) return 0;
            let count = 0;
            Object.entries(globalFriendsData || {}).forEach(([friendKey, friend]) => {
                if (!friend || friendKey === activeLoggedInMemberKey) return;
                count += Object.values(getPrivateConversationMessages(friendKey)).filter(message => message && message.senderKey !== activeLoggedInMemberKey && !message.readAt).length;
            });
            return count;
        }

        function getOfficialUnreadCount() {
            if (!activeLoggedInMemberKey) return 0;
            const latest = Object.values(globalChatsData || {}).reduce((max, message) => Math.max(max, Number(message?.timestamp || 0)), 0);
            const storageKey = OFFICIAL_CHAT_SEEN_PREFIX + activeLoggedInMemberKey;
            let seenAt = Number(localStorage.getItem(storageKey) || 0);
            if (!seenAt) {
                seenAt = latest || Date.now();
                localStorage.setItem(storageKey, String(seenAt));
            }
            return Object.values(globalChatsData || {}).filter(message => message && message.senderKey !== activeLoggedInMemberKey && Number(message.timestamp || 0) > seenAt).length;
        }

        function markOfficialChatSeen() {
            if (!activeLoggedInMemberKey) return;
            const latest = Object.values(globalChatsData || {}).reduce((max, message) => Math.max(max, Number(message?.timestamp || 0)), 0);
            localStorage.setItem(OFFICIAL_CHAT_SEEN_PREFIX + activeLoggedInMemberKey, String(latest || Date.now()));
            updateChatUnreadIndicators();
        }

        function updateChatUnreadIndicators() {
            const privateCount = getPrivateUnreadCount();
            const officialCount = getOfficialUnreadCount();
            const privateTab = document.getElementById('chat-tab-private');
            const officialTab = document.getElementById('chat-tab-official');
            const chatNav = document.getElementById('nav-chat');
            const privateBadge = ensureNotificationBadge(privateTab, 'prm-notification-count');
            if (privateBadge) {
                privateBadge.textContent = privateCount > 99 ? '+99' : String(privateCount);
                privateBadge.hidden = privateCount < 1;
                privateBadge.setAttribute('aria-hidden', 'true');
            }
            if (privateTab) privateTab.setAttribute('aria-label', privateCount ? `Chat Pribadi, ${privateCount} pesan belum dibaca` : 'Chat Pribadi');
            const officialBadge = ensureNotificationBadge(officialTab);
            if (officialBadge) officialBadge.hidden = officialCount < 1;
            if (officialTab) officialTab.setAttribute('aria-label', officialCount ? 'Chat Resmi, ada pesan baru' : 'Chat Resmi');
            const navBadge = ensureNotificationBadge(chatNav);
            if (navBadge) navBadge.hidden = privateCount + officialCount < 1;
            if (chatNav) chatNav.setAttribute('aria-label', privateCount + officialCount ? 'Chat, ada pesan baru' : 'Chat');
        }

        function startPrivateChatOverviewListener(memberKey) {
            if (!memberKey) return;
            if (privateChatOverviewMemberKey !== memberKey) {
                stopPrivateChatOverviewListener();
                privateChatOverviewMemberKey = memberKey;
            }
            syncPrivateChatOverviewListeners(memberKey);
        }

        function syncPrivateChatOverviewListeners(memberKey = activeLoggedInMemberKey) {
            if (!memberKey || memberKey !== privateChatOverviewMemberKey) return;
            const friendKeys = Object.keys(globalFriendsData || {}).filter(key => globalFriendsData[key] && key !== memberKey);
            const activeConversationKeys = new Set(friendKeys.map(friendKey => [String(memberKey), String(friendKey)].sort().join('__')));
            privateChatOverviewRefs.forEach((ref, conversationKey) => {
                if (!activeConversationKeys.has(conversationKey)) {
                    ref.off('value');
                    privateChatOverviewRefs.delete(conversationKey);
                    delete globalPrivateChatsData[conversationKey];
                }
            });
            friendKeys.forEach(friendKey => {
                const conversationKey = [String(memberKey), String(friendKey)].sort().join('__');
                if (privateChatOverviewRefs.has(conversationKey)) return;
                const ref = database.ref('friends/chats/' + conversationKey + '/messages');
                privateChatOverviewRefs.set(conversationKey, ref);
                ref.on('value', snapshot => {
                    globalPrivateChatsData[conversationKey] = { messages: snapshot.val() || {} };
                    renderPrivateChatFriends();
                    updateChatUnreadIndicators();
                }, error => console.warn('Gagal memuat ringkasan chat pribadi:', error));
            });
            updateChatUnreadIndicators();
        }

        function stopPrivateChatOverviewListener() {
            privateChatOverviewRefs.forEach(ref => ref.off('value'));
            privateChatOverviewRefs.clear();
            privateChatOverviewMemberKey = null;
            globalPrivateChatsData = {};
            updateChatUnreadIndicators();
        }

        function switchChatMainTab(tab) {
            if (!['official', 'private'].includes(tab)) return;
            ['official', 'private'].forEach(name => {
                const button = document.getElementById('chat-tab-' + name);
                const panel = document.getElementById('chat-panel-' + name);
                if (button) {
                    button.classList.toggle('active', name === tab);
                    button.setAttribute('aria-selected', String(name === tab));
                }
                if (panel) {
                    panel.hidden = name !== tab;
                    panel.classList.toggle('active', name === tab);
                }
            });
            if (tab === 'private') renderPrivateChatFriends();
            else markOfficialChatSeen();
            updateChatUnreadIndicators();
        }

        function getPrivateChatConversationKey(friendKey) {
            if (!activeLoggedInMemberKey || !friendKey) return '';
            return [String(activeLoggedInMemberKey), String(friendKey)].sort().join('__');
        }

        function getPrivateChatProfileDecorationClass(member) {
            const map = {
                vip_plus_gold:'decor-vip-plus-gold', kuning_border_ijo:'decor-yellow', biru_bercahaya:'decor-biru-bercahaya',
                hitam_ornamen:'decor-hitam-ornamen', hijau_ornamen:'decor-hijau-ornamen', crystal_ungu:'decor-crystal-ungu',
                aurora_cerah:'decor-aurora-cerah', sakura_bersemi:'decor-sakura-bersemi', api_naga:'decor-api-naga',
                petir_neon:'decor-petir-neon', emerald_venom:'decor-emerald-venom', debu_kosmik:'decor-debu-kosmik',
                phoenix_ember:'decor-phoenix-ember', neon_matrix:'decor-neon-matrix', frost_relic:'decor-frost-relic',
                desert_mirage:'decor-desert-mirage', deep_space:'decor-deep-space', halloween_haunted_profile:'decor-halloween-haunted',
                admin_ruang_mabar_profile:'decor-admin-ruang-mabar', christmas_village_frame:'decor-christmas-village'
            };
            const id = String(member?.hiasanProfil || '');
            return id && map[id] ? map[id] : '';
        }

        function createPrivateChatFriendCard(friendKey, member, unreadCount, lastMessage, signature) {
            const name = member.nama || member.username || 'Member';
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'private-chat-friend-card profile-chat-decoration card-box ' + getPrivateChatProfileDecorationClass(member);
            card.dataset.friendKey = friendKey;
            card.dataset.friendSignature = signature;
            card.dataset.decorationId = member.hiasanProfil || '';
            card.setAttribute('aria-label', 'Buka chat pribadi dengan ' + name);
            const avatar = document.createElement('span');
            avatar.className = 'private-chat-friend-avatar';
            if (member.fotoProfil && member.fotoProfil !== 'default' && typeof renderFotoProfilIcon === 'function') avatar.innerHTML = renderFotoProfilIcon(member.fotoProfil);
            else avatar.textContent = String(name).trim().charAt(0).toUpperCase() || '?';
            const copy = document.createElement('span');
            copy.className = 'private-chat-friend-copy';
            const title = document.createElement('strong');
            let nameClass = 'member-name';
            if (member.hiasanNama === 'vip_plus_gold') nameClass = 'member-name name-vip-plus-gold';
            else if (member.hiasanNama === 'vip_gold') nameClass = 'member-name name-gold-shiny';
            else if (member.hiasanNama === 'limited_shiny') nameClass = 'member-name name-green-shiny';
            else if (member.hiasanNama === 'spesial_ungu') nameClass = 'member-name name-purple-shiny';
            else if (member.hiasanNama === 'keberuntungan') nameClass = 'member-name name-red-shiny';
            else if (member.hiasanNama === 'terpilih') nameClass = 'member-name name-diamond-shiny';
            else if (member.hiasanNama === 'admin_ruang_mabar_name') nameClass = 'member-name name-vip-plus-gold';
            else if (hiasanNamaClassMap[member.hiasanNama]) nameClass = 'member-name ' + hiasanNamaClassMap[member.hiasanNama];
            const gelarRaw = String(member.gelar || '').trim();
            const isAdminRuangMabar = gelarRaw.toLowerCase() === 'admin ruang mabar';
            const gelar = isAdminRuangMabar ? 'Admin' : gelarRaw;
            const isGelarVipPlus = gelar && gelar.toLowerCase().includes('vip plus');
            const isGelarVip = gelar && gelar.toLowerCase().includes('vip');
            const gelarClass = gelar.toLowerCase() === 'tukang gacha' || isAdminRuangMabar || isGelarVipPlus ? 'member-gelar vip-plus' : (gelar.toLowerCase() === 'best friend' ? 'member-gelar best-friend' : (isGelarVip ? 'member-gelar vip' : 'member-gelar'));
            const gelarHTML = (gelar && gelar !== '-') ? '<span class="' + gelarClass + '" style="font-size:0.64rem;padding:1px 7px;">' + escapeHTML(gelar) + '</span>' : '';
            title.innerHTML = renderPlayerNameWithBox(member, nameClass, name, 'font-size:0.92rem;') + gelarHTML;
            const subtitle = document.createElement('small');
            subtitle.textContent = lastMessage ? String(lastMessage.text || 'Pesan').slice(0, 54) : 'Teman · Chat pribadi';
            copy.append(title, subtitle);
            const actions = document.createElement('span');
            actions.className = 'private-chat-friend-actions';
            if (unreadCount > 0) {
                const unread = document.createElement('span');
                unread.className = 'private-chat-friend-unread';
                unread.textContent = unreadCount > 99 ? '+99' : String(unreadCount);
                unread.setAttribute('aria-label', unreadCount + ' pesan belum dibaca');
                actions.appendChild(unread);
            }
            const arrow = document.createElement('span');
            arrow.className = 'private-chat-friend-arrow';
            arrow.textContent = '›';
            actions.appendChild(arrow);
            card.append(avatar, copy, actions);
            card.addEventListener('click', () => openPrivateChat(friendKey));
            return card;
        }

        function renderPrivateChatFriends() {
            const list = document.getElementById('private-chat-friends-list');
            const empty = document.getElementById('private-chat-friends-empty');
            if (!list || !empty) return;
            if (!activeLoggedInMemberKey) {
                list.replaceChildren();
                empty.hidden = false;
                empty.textContent = 'Login terlebih dahulu untuk menggunakan Chat Pribadi.';
                return;
            }
            const friendKeys = Object.keys(globalFriendsData || {}).filter(key => globalFriendsData[key] && key !== activeLoggedInMemberKey);
            empty.hidden = friendKeys.length > 0;
            empty.textContent = 'Belum ada teman. Tambahkan teman terlebih dahulu melalui Profil.';
            const getLastMessage = friendKey => Object.entries(getPrivateConversationMessages(friendKey)).sort((a, b) => Number(b[1]?.timestamp || 0) - Number(a[1]?.timestamp || 0))[0]?.[1] || null;
            friendKeys.sort((a, b) => Number(getLastMessage(b)?.timestamp || 0) - Number(getLastMessage(a)?.timestamp || 0) || (globalMembersData[a]?.nama || a).localeCompare(globalMembersData[b]?.nama || b, 'id'));
            const existingCards = new Map(Array.from(list.children).filter(card => card.dataset.friendKey).map(card => [card.dataset.friendKey, card]));
            const retainedKeys = new Set();
            friendKeys.forEach((friendKey, index) => {
                const member = globalMembersData[friendKey] || {};
                const friendMessages = getPrivateConversationMessages(friendKey);
                const unreadCount = Object.values(friendMessages).filter(message => message && message.senderKey !== activeLoggedInMemberKey && !message.readAt).length;
                const lastMessage = getLastMessage(friendKey);
                const signature = JSON.stringify({ member, unreadCount, lastMessage, friendKey });
                let card = existingCards.get(friendKey);
                if (!card || card.dataset.friendSignature !== signature) {
                    const previousCard = card;
                    card = createPrivateChatFriendCard(friendKey, member, unreadCount, lastMessage, signature);
                    if (previousCard) {
                        if (previousCard.dataset.decorationId === card.dataset.decorationId) {
                            previousCard.querySelectorAll(':scope > .rm-decoration-shine, :scope > .rm-decoration-particles, :scope > .rm-profile-cracks').forEach(layer => card.appendChild(layer));
                            if (card.querySelector('.rm-decoration-shine, .rm-decoration-particles, .rm-profile-cracks')) card.dataset.effectsApplied = '1';
                        }
                        if (chatDecorationObserver) chatDecorationObserver.unobserve(previousCard);
                        card.classList.toggle('chat-decoration-revealed', previousCard.classList.contains('chat-decoration-revealed'));
                        previousCard.remove();
                    }
                }
                retainedKeys.add(friendKey);
                const currentAtIndex = list.children[index] || null;
                if (currentAtIndex !== card) list.insertBefore(card, currentAtIndex);
                observeChatDecorationCard(card);
            });
            existingCards.forEach((card, friendKey) => {
                if (!retainedKeys.has(friendKey)) {
                    if (chatDecorationObserver) chatDecorationObserver.unobserve(card);
                    card.remove();
                }
            });
            updateChatUnreadIndicators();
        }

        function openPrivateChat(friendKey) {
            if (!activeLoggedInMemberKey) {
                showResultPopup('Login dulu untuk menggunakan Chat Pribadi.');
                return;
            }
            if (!globalFriendsData || !globalFriendsData[friendKey]) {
                showResultPopup('Chat pribadi hanya tersedia untuk teman yang sudah diterima.');
                renderPrivateChatFriends();
                return;
            }
            if (privateChatMessagesRef) privateChatMessagesRef.off('value');
            activePrivateChatFriendKey = friendKey;
            globalPrivateChatMessages = {};
            const friend = globalMembersData[friendKey] || {};
            const name = friend.nama || friend.username || 'Member';
            const title = document.getElementById('private-chat-friend-name');
            if (title) title.textContent = name;
            const friendsView = document.getElementById('private-chat-friends-view');
            const room = document.getElementById('private-chat-room');
            const loading = document.getElementById('private-chat-loading');
            const empty = document.getElementById('private-chat-empty');
            const messages = document.getElementById('private-chat-messages');
            if (friendsView) friendsView.hidden = true;
            if (room) room.hidden = false;
            if (loading) loading.hidden = false;
            if (empty) empty.hidden = true;
            if (messages) messages.replaceChildren();
            const conversationKey = getPrivateChatConversationKey(friendKey);
            privateChatMessagesRef = database.ref('friends/chats/' + conversationKey + '/messages');
            privateChatMessagesRef.on('value', snapshot => {
                globalPrivateChatMessages = snapshot.val() || {};
                const readUpdates = {};
                Object.entries(globalPrivateChatMessages).forEach(([messageKey, message]) => {
                    if (message && message.senderKey !== activeLoggedInMemberKey && !message.readAt) readUpdates[messageKey + '/readAt'] = Date.now();
                });
                if (Object.keys(readUpdates).length) privateChatMessagesRef.update(readUpdates).catch(error => console.warn('Gagal memperbarui status dibaca:', error));
                renderPrivateChatMessages();
                updateChatUnreadIndicators();
                if (loading) loading.hidden = true;
            }, error => {
                console.error('Gagal memuat chat pribadi:', error);
                if (loading) {
                    loading.hidden = false;
                    loading.textContent = 'Pesan gagal dimuat. Periksa koneksi dan Rules Firebase.';
                }
            });
        }

        function renderPrivateChatMessages() {
            const list = document.getElementById('private-chat-messages');
            const empty = document.getElementById('private-chat-empty');
            if (!list || !empty) return;
            const messages = Object.entries(globalPrivateChatMessages || {}).sort((a, b) => (a[1]?.timestamp || 0) - (b[1]?.timestamp || 0));
            empty.hidden = messages.length > 0;
            list.replaceChildren();
            const lastOwn = [...messages].reverse().find(([, message]) => message.senderKey === activeLoggedInMemberKey)?.[0] || null;
            messages.forEach(([key, message]) => {
                const own = message.senderKey === activeLoggedInMemberKey;
                const bubble = document.createElement('article');
                bubble.className = 'private-chat-message' + (own ? ' own' : '');
                const body = document.createElement('p');
                body.textContent = message.text || '';
                const meta = document.createElement('div');
                meta.className = 'private-chat-message-meta';
                const time = document.createElement('small');
                time.className = 'private-chat-message-time';
                time.textContent = message.timestamp ? new Date(message.timestamp).toLocaleString('id-ID', { day:'2-digit', month:'long', hour:'2-digit', minute:'2-digit' }) : '';
                meta.appendChild(time);
                if (own && key === lastOwn) {
                    const status = document.createElement('small');
                    status.className = 'private-chat-delivery-status' + (message.readAt && !message._sending ? ' is-read' : '');
                    status.textContent = message._sending ? 'Mengirim' : (message.readAt ? 'Dibaca' : 'Terkirim');
                    meta.appendChild(status);
                }
                bubble.append(body, meta);
                if (own) {
                    const remove = document.createElement('button');
                    remove.type = 'button';
                    remove.className = 'chat-message-delete private-chat-message-delete';
                    remove.title = 'Hapus pesan';
                    remove.setAttribute('aria-label', 'Hapus pesan ini untuk kedua pihak');
                    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg>';
                    remove.addEventListener('click', event => { event.stopPropagation(); deleteOwnPrivateChatMessage(key); });
                    bubble.appendChild(remove);
                }
                list.appendChild(bubble);
            });
            list.scrollTop = list.scrollHeight;
        }

        function backToPrivateChatFriends() {
            if (privateChatMessagesRef) privateChatMessagesRef.off('value');
            privateChatMessagesRef = null;
            activePrivateChatFriendKey = null;
            globalPrivateChatMessages = {};
            const friendsView = document.getElementById('private-chat-friends-view');
            const room = document.getElementById('private-chat-room');
            if (friendsView) friendsView.hidden = false;
            if (room) room.hidden = true;
            renderPrivateChatFriends();
        }

        function sendPrivateChatMessage() {
            if (!activeLoggedInMemberKey || !activePrivateChatFriendKey) return;
            if (!globalFriendsData || !globalFriendsData[activePrivateChatFriendKey]) {
                showResultPopup('Kamu tidak lagi berteman dengan akun ini.');
                backToPrivateChatFriends();
                return;
            }
            const input = document.getElementById('inputPrivateChatMessage');
            const text = String(input?.value || '').trim();
            if (!text) return;
            const member = globalMembersData[activeLoggedInMemberKey] || {};
            const conversationKey = getPrivateChatConversationKey(activePrivateChatFriendKey);
            const messagesRef = database.ref('friends/chats/' + conversationKey + '/messages');
            const messageRef = messagesRef.push();
            const message = { senderKey:activeLoggedInMemberKey, sender:member.nama || member.username || 'Member', text, timestamp:Date.now(), _sending:true };
            globalPrivateChatMessages[messageRef.key] = message;
            renderPrivateChatMessages();
            messageRef.set({ senderKey:message.senderKey, sender:message.sender, text:message.text, timestamp:message.timestamp }).then(() => {
                if (input) input.value = '';
                if (globalPrivateChatMessages[messageRef.key]) {
                    globalPrivateChatMessages[messageRef.key]._sending = false;
                    renderPrivateChatMessages();
                }
                playUiSound('chat');
            }).catch(error => {
                delete globalPrivateChatMessages[messageRef.key];
                renderPrivateChatMessages();
                console.error('Gagal mengirim chat pribadi:', error);
                showResultPopup('Pesan gagal dikirim. Periksa koneksi dan Rules Firebase.');
            });
        }

        function stopPrivateChatSession() {
            if (privateChatMessagesRef) privateChatMessagesRef.off('value');
            privateChatMessagesRef = null;
            activePrivateChatFriendKey = null;
            globalPrivateChatMessages = {};
            const room = document.getElementById('private-chat-room');
            const friendsView = document.getElementById('private-chat-friends-view');
            if (room) room.hidden = true;
            if (friendsView) friendsView.hidden = false;
            renderPrivateChatFriends();
        }

// Ruang Mabar module: 12-admin-tools.js
// Keep this file loaded in the order declared in index.html.
        // ADMIN SETTINGS & PRESETS
        function updateShopPresetOptions() {
            const tipe = document.getElementById('adminShopTipe').value;
            const presetSelect = document.getElementById('adminShopPreset');
            const gelarContainer = document.getElementById('adminShopGelarContainer');
            const ticketCountContainer = document.getElementById('adminShopTicketCountContainer');
            if (ticketCountContainer) ticketCountContainer.style.display = tipe === 'Tiket' ? 'block' : 'none';
            presetSelect.innerHTML = '';

            if (tipe === 'Hiasan Nama') {
                gelarContainer.style.display = 'none';
                const opts = [
                    { val: 'vip_gold', label: 'Emas VIP (Shiny Gold)' },
                    { val: 'vip_plus_gold', label: 'Emas VIP Plus (Ultra Shiny Gold)' },
                    { val: 'limited_shiny', label: 'Limited Shiny' },
                    { val: 'spesial_ungu', label: 'Ungu Shiny' },
                    { val: 'keberuntungan', label: 'Keberuntungan' },
                    { val: 'terpilih', label: 'Terpilih' },
                    { val: 'rose_shiny', label: 'Mawar Pink Shiny' },
                    { val: 'cyan_shiny', label: 'Biru Cyan Shiny' },
                    { val: 'orange_shiny', label: 'Jingga Api Shiny' },
                    { val: 'silver_shiny', label: 'Perak Kristal Shiny' },
                    { val: 'rainbow_shiny', label: 'Pelangi Prisma Shiny' },
                    { val: 'amethyst_shiny', label: 'Amethyst Nebula' },
                    { val: 'lava_shiny', label: 'Lava Core' },
                    { val: 'mint_shiny', label: 'Mint Glacier' },
                    { val: 'sakura_shiny', label: 'Sakura Moon' },
                    { val: 'sunset_shiny', label: 'Senja Astral' },
                    { val: 'ocean_shiny', label: 'Ocean Abyss' },
                    { val: 'aurora_shiny', label: 'Aurora Borealis' },
                    { val: 'obsidian_shiny', label: 'Obsidian Flame' },
                    { val: 'golden_sky_shiny', label: 'Golden Sky' },
                    { val: 'void_shiny', label: 'Void Eclipse' },
                    { val: 'halloween_pumpkin_name', label: 'Halloween - Pumpkin Glow' },
                    { val: 'christmas_ice_shiny', label: 'Natal - Frost Noel Shiny' }
                ];
                opts.forEach(o => {
                    const opt = document.createElement('option');
                    opt.value = o.val; opt.textContent = o.label;
                    presetSelect.appendChild(opt);
                });
            } else if (tipe === 'Hiasan Profil') {
                gelarContainer.style.display = 'none';
                const opts = [
                    { val: 'biru_bercahaya', label: 'Hiasan Profil Diamond' },
                    { val: 'kuning_border_ijo', label: 'Hiasan Profil Kuning' },
                    { val: 'hitam_ornamen', label: 'Hiasan Profil Hitam Ornamen' },
                    { val: 'hijau_ornamen', label: 'Hiasan Profil Hijau Ornamen' },
                    { val: 'vip_plus_gold', label: 'Hiasan Profil VIP Plus Gold Shiny' },
                    { val: 'crystal_ungu', label: 'Hiasan Profil Crystal Ungu' },
                    { val: 'aurora_cerah', label: 'Hiasan Profil Langit Malam' },
                    { val: 'sakura_bersemi', label: 'Hiasan Profil Sakura Bersemi' },
                    { val: 'api_naga', label: 'Hiasan Profil Api Naga' },
                    { val: 'petir_neon', label: 'Hiasan Profil Petir Neon' },
                    { val: 'emerald_venom', label: 'Hiasan Profil Racun Emerald' },
                    { val: 'debu_kosmik', label: 'Hiasan Profil Debu Kosmik' },
                    { val: 'phoenix_ember', label: 'Hiasan Profil Phoenix Ember' },
                    { val: 'neon_matrix', label: 'Hiasan Profil Neon Matrix' },
                    { val: 'halloween_haunted_profile', label: 'Halloween - Haunted Pumpkin' },
                    { val: 'frost_relic', label: 'Hiasan Profil Relik Es' },
                    { val: 'desert_mirage', label: 'Hiasan Profil Mirage Gurun' },
                    { val: 'deep_space', label: 'Hiasan Profil Deep Space' },
                    { val: 'christmas_village_frame', label: 'Natal - Desa Natal Bersalju' },
                ];
                opts.forEach(o => {
                    const opt = document.createElement('option');
                    opt.value = o.val; opt.textContent = o.label;
                    presetSelect.appendChild(opt);
                });
            } else if (tipe === 'Kotak Nama') {
                gelarContainer.style.display = 'none';
                [
                    { val: 'royal', label: 'Kotak Nama Royal' },
                    { val: 'neon', label: 'Kotak Nama Neon' },
                    { val: 'frost', label: 'Kotak Nama Frost' },
                    { val: 'nature', label: 'Kotak Nama Nature' },
                    { val: 'cosmic', label: 'Kotak Nama Cosmic' },
                    { val: 'halloween_candy_box', label: 'Halloween - Candy Basket' },
                    { val: 'christmas_snow_box', label: 'Natal - Kotak Nama Frost Noel' }
                ].forEach(o => { const opt = document.createElement('option'); opt.value = o.val; opt.textContent = o.label; presetSelect.appendChild(opt); });
            } else if (tipe === 'Hiasan Detail Profil') {
                gelarContainer.style.display = 'none';
                const opts = [
                    { val: 'detail_aurora', label: 'Aurora Menari' },
                    { val: 'detail_circuit', label: 'Cyber Circuit' },
                    { val: 'detail_ocean', label: 'Gelombang Samudra' },
                    { val: 'detail_prism', label: 'Prisma Pelangi' },
                    { val: 'detail_galaxy', label: 'Galaksi Bintang' },
                    { val: 'detail_solar', label: 'Solar Flare' },
                    { val: 'detail_frost', label: 'Kristal Beku' },
                    { val: 'detail_emerald', label: 'Jantung Emerald' },
                    { val: 'detail_crimson', label: 'Nebula Crimson' },
                    { val: 'detail_celestial', label: 'Arus Celestial' },
                    { val: 'halloween_dark_detail', label: 'Halloween - Midnight Haunt' },
                    { val: 'christmas_forest_detail', label: 'Natal - Hutan Natal Bersalju' }
                ];
                opts.forEach(o => {
                    const opt = document.createElement('option');
                    opt.value = o.val; opt.textContent = o.label;
                    presetSelect.appendChild(opt);
                });
            } else if (tipe === 'Kotak Nama') {
                gelarContainer.style.display = 'none';
                [
                    { val: 'royal', label: 'Kotak Nama Royal' },
                    { val: 'neon', label: 'Kotak Nama Neon' },
                    { val: 'frost', label: 'Kotak Nama Frost' },
                    { val: 'nature', label: 'Kotak Nama Nature' },
                    { val: 'cosmic', label: 'Kotak Nama Cosmic' }
                ].forEach(o => { const opt = document.createElement('option'); opt.value = o.val; opt.textContent = o.label; presetSelect.appendChild(opt); });
            } else if (tipe === 'Lencana') {
                gelarContainer.style.display = 'none';
                [
                    { val: 'halloween_candy_hunter', label: 'Halloween - Candy Hunter' }
                ].forEach(o => { const opt = document.createElement('option'); opt.value = o.val; opt.textContent = o.label; presetSelect.appendChild(opt); });
            } else if (tipe === 'Gamepass') {
                gelarContainer.style.display = 'none';
                [
                    { val: 'VIP', label: 'VIP Status' },
                    { val: 'VIP Plus', label: 'VIP Plus Status' },
                    { val: 'Admin Ruang Mabar', label: 'Admin Ruang Mabar' }
                ].forEach(o => {
                    const opt = document.createElement('option');
                    opt.value = o.val; opt.textContent = o.label;
                    presetSelect.appendChild(opt);
                });
            } else if (tipe === 'Admin Ruang Mabar') {
                gelarContainer.style.display = 'none';
                const opt = document.createElement('option');
                opt.value = 'admin_ruang_mabar'; opt.textContent = 'Paket Admin Ruang Mabar';
                presetSelect.appendChild(opt);
            } else if (tipe === 'Tiket') {
                gelarContainer.style.display = 'none';
                [
                    { val: 'play_ticket', label: 'Play Tiket' },
                    { val: 'super_ticket', label: 'Super Tiket' }
                ].forEach(o => { const opt = document.createElement('option'); opt.value = o.val; opt.textContent = o.label; presetSelect.appendChild(opt); });
            } else if (tipe === 'Gelar') {
                gelarContainer.style.display = 'block';
            } else {
                gelarContainer.style.display = 'none';
                const opt = document.createElement('option');
                opt.value = 'none'; opt.textContent = 'Standar';
                presetSelect.appendChild(opt);
            }
        }

        function toggleAdminCustomExpiry() {
            const tipe = document.getElementById('adminShopMasaBerlakuTipe').value;
            document.getElementById('adminShopCustomExpiryContainer').style.display = (tipe === 'custom') ? 'block' : 'none';
        }

        function adminAddShopItem() {
            const nama = document.getElementById('adminShopNama').value.trim();
            const tipePilihan = document.getElementById('adminShopTipe').value;
            const pilihanItem = document.getElementById('adminShopPreset').value;
            const tipe = tipePilihan === 'Gamepass' ? pilihanItem : tipePilihan;
            const preset = tipePilihan === 'Gamepass' ? 'none' : pilihanItem;
            const gelarInput = document.getElementById('adminShopGelarInput').value.trim();
            const masaTipe = document.getElementById('adminShopMasaBerlakuTipe').value;
            const masaHari = Number(document.getElementById('adminShopCustomHari').value || 0);
            const tipePembelian = document.getElementById('adminShopTipePembelian').value;
            const harga = Number(document.getElementById('adminShopHarga').value || 0);
            const diskonPersen = Math.min(100, Math.max(0, Math.floor(Number(document.getElementById('adminShopDiskon')?.value || 0))));
            const stok = Number(document.getElementById('adminShopStok').value || 0);
            const ticketCount = Math.max(1, Number(document.getElementById('adminShopTicketCount')?.value || 1));

            if (!nama) { alert("Nama item tidak boleh kosong!"); return; }
            if (tipe === 'Admin Ruang Mabar' && masaTipe === 'custom' && masaHari < 1) { alert('Isi masa berlaku custom minimal 1 hari.'); return; }

            const editKey = document.getElementById('adminShopEditKey')?.value || '';
            const newItem = {
                nama: nama,
                tipe: tipe,
                preset: preset,
                ticketCount: tipe === 'Tiket' ? ticketCount : 0,
                gelarValue: (tipe === 'Gelar') ? gelarInput : '',
                masaBerlakuTipe: masaTipe,
                masaBerlakuHari: masaHari,
                tipePembelian: tipePembelian,
                harga: harga,
                diskonPersen: diskonPersen,
                stok: stok,
                createdAt: editKey ? Number(globalShopData[editKey]?.createdAt || Date.now()) : Date.now()
            };

            if (editKey) {
                shopRef.child(editKey).update(newItem).then(() => {
                    adminCancelShopEdit();
                    populateAdminShopEditList();
                    showResultPopup('Item Shop berhasil diperbarui.');
                }).catch(() => showResultPopup('Gagal memperbarui item Shop.'));
                return;
            }
            shopRef.push(newItem).then(() => {
                adminCancelShopEdit();
                populateAdminShopEditList();
                showResultPopup('Item berhasil ditambahkan ke Shop!');
            }).catch(() => showResultPopup('Gagal menambahkan item ke Shop.'));
        }

        function adminLoadShopItemToForm(key) {
            if (!isAdminLoggedIn || !globalShopData[key]) return;
            const item = globalShopData[key];
            document.getElementById('adminShopEditKey').value = key;
            document.getElementById('adminShopNama').value = item.nama || '';
            const isGamepassItem = ['VIP', 'VIP Plus', 'Admin Ruang Mabar'].includes(item.tipe);
            document.getElementById('adminShopTipe').value = isGamepassItem ? 'Gamepass' : (item.tipe || 'Item');
            updateShopPresetOptions();
            document.getElementById('adminShopPreset').value = isGamepassItem ? item.tipe : (item.preset || 'none');
            document.getElementById('adminShopGelarInput').value = item.gelarValue || '';
            document.getElementById('adminShopTicketCount').value = Math.max(1, Number(item.ticketCount || 1));
            document.getElementById('adminShopMasaBerlakuTipe').value = item.masaBerlakuTipe || 'permanen';
            toggleAdminCustomExpiry();
            document.getElementById('adminShopCustomHari').value = Number(item.masaBerlakuHari || 0);
            document.getElementById('adminShopTipePembelian').value = item.tipePembelian || 'bebas';
            document.getElementById('adminShopHarga').value = Number(item.harga || 0);
            document.getElementById('adminShopDiskon').value = Math.min(100, Math.max(0, Number(item.diskonPersen || 0)));
            document.getElementById('adminShopStok').value = Number(item.stok || 0);
            const submit = document.getElementById('adminShopSubmitButton');
            const cancel = document.getElementById('adminShopCancelEditButton');
            if (submit) submit.textContent = '💾 Simpan Perubahan Item';
            if (cancel) cancel.style.display = 'block';
            document.getElementById('adminShopNama').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function adminCancelShopEdit() {
            const editKey = document.getElementById('adminShopEditKey');
            if (editKey) editKey.value = '';
            ['adminShopNama','adminShopGelarInput','adminShopHarga','adminShopStok'].forEach(id => {
                const input = document.getElementById(id);
                if (input) input.value = '';
            });
            const discountSelect = document.getElementById('adminShopDiskon');
            if (discountSelect) discountSelect.value = '0';
            const submit = document.getElementById('adminShopSubmitButton');
            const cancel = document.getElementById('adminShopCancelEditButton');
            if (submit) submit.textContent = '🛒 Tambah ke Shop';
            if (cancel) cancel.style.display = 'none';
        }

        function populateAdminShopEditList() {
            const list = document.getElementById('admin-shop-edit-list');
            if (!list) return;
            const keys = Object.keys(globalShopData || {}).sort((a,b) => Number(globalShopData[b]?.createdAt || 0) - Number(globalShopData[a]?.createdAt || 0));
            if (!keys.length) { list.innerHTML = '<p class="empty-notice">Belum ada item Shop untuk diedit.</p>'; return; }
            list.innerHTML = keys.map(key => {
                const item = globalShopData[key] || {};
                return `<div class="admin-member-row"><span><strong>${escapeHTML(item.nama || 'Item Shop')}</strong><small style="display:block;color:#64748b;">${escapeHTML(item.tipe || 'Item')} · 💎 ${Number(item.harga || 0).toLocaleString('id-ID')}${Number(item.diskonPersen || 0) > 0 ? ` · Diskon ${Math.min(100, Number(item.diskonPersen))}%` : ''} · Stok ${Number(item.stok || 0).toLocaleString('id-ID')}</small></span><button type="button" class="btn-action" style="width:auto;padding:7px 10px;background:#2563eb;" onclick="adminLoadShopItemToForm('${key}')">✏️ Edit</button></div>`;
            }).join('');
        }

        // Editor katalog Toko Bangunan: terpisah dari shopRef dan globalShopData.
        function adminSaveBuildingShopItem() {
            if (!isAdminLoggedIn) { showResultPopup('Hanya admin yang dapat mengelola Toko Bangunan.'); return; }
            const editKey = document.getElementById('adminBuildingShopEditKey')?.value || '';
            const kategori = document.getElementById('adminBuildingShopCategory')?.value || 'tanah';
            if (!['tanah', 'lantai', 'furniture'].includes(kategori)) { showResultPopup('Kategori Toko Bangunan tidak valid.'); return; }
            const nama = document.getElementById('adminBuildingShopName')?.value.trim() || '';
            const deskripsi = document.getElementById('adminBuildingShopDescription')?.value.trim() || '';
            const harga = Number(document.getElementById('adminBuildingShopPrice')?.value || 0);
            const stok = Number(document.getElementById('adminBuildingShopStock')?.value || 0);
            if (!nama) { showResultPopup('Nama item tidak boleh kosong.'); return; }
            if (!Number.isInteger(harga) || harga < 0 || !Number.isInteger(stok) || stok < 0) { showResultPopup('Harga dan stok harus berupa angka bulat minimal 0.'); return; }
            if (kategori === 'furniture') {
                const furnitureCount = Object.entries(globalBuildingShopData || {}).filter(([key, item]) => key !== editKey && item?.kategori === 'furniture').length;
                if (furnitureCount >= 2) { showResultPopup('Kategori Furniture maksimal 2 item. Edit atau hapus item yang sudah ada.'); return; }
            }
            const data = { nama, deskripsi, kategori, harga, stok, createdAt: editKey ? Number(globalBuildingShopData[editKey]?.createdAt || Date.now()) : Date.now(), updatedAt: Date.now() };
            const request = editKey ? buildingShopRef.child(editKey).update(data) : buildingShopRef.push(data);
            request.then(() => {
                adminCancelBuildingShopEdit();
                showResultPopup(editKey ? 'Item Toko Bangunan berhasil diperbarui.' : 'Item berhasil ditambahkan ke Toko Bangunan.');
            }).catch(error => {
                console.error('Gagal menyimpan Toko Bangunan:', error);
                showResultPopup('Gagal menyimpan item Toko Bangunan.');
            });
        }

        function adminLoadBuildingShopItemToForm(key) {
            if (!isAdminLoggedIn || !globalBuildingShopData[key]) return;
            const item = globalBuildingShopData[key];
            document.getElementById('adminBuildingShopEditKey').value = key;
            document.getElementById('adminBuildingShopCategory').value = item.kategori === 'lantai' || item.kategori === 'furniture' ? item.kategori : 'tanah';
            document.getElementById('adminBuildingShopName').value = item.nama || '';
            document.getElementById('adminBuildingShopDescription').value = item.deskripsi || '';
            document.getElementById('adminBuildingShopPrice').value = Number(item.harga || 0);
            document.getElementById('adminBuildingShopStock').value = Number(item.stok || 0);
            document.getElementById('adminBuildingShopSubmit').textContent = '💾 Simpan Perubahan';
            document.getElementById('adminBuildingShopCancel').style.display = 'block';
            document.getElementById('adminBuildingShopName').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        function adminCancelBuildingShopEdit() {
            const editKey = document.getElementById('adminBuildingShopEditKey');
            if (editKey) editKey.value = '';
            const category = document.getElementById('adminBuildingShopCategory');
            const name = document.getElementById('adminBuildingShopName');
            const description = document.getElementById('adminBuildingShopDescription');
            const price = document.getElementById('adminBuildingShopPrice');
            const stock = document.getElementById('adminBuildingShopStock');
            if (category) category.value = 'tanah';
            if (name) name.value = '';
            if (description) description.value = '';
            if (price) price.value = '0';
            if (stock) stock.value = '0';
            const submit = document.getElementById('adminBuildingShopSubmit');
            const cancel = document.getElementById('adminBuildingShopCancel');
            if (submit) submit.textContent = '🏗️ Tambah Item';
            if (cancel) cancel.style.display = 'none';
        }

        function adminDeleteBuildingShopItem(key) {
            if (!isAdminLoggedIn || !globalBuildingShopData[key]) return;
            if (!confirm(`Hapus ${globalBuildingShopData[key].nama || 'item ini'} dari Toko Bangunan?`)) return;
            buildingShopRef.child(key).remove().then(() => showResultPopup('Item Toko Bangunan berhasil dihapus.')).catch(() => showResultPopup('Gagal menghapus item Toko Bangunan.'));
        }

        function populateAdminBuildingShopList() {
            const list = document.getElementById('admin-building-shop-list');
            if (!list) return;
            const keys = Object.keys(globalBuildingShopData || {}).sort((a, b) => Number(globalBuildingShopData[b]?.createdAt || 0) - Number(globalBuildingShopData[a]?.createdAt || 0));
            const furnitureCount = keys.filter(key => globalBuildingShopData[key]?.kategori === 'furniture').length;
            const note = document.querySelector('.admin-building-shop-note');
            if (note) note.textContent = `Furniture: ${furnitureCount}/2 item aktif. Kategori Tanah dan Lantai dikelola terpisah tanpa batas item.`;
            if (!keys.length) { list.innerHTML = '<p class="empty-notice">Belum ada item Toko Bangunan.</p>'; return; }
            list.innerHTML = '';
            keys.forEach(key => {
                const item = globalBuildingShopData[key] || {};
                const categoryLabel = item.kategori === 'furniture' ? 'Furniture' : item.kategori === 'lantai' ? 'Lantai' : 'Tanah';
                const row = document.createElement('div');
                row.className = 'admin-member-row';
                const copy = document.createElement('span');
                const title = document.createElement('strong');
                title.textContent = item.nama || 'Item Bangunan';
                const meta = document.createElement('small');
                meta.style.cssText = 'display:block;color:#64748b;';
                meta.textContent = `${categoryLabel} · 💎 ${Number(item.harga || 0).toLocaleString('id-ID')} · Stok ${Number(item.stok || 0).toLocaleString('id-ID')}`;
                copy.append(title, meta);
                const actions = document.createElement('div');
                actions.className = 'admin-building-shop-actions';
                const edit = document.createElement('button');
                edit.type = 'button'; edit.className = 'btn-action'; edit.textContent = '✏️ Edit';
                edit.addEventListener('click', () => adminLoadBuildingShopItemToForm(key));
                const remove = document.createElement('button');
                remove.type = 'button'; remove.className = 'btn-del-mini'; remove.textContent = '🗑️';
                remove.setAttribute('aria-label', `Hapus ${item.nama || 'item bangunan'}`);
                remove.addEventListener('click', () => adminDeleteBuildingShopItem(key));
                actions.append(edit, remove);
                row.append(copy, actions);
                list.appendChild(row);
            });
        }

        function adminSaveEvent() {
            const judul = document.getElementById('adminEventJudul').value.trim();
            const content = document.getElementById('adminEventText').value.trim();
            if (!judul) { alert("Judul pengumuman tidak boleh kosong!"); return; }

            alert("✅ Pengumuman berhasil dipublikasikan!");
            document.getElementById('adminEventJudul').value = '';
            document.getElementById('adminEventText').value = '';
            eventsRef.push({ judul: judul, content: content, createdAt: Date.now() });
        }

        function toggleAdminRewardInput() {
            const type = document.getElementById('adminCodeRewardType').value;
            const valueContainer = document.getElementById('adminCodeValContainer');
            const presetContainer = document.getElementById('adminCodePresetContainer');
            const presetSelect = document.getElementById('adminCodePresetSelect');
            const presetLabel = document.getElementById('adminCodePresetLabel');
            const gelarContainer = document.getElementById('adminCodeGelarContainer');
            gelarContainer.style.display = type === 'gelar' ? 'block' : 'none';
            const adminDuration = document.getElementById('adminCodeAdminDurationContainer');
            if (adminDuration) adminDuration.style.display = type === 'admin_ruang_mabar' ? 'block' : 'none';

            const optionSets = {
                hiasan_nama: hiasanNamaMap,
                hiasan_profil: hiasanProfilMap,
                hiasan_detail_profil: hiasanDetailProfilMap,
                kotak_nama: { royal: 'Kotak Nama Royal', neon: 'Kotak Nama Neon', frost: 'Kotak Nama Frost', nature: 'Kotak Nama Nature', cosmic: 'Kotak Nama Cosmic', halloween_candy_box: 'Candy Basket', christmas_snow_box: 'Kotak Nama Frost Noel' },
                lencana: {
                    immortal: 'Immortal',
                    demon_king: 'Demon King',
                    first_season: 'First Season',
                    halloween_candy_hunter: 'Candy Hunter'
                }
            };
            const labels = {
                hiasan_nama: 'Pilih Hiasan Nama:',
                hiasan_profil: 'Pilih Hiasan Profil:',
                hiasan_detail_profil: 'Pilih Hiasan Detail Profil:',
                kotak_nama: 'Pilih Kotak Nama:',
                lencana: 'Pilih Lencana:'
            };
            const needsPreset = Object.prototype.hasOwnProperty.call(optionSets, type);
            valueContainer.style.display = ['gelar', 'vip_plus', 'admin_ruang_mabar', 'hiasan_nama', 'hiasan_profil', 'hiasan_detail_profil', 'kotak_nama', 'lencana'].includes(type) ? 'none' : 'block';
            presetContainer.style.display = needsPreset ? 'block' : 'none';
            if (needsPreset) {
                presetLabel.textContent = labels[type];
                const previous = presetSelect.value;
                presetSelect.innerHTML = '';
                Object.entries(optionSets[type]).forEach(([id, label]) => {
                    const option = document.createElement('option');
                    option.value = id;
                    option.textContent = (type === 'lencana' ? ({ immortal: '🏅 ', demon_king: '🌙 ', first_season: '🌟 ', halloween_candy_hunter: '🎃 ' }[id] || '') : '') + label;
                    presetSelect.appendChild(option);
                });
                if ([...presetSelect.options].some(option => option.value === previous)) presetSelect.value = previous;
            }
        }

        function toggleAdminCodeAdminDuration() {
            const type = document.getElementById('adminCodeAdminDurationType');
            const days = document.getElementById('adminCodeAdminDaysContainer');
            if (type && days) days.style.display = type.value === 'custom' ? 'block' : 'none';
        }

        // Isi pilihan reward redeem sesuai kategori agar hiasan nama, profil, detail, dan lencana tidak tercampur.
        document.addEventListener('DOMContentLoaded', () => {
            toggleAdminRewardInput();
            toggleAdminCodeAdminDuration();
            document.addEventListener('click', event => {
                const detailButton = event.target.closest && event.target.closest('.btn-profile-detail');
                const galleryButton = event.target.closest && event.target.closest('.btn-profile-gallery');
                const button = detailButton || galleryButton;
                if (!button) return;
                const card = button.closest('.member-card');
                const key = card && card.dataset.memberKey;
                if (!key) return;
                event.preventDefault();
                event.stopPropagation();
                if (galleryButton) openPlayerGallery(key);
                else openProfileDetailModal(key);
            });
        });

        function adminCreateCode() {
            const codeText = document.getElementById('adminCodeText').value.trim().toUpperCase();
            const type = document.getElementById('adminCodeRewardType').value;
            const value = Number(document.getElementById('adminCodeValue').value || 0);
            const preset = document.getElementById('adminCodePresetSelect').value;
            const gelar = document.getElementById('adminCodeGelarInput').value.trim();

            if (!codeText) { alert("Ketik kode unik terlebih dahulu!"); return; }
            if (type === 'gelar' && !gelar) { alert("Masukkan gelar terlebih dahulu!"); return; }
            if (globalCodesData[codeText]) { alert(" Kode tersebut sudah ada! Gunakan kode lain."); return; }

            const redeemMode = document.getElementById('adminCodeRedeemMode').value;
            const adminDurationType = type === 'admin_ruang_mabar' ? document.getElementById('adminCodeAdminDurationType').value : '';
            const adminDurationDays = type === 'admin_ruang_mabar' && adminDurationType === 'custom' ? Number(document.getElementById('adminCodeAdminDays').value) : 0;
            if (type === 'admin_ruang_mabar' && adminDurationType === 'custom' && (!Number.isFinite(adminDurationDays) || adminDurationDays < 1)) { alert('Masukkan jumlah hari minimal 1.'); return; }

            const codeData = {
                type: type,
                value: value,
                preset: preset,
                gelar: gelar,
                redeemMode: redeemMode,
                adminDurationType: adminDurationType,
                adminDurationDays: adminDurationDays,
                label: type === 'gelar' ? gelar : (type === 'vip_plus' ? 'VIP Plus Member' : (type === 'admin_ruang_mabar' ? 'Admin Ruang Mabar' : (['hiasan_nama','hiasan_profil','hiasan_detail_profil','lencana'].includes(type) ? ((type === 'hiasan_nama' ? hiasanNamaMap[preset] : type === 'hiasan_profil' ? hiasanProfilMap[preset] : type === 'hiasan_detail_profil' ? hiasanDetailProfilMap[preset] : ({immortal:'Immortal',demon_king:'Demon King',first_season:'First Season',halloween_candy_hunter:'Candy Hunter'}[preset])) || preset) : `${value} ${type}`)))
            };

            alert(`✅ Kode reward ${codeText} berhasil dibuat!`);
            document.getElementById('adminCodeText').value = '';
            codesRef.child(codeText).set(codeData);
        }

        const arcadeCardThemes = {
            midnight: { background: 'linear-gradient(135deg,#111827,#334155)', border: '#64748b', shadow: 'rgba(15,23,42,.22)' },
            ocean: { background: 'linear-gradient(135deg,#0c4a6e,#2563eb)', border: '#60a5fa', shadow: 'rgba(37,99,235,.22)' },
            violet: { background: 'linear-gradient(135deg,#4c1d95,#7c3aed)', border: '#a78bfa', shadow: 'rgba(124,58,237,.22)' },
            emerald: { background: 'linear-gradient(135deg,#064e3b,#059669)', border: '#34d399', shadow: 'rgba(5,150,105,.22)' },
            crimson: { background: 'linear-gradient(135deg,#7f1d1d,#dc2626)', border: '#f87171', shadow: 'rgba(220,38,38,.22)' }
        };
        let pendingArcadeDestination = '';
        let activeArcadeCategory = 'ruang-mabar';
        let arcadeSearchQuery = '';

        function setArcadeCategory(category) {
            activeArcadeCategory = category === 'jelajahi' ? 'jelajahi' : 'ruang-mabar';
            const officialTab = document.getElementById('arcade-tab-ruang-mabar');
            const exploreTab = document.getElementById('arcade-tab-jelajahi');
            if (officialTab) { const active = activeArcadeCategory === 'ruang-mabar'; officialTab.classList.toggle('is-active', active); officialTab.setAttribute('aria-selected', String(active)); officialTab.tabIndex = active ? 0 : -1; }
            if (exploreTab) { const active = activeArcadeCategory === 'jelajahi'; exploreTab.classList.toggle('is-active', active); exploreTab.setAttribute('aria-selected', String(active)); exploreTab.tabIndex = active ? 0 : -1; }
            const panel = document.getElementById('arcadeCategoryView');
            if (panel) panel.setAttribute('aria-labelledby', activeArcadeCategory === 'jelajahi' ? 'arcade-tab-jelajahi' : 'arcade-tab-ruang-mabar');
            renderArcadeLinks();
        }

        function initializeArcadeFilters() {
            const searchInput = document.getElementById('arcadeSearchInput');
            if (searchInput && !searchInput.dataset.arcadeBound) {
                searchInput.dataset.arcadeBound = 'true';
                searchInput.addEventListener('input', () => { arcadeSearchQuery = searchInput.value.trim().toLocaleLowerCase('id-ID'); renderArcadeLinks(); });
            }
            const tablist = document.querySelector('.arcade-filter-tabs');
            if (tablist && !tablist.dataset.arcadeKeyboardBound) {
                tablist.dataset.arcadeKeyboardBound = 'true';
                tablist.addEventListener('keydown', event => {
                    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                    event.preventDefault();
                    const next = activeArcadeCategory === 'ruang-mabar' ? 'jelajahi' : 'ruang-mabar';
                    setArcadeCategory(next);
                    document.getElementById(next === 'jelajahi' ? 'arcade-tab-jelajahi' : 'arcade-tab-ruang-mabar')?.focus();
                });
            }
        }

        function adminAddArcadeLink() {
            const judul = document.getElementById('adminArcadeJudul').value.trim();
            const deskripsi = document.getElementById('adminArcadeDeskripsi').value.trim();
            const link = document.getElementById('adminArcadeLink').value.trim();
            const backgroundColor = document.getElementById('adminArcadeColor')?.value || 'midnight';
            const kategori = document.getElementById('adminArcadeCategory')?.value === 'custom' ? 'custom' : 'ruang-mabar';

            if (!judul || !link) { alert("Judul dan Link wajib diisi!"); return; }

            alert("✅ Tautan arcade berhasil ditambahkan!");
            document.getElementById('adminArcadeJudul').value = '';
            document.getElementById('adminArcadeDeskripsi').value = '';
            document.getElementById('adminArcadeLink').value = '';
            document.getElementById('adminArcadeColor').value = 'midnight';
            document.getElementById('adminArcadeCategory').value = 'ruang-mabar';
            arcadeRef.push({ judul, deskripsi, link, backgroundColor, kategori, createdAt: Date.now() });
        }

        function openArcadeSite(judul, link) {
            const destination = String(link || '').trim();
            if (!destination) {
                showResultPopup('Link website Arcade belum tersedia.');
                return;
            }
            let parsedUrl;
            try {
                parsedUrl = new URL(destination, window.location.href);
            } catch (error) {
                showResultPopup('Link website Arcade tidak valid.');
                return;
            }
            if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
                showResultPopup('Link website Arcade tidak valid.');
                return;
            }
            pendingArcadeDestination = parsedUrl.href;
            const dialog = document.getElementById('arcadeExitConfirmDialog');
            const message = document.getElementById('arcadeExitConfirmMessage');
            message.textContent = `Yakin Ingin keluar dari Profil Ruang Mabar dan ke ${String(judul || 'website ini')}?`;
            if (dialog && !dialog.open) dialog.showModal();
        }

        function clearArcadeExitDestination() {
            pendingArcadeDestination = '';
        }

        function cancelArcadeExit() {
            const dialog = document.getElementById('arcadeExitConfirmDialog');
            if (dialog?.open) dialog.close();
            pendingArcadeDestination = '';
        }

        function confirmArcadeExit() {
            const destination = pendingArcadeDestination;
            const dialog = document.getElementById('arcadeExitConfirmDialog');
            if (dialog?.open) dialog.close();
            pendingArcadeDestination = '';
            if (destination) { if (typeof recordQuestArcadePlay === 'function') recordQuestArcadePlay(); window.location.href = destination; }
        }

        function renderArcadeLinks() {
            initializeArcadeFilters();
            const list = document.getElementById('arcade-link-list');
            if (!list) return;
            list.innerHTML = '';
            const allKeys = Object.keys(globalArcadeData || {});
            const isExplore = activeArcadeCategory === 'jelajahi';
            const matchesQuery = (title, description) => {
                if (!arcadeSearchQuery) return true;
                return (String(title || '') + ' ' + String(description || '')).toLocaleLowerCase('id-ID').includes(arcadeSearchQuery);
            };
            const luckyCard = document.getElementById('arcadeLuckyRoyaleCard');
            if (luckyCard) {
                const showLucky = !isExplore && matchesQuery('Lucky Royale', 'Halaman Lucky Royale yang sudah tersedia.');
                luckyCard.hidden = !showLucky;
            }
            const keys = allKeys.filter(key => {
                const item = globalArcadeData[key];
                if (!item || typeof item !== 'object') return false;
                const title = String(item.judul || '').trim();
                const link = String(item.link || '').trim();
                if (!title || !/^https?:\/\//i.test(link)) return false;
                const isCustom = item.kategori === 'custom' || item.kategori === 'jelajahi';
                return isCustom === isExplore && matchesQuery(title, item.deskripsi);
            });
            keys.sort((a, b) => Number(globalArcadeData[b]?.createdAt || 0) - Number(globalArcadeData[a]?.createdAt || 0));
            if (!keys.length && (!luckyCard || luckyCard.hidden)) {
                list.innerHTML = isExplore
                    ? '<div class="empty-notice">Belum ada Custom Game di Jelajahi.</div>'
                    : '<div class="empty-notice">Belum ada Game Ruang Mabar yang cocok dengan pencarian.</div>';
                return;
            }
            keys.forEach(key => {
                const item = globalArcadeData[key] || {};
                const card = document.createElement('div');
                card.className = 'shop-category-card shop-category-market arcade-link-card';
                card.style.position = 'relative';
                const theme = arcadeCardThemes[item.backgroundColor] || arcadeCardThemes.midnight;
                card.style.background = theme.background;
                card.style.borderColor = theme.border;
                card.style.boxShadow = '0 7px 18px ' + theme.shadow;
                card.setAttribute('role', 'link');
                card.setAttribute('tabindex', '0');
                card.innerHTML =
                    (isAdminLoggedIn ? '<button type="button" title="Edit Arcade" aria-label="Edit Arcade" style="position:absolute;top:9px;right:9px;width:34px;height:34px;border:1px solid rgba(255,255,255,.35);border-radius:10px;background:rgba(255,255,255,.12);color:white;cursor:pointer;z-index:2;" onclick="event.stopPropagation();openArcadeEdit(\'' + key + '\')">✏️</button>' : '') +
                    '<span class="shop-category-icon" aria-hidden="true">🎮</span>' +
                    '<span class="shop-category-copy" style="padding-right:' + (isAdminLoggedIn ? '38px' : '0') + ';">' +
                        '<strong>' + escapeHTML(item.judul || 'Arcade') + '</strong>' +
                        (item.deskripsi ? '<small>' + escapeHTML(item.deskripsi) + '</small>' : '') +
                        '<small class="arcade-link-action">Buka website ↗</small>' +
                    '</span>' +
                    '<span class="shop-category-arrow" aria-hidden="true">›</span>';
                card.addEventListener('click', () => openArcadeSite(item.judul || 'Arcade', item.link || ''));
                card.addEventListener('keydown', event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openArcadeSite(item.judul || 'Arcade', item.link || '');
                    }
                });
                list.appendChild(card);
            });
        }
        function openArcadeEdit(key) {
            if (!isAdminLoggedIn) { showResultPopup('Hanya admin yang dapat mengedit tautan Arcade.'); return; }
            const item = globalArcadeData[key];
            if (!item) return;
            document.getElementById('arcadeEditKey').value = key;
            document.getElementById('arcadeEditTitle').value = item.judul || '';
            document.getElementById('arcadeEditDescription').value = item.deskripsi || '';
            document.getElementById('arcadeEditLink').value = item.link || '';
            document.getElementById('arcadeEditColor').value = arcadeCardThemes[item.backgroundColor] ? item.backgroundColor : 'midnight';
            openModal('arcadeEditModal');
        }

        async function saveArcadeEdit() {
            if (!isAdminLoggedIn) { showResultPopup('Hanya admin yang dapat mengedit tautan Arcade.'); return; }
            const key = document.getElementById('arcadeEditKey').value;
            const judul = document.getElementById('arcadeEditTitle').value.trim();
            const deskripsi = document.getElementById('arcadeEditDescription').value.trim();
            const link = document.getElementById('arcadeEditLink').value.trim();
            const backgroundColor = document.getElementById('arcadeEditColor')?.value || 'midnight';
            if (!globalArcadeData[key]) return;
            if (!judul) { showResultPopup('Nama Arcade tidak boleh kosong.'); return; }
            if (!/^https?:\/\//i.test(link)) { showResultPopup('URL Arcade harus diawali http:// atau https://.'); return; }
            try {
                await arcadeRef.child(key).update({ judul, deskripsi, link, backgroundColor });
                closeModal('arcadeEditModal');
                showResultPopup('Informasi Arcade berhasil diperbarui!');
            } catch (e) { showResultPopup('Gagal memperbarui Arcade. Coba lagi.'); }
        }

        async function adminDeleteArcade(key) {
            if (!isAdminLoggedIn || !key || !globalArcadeData[key]) return;
            try {
                await arcadeRef.child(key).remove();
                delete globalArcadeData[key];
                renderArcadeLinks();
                populateAdminArcadeList();
                showResultPopup('Arcade berhasil dihapus.');
            } catch (error) {
                console.error('Gagal menghapus Arcade:', error);
                showResultPopup('Arcade gagal dihapus. Periksa koneksi lalu coba lagi.');
            }
        }

        function populateAdminShopList() {
            const list = document.getElementById('admin-shop-delete-list');
            if (!list) return;
            list.innerHTML = '';
            Object.keys(globalShopData).forEach(key => {
                const item = globalShopData[key];
                const row = document.createElement('div');
                row.className = 'admin-member-row';
                row.innerHTML = `<span><strong>${escapeHTML(item.nama)}</strong></span><button class="btn-del-mini" onclick="shopRef.child('${key}').remove()">🗑️ Hapus</button>`;
                list.appendChild(row);
            });
            populateAdminShopEditList();
        }

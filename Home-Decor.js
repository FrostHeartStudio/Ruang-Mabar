// Ruang Mabar module: Home-Decor.js
// Home game foundation: map, player movement, orientation and Firebase progress.
// Loaded after 00-core-and-shared-state.js; uses its shared globals and helpers.
        let homeGameOpen = false;
        let homePreviousTab = 'profil';
        let homePlayerPosition = { x: 25, y: 29 };
        let homeMovementInterval = null;
        let homeLastMovementTime = 0;
        let homeSaveTimeout = null;
        let homeJoystickPointerId = null;
        let homeJoystickDirection = { x: 0, y: 0 };
        let homeFullscreenRequested = false;
        let homeMode = 'move';
        let homeSelectedFloorKey = null;
        let homeSelectedLandKey = null;
        let homeActiveTool = null;
        let homePlacedFloors = {};
        let homeOwnedLand = {};
        let homePlacedWalls = {};
        let homeStructurePlacementPending = false;
        const HOME_MAP_SIZE = 50;
        const HOME_TILE_SIZE = 128;
        const HOME_TILE_HALF_WIDTH = 64;
        const HOME_TILE_HALF_HEIGHT = 32;
        const HOME_ROAD_MIN_DIAGONAL = 53;
        const HOME_ROAD_MAX_DIAGONAL = 55;
        const HOME_ROAD_CENTER_DIAGONAL = 54;

        function getHomeProjectedPoint(x, y) {
            return {
                x: HOME_MAP_SIZE * HOME_TILE_HALF_WIDTH + (x - y) * HOME_TILE_HALF_WIDTH,
                y: (x + y) * HOME_TILE_HALF_HEIGHT
            };
        }

        function getHomeMemberData() {
            return activeLoggedInMemberKey ? (globalMembersData[activeLoggedInMemberKey] || {}) : {};
        }

        function renderHomePlayer() {
            const player = document.getElementById('homePlayer');
            const name = document.getElementById('homePlayerName');
            if (!player) return;
            const member = getHomeMemberData();
            const avatar = typeof renderFotoProfilIcon === 'function'
                ? renderFotoProfilIcon(member.fotoProfil)
                : '<div class="home-player-fallback" aria-hidden="true">👤</div>';
            player.innerHTML = avatar;
            if (name) name.textContent = member.nama || member.username || 'Player';
            const avatarWrap = player.querySelector('div');
            if (avatarWrap) avatarWrap.classList.add('home-player-avatar-art');
        }

        function updateHomeCamera() {
            const viewport = document.getElementById('homeGameViewport');
            const world = document.getElementById('homeGameWorld');
            const player = document.getElementById('homePlayer');
            if (!viewport || !world || !player) return;
            const x = homePlayerPosition.x;
            const y = homePlayerPosition.y;
            const projected = getHomeProjectedPoint(x + 0.5, y + 0.5);
            const playerX = projected.x;
            const playerY = projected.y;
            const offsetX = viewport.clientWidth / 2 - playerX;
            const offsetY = viewport.clientHeight / 2 - playerY;
            world.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
            player.style.left = `${playerX - 20}px`;
            player.style.top = `${playerY - 40}px`;
            const playerName = document.getElementById('homePlayerName');
            if (playerName) {
                playerName.style.left = `${playerX}px`;
                playerName.style.top = `${playerY - 48}px`;
            }
            const positionLabel = document.getElementById('homePositionLabel');
            if (positionLabel) positionLabel.textContent = `${Math.floor(x) + 1}, ${Math.floor(y) + 1}`;
        }

        function createHomeStartingLand() {
            const land = {};
            for (let x = 24; x <= 26; x++) {
                for (let y = 24; y <= 26; y++) land[`${x}_${y}`] = { x, y };
            }
            for (let x = 28; x <= 30; x++) {
                for (let y = 28; y <= 30; y++) land[`${x}_${y}`] = { x, y };
            }
            return land;
        }

        async function loadHomeProgress() {
            if (!activeLoggedInMemberKey) return;
            try {
                const snapshot = await database.ref(`members/${activeLoggedInMemberKey}/homeData`).once('value');
                const saved = snapshot.val() || {};
                const savedX = Number(saved.playerX ?? 25);
                const savedY = Number(saved.playerY ?? 29);
                homePlayerPosition = {
                    x: Math.max(0, Math.min(HOME_MAP_SIZE - 1, Number.isFinite(savedX) ? savedX : 25)),
                    y: Math.max(0, Math.min(HOME_MAP_SIZE - 1, Number.isFinite(savedY) ? savedY : 29))
                };
                const savedLand = saved.ownedLand && typeof saved.ownedLand === 'object' ? { ...saved.ownedLand } : {};
                homeOwnedLand = { ...createHomeStartingLand(), ...savedLand };
                if (!isHomeWalkable(Math.floor(homePlayerPosition.x), Math.floor(homePlayerPosition.y))) {
                    homePlayerPosition = { x: 25, y: 29 };
                }
                const savedFloors = saved.placedFloors && typeof saved.placedFloors === 'object' ? saved.placedFloors : {};
                const savedWalls = saved.placedWalls && typeof saved.placedWalls === 'object' ? saved.placedWalls : {};
                homePlacedFloors = Object.fromEntries(Object.entries(savedFloors).filter(([, item]) => item && homeOwnedLand[`${Number(item.x)}_${Number(item.y)}`]));
                homePlacedWalls = Object.fromEntries(Object.entries(savedWalls).filter(([, item]) => item && homeOwnedLand[`${Number(item.x)}_${Number(item.y)}`]));
            } catch (error) {
                console.error('Gagal memuat progress Home:', error);
                showResultPopup('Progress Rumah belum bisa dimuat. Periksa koneksi internet.');
            }
            renderHomeWorldTiles();
            renderHomeFloorInventory();
            renderHomeLandInventory();
            updateHomeCamera();
        }

        async function saveHomeProgress(immediate = false) {
            if (!activeLoggedInMemberKey || !homeGameOpen) return;
            if (!immediate) {
                clearTimeout(homeSaveTimeout);
                homeSaveTimeout = setTimeout(() => saveHomeProgress(true), 650);
                return;
            }
            clearTimeout(homeSaveTimeout);
            homeSaveTimeout = null;
            const memberKey = activeLoggedInMemberKey;
            const data = {
                version: 4,
                mapWidth: HOME_MAP_SIZE,
                mapHeight: HOME_MAP_SIZE,
                tileSize: HOME_TILE_SIZE,
                playerX: homePlayerPosition.x,
                playerY: homePlayerPosition.y,
                ownedLand: homeOwnedLand,
                placedFloors: homePlacedFloors,
                placedWalls: homePlacedWalls,
                updatedAt: firebase.database.ServerValue.TIMESTAMP
            };
            try {
                await database.ref(`members/${memberKey}/homeData`).set(data);
            } catch (error) {
                console.error('Gagal menyimpan progress Home:', error);
            }
        }

        function getHomeFloorInventory() {
            const inventory = getHomeMemberData().homeInventory || {};
            return Object.entries(inventory).filter(([, item]) => {
                const quantity = Number(item?.jumlah || 0);
                return item && item.kategori === 'lantai' && Number.isFinite(quantity) && quantity > 0;
            }).map(([key, item]) => ({ key, nama: item.nama || 'Lantai', jumlah: Math.max(0, Math.floor(Number(item.jumlah || 0))) }));
        }

        function getHomeLandInventory() {
            const inventory = getHomeMemberData().homeInventory || {};
            return Object.entries(inventory).filter(([, item]) => {
                const quantity = Number(item?.jumlah || 0);
                return item && ['tanah', 'tanah-lantai'].includes(item.kategori || 'tanah-lantai') && Number.isFinite(quantity) && quantity > 0;
            }).map(([key, item]) => ({ key, nama: item.nama || 'Tanah', jumlah: Math.max(0, Math.floor(Number(item.jumlah || 0))) }));
        }

        function setHomeMode(mode) {
            if (!['edit', 'move'].includes(mode)) return;
            homeMode = mode;
            if (mode === 'edit') stopHomeMovement();
            const screen = document.getElementById('homeGameScreen');
            const editButton = document.getElementById('homeEditModeButton');
            if (screen) screen.dataset.mode = mode;
            if (editButton) editButton.setAttribute('aria-pressed', mode === 'edit' ? 'true' : 'false');
            if (mode !== 'edit') {
                homeActiveTool = null;
                homeSelectedFloorKey = null;
                homeSelectedLandKey = null;
                const panel = document.getElementById('homeFloorInventoryPanel');
                if (panel) panel.hidden = true;
                ['homeBuildSubtools', 'homeShovelSubtools'].forEach(id => { const menu = document.getElementById(id); if (menu) menu.hidden = true; });
                document.getElementById('homeBrickTool')?.setAttribute('aria-expanded', 'false');
                document.getElementById('homeShovelTool')?.setAttribute('aria-expanded', 'false');
            }
            renderHomeFloorInventory();
            renderHomeLandInventory();
            updateHomeToolState();
        }

        function toggleHomeEditMode() {
            setHomeMode(homeMode === 'edit' ? 'move' : 'edit');
        }

        function updateHomeToolState() {
            document.querySelectorAll('[data-home-tool]').forEach(button => {
                button.setAttribute('aria-pressed', button.dataset.homeTool === homeActiveTool ? 'true' : 'false');
            });
        }

        function enterHomeEditFromShovel() {
            if (homeMode !== 'edit') setHomeMode('edit');
            const menu = document.getElementById('homeShovelSubtools');
            if (menu) menu.hidden = !menu.hidden;
            const trigger = document.getElementById('homeShovelTool');
            if (trigger) trigger.setAttribute('aria-expanded', menu && !menu.hidden ? 'true' : 'false');
            if (menu && !menu.hidden) { homeActiveTool = null; const panel = document.getElementById('homeFloorInventoryPanel'); if (panel) panel.hidden = true; updateHomeToolState(); }
            const brickMenu = document.getElementById('homeBuildSubtools');
            if (brickMenu) brickMenu.hidden = true;
            document.getElementById('homeBrickTool')?.setAttribute('aria-expanded', 'false');
        }

        function toggleHomeBuildSubtools() {
            if (homeMode !== 'edit') setHomeMode('edit');
            const menu = document.getElementById('homeBuildSubtools');
            const trigger = document.getElementById('homeBrickTool');
            if (!menu) return;
            menu.hidden = !menu.hidden;
            if (trigger) trigger.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
            if (!menu.hidden) { homeActiveTool = null; const panel = document.getElementById('homeFloorInventoryPanel'); if (panel) panel.hidden = true; updateHomeToolState(); }
            const shovelMenu = document.getElementById('homeShovelSubtools');
            if (shovelMenu) shovelMenu.hidden = true;
            document.getElementById('homeShovelTool')?.setAttribute('aria-expanded', 'false');
        }

        function openHomeFloorInventory() {
            if (homeMode !== 'edit') setHomeMode('edit');
            homeActiveTool = 'floor';
            const panel = document.getElementById('homeFloorInventoryPanel');
            if (!panel) return;
            panel.dataset.inventory = 'floor';
            panel.querySelector('strong').textContent = 'Inventory Lantai';
            panel.hidden = false;
            renderHomeFloorInventory();
            updateHomeToolState();
        }

        function openHomeLandInventory() {
            if (homeMode !== 'edit') setHomeMode('edit');
            homeActiveTool = 'land';
            const panel = document.getElementById('homeFloorInventoryPanel');
            if (!panel) return;
            panel.dataset.inventory = 'land';
            panel.querySelector('strong').textContent = 'Inventory Tanah';
            panel.hidden = false;
            renderHomeLandInventory();
            updateHomeToolState();
        }

        function selectHomeFloorItem(key) {
            if (homeMode !== 'edit') return;
            const item = getHomeFloorInventory().find(entry => entry.key === key);
            if (!item) { showResultPopup('Stok lantai ini sudah habis. Beli lagi di Toko Bangunan.'); renderHomeFloorInventory(); return; }
            homeSelectedFloorKey = key;
            homeActiveTool = 'floor';
            renderHomeFloorInventory();
            updateHomeToolState();
        }

        function selectHomeLandItem(key) {
            if (homeMode !== 'edit') return;
            const item = getHomeLandInventory().find(entry => entry.key === key);
            if (!item) { showResultPopup('Stok tanah ini sudah habis. Beli lagi di Toko Bangunan.'); renderHomeLandInventory(); return; }
            homeSelectedLandKey = key;
            homeActiveTool = 'land';
            renderHomeLandInventory();
            updateHomeToolState();
        }

        function renderHomeInventoryItems(list, items, selectedKey, selectHandler, emptyText) {
            if (!list) return;
            list.innerHTML = '';
            if (!items.length) {
                list.innerHTML = `<p class="home-floor-empty">${emptyText}</p>`;
                return;
            }
            items.forEach(item => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = `home-floor-inventory-item${item.key === selectedKey ? ' is-selected' : ''}`;
                button.setAttribute('aria-pressed', item.key === selectedKey ? 'true' : 'false');
                button.innerHTML = `<span class="home-floor-item-icon" aria-hidden="true">▦</span><span class="home-floor-item-name"></span><span class="home-floor-item-count">${item.jumlah > 100 ? '+99' : item.jumlah}</span>`;
                button.querySelector('.home-floor-item-name').textContent = item.nama;
                button.addEventListener('click', () => selectHandler(item.key));
                list.appendChild(button);
            });
        }

        function renderHomeFloorInventory() {
            const list = document.getElementById('homeFloorInventoryList');
            const selectedLabel = document.getElementById('homeSelectedFloorLabel');
            if (!list || document.getElementById('homeFloorInventoryPanel')?.dataset.inventory === 'land') return;
            const items = getHomeFloorInventory();
            if (!items.some(item => item.key === homeSelectedFloorKey)) homeSelectedFloorKey = null;
            renderHomeInventoryItems(list, items, homeSelectedFloorKey, selectHomeFloorItem, 'Belum ada lantai. Beli dulu di Toko Bangunan.');
            const selected = items.find(item => item.key === homeSelectedFloorKey);
            if (selectedLabel) selectedLabel.textContent = selected ? `Dipilih: ${selected.nama}` : 'Pilih lantai untuk dipasang';
        }

        function renderHomeLandInventory() {
            const panel = document.getElementById('homeFloorInventoryPanel');
            if (!panel || panel.dataset.inventory !== 'land') return;
            const list = document.getElementById('homeFloorInventoryList');
            const selectedLabel = document.getElementById('homeSelectedFloorLabel');
            const items = getHomeLandInventory();
            if (!items.some(item => item.key === homeSelectedLandKey)) homeSelectedLandKey = null;
            renderHomeInventoryItems(list, items, homeSelectedLandKey, selectHomeLandItem, 'Belum ada tanah. Beli dulu di Toko Bangunan.');
            const selected = items.find(item => item.key === homeSelectedLandKey);
            if (selectedLabel) selectedLabel.textContent = selected ? `Dipilih: ${selected.nama}` : 'Pilih tanah untuk memperluas area';
        }

        function getHomeTileFromEvent(event) {
            const world = document.getElementById('homeGameWorld');
            if (!world) return null;
            const rect = world.getBoundingClientRect();
            const localX = event.clientX - rect.left;
            const localY = event.clientY - rect.top;
            const projectedX = (localX - HOME_MAP_SIZE * HOME_TILE_HALF_WIDTH) / HOME_TILE_HALF_WIDTH;
            const projectedY = localY / HOME_TILE_HALF_HEIGHT;
            const x = Math.floor((projectedX + projectedY) / 2);
            const y = Math.floor((projectedY - projectedX) / 2);
            if (x < 0 || y < 0 || x >= HOME_MAP_SIZE || y >= HOME_MAP_SIZE) return null;
            return { x, y, position: `${x}_${y}` };
        }

        function isHomeLandOwned(x, y) {
            return Boolean(homeOwnedLand[`${x}_${y}`]);
        }

        function isHomeRoadCell(x, y) {
            if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= HOME_MAP_SIZE || y >= HOME_MAP_SIZE) return false;
            const diagonal = x + y;
            return diagonal >= HOME_ROAD_MIN_DIAGONAL && diagonal <= HOME_ROAD_MAX_DIAGONAL;
        }

        function isHomeWalkable(x, y) {
            return x >= 0 && y >= 0 && x < HOME_MAP_SIZE && y < HOME_MAP_SIZE
                && (isHomeLandOwned(x, y) || isHomeRoadCell(x, y));
        }

        function isHomeLandAdjacent(x, y) {
            return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => isHomeLandOwned(x + dx, y + dy));
        }

        function isHomeWallBlocked(x, y) {
            const position = `${Math.floor(x)}_${Math.floor(y)}`;
            return Boolean(homePlacedWalls && homePlacedWalls[position]);
        }

        function renderHomeWorldTiles() {
            const landLayer = document.getElementById('homeLandLayer');
            const roadLayer = document.getElementById('homeRoadLayer');
            const gridLayer = document.getElementById('homeGridLayer');
            const floorLayer = document.getElementById('homeFloorLayer');
            const wallLayer = document.getElementById('homeWallLayer');
            if (!landLayer || !floorLayer || !wallLayer) return;
            landLayer.innerHTML = '';
            if (gridLayer && !gridLayer.dataset.rendered) {
                gridLayer.dataset.rendered = 'true';
                const gridFragment = document.createDocumentFragment();
                for (let x = 0; x < HOME_MAP_SIZE; x++) {
                    for (let y = 0; y < HOME_MAP_SIZE; y++) {
                        const point = getHomeProjectedPoint(x, y);
                        const gridTile = document.createElement('div');
                        gridTile.className = 'home-grid-tile';
                        gridTile.style.left = `${point.x - HOME_TILE_HALF_WIDTH}px`;
                        gridTile.style.top = `${point.y}px`;
                        gridFragment.appendChild(gridTile);
                    }
                }
                gridLayer.appendChild(gridFragment);
            }
            floorLayer.innerHTML = '';
            wallLayer.innerHTML = '';
            if (roadLayer) {
                roadLayer.innerHTML = '';
                const roadFragment = document.createDocumentFragment();
                for (let x = 0; x < HOME_MAP_SIZE; x++) {
                    for (let y = 0; y < HOME_MAP_SIZE; y++) {
                        if (!isHomeRoadCell(x, y)) continue;
                        const point = getHomeProjectedPoint(x, y);
                        const road = document.createElement('div');
                        road.className = 'home-road-tile';
                        if (x + y === HOME_ROAD_CENTER_DIAGONAL && (x - y + HOME_MAP_SIZE) % 4 === 0) road.classList.add('has-center-mark');
                        if (x + y === HOME_ROAD_MIN_DIAGONAL || x + y === HOME_ROAD_MAX_DIAGONAL) road.classList.add('home-road-edge');
                        road.style.left = `${point.x - HOME_TILE_HALF_WIDTH}px`;
                        road.style.top = `${point.y}px`;
                        roadFragment.appendChild(road);
                    }
                }
                roadLayer.appendChild(roadFragment);
            }
            Object.entries(homeOwnedLand || {}).forEach(([position, land]) => {
                if (!land) return;
                const x = Number(land.x ?? position.split('_')[0]);
                const y = Number(land.y ?? position.split('_')[1]);
                if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= HOME_MAP_SIZE || y >= HOME_MAP_SIZE) return;
                const point = getHomeProjectedPoint(x, y);
                const tile = document.createElement('div');
                tile.className = 'home-land-tile';
                tile.style.left = `${point.x - HOME_TILE_HALF_WIDTH}px`;
                tile.style.top = `${point.y}px`;
                tile.dataset.position = `${x}_${y}`;
                landLayer.appendChild(tile);
            });
            Object.entries(homePlacedFloors || {}).forEach(([position, floor]) => {
                if (!floor || !isHomeLandOwned(Number(floor.x), Number(floor.y))) return;
                const point = getHomeProjectedPoint(Number(floor.x), Number(floor.y));
                const tile = document.createElement('div');
                tile.className = 'home-floor-tile';
                tile.style.left = `${point.x - HOME_TILE_HALF_WIDTH}px`;
                tile.style.top = `${point.y}px`;
                tile.title = floor.nama || 'Lantai';
                tile.dataset.position = position;
                floorLayer.appendChild(tile);
            });
            Object.entries(homePlacedWalls || {}).forEach(([position, wall]) => {
                if (!wall || !isHomeLandOwned(Number(wall.x), Number(wall.y))) return;
                const point = getHomeProjectedPoint(Number(wall.x), Number(wall.y));
                const element = document.createElement('div');
                element.className = 'home-wall-tile';
                element.style.left = `${point.x - HOME_TILE_HALF_WIDTH}px`;
                element.style.top = `${point.y - HOME_TILE_HALF_HEIGHT - 8}px`;
                element.innerHTML = '<span class="home-wall-side"></span><span class="home-wall-front"></span><span class="home-wall-top"></span>';
                element.title = 'Tembok';
                wallLayer.appendChild(element);
            });
        }

        async function commitHomeStructureChanges(nextState, updates, successMessage) {
            const memberKey = activeLoggedInMemberKey;
            if (!memberKey) { showResultPopup('Login dulu untuk membangun rumah.'); return false; }
            homeStructurePlacementPending = true;
            try {
                updates[`members/${memberKey}/homeData/updatedAt`] = firebase.database.ServerValue.TIMESTAMP;
                await database.ref().update(updates);
                if (nextState.land) homeOwnedLand = nextState.land;
                if (nextState.floors) homePlacedFloors = nextState.floors;
                if (nextState.walls) homePlacedWalls = nextState.walls;
                if (nextState.inventoryItem) nextState.inventoryItem.item.jumlah = nextState.inventoryItem.quantity;
                renderHomeWorldTiles();
                renderHomeFloorInventory();
                renderHomeLandInventory();
                if (successMessage) showResultPopup(successMessage);
                return true;
            } catch (error) {
                console.error('Gagal memperbarui bangunan Home:', error);
                showResultPopup('Perubahan gagal disimpan. Coba lagi setelah koneksi stabil.');
                return false;
            } finally {
                homeStructurePlacementPending = false;
            }
        }

        async function handleHomeWorldClick(event) {
            if (homeMode !== 'edit' || !homeActiveTool || homeStructurePlacementPending) return;
            const tile = getHomeTileFromEvent(event);
            if (!tile) return;
            const { x, y, position } = tile;
            const memberKey = activeLoggedInMemberKey;
            if (!memberKey) { showResultPopup('Login dulu untuk membangun rumah.'); return; }

            if (homeActiveTool === 'land') {
                if (isHomeRoadCell(x, y)) { showResultPopup('Area jalan raya tidak bisa dijadikan tanah.'); return; }
                if (isHomeLandOwned(x, y)) { showResultPopup('Petak ini sudah menjadi tanah milikmu.'); return; }
                if (!isHomeLandAdjacent(x, y)) { showResultPopup('Tanah baru harus terhubung dengan area milikmu.'); return; }
                const item = getHomeMemberData().homeInventory?.[homeSelectedLandKey];
                const quantity = Math.max(0, Math.floor(Number(item?.jumlah || 0)));
                if (!item || !['tanah', 'tanah-lantai'].includes(item.kategori || 'tanah-lantai') || quantity < 1) { showResultPopup('Stok tanah habis. Beli dulu di Toko Bangunan.'); renderHomeLandInventory(); return; }
                const nextLand = { ...homeOwnedLand, [position]: { x, y } };
                const updates = {};
                updates[`members/${memberKey}/homeInventory/${homeSelectedLandKey}/jumlah`] = quantity - 1;
                updates[`members/${memberKey}/homeData/ownedLand`] = nextLand;
                await commitHomeStructureChanges({ land: nextLand, inventoryItem: { item, quantity: quantity - 1 } }, updates, 'Tanah berhasil diperluas!');
                if (quantity <= 1) homeSelectedLandKey = null;
                return;
            }

            if (!isHomeLandOwned(x, y)) { showResultPopup('Area ini belum menjadi tanah milikmu. Beli dan pasang tanah dulu.'); return; }

            if (homeActiveTool === 'floor') {
                if (!homeSelectedFloorKey) { showResultPopup('Pilih lantai dari inventory terlebih dahulu.'); return; }
                if (homePlacedFloors[position]) { showResultPopup('Petak ini sudah dipasangi lantai.'); return; }
                const item = getHomeMemberData().homeInventory?.[homeSelectedFloorKey];
                const quantity = Math.max(0, Math.floor(Number(item?.jumlah || 0)));
                if (!item || item.kategori !== 'lantai' || quantity < 1) { showResultPopup('Stok lantai habis. Beli lagi di Toko Bangunan.'); return; }
                const nextFloors = { ...homePlacedFloors, [position]: { x, y, itemKey: homeSelectedFloorKey, nama: item.nama || 'Lantai' } };
                const updates = {};
                updates[`members/${memberKey}/homeInventory/${homeSelectedFloorKey}/jumlah`] = quantity - 1;
                updates[`members/${memberKey}/homeData/placedFloors`] = nextFloors;
                await commitHomeStructureChanges({ floors: nextFloors, inventoryItem: { item, quantity: quantity - 1 } }, updates);
                if (quantity <= 1) homeSelectedFloorKey = null;
                return;
            }

            if (homeActiveTool === 'wall') {
                if (homePlacedWalls[position]) { showResultPopup('Petak ini sudah memiliki tembok.'); return; }
                const nextWalls = { ...homePlacedWalls, [position]: { x, y } };
                const updates = { [`members/${memberKey}/homeData/placedWalls`]: nextWalls };
                await commitHomeStructureChanges({ walls: nextWalls }, updates);
                return;
            }

            if (homeActiveTool === 'deleteFloor') {
                if (!homePlacedFloors[position]) { showResultPopup('Tidak ada lantai di petak ini.'); return; }
                const nextFloors = { ...homePlacedFloors };
                delete nextFloors[position];
                await commitHomeStructureChanges({ floors: nextFloors }, { [`members/${memberKey}/homeData/placedFloors`]: nextFloors }, 'Lantai berhasil dihapus.');
                return;
            }

            if (homeActiveTool === 'deleteWall') {
                if (!homePlacedWalls[position]) { showResultPopup('Tidak ada tembok di petak ini.'); return; }
                const nextWalls = { ...homePlacedWalls };
                delete nextWalls[position];
                await commitHomeStructureChanges({ walls: nextWalls }, { [`members/${memberKey}/homeData/placedWalls`]: nextWalls }, 'Tembok berhasil dihapus.');
            }
        }

        function selectHomeBuildTool(tool) {
            if (homeMode !== 'edit') setHomeMode('edit');
            homeActiveTool = tool;
            const panel = document.getElementById('homeFloorInventoryPanel');
            if (tool !== 'floor' && tool !== 'land' && panel) panel.hidden = true;
            if (tool === 'floor') openHomeFloorInventory();
            else if (tool === 'land') openHomeLandInventory();
            updateHomeToolState();
        }

        function setupHomeBuildingControls() {
            const world = document.getElementById('homeGameWorld');
            if (world && world.dataset.buildingControlsReady !== 'true') {
                world.dataset.buildingControlsReady = 'true';
                world.addEventListener('click', handleHomeWorldClick);
            }
            if (!Object.keys(homeOwnedLand).length) homeOwnedLand = createHomeStartingLand();
            renderHomeWorldTiles();
            setHomeMode('move');
            renderHomeFloorInventory();
        }

        function moveHomePlayer(timestamp) {
            if (!homeGameOpen || (!homeJoystickDirection.x && !homeJoystickDirection.y)) {
                homeMovementInterval = null;
                homeLastMovementTime = 0;
                return;
            }
            if (!homeLastMovementTime) homeLastMovementTime = timestamp;
            const deltaSeconds = Math.min((timestamp - homeLastMovementTime) / 1000, 0.05);
            homeLastMovementTime = timestamp;
            const speed = 1.05;
            const currentX = homePlayerPosition.x;
            const currentY = homePlayerPosition.y;
            let nextX = Math.max(0, Math.min(HOME_MAP_SIZE - 1, currentX + homeJoystickDirection.x * speed * deltaSeconds));
            let nextY = Math.max(0, Math.min(HOME_MAP_SIZE - 1, currentY + homeJoystickDirection.y * speed * deltaSeconds));
            const currentTileX = Math.floor(currentX);
            const currentTileY = Math.floor(currentY);
            if ((Math.floor(nextX) !== currentTileX || Math.floor(nextY) !== currentTileY)
                && (!isHomeWalkable(Math.floor(nextX), currentTileY) || isHomeWallBlocked(nextX, currentY))) {
                nextX = currentX;
            }
            if ((Math.floor(nextY) !== currentTileY || Math.floor(nextX) !== currentTileX)
                && (!isHomeWalkable(Math.floor(nextX), Math.floor(nextY)) || isHomeWallBlocked(nextX, nextY))) {
                nextY = currentY;
            }
            const player = document.getElementById('homePlayer');
            if (nextX !== homePlayerPosition.x || nextY !== homePlayerPosition.y) {
                homePlayerPosition.x = nextX;
                homePlayerPosition.y = nextY;
                if (player) player.classList.add('is-moving');
                updateHomeCamera();
                saveHomeProgress();
            } else if (player) {
                player.classList.remove('is-moving');
            }
            homeMovementInterval = requestAnimationFrame(moveHomePlayer);
        }

        function stopHomeMovement() {
            if (homeMovementInterval) cancelAnimationFrame(homeMovementInterval);
            homeMovementInterval = null;
            homeLastMovementTime = 0;
            homeJoystickDirection = { x: 0, y: 0 };
            const player = document.getElementById('homePlayer');
            if (player) player.classList.remove('is-moving');
            const stick = document.getElementById('homeJoystickStick');
            if (stick) stick.style.transform = 'translate(0, 0)';
            homeJoystickPointerId = null;
        }

        function updateHomeJoystick(event) {
            const base = document.getElementById('homeJoystick');
            const stick = document.getElementById('homeJoystickStick');
            if (!base || !stick) return;
            const rect = base.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const dx = event.clientX - centerX;
            const dy = event.clientY - centerY;
            const max = rect.width * 0.34;
            const length = Math.hypot(dx, dy) || 1;
            const scale = Math.min(1, max / length);
            const screenX = (dx * scale) / max;
            const screenY = (dy * scale) / max;
            stick.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
            const gridX = screenX + screenY;
            const gridY = screenY - screenX;
            const gridLength = Math.hypot(gridX, gridY) || 1;
            homeJoystickDirection = gridLength > 0.08
                ? { x: gridX / gridLength, y: gridY / gridLength }
                : { x: 0, y: 0 };
            if (homeJoystickDirection.x || homeJoystickDirection.y) {
                if (!homeMovementInterval) {
                    homeLastMovementTime = 0;
                    homeMovementInterval = requestAnimationFrame(moveHomePlayer);
                }
            } else if (homeMovementInterval) {
                cancelAnimationFrame(homeMovementInterval);
                homeMovementInterval = null;
                homeLastMovementTime = 0;
                const player = document.getElementById('homePlayer');
                if (player) player.classList.remove('is-moving');
            }
        }

        function setupHomeJoystick() {
            const base = document.getElementById('homeJoystick');
            if (!base || base.dataset.bound === 'true') return;
            base.dataset.bound = 'true';
            base.addEventListener('pointerdown', event => {
                event.preventDefault();
                homeJoystickPointerId = event.pointerId;
                base.setPointerCapture(event.pointerId);
                updateHomeJoystick(event);
            });
            base.addEventListener('pointermove', event => {
                if (event.pointerId !== homeJoystickPointerId) return;
                event.preventDefault();
                updateHomeJoystick(event);
            });
            const release = event => {
                if (homeJoystickPointerId !== null && event.pointerId !== undefined && event.pointerId !== homeJoystickPointerId) return;
                stopHomeMovement();
            };
            base.addEventListener('pointerup', release);
            base.addEventListener('pointercancel', release);
            base.addEventListener('lostpointercapture', release);
        }

        async function requestHomeLandscape() {
            const hint = document.getElementById('homeOrientationHint');
            homeFullscreenRequested = false;
            try {
                if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
                    homeFullscreenRequested = true;
                }
            } catch (error) {
                console.info('Mode layar penuh tidak tersedia:', error);
            }
            try {
                if (screen.orientation && typeof screen.orientation.lock === 'function') {
                    await screen.orientation.lock('landscape');
                    if (hint) hint.hidden = true;
                    return;
                }
            } catch (error) {
                console.info('Kunci orientasi landscape tidak didukung pada browser ini:', error);
            }
            if (hint) hint.hidden = !(window.matchMedia && window.matchMedia('(orientation: portrait)').matches);
        }

        async function enterHomeGame() {
            const entryDialog = document.getElementById('homeEnterDialog');
            if (entryDialog && entryDialog.open) entryDialog.close();
            await switchTab('home', true, true);
            homeGameOpen = true;
            document.body.classList.add('home-game-active');
            setupHomeJoystick();
            setupHomeBuildingControls();
            renderHomePlayer();
            await requestHomeLandscape();
            await loadHomeProgress();
            updateHomeCamera();
        }

        async function closeHomeGame() {
            if (!homeGameOpen) return;
            stopHomeMovement();
            await saveHomeProgress(true);
            homeGameOpen = false;
            document.body.classList.remove('home-game-active');
            const hint = document.getElementById('homeOrientationHint');
            if (hint) hint.hidden = true;
            try {
                if (screen.orientation && typeof screen.orientation.unlock === 'function') screen.orientation.unlock();
            } catch (error) {
                console.info('Orientasi layar tidak dapat dibuka:', error);
            }
            if (homeFullscreenRequested && document.fullscreenElement && document.exitFullscreen) {
                try { await document.exitFullscreen(); } catch (error) { console.info('Gagal keluar dari layar penuh:', error); }
            }
            homeFullscreenRequested = false;
        }

        function confirmEnterHome() {
            enterHomeGame();
        }

        function backFromHomeGame() {
            if (history.state && history.state.tab === 'home') {
                history.back();
                return;
            }
            switchTab(homePreviousTab || 'profil', false);
        }

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden' && homeGameOpen) saveHomeProgress(true);
        });
        window.addEventListener('pagehide', () => {
            if (homeGameOpen) saveHomeProgress(true);
        });

        window.addEventListener('resize', () => {
            if (homeGameOpen) updateHomeCamera();
            const hint = document.getElementById('homeOrientationHint');
            if (homeGameOpen && hint && window.matchMedia) hint.hidden = !window.matchMedia('(orientation: portrait)').matches;
        });


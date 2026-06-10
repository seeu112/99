// ========== 数据定义 ==========
// 珠子数据 - 包含名称、分类、emoji、颜色、价格、描述
const beads = [
    { id: 1, name: "Clear Quartz", category: "white", emoji: "🤍", color: "#E8E8E8", price: 2.80, desc: "Master healer, amplifies energy" },
    { id: 2, name: "Rose Quartz", category: "rose", emoji: "💗", color: "#F7B2BD", price: 3.50, desc: "Unconditional love, heart chakra" },
    { id: 3, name: "Amethyst", category: "amethyst", emoji: "💜", color: "#9B59B6", price: 4.20, desc: "Spirituality, calm mind" },
    { id: 4, name: "Citrine", category: "citrine", emoji: "💛", color: "#F39C12", price: 4.50, desc: "Abundance, joy, positivity" },
    { id: 5, name: "Lapis Lazuli", category: "lapis", emoji: "💙", color: "#2980B9", price: 5.00, desc: "Wisdom, truth, self-awareness" },
    { id: 6, name: "Aventurine", category: "white", emoji: "💚", color: "#27AE60", price: 3.80, desc: "Opportunity, luck, prosperity" },
    { id: 7, name: "Carnelian", category: "citrine", emoji: "🧡", color: "#E67E22", price: 3.20, desc: "Creativity, energy, motivation" },
    { id: 8, name: "Black Onyx", category: "white", emoji: "🖤", color: "#2C2C2C", price: 3.00, desc: "Protection, grounding, strength" },
    { id: 9, name: "Moonstone", category: "white", emoji: "🌙", color: "#D5D8DC", price: 4.80, desc: "Intuition, feminine energy" },
    { id: 10, name: "Gold Spacer", category: "spacer", emoji: "⭐", color: "#D4A878", price: 1.50, desc: "Elegant gold accent" },
    { id: 11, name: "Silver Spacer", category: "spacer", emoji: "✨", color: "#BDC3C7", price: 1.20, desc: "Classic silver accent" },
    { id: 12, name: "Rose Gold", category: "spacer", emoji: "🌸", color: "#E8B4B8", price: 1.80, desc: "Romantic rose gold" },
    { id: 13, name: "Aquamarine", category: "lapis", emoji: "💎", color: "#00CED1", price: 4.00, desc: "Courage, communication" },
    { id: 14, name: "Jade", category: "white", emoji: "🟢", color: "#556B2F", price: 3.60, desc: "Harmony, balance, longevity" },
    { id: 15, name: "Tiger Eye", category: "citrine", emoji: "👁️", color: "#D2691E", price: 3.40, desc: "Confidence, protection, luck" },
    { id: 16, name: "Obsidian", category: "white", emoji: "⚫", color: "#1A1A1A", price: 2.90, desc: "Transformation, release" }
];

// ========== 状态管理 ==========
let selectedBeads = []; // 已选珠子数组，每个珠子包含 uniqueId
let currentCategory = 'all'; // 当前筛选分类
let currentSearch = ''; // 当前搜索关键词
let currentMaterial = 'gold'; // 当前手链材质
let currentLength = 17; // 当前手链长度（cm）
let zoomLevel = 100; // 预览缩放级别
let isMetric = true; // 是否使用公制单位（cm）

// 当前拖拽状态
let draggedItem = null; // 当前拖拽的珠子项（素材库中的）
let draggedBraceletBead = null; // 当前拖拽的手链珠子
let dragStartIndex = -1; // 拖拽开始时的珠子索引

// ========== DOM 元素引用 ==========
const beadLibrary = document.getElementById('beadLibrary');
const braceletTrack = document.getElementById('braceletTrack');
const braceletPreview = document.getElementById('braceletPreview');
const selectedBeadsContainer = document.getElementById('selectedBeads');
const beadSearch = document.getElementById('beadSearch');

// 参数显示元素
const wristSizeEl = document.getElementById('wristSize');
const beadCountEl = document.getElementById('beadCount');
const materialValueEl = document.getElementById('materialValue');
const totalPriceEl = document.getElementById('totalPrice');
const lengthValueEl = document.getElementById('lengthValue');
const zoomLevelEl = document.getElementById('zoomLevel');

// 操作按钮
const unitToggle = document.getElementById('unitToggle');
const zoomIn = document.getElementById('zoomIn');
const zoomOut = document.getElementById('zoomOut');
const lengthSlider = document.getElementById('lengthSlider');

// Toast 通知
const toast = document.getElementById('toast');

// ========== 初始化函数 ==========
document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
    initBeadLibrary();
    initDragAndDrop();
    initCategoryButtons();
    initSearch();
    initMaterialButtons();
    initLengthSlider();
    initZoomControls();
    initUnitToggle();
});

// ========== 页面切换功能 ==========
function showPage(page) {
    // 隐藏所有页面
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.add('hidden'));
    
    // 显示目标页面
    const targetPage = document.getElementById(`${page}Page`);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        targetPage.classList.add('active');
    }
    
    // 关闭移动端菜单
    document.getElementById('mobileMenu').classList.add('hidden');
}

// ========== 移动端菜单 ==========
function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    menuBtn.addEventListener('click', function() {
        mobileMenu.classList.toggle('hidden');
    });
}

// ========== 珠子库初始化 ==========
function initBeadLibrary() {
    renderBeadLibrary();
}

// 渲染珠子库
function renderBeadLibrary() {
    beadLibrary.innerHTML = '';
    
    // 根据分类和搜索关键词筛选珠子
    let filteredBeads = beads;
    
    // 分类筛选
    if (currentCategory !== 'all') {
        filteredBeads = filteredBeads.filter(b => b.category === currentCategory);
    }
    
    // 搜索筛选
    if (currentSearch.trim()) {
        const searchLower = currentSearch.toLowerCase();
        filteredBeads = filteredBeads.filter(b => 
            b.name.toLowerCase().includes(searchLower) ||
            b.desc.toLowerCase().includes(searchLower)
        );
    }
    
    // 创建珠子项
    filteredBeads.forEach(bead => {
        const beadItem = document.createElement('div');
        beadItem.className = 'bead-item';
        beadItem.draggable = true;
        beadItem.dataset.beadId = bead.id;
        
        // 创建珠子预览
        const beadPreview = document.createElement('div');
        beadPreview.className = 'bead-preview';
        beadPreview.style.background = `linear-gradient(135deg, ${bead.color} 0%, ${adjustColor(bead.color, -15)} 100%)`;
        beadPreview.innerHTML = bead.emoji;
        
        // 创建珠子名称
        const beadName = document.createElement('span');
        beadName.className = 'bead-name';
        beadName.textContent = bead.name;
        
        // 创建珠子价格
        const beadPrice = document.createElement('span');
        beadPrice.className = 'bead-price';
        beadPrice.textContent = `$${bead.price.toFixed(2)}`;
        
        // 组合元素
        beadItem.appendChild(beadPreview);
        beadItem.appendChild(beadName);
        beadItem.appendChild(beadPrice);
        
        beadLibrary.appendChild(beadItem);
    });
}

// ========== 搜索功能 ==========
function initSearch() {
    beadSearch.addEventListener('input', function(e) {
        currentSearch = e.target.value;
        renderBeadLibrary();
    });
}

// ========== 分类筛选功能 ==========
function initCategoryButtons() {
    const categoryBtns = document.querySelectorAll('.category-chip');
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 移除所有按钮的active状态
            categoryBtns.forEach(b => b.classList.remove('active'));
            // 添加当前按钮的active状态
            this.classList.add('active');
            
            currentCategory = this.dataset.category;
            renderBeadLibrary();
        });
    });
}

// ========== 材质选择功能 ==========
function initMaterialButtons() {
    const materialBtns = document.querySelectorAll('.material-btn');
    
    materialBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // 移除所有按钮的active状态
            materialBtns.forEach(b => b.classList.remove('active'));
            // 添加当前按钮的active状态
            this.classList.add('active');
            
            currentMaterial = this.dataset.material;
            updateMaterialDisplay();
            updateTotalPrice();
        });
    });
}

// 更新材质显示
function updateMaterialDisplay() {
    const materialNames = {
        gold: 'Gold',
        silver: 'Silver',
        rose: 'Rose Gold'
    };
    materialValueEl.textContent = materialNames[currentMaterial];
}

// ========== 长度滑块功能 ==========
function initLengthSlider() {
    lengthSlider.addEventListener('input', function(e) {
        currentLength = parseFloat(e.target.value);
        updateLengthDisplay();
        updateWristSize();
        updateBraceletPreview();
    });
}

// 更新长度显示
function updateLengthDisplay() {
    lengthValueEl.textContent = currentLength.toFixed(1);
}

// ========== 缩放控制功能 ==========
function initZoomControls() {
    zoomIn.addEventListener('click', function() {
        if (zoomLevel < 150) {
            zoomLevel += 10;
            updateZoomDisplay();
            updateBraceletPreview();
        }
    });
    
    zoomOut.addEventListener('click', function() {
        if (zoomLevel > 70) {
            zoomLevel -= 10;
            updateZoomDisplay();
            updateBraceletPreview();
        }
    });
}

// 更新缩放显示
function updateZoomDisplay() {
    zoomLevelEl.textContent = `${zoomLevel}%`;
}

// ========== 单位切换功能 ==========
function initUnitToggle() {
    unitToggle.addEventListener('click', function() {
        isMetric = !isMetric;
        
        if (isMetric) {
            unitToggle.textContent = 'in';
        } else {
            unitToggle.textContent = 'cm';
        }
        
        updateWristSize();
    });
}

// 更新手腕尺寸显示
function updateWristSize() {
    let displayValue = currentLength;
    let unit = 'cm';
    
    if (!isMetric) {
        displayValue = (currentLength / 2.54).toFixed(1);
        unit = 'in';
    }
    
    wristSizeEl.textContent = `${displayValue} ${unit}`;
}

// ========== 拖拽功能（核心逻辑）==========
function initDragAndDrop() {
    // 监听珠子库的拖拽事件
    beadLibrary.addEventListener('dragstart', handleBeadDragStart);
    beadLibrary.addEventListener('dragend', handleBeadDragEnd);
    
    // 监听手链预览区的拖拽事件
    braceletPreview.addEventListener('dragover', handleDragOver);
    braceletPreview.addEventListener('dragenter', handleDragEnter);
    braceletPreview.addEventListener('dragleave', handleDragLeave);
    braceletPreview.addEventListener('drop', handleDrop);
    
    // 监听手链珠子的拖拽事件（重新排序）
    braceletTrack.addEventListener('dragstart', handleBraceletBeadDragStart);
    braceletTrack.addEventListener('dragend', handleBraceletBeadDragEnd);
}

// 从珠子库拖拽开始
function handleBeadDragStart(e) {
    const beadItem = e.target.closest('.bead-item');
    if (!beadItem) return;
    
    const beadId = parseInt(beadItem.dataset.beadId);
    draggedItem = beads.find(b => b.id === beadId);
    
    beadItem.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', beadId);
    
    // 设置拖拽图像
    e.dataTransfer.setDragImage(beadItem.querySelector('.bead-preview'), 22, 22);
}

// 从珠子库拖拽结束
function handleBeadDragEnd(e) {
    const beadItem = e.target.closest('.bead-item');
    if (beadItem) {
        beadItem.classList.remove('dragging');
    }
    draggedItem = null;
    braceletPreview.classList.remove('drag-over');
}

// 手链珠子拖拽开始（重新排序）
function handleBraceletBeadDragStart(e) {
    const beadEl = e.target.closest('.bracelet-bead');
    if (!beadEl) return;
    
    const uniqueId = parseFloat(beadEl.dataset.uniqueId);
    draggedBraceletBead = {
        uniqueId: uniqueId,
        element: beadEl
    };
    
    // 记录拖拽开始时的珠子索引
    dragStartIndex = selectedBeads.findIndex(b => b.uniqueId === uniqueId);
    
    beadEl.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

// 手链珠子拖拽结束
function handleBraceletBeadDragEnd(e) {
    if (draggedBraceletBead) {
        draggedBraceletBead.element.classList.remove('dragging');
    }
    
    draggedBraceletBead = null;
    dragStartIndex = -1;
    braceletPreview.classList.remove('drag-over');
}

// 拖拽经过
function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = draggedBraceletBead ? 'move' : 'copy';
}

// 拖拽进入
function handleDragEnter(e) {
    e.preventDefault();
    braceletPreview.classList.add('drag-over');
}

// 拖拽离开
function handleDragLeave(e) {
    if (!braceletPreview.contains(e.relatedTarget)) {
        braceletPreview.classList.remove('drag-over');
    }
}

// 放置处理
function handleDrop(e) {
    e.preventDefault();
    braceletPreview.classList.remove('drag-over');
    
    // 如果是从珠子库拖拽的珠子
    if (draggedItem) {
        addBeadToBracelet(draggedItem);
        return;
    }
    
    // 如果是手链上的珠子（重新排序）
    if (draggedBraceletBead) {
        handleBraceletBeadReorder(e);
        return;
    }
}

// 处理手链珠子重新排序
function handleBraceletBeadReorder(e) {
    if (dragStartIndex === -1) return;
    
    // 获取鼠标在手链轨道上的位置
    const trackRect = braceletTrack.getBoundingClientRect();
    const centerX = trackRect.width / 2;
    const centerY = trackRect.height / 2;
    
    const mouseX = e.clientX - trackRect.left;
    const mouseY = e.clientY - trackRect.top;
    
    // 计算鼠标相对于中心的角度
    const angle = Math.atan2(mouseY - centerY, mouseX - centerX);
    
    // 根据角度计算目标位置
    const totalBeads = selectedBeads.length;
    const anglePerBead = (Math.PI * 2) / totalBeads;
    
    // 计算目标索引（考虑角度范围）
    let targetIndex = Math.round(((angle + Math.PI / 2) % (Math.PI * 2)) / anglePerBead);
    if (targetIndex < 0) targetIndex += totalBeads;
    if (targetIndex >= totalBeads) targetIndex -= totalBeads;
    
    // 如果目标索引与原索引不同，进行重新排序
    if (targetIndex !== dragStartIndex) {
        const [removedBead] = selectedBeads.splice(dragStartIndex, 1);
        selectedBeads.splice(targetIndex, 0, removedBead);
        
        updateBracelet();
        updateSelectedList();
    }
}

// ========== 手链珠子管理 ==========
// 添加珠子到手链
function addBeadToBracelet(bead) {
    // 创建唯一ID
    const uniqueId = Date.now() + Math.random();
    
    // 添加到已选珠子数组
    selectedBeads.push({
        ...bead,
        uniqueId: uniqueId
    });
    
    // 更新所有显示
    updateBracelet();
    updateSelectedList();
    updateTotalPrice();
    updateBeadCount();
}

// 从手链移除珠子
function removeBeadFromBracelet(uniqueId) {
    selectedBeads = selectedBeads.filter(b => b.uniqueId !== uniqueId);
    
    // 更新所有显示
    updateBracelet();
    updateSelectedList();
    updateTotalPrice();
    updateBeadCount();
}

// 更新手链显示（核心吸附逻辑）
function updateBracelet() {
    braceletTrack.innerHTML = '';
    
    // 没有珠子时显示提示
    if (selectedBeads.length === 0) {
        braceletTrack.classList.remove('has-beads');
        return;
    }
    
    braceletTrack.classList.add('has-beads');
    
    // 获取轨道尺寸
    const trackRect = braceletTrack.getBoundingClientRect();
    const centerX = trackRect.width / 2;
    const centerY = trackRect.height / 2;
    
    // 计算半径（考虑缩放和珠子大小）
    const beadSize = 36 * (zoomLevel / 100);
    const radius = ((trackRect.width / 2) - beadSize) * 0.9;
    
    // 计算每个珠子的角度
    const anglePerBead = (Math.PI * 2) / selectedBeads.length;
    
    // 为每个珠子计算位置
    selectedBeads.forEach((bead, index) => {
        // 计算当前珠子的角度（从顶部开始）
        const angle = index * anglePerBead - Math.PI / 2;
        
        // 计算珠子位置
        const x = centerX + radius * Math.cos(angle) - beadSize / 2;
        const y = centerY + radius * Math.sin(angle) - beadSize / 2;
        
        // 创建珠子元素
        const beadEl = document.createElement('div');
        beadEl.className = 'bracelet-bead bead-added';
        beadEl.style.background = `linear-gradient(135deg, ${bead.color} 0%, ${adjustColor(bead.color, -20)} 100%)`;
        beadEl.style.left = `${x}px`;
        beadEl.style.top = `${y}px`;
        beadEl.style.width = `${beadSize}px`;
        beadEl.style.height = `${beadSize}px`;
        beadEl.style.fontSize = `${beadSize * 0.5}px`;
        beadEl.innerHTML = bead.emoji;
        beadEl.dataset.uniqueId = bead.uniqueId;
        beadEl.draggable = true;
        
        // 点击移除珠子
        beadEl.addEventListener('click', () => removeBeadFromBracelet(bead.uniqueId));
        
        braceletTrack.appendChild(beadEl);
    });
}

// 更新已选珠子列表
function updateSelectedList() {
    selectedBeadsContainer.innerHTML = '';
    
    // 没有珠子时显示提示
    if (selectedBeads.length === 0) {
        selectedBeadsContainer.innerHTML = '<p class="font-[\'Inter\'] text-sm text-[#999] text-center py-4">No beads selected yet</p>';
        return;
    }
    
    // 遍历已选珠子创建列表项
    selectedBeads.forEach((bead, index) => {
        const item = document.createElement('div');
        item.className = 'selected-bead-item';
        
        // 创建迷你珠子预览
        const beadMini = document.createElement('div');
        beadMini.className = 'bead-mini';
        beadMini.style.background = `linear-gradient(135deg, ${bead.color} 0%, ${adjustColor(bead.color, -15)} 100%)`;
        beadMini.innerHTML = bead.emoji;
        
        // 创建珠子信息
        const beadInfo = document.createElement('div');
        beadInfo.className = 'bead-info';
        
        const beadName = document.createElement('span');
        beadName.className = 'bead-info-name';
        beadName.textContent = bead.name;
        
        const beadPrice = document.createElement('span');
        beadPrice.className = 'bead-info-price';
        beadPrice.textContent = `$${bead.price.toFixed(2)}`;
        
        beadInfo.appendChild(beadName);
        beadInfo.appendChild(beadPrice);
        
        // 创建移除按钮
        const removeBtn = document.createElement('span');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = '×';
        removeBtn.addEventListener('click', () => removeBeadFromBracelet(bead.uniqueId));
        
        // 组合元素
        item.appendChild(beadMini);
        item.appendChild(beadInfo);
        item.appendChild(removeBtn);
        
        selectedBeadsContainer.appendChild(item);
    });
}

// 更新珠子数量
function updateBeadCount() {
    beadCountEl.textContent = selectedBeads.length;
}

// 更新总价
function updateTotalPrice() {
    // 计算珠子总价
    const beadsTotal = selectedBeads.reduce((sum, bead) => sum + bead.price, 0);
    
    // 添加材质溢价
    const materialPremium = {
        gold: 5.00,
        silver: 3.00,
        rose: 4.00
    };
    
    const total = beadsTotal + materialPremium[currentMaterial];
    totalPriceEl.textContent = `$${total.toFixed(2)}`;
}

// 更新手链预览（用于缩放等操作）
function updateBraceletPreview() {
    if (selectedBeads.length > 0) {
        updateBracelet();
    }
}

// ========== 设计保存与分享功能 ==========
// 保存设计
function saveDesign() {
    const design = {
        beads: selectedBeads,
        material: currentMaterial,
        length: currentLength,
        savedAt: new Date().toISOString()
    };
    
    // 保存到本地存储
    localStorage.setItem('astris-design', JSON.stringify(design));
    
    // 显示保存成功提示
    showToast('Design saved successfully!');
}

// 复制设计代码
function copyDesignCode() {
    const design = {
        beads: selectedBeads.map(b => ({ id: b.id, name: b.name })),
        material: currentMaterial,
        length: currentLength
    };
    
    const code = JSON.stringify(design, null, 2);
    
    // 复制到剪贴板
    navigator.clipboard.writeText(code).then(() => {
        showToast('Design code copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy design code');
    });
}

// 清空设计
function clearDesign() {
    selectedBeads = [];
    updateBracelet();
    updateSelectedList();
    updateTotalPrice();
    updateBeadCount();
    showToast('Design cleared');
}

// 显示 Toast 通知
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ========== 工具函数 ==========
// 调整颜色亮度
function adjustColor(color, amount) {
    // 移除颜色值开头的 #
    const hex = color.replace('#', '');
    
    // 解析 RGB 值
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
    
    // 转换回十六进制颜色值
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

// 窗口大小改变时重新计算珠子位置
window.addEventListener('resize', function() {
    if (selectedBeads.length > 0) {
        updateBracelet();
    }
});

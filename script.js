// Vortex Canvas Animation
const vortexCanvas = document.getElementById('vortexCanvas');
const vortexCtx = vortexCanvas.getContext('2d');

function resizeVortexCanvas() {
    vortexCanvas.width = vortexCanvas.offsetWidth;
    vortexCanvas.height = vortexCanvas.offsetHeight;
}

resizeVortexCanvas();
window.addEventListener('resize', resizeVortexCanvas);

let vortexTime = 0;

function drawVortex() {
    const centerX = vortexCanvas.width / 2;
    const centerY = vortexCanvas.height / 2;
    const maxRadius = Math.max(vortexCanvas.width, vortexCanvas.height) * 0.6;
    
    vortexCtx.clearRect(0, 0, vortexCanvas.width, vortexCanvas.height);
    
    // Draw spiral vortex
    vortexCtx.strokeStyle = '#00F5FF';
    vortexCtx.lineWidth = 2;
    vortexCtx.beginPath();
    
    for (let angle = 0; angle < Math.PI * 8; angle += 0.1) {
        const radius = (angle / (Math.PI * 8)) * maxRadius;
        const x = centerX + Math.cos(angle + vortexTime) * radius;
        const y = centerY + Math.sin(angle + vortexTime) * radius;
        
        if (angle === 0) {
            vortexCtx.moveTo(x, y);
        } else {
            vortexCtx.lineTo(x, y);
        }
    }
    
    vortexCtx.stroke();
    
    // Draw additional spiral layers
    for (let layer = 1; layer <= 3; layer++) {
        vortexCtx.strokeStyle = `rgba(0, 245, 255, ${0.3 / layer})`;
        vortexCtx.beginPath();
        
        for (let angle = 0; angle < Math.PI * 8; angle += 0.1) {
            const radius = (angle / (Math.PI * 8)) * maxRadius * (1 - layer * 0.1);
            const x = centerX + Math.cos(angle + vortexTime + layer * 0.5) * radius;
            const y = centerY + Math.sin(angle + vortexTime + layer * 0.5) * radius;
            
            if (angle === 0) {
                vortexCtx.moveTo(x, y);
            } else {
                vortexCtx.lineTo(x, y);
            }
        }
        
        vortexCtx.stroke();
    }
    
    vortexTime += 0.02;
    requestAnimationFrame(drawVortex);
}

drawVortex();

// 3D Product Viewer
const productCanvas = document.getElementById('productViewer');
const productCtx = productCanvas.getContext('2d');

function resizeProductCanvas() {
    productCanvas.width = productCanvas.offsetWidth;
    productCanvas.height = productCanvas.offsetHeight;
}

resizeProductCanvas();
window.addEventListener('resize', resizeProductCanvas);

// 3D Cube parameters
let rotationX = 0;
let rotationY = 0;
let zoom = 1;
let isRotating = false;
let isMouseDown = false;
let lastMouseX = 0;
let lastMouseY = 0;

// Cube vertices (centered at origin)
const cubeSize = 100;
const vertices = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
];

// Cube edges
const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0], // front face
    [4, 5], [5, 6], [6, 7], [7, 4], // back face
    [0, 4], [1, 5], [2, 6], [3, 7]  // connecting edges
];

// Cube faces for filling
const faces = [
    [0, 1, 2, 3], // front
    [4, 7, 6, 5], // back
    [0, 4, 5, 1], // bottom
    [2, 6, 7, 3], // top
    [0, 3, 7, 4], // left
    [1, 5, 6, 2]  // right
];

function rotatePoint(x, y, z, rotX, rotY) {
    // Rotate around X axis
    let y1 = y * Math.cos(rotX) - z * Math.sin(rotX);
    let z1 = y * Math.sin(rotX) + z * Math.cos(rotX);
    
    // Rotate around Y axis
    let x1 = x * Math.cos(rotY) + z1 * Math.sin(rotY);
    z1 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);
    
    return [x1, y1, z1];
}

function projectPoint(x, y, z) {
    const distance = 500;
    const scale = distance / (distance + z * zoom);
    const x2d = x * scale + productCanvas.width / 2;
    const y2d = y * scale + productCanvas.height / 2;
    return [x2d, y2d, scale];
}

function drawCube() {
    productCtx.clearRect(0, 0, productCanvas.width, productCanvas.height);
    
    // Project vertices
    const projectedVertices = vertices.map(v => {
        const [x, y, z] = rotatePoint(
            v[0] * cubeSize,
            v[1] * cubeSize,
            v[2] * cubeSize,
            rotationX,
            rotationY
        );
        return projectPoint(x, y, z);
    });
    
    // Draw faces with gradient
    const faceColors = [
        'rgba(0, 245, 255, 0.3)',
        'rgba(0, 230, 118, 0.3)',
        'rgba(255, 196, 0, 0.3)',
        'rgba(0, 245, 255, 0.2)',
        'rgba(0, 230, 118, 0.2)',
        'rgba(255, 196, 0, 0.2)'
    ];
    
    // Sort faces by depth (z-order)
    const faceDepths = faces.map((face, i) => {
        const avgZ = face.reduce((sum, idx) => sum + projectedVertices[idx][2], 0) / face.length;
        return { face, i, z: avgZ };
    });
    
    faceDepths.sort((a, b) => b.z - a.z);
    
    faceDepths.forEach(({ face, i }) => {
        productCtx.fillStyle = faceColors[i];
        productCtx.strokeStyle = '#00F5FF';
        productCtx.lineWidth = 2;
        productCtx.beginPath();
        
        const [x0, y0] = projectedVertices[face[0]];
        productCtx.moveTo(x0, y0);
        
        for (let j = 1; j < face.length; j++) {
            const [x, y] = projectedVertices[face[j]];
            productCtx.lineTo(x, y);
        }
        
        productCtx.closePath();
        productCtx.fill();
        productCtx.stroke();
    });
    
    // Draw edges
    productCtx.strokeStyle = '#00F5FF';
    productCtx.lineWidth = 3;
    productCtx.shadowBlur = 10;
    productCtx.shadowColor = '#00F5FF';
    
    edges.forEach(edge => {
        const [x1, y1] = projectedVertices[edge[0]];
        const [x2, y2] = projectedVertices[edge[1]];
        
        productCtx.beginPath();
        productCtx.moveTo(x1, y1);
        productCtx.lineTo(x2, y2);
        productCtx.stroke();
    });
    
    productCtx.shadowBlur = 0;
}

function animateCube() {
    if (isRotating) {
        rotationY += 0.02;
    }
    drawCube();
    requestAnimationFrame(animateCube);
}

animateCube();

// Mouse controls
productCanvas.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
});

productCanvas.addEventListener('mousemove', (e) => {
    if (isMouseDown) {
        const deltaX = e.clientX - lastMouseX;
        const deltaY = e.clientY - lastMouseY;
        
        rotationY += deltaX * 0.01;
        rotationX += deltaY * 0.01;
        
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
    }
});

productCanvas.addEventListener('mouseup', () => {
    isMouseDown = false;
});

productCanvas.addEventListener('mouseleave', () => {
    isMouseDown = false;
});

// Touch controls
productCanvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isMouseDown = true;
    lastMouseX = e.touches[0].clientX;
    lastMouseY = e.touches[0].clientY;
});

productCanvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isMouseDown) {
        const deltaX = e.touches[0].clientX - lastMouseX;
        const deltaY = e.touches[0].clientY - lastMouseY;
        
        rotationY += deltaX * 0.01;
        rotationX += deltaY * 0.01;
        
        lastMouseX = e.touches[0].clientX;
        lastMouseY = e.touches[0].clientY;
    }
});

productCanvas.addEventListener('touchend', () => {
    isMouseDown = false;
});

// Control buttons
document.getElementById('rotateBtn').addEventListener('click', () => {
    isRotating = !isRotating;
    document.getElementById('rotateBtn').textContent = isRotating ? 'Stop' : 'Rotate';
});

document.getElementById('zoomBtn').addEventListener('click', () => {
    zoom = zoom === 1 ? 1.5 : 1;
    document.getElementById('zoomBtn').textContent = zoom === 1.5 ? 'Zoom Out' : 'Zoom In';
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.feature-card, .dashboard-mockup').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
});


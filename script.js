document.addEventListener('DOMContentLoaded', () => {
    const blocks = document.querySelectorAll('.block');
    const wrapper = document.querySelector('.blocks-wrapper');
    const introContainer = document.querySelector('.intro-bubbles');
    const dragThreshold = 6;
    const introDuration = 4600;
    const revealStep = 170;
    const routes = {
        'block-intro': 'about.html',
        'block-cherry-videos': 'works-video.html',
        'block-supnice': '传播策略方案0601V2.pdf',
        'block-nice-toothpaste': 'project-nice-toothpaste.html',
        'block-food-punk': 'project-food-punk.html',
        'block-fengyun-a8': '风云A8竞品分析Q4-240222.pdf',
        'block-naitangpai': '第8组产品及传播方案0612v4.pdf'
    };

    function openTarget(targetId) {
        const destination = routes[targetId];

        if (!destination) {
            return;
        }

        document.body.classList.add('page-transition');

        setTimeout(() => {
            window.location.href = encodeURI(destination).replace(/#/g, '%23');
        }, 500);
    }

    function createIntroBubbles() {
        const introColors = [
            'rgba(255, 181, 198, 0.30)',
            'rgba(255, 214, 163, 0.28)',
            'rgba(194, 205, 255, 0.26)',
            'rgba(172, 233, 205, 0.28)',
            'rgba(255, 224, 143, 0.26)',
            'rgba(236, 188, 255, 0.24)'
        ];

        if (!introContainer) {
            return;
        }

        introContainer.innerHTML = '';

        Array.from({ length: 52 }).forEach((_, index) => {
            const bubble = document.createElement('span');
            const size = 24 + Math.random() * 132;
            const startX = -8 + Math.random() * 116;
            const driftX = -160 + Math.random() * 320;
            const duration = 3.6 + Math.random() * 2.1;
            const delay = index * 0.07 + Math.random() * 0.24;

            bubble.className = 'intro-bubble';
            bubble.style.setProperty('--intro-size', `${size}px`);
            bubble.style.setProperty('--intro-start-x', `${startX}vw`);
            bubble.style.setProperty('--intro-drift-x', `${driftX}px`);
            bubble.style.setProperty('--intro-duration', `${duration}s`);
            bubble.style.setProperty('--intro-delay', `${delay}s`);
            bubble.style.setProperty('--intro-color', introColors[index % introColors.length]);
            introContainer.appendChild(bubble);
        });
    }

    function runIntroSequence() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const url = new URL(window.location.href);
        const skipIntro = url.searchParams.get('skipIntro') === '1';

        if (!document.body.classList.contains('intro-active')) {
            return;
        }

        if (skipIntro) {
            document.body.classList.add('intro-reveal');
            document.body.classList.remove('intro-active');
            blocks.forEach((block) => block.classList.add('is-revealed'));

            if (introContainer) {
                introContainer.innerHTML = '';
            }

            url.searchParams.delete('skipIntro');
            window.history.replaceState({}, '', url.pathname + url.search + url.hash);
            return;
        }

        if (prefersReducedMotion) {
            document.body.classList.add('intro-reveal');
            document.body.classList.remove('intro-active');
            blocks.forEach((block) => block.classList.add('is-revealed'));
            return;
        }

        createIntroBubbles();

        window.setTimeout(() => {
            document.body.classList.add('intro-reveal');
            document.body.classList.remove('intro-active');

            blocks.forEach((block, index) => {
                window.setTimeout(() => {
                    block.classList.add('is-revealed');
                }, index * revealStep);
            });
        }, introDuration);
    }

    if (!wrapper) {
        return;
    }

    runIntroSequence();

    blocks.forEach((block) => {
        let activePointerId = null;
        let startX = 0;
        let startY = 0;
        let startLeft = 0;
        let startTop = 0;
        let hasDragged = false;

        block.draggable = false;

        block.addEventListener('pointerdown', (event) => {
            const blockRect = block.getBoundingClientRect();
            const wrapperRect = wrapper.getBoundingClientRect();

            activePointerId = event.pointerId;
            startX = event.clientX;
            startY = event.clientY;
            startLeft = blockRect.left - wrapperRect.left;
            startTop = blockRect.top - wrapperRect.top;
            hasDragged = false;

            block.style.left = `${startLeft}px`;
            block.style.top = `${startTop}px`;
            block.style.right = 'auto';
            block.style.bottom = 'auto';
            block.classList.add('is-dragging');
            block.setPointerCapture(event.pointerId);
        });

        block.addEventListener('pointermove', (event) => {
            let deltaX;
            let deltaY;
            let nextLeft;
            let nextTop;
            let minLeft;
            let minTop;
            let maxLeft;
            let maxTop;
            const wrapperRect = wrapper.getBoundingClientRect();

            if (event.pointerId !== activePointerId) {
                return;
            }

            deltaX = event.clientX - startX;
            deltaY = event.clientY - startY;

            if (Math.abs(deltaX) > dragThreshold || Math.abs(deltaY) > dragThreshold) {
                hasDragged = true;
            }

            if (!hasDragged) {
                return;
            }

            event.preventDefault();

            minLeft = 12 - wrapperRect.left;
            minTop = 12 - wrapperRect.top;
            maxLeft = window.innerWidth - block.offsetWidth - 12 - wrapperRect.left;
            maxTop = window.innerHeight - block.offsetHeight - 12 - wrapperRect.top;
            nextLeft = Math.min(Math.max(startLeft + deltaX, minLeft), maxLeft);
            nextTop = Math.min(Math.max(startTop + deltaY, minTop), maxTop);

            block.style.left = `${nextLeft}px`;
            block.style.top = `${nextTop}px`;
        });

        block.addEventListener('pointerup', (event) => {
            if (event.pointerId !== activePointerId) {
                return;
            }

            block.classList.remove('is-dragging');
            block.releasePointerCapture(event.pointerId);
            activePointerId = null;

            if (!hasDragged) {
                openTarget(block.id);
            }
        });

        block.addEventListener('pointercancel', (event) => {
            if (event.pointerId !== activePointerId) {
                return;
            }

            block.classList.remove('is-dragging');
            block.releasePointerCapture(event.pointerId);
            activePointerId = null;
            hasDragged = false;
        });
    });
});

// ==================== DOM READY ====================
document.addEventListener('DOMContentLoaded', function() {
    initSmoothScroll();
    initStageTabs();
    initEvidenceFilters();
    initEvidenceModal();
    initReportForm();
    initScrollAnimations();
    initSocialShare();
    loadFormDraft();
});

// ==================== SMOOTH SCROLL ====================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ==================== STAGE TABS FOR IPHONE ====================
function initStageTabs() {
    const tabs = document.querySelectorAll('.stage-tab');
    const chat = document.getElementById('telegram-chat');

    if (!tabs.length || !chat) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));

            // Add active class to clicked tab
            this.classList.add('active');

            // Get the stage
            const stage = this.dataset.stage;

            // Scroll to the corresponding message group
            const messageGroup = chat.querySelector(`.message-group[data-stage="${stage}"]`);

            if (messageGroup) {
                // Smooth scroll within the chat container
                const chatScrollTop = chat.scrollTop;
                const messageGroupOffsetTop = messageGroup.offsetTop - chat.offsetTop;

                // Animate scroll
                smoothScrollTo(chat, messageGroupOffsetTop - 20, 500);

                // Optional: highlight the messages briefly
                highlightMessages(messageGroup);
            }
        });
    });
}

// Smooth scroll helper for chat
function smoothScrollTo(element, target, duration) {
    const start = element.scrollTop;
    const change = target - start;
    const startTime = performance.now();

    function animateScroll(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function (ease-in-out)
        const easeProgress = progress < 0.5
            ? 2 * progress * progress
            : -1 + (4 - 2 * progress) * progress;

        element.scrollTop = start + change * easeProgress;

        if (progress < 1) {
            requestAnimationFrame(animateScroll);
        }
    }

    requestAnimationFrame(animateScroll);
}

// Highlight messages briefly
function highlightMessages(messageGroup) {
    const messages = messageGroup.querySelectorAll('.message');

    messages.forEach((msg, index) => {
        setTimeout(() => {
            msg.style.transform = 'scale(1.02)';
            msg.style.transition = 'transform 0.3s ease';

            setTimeout(() => {
                msg.style.transform = 'scale(1)';
            }, 300);
        }, index * 50);
    });
}

// ==================== EVIDENCE FILTERS ====================
function initEvidenceFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const evidenceItems = document.querySelectorAll('.evidence-item');

    if (!filterBtns.length || !evidenceItems.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));

            // Add active class to clicked button
            this.classList.add('active');

            // Get filter value
            const filter = this.dataset.filter;

            // Filter items
            evidenceItems.forEach(item => {
                const category = item.dataset.category;

                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    // Fade in animation
                    item.style.opacity = '0';
                    setTimeout(() => {
                        item.style.transition = 'opacity 0.3s ease';
                        item.style.opacity = '1';
                    }, 10);
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// ==================== EVIDENCE MODAL ====================
function initEvidenceModal() {
    const evidenceItems = document.querySelectorAll('.evidence-item');
    const modal = document.getElementById('evidence-modal');
    const closeBtn = modal.querySelector('.modal-close');

    if (!evidenceItems.length || !modal) return;

    // Open modal on click
    evidenceItems.forEach(item => {
        item.addEventListener('click', function() {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            // You could load actual image here
            // const imageUrl = this.dataset.image;
            // modal.querySelector('.modal-body').innerHTML = `<img src="${imageUrl}" alt="Evidence">`;
        });
    });

    // Close modal
    closeBtn.addEventListener('click', closeModal);

    // Close on outside click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on ESC key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// ==================== REPORT FORM ====================
function initReportForm() {
    const form = document.getElementById('report-form');
    const successMessage = document.getElementById('form-success');

    if (!form) return;

    // Save draft to localStorage on input
    const formInputs = form.querySelectorAll('input, textarea, select');
    formInputs.forEach(input => {
        input.addEventListener('input', saveDraft);
        input.addEventListener('change', saveDraft);
    });

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        if (!validateForm(form)) {
            return;
        }

        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // In a real application, you would send this to a server
        console.log('Form submitted:', data);

        // Show success message
        form.style.display = 'none';
        successMessage.style.display = 'block';

        // Clear localStorage draft
        localStorage.removeItem('reportFormDraft');

        // Scroll to success message
        successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Optional: Reset and show form again after some time
        setTimeout(() => {
            form.reset();
            form.style.display = 'block';
            successMessage.style.display = 'none';
        }, 10000);
    });
}

// Validate form
function validateForm(form) {
    const email = form.querySelector('#email');
    const month = form.querySelector('#month');
    const year = form.querySelector('#year');
    const amount = form.querySelector('#amount');
    const platform = form.querySelector('#platform');
    const story = form.querySelector('#story');

    let isValid = true;

    // Email validation
    if (!email.value || !isValidEmail(email.value)) {
        showError(email, 'Введите корректный email');
        isValid = false;
    } else {
        clearError(email);
    }

    // Month validation
    if (!month.value) {
        showError(month, 'Выберите месяц');
        isValid = false;
    } else {
        clearError(month);
    }

    // Year validation
    if (!year.value) {
        showError(year, 'Выберите год');
        isValid = false;
    } else {
        clearError(year);
    }

    // Amount validation
    if (!amount.value || amount.value <= 0) {
        showError(amount, 'Введите сумму ущерба');
        isValid = false;
    } else {
        clearError(amount);
    }

    // Platform validation
    if (!platform.value || platform.value.trim().length < 2) {
        showError(platform, 'Введите название площадки');
        isValid = false;
    } else {
        clearError(platform);
    }

    // Story validation
    if (!story.value || story.value.trim().length < 20) {
        showError(story, 'Опишите что произошло (минимум 20 символов)');
        isValid = false;
    } else {
        clearError(story);
    }

    return isValid;
}

// Email validation helper
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Show error message
function showError(input, message) {
    clearError(input);

    input.style.borderColor = 'var(--color-danger)';

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.color = 'var(--color-danger)';
    errorDiv.style.fontSize = '0.85rem';
    errorDiv.style.marginTop = '0.25rem';
    errorDiv.textContent = message;

    input.parentElement.appendChild(errorDiv);
}

// Clear error message
function clearError(input) {
    input.style.borderColor = 'var(--color-border)';

    const errorMsg = input.parentElement.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}

// Save form draft to localStorage
function saveDraft() {
    const form = document.getElementById('report-form');
    if (!form) return;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    localStorage.setItem('reportFormDraft', JSON.stringify(data));
}

// Load form draft from localStorage
function loadFormDraft() {
    const form = document.getElementById('report-form');
    if (!form) return;

    const draft = localStorage.getItem('reportFormDraft');
    if (!draft) return;

    try {
        const data = JSON.parse(draft);

        Object.keys(data).forEach(key => {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                if (input.type === 'checkbox') {
                    input.checked = data[key] === 'on';
                } else {
                    input.value = data[key];
                }
            }
        });
    } catch (e) {
        console.error('Error loading draft:', e);
    }
}

// ==================== SCROLL ANIMATIONS ====================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements that should animate on scroll
    const animatedElements = document.querySelectorAll('.testimonial-card, .evidence-item');

    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// ==================== SOCIAL SHARE ====================
function initSocialShare() {
    // These functions are called from inline onclick handlers in HTML
    window.shareToTwitter = function() {
        const text = 'Предупреждение о мошеннике в IT-сфере: MISHA SCAMMER';
        const url = window.location.href;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        window.open(twitterUrl, '_blank', 'width=600,height=400');
    };

    window.shareToTelegram = function() {
        const text = 'Предупреждение о мошеннике в IT-сфере: MISHA SCAMMER';
        const url = window.location.href;
        const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        window.open(telegramUrl, '_blank');
    };

    window.copyLink = function() {
        const url = window.location.href;

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => {
                showCopyNotification();
            }).catch(err => {
                console.error('Failed to copy:', err);
                fallbackCopyTextToClipboard(url);
            });
        } else {
            fallbackCopyTextToClipboard(url);
        }
    };
}

// Show copy notification
function showCopyNotification() {
    const notification = document.createElement('div');
    notification.textContent = '✓ Ссылка скопирована!';
    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--color-accent);
        color: var(--color-primary);
        padding: 1rem 2rem;
        border-radius: 5px;
        font-family: var(--font-mono);
        font-weight: 700;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2000);
}

// Fallback copy method for older browsers
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.width = '2em';
    textArea.style.height = '2em';
    textArea.style.padding = '0';
    textArea.style.border = 'none';
    textArea.style.outline = 'none';
    textArea.style.boxShadow = 'none';
    textArea.style.background = 'transparent';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showCopyNotification();
        }
    } catch (err) {
        console.error('Fallback: Unable to copy', err);
    }

    document.body.removeChild(textArea);
}

// ==================== ADDITIONAL ANIMATIONS ====================

// Add keyframes for copy notification via CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ==================== EASTER EGG: TYPING INDICATOR ====================
// Add typing indicator animation when scrolling to certain messages
function addTypingIndicator() {
    const chat = document.getElementById('telegram-chat');
    if (!chat) return;

    let typingTimeout;

    chat.addEventListener('scroll', function() {
        clearTimeout(typingTimeout);

        // Show "typing..." indicator occasionally
        if (Math.random() > 0.95) {
            showTypingIndicator();
        }
    });
}

function showTypingIndicator() {
    const chat = document.getElementById('telegram-chat');
    const existingIndicator = chat.querySelector('.typing-indicator');

    if (existingIndicator) return;

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.style.cssText = `
        padding: 10px;
        margin: 10px 0;
        color: #7a8b99;
        font-size: 0.9rem;
        font-style: italic;
    `;
    indicator.innerHTML = 'Misha печатает...';

    chat.appendChild(indicator);

    setTimeout(() => {
        indicator.remove();
    }, 2000);
}

// Initialize typing indicator
setTimeout(addTypingIndicator, 1000);

// ==================== PERFORMANCE: LAZY LOADING ====================
// Add lazy loading for images (if you add actual images later)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            }
        });
    });

    // Observe all images with data-src attribute
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ==================== CONSOLE WARNING ====================
console.log('%c⚠️ ВНИМАНИЕ!', 'color: red; font-size: 40px; font-weight: bold;');
console.log('%cЭтот сайт создан для предупреждения о мошенничестве.', 'font-size: 16px;');
console.log('%cНе переводите деньги незнакомцам в интернете!', 'font-size: 16px; font-weight: bold;');

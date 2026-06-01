// Tab functionality for configuration sections
document.addEventListener('DOMContentLoaded', function() {
    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all tabs and buttons
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Accordion functionality
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const accordionItem = this.parentElement;
            const isActive = accordionItem.classList.contains('active');
            
            // Close all accordions
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Open clicked accordion if it wasn't already open
            if (!isActive) {
                accordionItem.classList.add('active');
            }
        });
    });

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 80; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Copy code functionality
    window.copyCode = function(button) {
        const codeBlock = button.closest('.code-block');
        const code = codeBlock.querySelector('code');
        const textToCopy = code.innerText;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            // Show feedback
            const originalText = button.textContent;
            button.textContent = 'Copied!';
            button.classList.add('copied');
            
            // Reset after 2 seconds
            setTimeout(() => {
                button.textContent = originalText;
                button.classList.remove('copied');
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy:', err);
            button.textContent = 'Failed';
            setTimeout(() => {
                button.textContent = 'Copy';
            }, 2000);
        });
    };

    // Active navigation highlighting based on scroll position
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.navbar a');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // Add keyboard navigation for tabs
    document.querySelectorAll('.tabs').forEach(tabContainer => {
        const buttons = tabContainer.querySelectorAll('.tab-btn');
        
        buttons.forEach((button, index) => {
            button.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextIndex = (index + 1) % buttons.length;
                    buttons[nextIndex].focus();
                    buttons[nextIndex].click();
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevIndex = (index - 1 + buttons.length) % buttons.length;
                    buttons[prevIndex].focus();
                    buttons[prevIndex].click();
                }
            });
        });
    });

    // Add keyboard navigation for accordions
    document.querySelectorAll('.accordion-header').forEach((header, index) => {
        header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                header.click();
            }
        });
    });

    // Lazy loading for better performance (if needed for large content)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.content-section').forEach(section => {
        observer.observe(section);
    });

    // Print functionality enhancement
    const printButton = document.createElement('button');
    printButton.innerHTML = '🖨️ Print Guide';
    printButton.className = 'print-btn';
    printButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: #005073;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 50px;
        cursor: pointer;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 999;
        font-size: 1rem;
        transition: transform 0.3s;
    `;
    printButton.onmouseover = () => printButton.style.transform = 'scale(1.05)';
    printButton.onmouseout = () => printButton.style.transform = 'scale(1)';
    printButton.onclick = () => window.print();
    
    document.body.appendChild(printButton);

    // Add CSS for print button in media query
    const style = document.createElement('style');
    style.textContent = `
        @media print {
            .print-btn {
                display: none !important;
            }
        }
        
        .content-section.visible {
            animation: fadeInSection 0.5s ease-in;
        }
        
        @keyframes fadeInSection {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .navbar a.active {
            background-color: #00a8e1;
        }
    `;
    document.head.appendChild(style);

    // Table of Contents generator (optional feature)
    generateTOC();
});

// Generate floating table of contents
function generateTOC() {
    const toc = document.createElement('div');
    toc.className = 'toc';
    toc.innerHTML = '<h4>📑 Quick Navigation</h4><ul></ul>';
    
    const tocList = toc.querySelector('ul');
    const sections = document.querySelectorAll('.content-section h2');
    
    sections.forEach(section => {
        const li = document.createElement('li');
        const link = document.createElement('a');
        const sectionId = section.parentElement.id;
        
        link.href = `#${sectionId}`;
        link.textContent = section.textContent.replace(/^[^\s]+\s/, ''); // Remove emoji
        link.onclick = (e) => {
            e.preventDefault();
            document.querySelector(`#${sectionId}`).scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        };
        
        li.appendChild(link);
        tocList.appendChild(li);
    });
    
    toc.style.cssText = `
        position: fixed;
        left: 20px;
        top: 50%;
        transform: translateY(-50%);
        background: white;
        padding: 15px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        z-index: 998;
        max-width: 200px;
        display: none;
    `;
    
    // Show TOC on larger screens
    if (window.innerWidth > 1200) {
        toc.style.display = 'block';
    }
    
    document.body.appendChild(toc);
    
    // Responsive TOC visibility
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1200) {
            toc.style.display = 'block';
        } else {
            toc.style.display = 'none';
        }
    });
}

// Utility function to highlight current section in navigation
function updateActiveNavigation() {
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.navbar a');
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            const currentId = section.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// Throttle scroll events for better performance
let lastScrollTime = 0;
window.addEventListener('scroll', () => {
    const now = Date.now();
    if (now - lastScrollTime > 100) {
        updateActiveNavigation();
        lastScrollTime = now;
    }
}, { passive: true });

// Add search functionality (optional enhancement)
function addSearchFunctionality() {
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
        <input type="text" placeholder="🔍 Search commands..." id="searchInput">
        <div id="searchResults" class="search-results"></div>
    `;
    
    searchContainer.style.cssText = `
        position: fixed;
        top: 70px;
        right: 20px;
        z-index: 997;
        width: 300px;
    `;
    
    document.body.appendChild(searchContainer);
    
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase();
        if (query.length < 3) {
            searchResults.innerHTML = '';
            return;
        }
        
        const codeBlocks = document.querySelectorAll('.code-block');
        const results = [];
        
        codeBlocks.forEach(block => {
            const code = block.querySelector('code').textContent;
            const title = block.querySelector('.code-header span').textContent;
            
            if (code.toLowerCase().includes(query)) {
                results.push({
                    title: title,
                    snippet: code.substring(0, 100) + '...'
                });
            }
        });
        
        if (results.length > 0) {
            searchResults.innerHTML = results.map(r => `
                <div class="search-result-item">
                    <strong>${r.title}</strong>
                    <p>${r.snippet}</p>
                </div>
            `).join('');
            
            searchResults.style.display = 'block';
        } else {
            searchResults.innerHTML = '<div class="no-results">No matches found</div>';
            searchResults.style.display = 'block';
        }
    });
    
    // Click outside to close search results
    document.addEventListener('click', (e) => {
        if (!searchContainer.contains(e.target)) {
            searchResults.style.display = 'none';
        }
    });
}

// Uncomment to enable search functionality
// addSearchFunctionality();

console.log('SNMP Configuration Guide loaded successfully! 📡');

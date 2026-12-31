// ------------------------------------------------
// Table of Contents
// ------------------------------------------------
//
//  1. Loader & Main Section Loading Animation
//  2. Typed.js
//  3. Magnific Popup
//  4. Skillbars Settings
//  5. Vegas Settings
//  6. KBW-Countdown Settings
//  7. Mailchimp Notify Form
//  8. Contact Form
//  9. ParticlesJS Backgrounds
//  10. Project Detail Panels
//
// ------------------------------------------------
// Table of Contents End
// ------------------------------------------------

// Use strict mode for better error catching and performance
"use strict";

// Cache DOM elements for better performance
const domElements = {};

// Debounce function to limit execution of expensive handlers
function debounce(func, wait, immediate) {
  let timeout;
  return function() {
    const context = this, args = arguments;
    const later = function() {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  };
}

// Preserve the language and any other query parameters in project links.
function setCurrentProject(projectId) {
  if (location.protocol !== 'https:' && location.protocol !== 'http:') return;
  const url = new URL(location.href);
  if (projectId) url.searchParams.set('project', projectId);
  else url.searchParams.delete('project');
  history.replaceState(history.state, '', url);
}

// Function to close project details panel and stop all videos
function closeProjectPanel(panel) {
  if (!panel) return;
  panel.querySelectorAll('.project-slideshow').forEach(el => slideshowControllers.get(el)?.stop());
  
  // Stop all videos in the panel
  const videos = panel.querySelectorAll('video');
  videos.forEach(video => {
    video.pause();
    video.currentTime = 0; // Reset to beginning
  });
  
  // Close the panel
  panel.classList.remove('active');
  document.body.classList.remove('overflow-hidden');
  setCurrentProject(null);
}

// Initialize all event listeners
function initEventListeners() {
  // Showreel trigger click
  const showreelTrigger = document.getElementById('showreel-trigger');
  if (showreelTrigger) {
    showreelTrigger.addEventListener('click', function() {
      this.classList.toggle('rotate');
    });
  }
  
  // Project detail panel close buttons
  const panelCloseButtons = document.querySelectorAll('.panel-close');
  panelCloseButtons.forEach(button => {
    button.addEventListener('click', function() {
      const detailPanel = this.closest('.project-details-panel');
      closeProjectPanel(detailPanel);
    });
  });
  
  // Initialize share buttons
  function initShareButtons() {
    document.querySelectorAll('.share-btn').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const projectId = this.dataset.project;
        const projectURL = document.querySelector(`.project-direct-link[data-project="${projectId}"]`).textContent;
        const projectTitle = this.closest('.project-full-details').querySelector('h3').textContent;
        
        // Handle different share button types
        if (this.classList.contains('linkedin')) {
          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(projectURL)}`);
        } else if (this.classList.contains('twitter')) {
          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(projectTitle)}&url=${encodeURIComponent(projectURL)}`);
        } else if (this.classList.contains('facebook')) {
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(projectURL)}`);
        } else if (this.classList.contains('whatsapp')) {
          window.open(`https://wa.me/?text=${encodeURIComponent(projectTitle + '\n' + projectURL)}`);
        } else if (this.classList.contains('copy')) {
          copyProjectLink(projectId);
        }
      });
    });
  }

  // Add new initialization calls
  initShareButtons();
  
  // Let the lightbox or a fullscreen video handle its own Escape first.
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !document.fullscreenElement && !document.querySelector('.mfp-wrap')) {
      const activePanel = document.querySelector('.project-details-panel.active');
      closeProjectPanel(activePanel);
    }
  });
}

// Load handler
window.addEventListener("load", function() {
  // Loader & Main Section Loading Animation
  setTimeout(function(){
    const loaderLogo = document.querySelector(".loader__logo");
    if (loaderLogo) {
      loaderLogo.classList.remove('fadeIn');
      loaderLogo.classList.add('fadeOut');
    }
  }, 600);

  setTimeout(function(){
    document.body.classList.add('loaded');
    document.body.classList.remove('overflow-hidden');
    
    const loader = document.querySelector(".loader");
    if (loader) {
      loader.classList.add('fade', 'loaded');
    }
  }, 1200);

  // Initialize Typed.js
  initTyped();

  // Initialize ParticlesJS if present
  initParticlesJS();
});

// Reuse the translated word list without leaving an old cursor or timer behind.
let headlineTyping;
function initTyped() {
  const animatedHeadline = document.querySelector(".animated-headline");
  if (animatedHeadline && typeof Typed !== 'undefined') {
    headlineTyping?.destroy();
    headlineTyping = new Typed('#typed', {
      stringsElement: '#typed-strings',
      loop: true,
      typeSpeed: 80,
      backSpeed: 30,
      backDelay: 2500
    });
  }
}

function slideLabel(index) {
  return document.documentElement.lang === 'zh-CN' ? `转到第 ${index + 1} 张` : `Go to slide ${index + 1}`;
}

function localizeLightbox() {
  const defaults = window.jQuery?.magnificPopup?.defaults;
  if (!defaults) return;
  const zh = document.documentElement.lang === 'zh-CN';
  defaults.tClose = zh ? '关闭（Esc）' : 'Close (Esc)';
  defaults.tLoading = zh ? '加载中…' : 'Loading…';
  defaults.gallery.tPrev = zh ? '上一张（左方向键）' : 'Previous (Left arrow key)';
  defaults.gallery.tNext = zh ? '下一张（右方向键）' : 'Next (Right arrow key)';
  defaults.gallery.tCounter = zh ? '第 %curr% 张，共 %total% 张' : '%curr% of %total%';
  defaults.image.tError = zh ? '无法加载图片。' : 'The image could not be loaded.';
}

document.addEventListener('portfolio:languagechange', () => {
  if (headlineTyping) initTyped();
  localizeLightbox();
  document.querySelectorAll('.slide-controls').forEach(controls => {
    controls.querySelectorAll('.slide-dot').forEach((dot, i) => {
      dot.setAttribute('aria-label', slideLabel(i));
    });
  });
  const panel = document.querySelector('.project-details-panel.active');
  if (panel) showProjectDiagram(panel);
});

// Initialize ParticlesJS backgrounds
function initParticlesJS() {
  // Triangles BG - particlesJS
  const bgndTriangles = document.getElementById('triangles-js');
  if (bgndTriangles && typeof particlesJS !== 'undefined') {
    particlesJS('triangles-js', {
      particles: {
        number: {
          value: 33,
          density: {
            enable: true,
            value_area: 1420.4657549380909
          }
        },
        color: {
          value: "#ffffff"
        },
        shape: {
          type: "triangle",
          stroke: {
            width: 0,
            color: "#000000"
          },
          polygon: {
            nb_sides: 5
          },
          image: {
            src: "img/github.svg",
            width: 100,
            height: 100
          }
        },
        opacity: {
          value: 0.06313181133058181,
          random: false,
          anim: {
            enable: false,
            speed: 1,
            opacity_min: 0.1,
            sync: false
          }
        },
        size: {
          value: 11.83721462448409,
          random: true,
          anim: {
            enable: false,
            speed: 40,
            size_min: 0.1,
            sync: false
          }
        },
        line_linked: {
          enable: true,
          distance: 150,
          color: "#ffffff",
          opacity: 0.4,
          width: 1
        },
        move: {
          enable: true,
          speed: 4,
          direction: "none",
          random: false,
          straight: false,
          out_mode: "out",
          bounce: false,
          attract: {
            enable: false,
            rotateX: 600,
            rotateY: 1200
          }
        }
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: {
            enable: true,
            mode: "repulse"
          },
          onclick: {
            enable: true,
            mode: "push"
          },
          resize: true
        },
        modes: {
          grab: {
            distance: 400,
            line_linked: {
              opacity: 1
            }
          },
          bubble: {
            distance: 400,
            size: 40,
            duration: 2,
            opacity: 8,
            speed: 3
          },
          repulse: {
            distance: 200,
            duration: 0.4
          },
          push: {
            particles_nb: 4
          },
          remove: {
            particles_nb: 2
          }
        }
      },
      retina_detect: true
    });
  }

  // Particles BG - particlesJS
  const bgndParticles = document.getElementById('particles-js');
  if (bgndParticles && typeof particlesJS !== 'undefined') {
    particlesJS('particles-js', {
      particles: {
        number: {
          value: 80,
          density: {
            enable: true,
            value_area: 800
          }
        },
        color: {
          value: "#ead9ff"
        },
        shape: {
          type: "circle",
          stroke: {
            width: 0,
            color: "#000000"
          },
          polygon: {
            nb_sides: 5
          },
          image: {
            src: "img/github.svg",
            width: 100,
            height: 100
          }
        },
        opacity: {
          value: 0.4,
          random: true,
          anim: {
            enable: true,
            speed: 1,
            opacity_min: 0.1,
            sync: false
          }
        },
        size: {
          value: 3,
          random: true,
          anim: {
            enable: false,
            speed: 60,
            size_min: 0.1,
            sync: false
          }
        },
        line_linked: {
          enable: true,
          distance: 180,
          color: "#ffffff",
          opacity: 0.1,
          width: 1
        },
        move: {
          enable: true,
          speed: 2,
          direction: "none",
          random: false,
          straight: false,
          out_mode: "out",
          bounce: false,
          attract: {
            enable: false,
            rotateX: 600,
            rotateY: 1200
          }
        }
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: {
            enable: true,
            mode: "repulse"
          },
          onclick: {
            enable: false,
            mode: "push"
          },
          resize: true
        },
        modes: {
          grab: {
            distance: 800,
            line_linked: {
              opacity: 1
            }
          },
          bubble: {
            distance: 800,
            size: 80,
            duration: 2,
            opacity: 0.8,
            speed: 3
          },
          repulse: {
            distance: 100,
            duration: 0.4
          },
          push: {
            particles_nb: 4
          },
          remove: {
            particles_nb: 2
          }
        }
      },
      retina_detect: true
    });
  }
}

// DOM ready
document.addEventListener("DOMContentLoaded", function() {
  // Initialize all event listeners
  initEventListeners();
  
  // Initialize share buttons
  initShareButtons();
  
  // Initialize Magnific Popup
  initMagnificPopup();
  
  // Initialize Forms
  initForms();
  
  // Initialize other components as needed
  initSkillbars();
  initVegas();
  initCountdown();
});

// Initialize Magnific Popup
function initMagnificPopup() {
  if ($.magnificPopup) {
    localizeLightbox();
    $('#showreel-trigger').magnificPopup({
      type: 'iframe',
      mainClass: 'mfp-fade',
      removalDelay: 160,
      preloader: false,
      fixedContentPos: false,
      callbacks: {
        beforeOpen: function() { document.body.classList.add('overflow-hidden'); },
        close: function() { document.body.classList.remove('overflow-hidden'); }
      }
    });
    
    // Initialize layout gallery images with Magnific Popup
    $('.layout-gallery').each(function() {
      $(this).magnificPopup({
        delegate: '.layout-image-link',
        type: 'image',
        gallery: {
          enabled: true,
          navigateByImgClick: true,
          preload: [0, 1]
        },
        image: {
          titleSrc: function(item) {
            return item.el.find('img').attr('alt');
          }
        },
        mainClass: 'mfp-fade',
        removalDelay: 300,
        callbacks: {
          beforeOpen: function() { document.body.classList.add('overflow-hidden'); },
          close: function() { document.body.classList.remove('overflow-hidden'); }
        }
      });
    });
  }
}

// Initialize Skillbars
function initSkillbars() {
  if ($.fn.skillBars) {
    $('.skillbar').skillBars({
      from: 0,
      speed: 4000,
      interval: 100,
    });
  }
}

// Initialize Vegas
function initVegas() {
  const bgndKenburns = $('#bgndKenburns');
  if (bgndKenburns.length && $.fn.vegas) {
    bgndKenburns.vegas({
      timer: false,
      delay: 5000,
      transition: 'fade2',
      transitionDuration: 2000,
      slides: [
        { src: "https://dummyimage.com/1080x1440/636363/ffffff" },
        { src: "https://dummyimage.com/1080x1440/636363/ffffff" },
        { src: "https://dummyimage.com/1080x1440/636363/ffffff" }
      ],
      animation: [ 'kenburnsUp', 'kenburnsDown', 'kenburnsLeft', 'kenburnsRight' ]
    });
  }
}

// Initialize Countdown
function initCountdown() {
  if ($.fn.countdown) {
    $('#countdown').countdown({until: $.countdown.UTCDate(+10, 2023, 2, 17), format: 'D'});
    $('#countdown-large').countdown({until: $.countdown.UTCDate(+10, 2023, 2, 17), format: 'DHMS'});
  }
}

// Initialize Forms
function initForms() {
  // Mailchimp Notify Form
  if ($.fn.ajaxChimp) {
    $('.notify-form').ajaxChimp({
      callback: mailchimpCallback,
      url: 'https://besaba.us10.list-manage.com/subscribe/post?u=e8d650c0df90e716c22ae4778&amp;id=54a7906900'
    });
  }

  // Contact Form Submission
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(event) {
      event.preventDefault(); 
      const form = this;
      const name = form.querySelector('input[name="Name"]').value;
      const company = form.querySelector('input[name="Company"]').value;
      const phone = form.querySelector('input[name="Phone"]').value;
      const message = form.querySelector('textarea[name="Message"]').value;
      const mailtoLink = `mailto:bardia@mizegerd.agency?subject=${encodeURIComponent(name)} - ${encodeURIComponent(company)}&body=Phone number: ${encodeURIComponent(phone)}%0A%0A${encodeURIComponent(message)}`;
      window.location.href = mailtoLink;
      
      const contactSection = document.querySelector('.contact');
      if (contactSection) {
        contactSection.querySelector('.form').classList.add('is-hidden');
        contactSection.querySelector('.reply-group').classList.add('is-visible');
        
        setTimeout(function() {
          contactSection.querySelector('.reply-group').classList.remove('is-visible');
          contactSection.querySelector('.form').classList.remove('is-hidden');
          form.reset();
        }, 5000);
      }
    });
  }
}

// Mailchimp callback function
function mailchimpCallback(resp) {
  if (resp.result === 'success') {
    handleFormSuccess('.notify');
  } else if (resp.result === 'error') {
    handleFormError('.notify');
  }
}

// Handle form success
function handleFormSuccess(selector) {
  const element = document.querySelector(selector);
  if (!element) return;
  
  element.querySelector('.form').classList.add('is-hidden');
  element.querySelector('.subscription-ok').classList.add('is-visible');
  
  setTimeout(function() {
    element.querySelector('.subscription-ok').classList.remove('is-visible');
    element.querySelector('.form').classList.remove('is-hidden');
    const form = element.querySelector('form');
    if (form) form.reset();
  }, 5000);
}

// Handle form error
function handleFormError(selector) {
  const element = document.querySelector(selector);
  if (!element) return;
  
  element.querySelector('.form').classList.add('is-hidden');
  element.querySelector('.subscription-error').classList.add('is-visible');
  
  setTimeout(function() {
    element.querySelector('.subscription-error').classList.remove('is-visible');
    element.querySelector('.form').classList.remove('is-hidden');
    const form = element.querySelector('form');
    if (form) form.reset();
  }, 5000);
}

// Initialize share buttons
function initShareButtons() {
  const shareButtons = document.querySelectorAll('.share-btn');
  
  shareButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const project = this.dataset.project;
      const projectUrl = document.querySelector(`.project-direct-link[data-project="${project}"]`).textContent;
      const projectTitle = document.querySelector(`#project-${project} h3`).textContent;
      
      // Prepare share text
      const shareText = `Check out this project: ${projectTitle}`;
      
      // Handle different share types
      if (this.classList.contains('linkedin')) {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(projectUrl)}`);
      } else if (this.classList.contains('twitter')) {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(projectUrl)}`);
      } else if (this.classList.contains('facebook')) {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(projectUrl)}`);
      } else if (this.classList.contains('whatsapp')) {
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText + " " + projectUrl)}`);
      } else if (this.classList.contains('copy')) {
        copyProjectLink(project);
      }
    });
  });
}

// Function to copy project link to clipboard with user feedback
function copyProjectLink(projectId) {
  const projectLinkElement = document.querySelector(`.project-direct-link[data-project="${projectId}"]`);
  if (!projectLinkElement) return;
  
  // Get the link text
  const projectURL = projectLinkElement.textContent;
  
  // Get the base URL of the current page
  const baseURL = window.location.origin;
  
  // Create the full URL by combining the base URL and the project path
  const fullURL = baseURL + projectURL;
  
  // Copy to clipboard
  navigator.clipboard.writeText(fullURL).then(() => {
    // Find the copy button and show visual feedback
    const copyButton = document.querySelector(`.share-btn.copy[data-project="${projectId}"]`);
    if (copyButton) {
      const originalContent = copyButton.innerHTML;
      copyButton.innerHTML = '<i class="fa fa-check"></i>';
      
      // Find the copied message element
      const copiedMessage = copyButton.closest('.share-container').nextElementSibling;
      if (copiedMessage && copiedMessage.classList.contains('project-link-copied')) {
        // Show the "copied to clipboard" message
        copiedMessage.style.display = 'block';
        
        // Hide the message after 2 seconds
        setTimeout(() => {
          copiedMessage.style.display = 'none';
          copyButton.innerHTML = originalContent;
        }, 2000);
      } else {
        // If we can't find the message element, just reset the button after 2 seconds
        setTimeout(() => {
          copyButton.innerHTML = originalContent;
        }, 2000);
      }
    }
  }).catch(err => {
    console.error('Could not copy text: ', err);
    alert('Failed to copy link to clipboard.');
  });
}

// Keep one set of controls per gallery, even after the panel is reopened.
const slideshowControllers = new WeakMap();

function initSlideshows(panel) {
  panel.querySelectorAll('.layout-gallery img').forEach(img => { img.fetchPriority = 'low'; });
  panel.querySelectorAll('.project-slideshow').forEach(slideshow => {
    if (!slideshowControllers.has(slideshow)) {
      slideshowControllers.set(slideshow, createSlideshow(slideshow));
    }
    slideshowControllers.get(slideshow).show(0);
  });
}

function createSlideshow(slideshow) {
  const container = slideshow.querySelector('.slideshow-container');
  const images = Array.from(container.querySelectorAll('.slide img'));
  const controls = slideshow.querySelector('.slide-controls');
  let current = 0;
  let timer;
  let request = 0;
  let paused = false;

  function stop() {
    clearTimeout(timer);
    request++;
  }

  function schedule() {
    clearTimeout(timer);
    if (!paused && images.length > 1) {
      timer = setTimeout(() => show(current + 1), 5000);
    }
  }

  function prepare(index, priority) {
    const image = images[index];
    image.fetchPriority = priority;
    image.loading = 'eager';
    image.closest('.slide').classList.add('requested');
    return image;
  }

  async function show(index) {
    stop();
    const id = request;
    const next = (index + images.length) % images.length;
    const image = prepare(next, 'high');
    // Slow connections should never advance to an empty frame.
    try {
      await image.decode();
    } catch {
      if (!image.naturalWidth) return;
    }
    if (id !== request) return;
    current = next;
    container.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
    prepare((current + 1) % images.length, 'low');
    schedule();
  }

  const dots = images.map((_, index) => {
    const dot = document.createElement('button');
    dot.className = 'slide-dot';
    dot.setAttribute('aria-label', slideLabel(index));
    dot.addEventListener('click', () => show(index));
    controls.appendChild(dot);
    return dot;
  });
  slideshow.querySelector('.slide-prev').addEventListener('click', () => show(current - 1));
  slideshow.querySelector('.slide-next').addEventListener('click', () => show(current + 1));
  slideshow.addEventListener('mouseenter', () => {
    paused = true;
    clearTimeout(timer);
  });
  slideshow.addEventListener('mouseleave', () => {
    paused = false;
    if (slideshow.closest('.project-details-panel.active')) schedule();
  });

  let touchStartX;
  container.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  container.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  return { show, stop };
}

// Initialize static gallery image previews
function initGalleryPreviews() {
  const staticImages = document.querySelectorAll('.static-image img');
  
  staticImages.forEach(image => {
    image.addEventListener('click', () => {
      if ($.magnificPopup) {
        $.magnificPopup.open({
          items: {
            src: image.src
          },
          type: 'image',
          closeOnContentClick: true,
          mainClass: 'mfp-img-mobile',
          image: {
            verticalFit: true
          }
        });
      }
    });
  });
}

// Only WeMai needs Mermaid. Keep the homepage independent of the diagram CDN.
let mermaidReady;
async function showProjectDiagram(panel) {
  const diagram = panel.querySelector('.mermaid');
  const language = document.documentElement.lang;
  if (!diagram || diagram.lang === language || diagram.hasAttribute('aria-busy')) return;
  diagram.setAttribute('aria-busy', 'true');
  const source = panel.querySelector('#diagram-source').textContent.trim();
  try {
    if (!mermaidReady) {
      mermaidReady = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
        script.onload = () => resolve(window.mermaid);
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    const mermaid = await mermaidReady;
    mermaid.initialize({ startOnLoad: false, theme: 'default' });
    const { svg } = await mermaid.render('diagram-' + panel.id + '-' + language, source);
    diagram.innerHTML = svg;
    diagram.lang = language;
    diagram.hidden = false;
  } catch (error) {
    // The same architecture is described in text below the diagram.
    diagram.hidden = true;
    mermaidReady = undefined;
    console.warn('Could not render project diagram', error);
  } finally {
    diagram.removeAttribute('aria-busy');
    if (language !== document.documentElement.lang && panel.classList.contains('active')) {
      showProjectDiagram(panel);
    }
  }
}

// DOM ready - add slideshows and gallery initialization
document.addEventListener("DOMContentLoaded", function() {
  // Initialize project detail panels when opened
  const projectDetailLinks = document.querySelectorAll('.project-detail-link');
  projectDetailLinks.forEach(link => {
    link.addEventListener('click', function(event) {
      event.preventDefault();
      const projectId = this.getAttribute('data-project');
      const detailPanel = document.getElementById(`details-${projectId}`);
      
      if (detailPanel) {
        detailPanel.classList.add('active');
        detailPanel.scrollTop = 0;
        setCurrentProject(projectId);
        document.body.classList.add('overflow-hidden');
        
        // Initialize slideshow and gallery in this panel
        initSlideshows(detailPanel);
        initGalleryPreviews();
        
        showProjectDiagram(detailPanel);
        
        // Re-initialize Magnific Popup for layout galleries in this panel
        setTimeout(function() {
          if ($.magnificPopup) {
            $(detailPanel).find('.layout-gallery').each(function() {
              if (!$(this).data('magnificPopup')) {
                $(this).magnificPopup({
                  delegate: '.layout-image-link',
                  type: 'image',
                  gallery: {
                    enabled: true,
                    navigateByImgClick: true,
                    preload: [0, 1]
                  },
                  image: {
                    titleSrc: function(item) {
                      return item.el.find('img').attr('alt');
                    }
                  },
                  mainClass: 'mfp-fade',
                  removalDelay: 300,
                  callbacks: {
                    beforeOpen: function() { document.body.classList.add('overflow-hidden'); },
                    close: function() { document.body.classList.remove('overflow-hidden'); }
                  }
                });
              }
            });
          }
        }, 100);
      }
    });
  });
});

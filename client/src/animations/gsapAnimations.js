import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Page transition animations
export const pageTransitions = {
  fadeIn: (element, duration = 0.5) => {
    return gsap.fromTo(
      element,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration, ease: 'power2.out' }
    )
  },
  
  slideInLeft: (element, duration = 0.6) => {
    return gsap.fromTo(
      element,
      { opacity: 0, x: -50 },
      { opacity: 1, x: 0, duration, ease: 'power2.out' }
    )
  },
  
  slideInRight: (element, duration = 0.6) => {
    return gsap.fromTo(
      element,
      { opacity: 0, x: 50 },
      { opacity: 1, x: 0, duration, ease: 'power2.out' }
    )
  },
  
  scaleIn: (element, duration = 0.4) => {
    return gsap.fromTo(
      element,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration, ease: 'back.out(1.7)' }
    )
  },
}

// Hero section animations
export const heroAnimations = {
  init: () => {
    const tl = gsap.timeline()
    
    tl.fromTo(
      '.hero-title',
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
    )
    .fromTo(
      '.hero-subtitle',
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      '-=0.4'
    )
    .fromTo(
      '.hero-cta',
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' },
      '-=0.2'
    )
    .fromTo(
      '.hero-taxi',
      { opacity: 0, x: -100, rotation: -10 },
      { opacity: 1, x: 0, rotation: 0, duration: 1, ease: 'power2.out' },
      '-=0.6'
    )
    
    return tl
  },
  
  taxiFloat: () => {
    return gsap.to('.hero-taxi', {
      y: -10,
      duration: 2,
      ease: 'power1.inOut',
      yoyo: true,
      repeat: -1,
    })
  },
}

// Booking form animations
export const bookingAnimations = {
  showForm: (element) => {
    return gsap.fromTo(
      element,
      { opacity: 0, y: 30, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power2.out' }
    )
  },
  
  hideForm: (element) => {
    return gsap.to(element, {
      opacity: 0,
      y: -30,
      scale: 0.95,
      duration: 0.3,
      ease: 'power2.in',
    })
  },
  
  fieldFocus: (element) => {
    return gsap.to(element, {
      scale: 1.02,
      duration: 0.2,
      ease: 'power2.out',
    })
  },
  
  fieldBlur: (element) => {
    return gsap.to(element, {
      scale: 1,
      duration: 0.2,
      ease: 'power2.out',
    })
  },
}

// Vehicle selection animations
export const vehicleAnimations = {
  showVehicles: (elements) => {
    return gsap.fromTo(
      elements,
      { opacity: 0, y: 20, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.4,
        stagger: 0.1,
        ease: 'back.out(1.7)',
      }
    )
  },
  
  selectVehicle: (element) => {
    const tl = gsap.timeline()
    
    tl.to(element, {
      scale: 1.05,
      duration: 0.1,
      ease: 'power2.out',
    })
    .to(element, {
      scale: 1,
      duration: 0.2,
      ease: 'power2.out',
    })
    
    return tl
  },
  
  hoverVehicle: (element) => {
    return gsap.to(element, {
      y: -5,
      boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
      duration: 0.3,
      ease: 'power2.out',
    })
  },
  
  unhoverVehicle: (element) => {
    return gsap.to(element, {
      y: 0,
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
      duration: 0.3,
      ease: 'power2.out',
    })
  },
}

// Map animations
export const mapAnimations = {
  showMap: (element) => {
    return gsap.fromTo(
      element,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }
    )
  },
  
  pulseMarker: (element) => {
    return gsap.to(element, {
      scale: 1.2,
      duration: 1,
      ease: 'power1.inOut',
      yoyo: true,
      repeat: -1,
    })
  },
  
  routeAnimation: (path) => {
    const pathLength = path.getTotalLength()
    
    gsap.set(path, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
    })
    
    return gsap.to(path, {
      strokeDashoffset: 0,
      duration: 2,
      ease: 'power2.inOut',
    })
  },
}

// Loading animations
export const loadingAnimations = {
  spinner: (element) => {
    return gsap.to(element, {
      rotation: 360,
      duration: 1,
      ease: 'none',
      repeat: -1,
    })
  },
  
  dots: (elements) => {
    return gsap.to(elements, {
      y: -10,
      duration: 0.5,
      ease: 'power1.inOut',
      stagger: 0.1,
      yoyo: true,
      repeat: -1,
    })
  },
  
  skeleton: (element) => {
    return gsap.to(element, {
      opacity: 0.5,
      duration: 1,
      ease: 'power1.inOut',
      yoyo: true,
      repeat: -1,
    })
  },
}

// Button animations
export const buttonAnimations = {
  hover: (element) => {
    return gsap.to(element, {
      scale: 1.05,
      duration: 0.2,
      ease: 'power2.out',
    })
  },
  
  unhover: (element) => {
    return gsap.to(element, {
      scale: 1,
      duration: 0.2,
      ease: 'power2.out',
    })
  },
  
  click: (element) => {
    const tl = gsap.timeline()
    
    tl.to(element, {
      scale: 0.95,
      duration: 0.1,
      ease: 'power2.out',
    })
    .to(element, {
      scale: 1,
      duration: 0.1,
      ease: 'power2.out',
    })
    
    return tl
  },
  
  success: (element) => {
    const tl = gsap.timeline()
    
    tl.to(element, {
      backgroundColor: '#10B981',
      duration: 0.3,
      ease: 'power2.out',
    })
    .to(element, {
      scale: 1.1,
      duration: 0.2,
      ease: 'back.out(1.7)',
    })
    .to(element, {
      scale: 1,
      duration: 0.2,
      ease: 'power2.out',
    })
    
    return tl
  },
}

// Scroll-triggered animations
export const scrollAnimations = {
  init: () => {
    // Fade in elements on scroll
    gsap.utils.toArray('.fade-in-scroll').forEach((element) => {
      gsap.fromTo(
        element,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    })
    
    // Slide in from left
    gsap.utils.toArray('.slide-in-left').forEach((element) => {
      gsap.fromTo(
        element,
        { opacity: 0, x: -100 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    })
    
    // Slide in from right
    gsap.utils.toArray('.slide-in-right').forEach((element) => {
      gsap.fromTo(
        element,
        { opacity: 0, x: 100 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    })
    
    // Scale in elements
    gsap.utils.toArray('.scale-in-scroll').forEach((element) => {
      gsap.fromTo(
        element,
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: element,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    })
  },
  
  parallax: (element, speed = 0.5) => {
    gsap.to(element, {
      yPercent: -50 * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
  },
}

// Modal animations
export const modalAnimations = {
  show: (element) => {
    const tl = gsap.timeline()
    
    tl.fromTo(
      element.querySelector('.modal-backdrop'),
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: 'power2.out' }
    )
    .fromTo(
      element.querySelector('.modal-content'),
      { opacity: 0, scale: 0.8, y: 50 },
      { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)' },
      '-=0.1'
    )
    
    return tl
  },
  
  hide: (element) => {
    const tl = gsap.timeline()
    
    tl.to(element.querySelector('.modal-content'), {
      opacity: 0,
      scale: 0.8,
      y: -50,
      duration: 0.3,
      ease: 'power2.in',
    })
    .to(
      element.querySelector('.modal-backdrop'),
      { opacity: 0, duration: 0.2, ease: 'power2.in' },
      '-=0.1'
    )
    
    return tl
  },
}

// Notification animations
export const notificationAnimations = {
  slideIn: (element) => {
    return gsap.fromTo(
      element,
      { opacity: 0, x: 100, scale: 0.8 },
      { opacity: 1, x: 0, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }
    )
  },
  
  slideOut: (element) => {
    return gsap.to(element, {
      opacity: 0,
      x: 100,
      scale: 0.8,
      duration: 0.3,
      ease: 'power2.in',
    })
  },
}

// Initialize all scroll animations
export const initScrollAnimations = () => {
  scrollAnimations.init()
}
